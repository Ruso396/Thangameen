<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $result = Auth::login(getJsonInput());
    Response::success($result, 'Login successful');
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
