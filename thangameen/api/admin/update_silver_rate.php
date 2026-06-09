<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $adminId = getAuthAdminId();
    $input = getJsonInput();
    $price = (string) ($input['price_per_gram'] ?? '');

    if ($price === '') {
        Response::error('price_per_gram is required', 422);
    }

    $updated = RateService::updateSilverRate($price, $adminId);
    Response::success(['rate' => $updated], 'Silver rate updated');
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
