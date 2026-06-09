<?php

declare(strict_types=1);

final class PortfolioService
{
    public static function getWallet(int $userId): array
    {
        $portfolio = self::getPortfolio($userId);

        return [
            'total_gold_grams' => $portfolio['gold_grams'],
            'total_silver_grams' => $portfolio['silver_grams'],
            'total_invested' => $portfolio['total_invested'],
            'current_portfolio_value' => $portfolio['current_value'],
            'profit_loss' => $portfolio['profit_loss'],
            'profit_loss_percent' => $portfolio['profit_loss_percent'],
            'breakdown' => $portfolio['breakdown'],
        ];
    }

    public static function getPortfolio(int $userId): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT id, name, email, mobile, gold_grams, silver_grams, total_invested, created_at
             FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user) {
            Response::error('User not found', 404);
        }

        $config = require __DIR__ . '/../config/app.php';
        $defaultCarat = $config['default_gold_carat'];

        $goldRate = RateService::getLatestGoldRateByCarat($defaultCarat);
        $silverRate = RateService::getLatestSilverRate();

        $goldRateValue = $goldRate ? (string) $goldRate['price_per_gram'] : '0';
        $silverRateValue = $silverRate ? (string) $silverRate['price_per_gram'] : '0';

        $goldGrams = (string) $user['gold_grams'];
        $silverGrams = (string) $user['silver_grams'];
        $totalInvested = (string) $user['total_invested'];

        $goldValue = bcmul($goldGrams, $goldRateValue, 8);
        $silverValue = bcmul($silverGrams, $silverRateValue, 8);
        $currentValue = bcadd($goldValue, $silverValue, 8);
        $profitLoss = bcsub($currentValue, $totalInvested, 8);

        $profitLossPercent = '0';
        if (bccomp($totalInvested, '0', 8) === 1) {
            $profitLossPercent = bcmul(bcdiv($profitLoss, $totalInvested, 8), '100', 2);
        }

        return [
            'user' => [
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'mobile' => $user['mobile'],
                'member_since' => $user['created_at'],
            ],
            'gold_grams' => $goldGrams,
            'silver_grams' => $silverGrams,
            'total_invested' => $totalInvested,
            'current_value' => $currentValue,
            'profit_loss' => $profitLoss,
            'profit_loss_percent' => $profitLossPercent,
            'rates_used' => [
                'gold_carat' => $defaultCarat,
                'gold_rate_per_gram' => $goldRateValue,
                'silver_rate_per_gram' => $silverRateValue,
            ],
            'breakdown' => [
                'gold_value' => $goldValue,
                'silver_value' => $silverValue,
            ],
        ];
    }

    public static function calculateGrams(string $type, string $amount, ?string $carat = null): array
    {
        if (!is_numeric($amount) || (float) $amount <= 0) {
            Response::error('Valid amount is required', 422);
        }

        if ($type === 'gold') {
            $config = require __DIR__ . '/../config/app.php';
            $carat = $carat ?: $config['default_gold_carat'];
            $rateRow = RateService::getLatestGoldRateByCarat($carat);

            if (!$rateRow) {
                Response::error('Gold rate unavailable', 503);
            }

            $rate = (string) $rateRow['price_per_gram'];
            $grams = gramsFromAmount((float) $amount, (float) $rate);

            return [
                'type' => 'gold',
                'amount' => $amount,
                'rate' => $rate,
                'carat' => $carat,
                'grams' => $grams,
                'grams_display' => formatGramsDisplay($grams),
                'label' => 'You Will Receive',
            ];
        }

        $rateRow = RateService::getLatestSilverRate();

        if (!$rateRow) {
            Response::error('Silver rate unavailable', 503);
        }

        $rate = (string) $rateRow['price_per_gram'];
        $grams = gramsFromAmount((float) $amount, (float) $rate);

        return [
            'type' => 'silver',
            'amount' => $amount,
            'rate' => $rate,
            'grams' => $grams,
            'grams_display' => formatGramsDisplay($grams),
            'label' => 'You Will Receive',
        ];
    }
}
