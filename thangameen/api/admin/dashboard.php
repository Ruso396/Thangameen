<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    requireAdminAuth();
    $dashboard = AdminService::getDashboard();
    Response::success($dashboard);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
