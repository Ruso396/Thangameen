<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_user.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $userId = getAuthUserId();
    $pdo = Database::connection();

    $stmt = $pdo->prepare(
        'SELECT n.id, n.title, n.message, n.type, n.created_at, un.is_read
         FROM user_notifications un
         INNER JOIN notifications n ON n.id = un.notification_id
         WHERE un.user_id = ?
         ORDER BY n.id DESC
         LIMIT 50'
    );
    $stmt->execute([$userId]);

    Response::success(['notifications' => $stmt->fetchAll()]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
