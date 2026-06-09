<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    requireAdminAuth();
    $limit = min(500, max(1, (int) ($_GET['limit'] ?? 100)));
    $offset = max(0, (int) ($_GET['offset'] ?? 0));

    $transactions = AdminService::getAllTransactions($limit, $offset);
    Response::success(['transactions' => $transactions]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
