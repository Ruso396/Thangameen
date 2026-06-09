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
    $rates = $input['rates'] ?? [];

    if (!is_array($rates) || count($rates) === 0) {
        Response::error('rates array is required. Example: [{"carat":"22","price_per_gram":14500}]', 422);
    }

    $updated = RateService::updateGoldRates($rates, $adminId);
    Response::success(['rates' => $updated], 'Gold rates updated');
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
