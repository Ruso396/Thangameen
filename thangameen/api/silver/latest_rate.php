<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $rate = RateService::getLatestSilverRate();

    if (!$rate) {
        Response::success([
            'available' => false,
            'rate' => null,
        ], 'No silver rate available');
    }

    Response::success([
        'available' => true,
        'price_per_gram' => $rate['price_per_gram'],
        'purity_label' => 'Silver • 999',
        'change_percent' => RateService::getSilverRateChangePercent(),
        'updated_at' => $rate['created_at'],
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
