<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

$input = getJsonInput();
$action = sanitizeString($input['action'] ?? 'request');

try {
    if ($action === 'reset') {
        $result = Auth::resetPasswordWithOtp($input);
        Response::success($result, 'Password updated');
    }

    $result = Auth::requestPasswordReset($input);
    Response::success($result);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
