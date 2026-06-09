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
    $offset = max(0, (int) ($_GET['offset'] ?? 0));

    $history = PurchaseService::getHistory($userId, 'silver', $limit, $offset);
    Response::success(['transactions' => $history]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
