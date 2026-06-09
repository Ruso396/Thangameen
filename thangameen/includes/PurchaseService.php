<?php

declare(strict_types=1);

final class PurchaseService
{
    public static function buyGold(int $userId, array $input): array
    {
        $amount = (string) ($input['amount'] ?? '');
        $carat = sanitizeString($input['carat'] ?? '');
        $config = require __DIR__ . '/../config/app.php';

        if ($carat === '') {
            $carat = $config['default_gold_carat'];
        }

        if (!is_numeric($amount) || (float) $amount <= 0) {
            Response::error('Valid amount is required', 422);
        }

        if (!in_array($carat, ['18', '22', '24'], true)) {
            Response::error('Invalid gold carat. Use 18, 22 or 24', 422);
        }

        $rateRow = RateService::getLatestGoldRateByCarat($carat);

        if (!$rateRow) {
            Response::error('Gold rate not available for selected carat', 503);
        }

        $rate = $rateRow['price_per_gram'];
        $grams = gramsFromAmount((float) $amount, (float) $rate);

        return self::recordPurchase($userId, 'gold', $amount, $rate, $grams, $carat);
    }

    public static function buySilver(int $userId, array $input): array
    {
        $amount = (string) ($input['amount'] ?? '');

        if (!is_numeric($amount) || (float) $amount <= 0) {
            Response::error('Valid amount is required', 422);
        }

        $rateRow = RateService::getLatestSilverRate();

        if (!$rateRow) {
            Response::error('Silver rate not available', 503);
        }

        $rate = $rateRow['price_per_gram'];
        $grams = gramsFromAmount((float) $amount, (float) $rate);

        return self::recordPurchase($userId, 'silver', $amount, $rate, $grams, null);
    }

    private static function recordPurchase(
        int $userId,
        string $type,
        string $amount,
        string $rate,
        string $grams,
        ?string $carat
    ): array {
        $pdo = Database::connection();
        $pdo->beginTransaction();
        $transactionId = 0;
        $createdAt = date('Y-m-d H:i:s');

        try {
            $pdo->prepare(
                'INSERT INTO transactions (user_id, type, amount, rate, grams, carat, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            )->execute([$userId, $type, $amount, $rate, $grams, $carat, 'completed']);

            $transactionId = (int) $pdo->lastInsertId();

            $createdStmt = $pdo->prepare('SELECT created_at FROM transactions WHERE id = ?');
            $createdStmt->execute([$transactionId]);
            $createdAt = $createdStmt->fetchColumn() ?: date('Y-m-d H:i:s');

            if ($type === 'gold') {
                $pdo->prepare(
                    'UPDATE users SET gold_grams = gold_grams + ?, total_invested = total_invested + ? WHERE id = ?'
                )->execute([$grams, $amount, $userId]);
            } else {
                $pdo->prepare(
                    'UPDATE users SET silver_grams = silver_grams + ?, total_invested = total_invested + ? WHERE id = ?'
                )->execute([$grams, $amount, $userId]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        $userStmt = $pdo->prepare(
            'SELECT gold_grams, silver_grams, total_invested FROM users WHERE id = ?'
        );
        $userStmt->execute([$userId]);
        $holdings = $userStmt->fetch();

        return [
            'transaction_id' => $transactionId,
            'type' => $type,
            'amount' => $amount,
            'rate' => $rate,
            'rate_used' => $rate,
            'grams' => $grams,
            'grams_display' => formatGramsDisplay($grams),
            'carat' => $carat,
            'status' => 'completed',
            'created_at' => $createdAt,
            'holdings' => $holdings,
        ];
    }

    public static function getHistory(int $userId, string $type, int $limit = 50, int $offset = 0): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT id, type, amount, rate, grams, carat, status, created_at
             FROM transactions
             WHERE user_id = ? AND type = ?
             ORDER BY id DESC
             LIMIT ? OFFSET ?'
        );
        $stmt->bindValue(1, $userId, PDO::PARAM_INT);
        $stmt->bindValue(2, $type, PDO::PARAM_STR);
        $stmt->bindValue(3, $limit, PDO::PARAM_INT);
        $stmt->bindValue(4, $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }
}
