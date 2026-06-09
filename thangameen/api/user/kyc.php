<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_user.php';

$config = require __DIR__ . '/../../config/app.php';
$method = $_SERVER['REQUEST_METHOD'];

try {
    $userId = getAuthUserId();
    $pdo = Database::connection();

    if ($method === 'GET') {
        $stmt = $pdo->prepare('SELECT * FROM kyc_documents WHERE user_id = ? LIMIT 1');
        $stmt->execute([$userId]);
        Response::success(['kyc' => $stmt->fetch() ?: null]);
    }

    if ($method === 'POST') {
        if (!is_dir($config['upload_path'])) {
            mkdir($config['upload_path'] . '/kyc', 0775, true);
        }

        $aadhaarPath = null;
        $panPath = null;

        if (!empty($_FILES['aadhaar']['tmp_name'])) {
            $ext = pathinfo($_FILES['aadhaar']['name'], PATHINFO_EXTENSION);
            $aadhaarPath = 'uploads/kyc/' . $userId . '_aadhaar_' . time() . '.' . $ext;
            move_uploaded_file($_FILES['aadhaar']['tmp_name'], __DIR__ . '/../../' . $aadhaarPath);
        }

        if (!empty($_FILES['pan']['tmp_name'])) {
            $ext = pathinfo($_FILES['pan']['name'], PATHINFO_EXTENSION);
            $panPath = 'uploads/kyc/' . $userId . '_pan_' . time() . '.' . $ext;
            move_uploaded_file($_FILES['pan']['tmp_name'], __DIR__ . '/../../' . $panPath);
        }

        $pdo->prepare(
            'INSERT INTO kyc_documents (user_id, aadhaar_path, pan_path, status)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
             aadhaar_path = COALESCE(VALUES(aadhaar_path), aadhaar_path),
             pan_path = COALESCE(VALUES(pan_path), pan_path),
             status = "submitted",
             updated_at = NOW()'
        )->execute([$userId, $aadhaarPath, $panPath, 'submitted']);

        $pdo->prepare('UPDATE users SET kyc_status = ? WHERE id = ?')->execute(['submitted', $userId]);

        Response::success(null, 'KYC documents submitted', 201);
    }

    Response::error('Method not allowed', 405);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
