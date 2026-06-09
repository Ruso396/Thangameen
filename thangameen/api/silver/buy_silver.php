<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_user.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $userId = getAuthUserId();
    $result = PurchaseService::buySilver($userId, getJsonInput());
    Response::success($result, 'Silver purchased successfully', 201);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
