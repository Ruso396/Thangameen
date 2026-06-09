<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $rate = RateService::getLatestSilverRate();
    Response::success([
        'rate' => $rate,
        'change_percent' => RateService::getSilverRateChangePercent(),
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
