<?php

declare(strict_types=1);

final class RateService
{
    public static function getLatestGoldRates(): array
    {
        $pdo = Database::connection();
        $rates = [];

        foreach (['18', '22', '24'] as $carat) {
            $stmt = $pdo->prepare(
                'SELECT carat, price_per_gram, created_at
                 FROM gold_rates WHERE carat = ? ORDER BY id DESC LIMIT 1'
            );
            $stmt->execute([$carat]);
            $row = $stmt->fetch();

            if ($row) {
                $rates[] = $row;
            }
        }

        return $rates;
    }

    public static function getLatestGoldRateByCarat(string $carat): ?array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT carat, price_per_gram, created_at
             FROM gold_rates WHERE carat = ? ORDER BY id DESC LIMIT 1'
        );
        $stmt->execute([$carat]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public static function getLatestSilverRate(): ?array
    {
        $pdo = Database::connection();
        $stmt = $pdo->query(
            'SELECT price_per_gram, created_at FROM silver_rates ORDER BY id DESC LIMIT 1'
        );
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public static function getGoldRateChangePercent(string $carat = '24'): ?string
    {
        if (!in_array($carat, ['18', '22', '24'], true)) {
            $carat = '24';
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT price_per_gram FROM gold_rates WHERE carat = ? ORDER BY id DESC LIMIT 2'
        );
        $stmt->execute([$carat]);
        $rows = $stmt->fetchAll();

        if (count($rows) < 2) {
            return null;
        }

        $current = (string) $rows[0]['price_per_gram'];
        $previous = (string) $rows[1]['price_per_gram'];

        if (bccomp($previous, '0', 8) !== 1) {
            return null;
        }

        $diff = bcsub($current, $previous, 8);

        return bcmul(bcdiv($diff, $previous, 8), '100', 2);
    }

    public static function getSilverRateChangePercent(): ?string
    {
        $pdo = Database::connection();
        $stmt = $pdo->query(
            'SELECT price_per_gram FROM silver_rates ORDER BY id DESC LIMIT 2'
        );
        $rows = $stmt->fetchAll();

        if (count($rows) < 2) {
            return null;
        }

        $current = (string) $rows[0]['price_per_gram'];
        $previous = (string) $rows[1]['price_per_gram'];

        if (bccomp($previous, '0', 8) !== 1) {
            return null;
        }

        $diff = bcsub($current, $previous, 8);

        return bcmul(bcdiv($diff, $previous, 8), '100', 2);
    }

    public static function updateGoldRates(array $rates, int $adminId): array
    {
        $pdo = Database::connection();
        $pdo->beginTransaction();

        try {
            foreach ($rates as $item) {
                $carat = (string) ($item['carat'] ?? '');
                $price = (string) ($item['price_per_gram'] ?? '');

                if (!in_array($carat, ['18', '22', '24'], true) || !is_numeric($price) || (float) $price <= 0) {
                    throw new InvalidArgumentException('Invalid gold rate data');
                }

                $pdo->prepare(
                    'INSERT INTO gold_rates (carat, price_per_gram, updated_by) VALUES (?, ?, ?)'
                )->execute([$carat, $price, $adminId]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        return self::getLatestGoldRates();
    }

    public static function updateSilverRate(string $pricePerGram, int $adminId): array
    {
        if (!is_numeric($pricePerGram) || (float) $pricePerGram <= 0) {
            throw new InvalidArgumentException('Invalid silver rate');
        }

        $pdo = Database::connection();
        $pdo->prepare(
            'INSERT INTO silver_rates (price_per_gram, updated_by) VALUES (?, ?)'
        )->execute([$pricePerGram, $adminId]);

        return self::getLatestSilverRate() ?? [];
    }
}
