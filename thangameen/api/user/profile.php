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

    Response::success([
        'name' => $portfolio['user']['name'],
        'email' => $portfolio['user']['email'],
        'mobile' => $portfolio['user']['mobile'],
        'member_since' => $portfolio['user']['member_since'],
        'total_investment' => $portfolio['total_invested'],
        'gold_grams' => $portfolio['gold_grams'],
        'silver_grams' => $portfolio['silver_grams'],
        'current_value' => $portfolio['current_value'],
        'profit_loss' => $portfolio['profit_loss'],
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
