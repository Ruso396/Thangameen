<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $rates = RateService::getLatestGoldRates();
    $config = require __DIR__ . '/../../config/app.php';

    Response::success([
        'rates' => $rates,
        'default_carat' => $config['default_gold_carat'],
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
