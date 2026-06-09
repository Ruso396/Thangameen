<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = getJsonInput();
    $amount = (string) ($input['amount'] ?? '');

    $result = PortfolioService::calculateGrams('silver', $amount);
    Response::success($result);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
