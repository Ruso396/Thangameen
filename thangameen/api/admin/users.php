<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

requireAdminAuth();

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        $limit = min(200, max(1, (int) ($_GET['limit'] ?? 50)));
        $offset = max(0, (int) ($_GET['offset'] ?? 0));
        $users = AdminService::getUsers($limit, $offset);
        Response::success(['users' => $users]);
    }

    if ($method === 'PATCH' || $method === 'POST') {
        $input = getJsonInput();
        $userId = (int) ($input['user_id'] ?? 0);
        $status = sanitizeString($input['status'] ?? '');

        if ($userId <= 0 || $status === '') {
            Response::error('user_id and status are required', 422);
        }

        AdminService::updateUserStatus($userId, $status);
        Response::success(null, 'User status updated');
    }

    Response::error('Method not allowed', 405);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
