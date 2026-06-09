<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_user.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $userId = getAuthUserId();
    $limit = min(100, max(1, (int) ($_GET['limit'] ?? 50)));

    $pdo = Database::connection();
    $stmt = $pdo->prepare(
        'SELECT id, type, amount, rate, grams, carat, status, created_at
         FROM transactions
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT ?'
    );
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->bindValue(2, $limit, PDO::PARAM_INT);
    $stmt->execute();

    Response::success(['transactions' => $stmt->fetchAll()]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
