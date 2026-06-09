<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $adminId = getAuthAdminId();
    $result = AdminService::sendNotification(getJsonInput(), $adminId);
    Response::success($result, 'Notification sent');
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
