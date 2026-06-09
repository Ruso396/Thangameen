<?php

declare(strict_types=1);

final class Auth
{
    public static function register(array $input): array
    {
        $role = sanitizeString($input['role'] ?? 'user');

        if ($role === 'admin') {
            return self::registerAdmin($input);
        }

        return self::registerUser($input);
    }

    public static function login(array $input): array
    {
        $identifier = sanitizeString($input['identifier'] ?? $input['mobile'] ?? $input['email'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($identifier === '' || $password === '') {
            Response::error('Identifier and password are required', 422);
        }

        $pdo = Database::connection();

        $userStmt = $pdo->prepare(
            'SELECT id, password_hash, status FROM users WHERE mobile = ? OR email = ? LIMIT 1'
        );
        $userStmt->execute([$identifier, $identifier]);
        $user = $userStmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            if ($user['status'] !== 'active') {
                Response::error('Account is not active', 403);
            }

            $payload = self::issueUserToken((int) $user['id']);
            $payload['role'] = 'user';

            return $payload;
        }

        $adminStmt = $pdo->prepare(
            'SELECT id, password_hash, role, status, name, email FROM admins WHERE email = ? LIMIT 1'
        );
        $adminStmt->execute([$identifier]);
        $admin = $adminStmt->fetch();

        if ($admin && password_verify($password, $admin['password_hash'])) {
            if ($admin['status'] !== 'active') {
                Response::error('Admin account is inactive', 403);
            }

            $config = require __DIR__ . '/../config/app.php';
            $token = JWT::encode([
                'sub' => (int) $admin['id'],
                'role' => $admin['role'],
                'type' => 'admin',
            ], $config['jwt_admin_ttl']);

            return [
                'token' => $token,
                'token_type' => 'Bearer',
                'role' => 'admin',
                'admin' => [
                    'id' => (int) $admin['id'],
                    'name' => $admin['name'],
                    'email' => $admin['email'],
                    'role' => $admin['role'],
                ],
            ];
        }

        Response::error('Invalid credentials', 401);
    }

    public static function registerAdmin(array $input): array
    {
        $name = sanitizeString($input['name'] ?? '');
        $email = sanitizeString($input['email'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($name === '' || $email === '' || $password === '') {
            Response::error('Name, email and password are required for admin registration', 422);
        }

        if (!validateEmail($email)) {
            Response::error('Invalid email address', 422);
        }

        if (strlen($password) < 8) {
            Response::error('Password must be at least 8 characters', 422);
        }

        $pdo = Database::connection();

        $checkUser = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $checkUser->execute([$email]);
        if ($checkUser->fetch()) {
            Response::error('Email already registered as user', 409);
        }

        $checkAdmin = $pdo->prepare('SELECT id FROM admins WHERE email = ? LIMIT 1');
        $checkAdmin->execute([$email]);
        if ($checkAdmin->fetch()) {
            Response::error('Admin email already registered', 409);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);
        $pdo->prepare(
            'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
        )->execute([$name, $email, $hash, 'staff_admin']);

        $adminId = (int) $pdo->lastInsertId();

        $config = require __DIR__ . '/../config/app.php';
        $token = JWT::encode([
            'sub' => $adminId,
            'role' => 'staff_admin',
            'type' => 'admin',
        ], $config['jwt_admin_ttl']);

        return [
            'token' => $token,
            'token_type' => 'Bearer',
            'role' => 'admin',
            'admin' => [
                'id' => $adminId,
                'name' => $name,
                'email' => $email,
                'role' => 'staff_admin',
            ],
        ];
    }

    public static function registerUser(array $input): array
    {
        $name = sanitizeString($input['name'] ?? '');
        $mobile = sanitizeString($input['mobile'] ?? '');
        $email = sanitizeString($input['email'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($name === '' || $mobile === '' || $email === '' || $password === '') {
            Response::error('Name, mobile, email and password are required', 422);
        }

        if (!validateEmail($email)) {
            Response::error('Invalid email address', 422);
        }

        if (!validateMobile($mobile)) {
            Response::error('Invalid mobile number. Use 10-digit Indian mobile', 422);
        }

        if (strlen($password) < 8) {
            Response::error('Password must be at least 8 characters', 422);
        }

        $pdo = Database::connection();

        $check = $pdo->prepare('SELECT id FROM users WHERE mobile = ? OR email = ? LIMIT 1');
        $check->execute([$mobile, $email]);

        if ($check->fetch()) {
            Response::error('Mobile or email already registered', 409);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);
        $referralCode = null;
        $referredBy = null;

        if (!empty($input['referral_code'])) {
            $refStmt = $pdo->prepare('SELECT id FROM users WHERE referral_code = ? LIMIT 1');
            $refStmt->execute([sanitizeString($input['referral_code'])]);
            $referrer = $refStmt->fetch();
            if ($referrer) {
                $referredBy = (int) $referrer['id'];
            }
        }

        $stmt = $pdo->prepare(
            'INSERT INTO users (name, mobile, email, password_hash, referred_by) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$name, $mobile, $email, $hash, $referredBy]);
        $userId = (int) $pdo->lastInsertId();

        $referralCode = generateReferralCode($userId);
        $pdo->prepare('UPDATE users SET referral_code = ? WHERE id = ?')->execute([$referralCode, $userId]);

        if ($referredBy) {
            $pdo->prepare('INSERT INTO referrals (referrer_id, referred_id, status) VALUES (?, ?, ?)')
                ->execute([$referredBy, $userId, 'pending']);
        }

        $payload = self::issueUserToken($userId);
        $payload['role'] = 'user';

        return $payload;
    }

    public static function loginUser(array $input): array
    {
        $identifier = sanitizeString($input['identifier'] ?? $input['mobile'] ?? $input['email'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($identifier === '' || $password === '') {
            Response::error('Identifier and password are required', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT id, password_hash, status FROM users WHERE mobile = ? OR email = ? LIMIT 1'
        );
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            Response::error('Invalid credentials', 401);
        }

        if ($user['status'] !== 'active') {
            Response::error('Account is not active', 403);
        }

        $payload = self::issueUserToken((int) $user['id']);
        $payload['role'] = 'user';

        return $payload;
    }

    public static function loginAdmin(array $input): array
    {
        $email = sanitizeString($input['email'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($email === '' || $password === '') {
            Response::error('Email and password are required', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id, password_hash, role, status, name FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            Response::error('Invalid admin credentials', 401);
        }

        if ($admin['status'] !== 'active') {
            Response::error('Admin account is inactive', 403);
        }

        $config = require __DIR__ . '/../config/app.php';
        $token = JWT::encode([
            'sub' => (int) $admin['id'],
            'role' => $admin['role'],
            'type' => 'admin',
        ], $config['jwt_admin_ttl']);

        return [
            'token' => $token,
            'token_type' => 'Bearer',
            'role' => 'admin',
            'admin' => [
                'id' => (int) $admin['id'],
                'name' => $admin['name'],
                'email' => $email,
                'role' => $admin['role'],
            ],
        ];
    }

    public static function issueUserToken(int $userId): array
    {
        $config = require __DIR__ . '/../config/app.php';
        $pdo = Database::connection();

        $stmt = $pdo->prepare(
            'SELECT id, name, mobile, email, referral_code, gold_grams, silver_grams, total_invested, created_at
             FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user) {
            Response::error('User not found', 404);
        }

        $token = JWT::encode([
            'sub' => $userId,
            'type' => 'user',
        ], $config['jwt_user_ttl']);

        return [
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'mobile' => $user['mobile'],
                'email' => $user['email'],
                'referral_code' => $user['referral_code'],
                'gold_grams' => $user['gold_grams'],
                'silver_grams' => $user['silver_grams'],
                'total_invested' => $user['total_invested'],
                'member_since' => $user['created_at'],
            ],
        ];
    }

    public static function requestPasswordReset(array $input): array
    {
        $identifier = sanitizeString($input['identifier'] ?? $input['mobile'] ?? $input['email'] ?? '');

        if ($identifier === '') {
            Response::error('Mobile or email is required', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id FROM users WHERE mobile = ? OR email = ? LIMIT 1');
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch();

        $otp = generateOtp();
        $expires = date('Y-m-d H:i:s', strtotime('+10 minutes'));

        if ($user) {
            $pdo->prepare(
                'INSERT INTO otp_tokens (identifier, otp_hash, purpose, expires_at) VALUES (?, ?, ?, ?)'
            )->execute([
                $identifier,
                password_hash($otp, PASSWORD_BCRYPT),
                'forgot_password',
                $expires,
            ]);
        }

        // Always return success to prevent user enumeration
        $response = ['message' => 'If the account exists, an OTP has been sent'];

        $config = require __DIR__ . '/../config/app.php';
        if ($config['debug'] && $user) {
            $response['debug_otp'] = $otp;
        }

        return $response;
    }

    public static function resetPasswordWithOtp(array $input): array
    {
        $identifier = sanitizeString($input['identifier'] ?? '');
        $otp = sanitizeString($input['otp'] ?? '');
        $password = (string) ($input['password'] ?? '');

        if ($identifier === '' || $otp === '' || $password === '') {
            Response::error('Identifier, OTP and new password are required', 422);
        }

        if (strlen($password) < 8) {
            Response::error('Password must be at least 8 characters', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT id, otp_hash, expires_at, used_at FROM otp_tokens
             WHERE identifier = ? AND purpose = ? ORDER BY id DESC LIMIT 1'
        );
        $stmt->execute([$identifier, 'forgot_password']);
        $record = $stmt->fetch();

        if (!$record || $record['used_at'] !== null || strtotime($record['expires_at']) < time()) {
            Response::error('Invalid or expired OTP', 400);
        }

        if (!password_verify($otp, $record['otp_hash'])) {
            Response::error('Invalid OTP', 400);
        }

        $userStmt = $pdo->prepare('SELECT id FROM users WHERE mobile = ? OR email = ? LIMIT 1');
        $userStmt->execute([$identifier, $identifier]);
        $user = $userStmt->fetch();

        if (!$user) {
            Response::error('User not found', 404);
        }

        $pdo->beginTransaction();
        try {
            $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
                ->execute([password_hash($password, PASSWORD_BCRYPT), $user['id']]);
            $pdo->prepare('UPDATE otp_tokens SET used_at = NOW() WHERE id = ?')
                ->execute([$record['id']]);
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        return ['message' => 'Password reset successful'];
    }
}
