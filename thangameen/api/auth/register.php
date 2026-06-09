<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $result = Auth::register(getJsonInput());
    Response::success($result, 'Registration successful', 201);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
