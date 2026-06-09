<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $carat = sanitizeString($_GET['carat'] ?? '24');
    if (!in_array($carat, ['18', '22', '24'], true)) {
        $carat = '24';
    }

    $rate = RateService::getLatestGoldRateByCarat($carat);

    if (!$rate) {
        Response::success([
            'available' => false,
            'carat' => $carat,
            'rate' => null,
        ], 'No gold rate available');
    }

    Response::success([
        'available' => true,
        'carat' => $rate['carat'],
        'price_per_gram' => $rate['price_per_gram'],
        'purity_label' => $carat . 'K • 999.9',
        'change_percent' => RateService::getGoldRateChangePercent($carat),
        'updated_at' => $rate['created_at'],
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
