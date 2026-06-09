<?php

declare(strict_types=1);

/**
 * Run: php scripts/setup_admin.php admin@thangameen.com YourSecurePassword
 */

require_once __DIR__ . '/../includes/bootstrap.php';

$email = $argv[1] ?? 'admin@thangameen.com';
$password = $argv[2] ?? 'Admin@123';

if (strlen($password) < 8) {
    fwrite(STDERR, "Password must be at least 8 characters\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_BCRYPT);
$pdo = Database::connection();

$stmt = $pdo->prepare('UPDATE admins SET password_hash = ? WHERE email = ?');
$stmt->execute([$hash, $email]);

if ($stmt->rowCount() === 0) {
    $pdo->prepare('INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
        ->execute(['Super Admin', $email, $hash, 'super_admin']);
}

echo "Admin password updated for: {$email}\n";
