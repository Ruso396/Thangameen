<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    Response::error(
        'This endpoint requires POST. Open /thangameen/admin/login.html in your browser, or use Postman with POST + JSON body: {"email":"admin@thangameen.com","password":"Admin@123"}',
        405
    );
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed. Use POST only.', 405);
}

try {
    $result = Auth::loginAdmin(getJsonInput());
    Response::success($result, 'Admin login successful');
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
