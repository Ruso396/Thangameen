<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_user.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $userId = getAuthUserId();
    $portfolio = PortfolioService::getPortfolio($userId);
    Response::success($portfolio);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
