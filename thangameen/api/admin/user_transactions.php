<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    requireAdminAuth();
    $userId = (int) ($_GET['user_id'] ?? 0);

    if ($userId <= 0) {
        Response::error('user_id is required', 422);
    }

    $limit = min(100, max(1, (int) ($_GET['limit'] ?? 50)));
    $transactions = AdminService::getUserTransactions($userId, $limit);
    Response::success(['transactions' => $transactions]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
