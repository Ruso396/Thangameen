<?php

declare(strict_types=1);

final class AdminService
{
    public static function getDashboard(): array
    {
        $pdo = Database::connection();

        $totalUsers = (int) $pdo->query('SELECT COUNT(*) FROM users WHERE status = "active"')->fetchColumn();

        $goldPurchased = $pdo->query(
            "SELECT COALESCE(SUM(grams), 0) FROM transactions WHERE type = 'gold'"
        )->fetchColumn();

        $silverPurchased = $pdo->query(
            "SELECT COALESCE(SUM(grams), 0) FROM transactions WHERE type = 'silver'"
        )->fetchColumn();

        $totalRevenue = $pdo->query(
            'SELECT COALESCE(SUM(amount), 0) FROM transactions'
        )->fetchColumn();

        $totalTransactions = (int) $pdo->query('SELECT COUNT(*) FROM transactions')->fetchColumn();

        $goldRates = RateService::getLatestGoldRates();
        $silverRate = RateService::getLatestSilverRate();

        $todayPurchases = $pdo->query(
            "SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS amount
             FROM transactions WHERE DATE(created_at) = CURDATE()"
        )->fetch();

        $todayGoldSold = $pdo->query(
            "SELECT COALESCE(SUM(grams), 0) FROM transactions
             WHERE type = 'gold' AND DATE(created_at) = CURDATE()"
        )->fetchColumn();

        $todaySilverSold = $pdo->query(
            "SELECT COALESCE(SUM(grams), 0) FROM transactions
             WHERE type = 'silver' AND DATE(created_at) = CURDATE()"
        )->fetchColumn();

        $recentStmt = $pdo->query(
            'SELECT t.id, t.user_id, u.name AS user_name, u.mobile AS user_mobile,
                    t.type, t.amount, t.rate, t.grams, t.carat, t.status, t.created_at
             FROM transactions t
             INNER JOIN users u ON u.id = t.user_id
             ORDER BY t.id DESC LIMIT 5'
        );
        $recentOrders = $recentStmt->fetchAll();

        return [
            'total_users' => $totalUsers,
            'total_gold_purchased_grams' => $goldPurchased,
            'total_silver_purchased_grams' => $silverPurchased,
            'total_revenue' => $totalRevenue,
            'total_transactions' => $totalTransactions,
            'today_gold_rates' => $goldRates,
            'today_silver_rate' => $silverRate,
            'today_purchases' => $todayPurchases,
            'today_gold_sold_grams' => $todayGoldSold,
            'today_silver_sold_grams' => $todaySilverSold,
            'recent_orders' => $recentOrders,
        ];
    }

    public static function getUsers(int $limit = 50, int $offset = 0): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT id, name, mobile, email, gold_grams, silver_grams, total_invested, status, created_at
             FROM users ORDER BY id DESC LIMIT ? OFFSET ?'
        );
        $stmt->bindValue(1, $limit, PDO::PARAM_INT);
        $stmt->bindValue(2, $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public static function getAllTransactions(int $limit = 100, int $offset = 0): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT t.id, t.user_id, u.name AS user_name, u.mobile AS user_mobile, u.email AS user_email,
                    t.type, t.amount, t.rate, t.grams, t.carat, t.status, t.created_at
             FROM transactions t
             INNER JOIN users u ON u.id = t.user_id
             ORDER BY t.id DESC LIMIT ? OFFSET ?'
        );
        $stmt->bindValue(1, $limit, PDO::PARAM_INT);
        $stmt->bindValue(2, $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public static function getReports(string $period = 'daily'): array
    {
        $pdo = Database::connection();
        $groupFormat = match ($period) {
            'weekly' => '%x-%v',
            'monthly' => '%Y-%m',
            default => '%Y-%m-%d',
        };

        $stmt = $pdo->prepare(
            "SELECT DATE_FORMAT(created_at, ?) AS period,
                    COUNT(*) AS transaction_count,
                    COALESCE(SUM(amount), 0) AS total_amount,
                    COALESCE(SUM(CASE WHEN type = 'gold' THEN grams ELSE 0 END), 0) AS gold_grams,
                    COALESCE(SUM(CASE WHEN type = 'silver' THEN grams ELSE 0 END), 0) AS silver_grams
             FROM transactions
             GROUP BY period
             ORDER BY period DESC
             LIMIT 30"
        );
        $stmt->execute([$groupFormat]);
        $purchases = $stmt->fetchAll();

        $topInvestors = $pdo->query(
            'SELECT id, name, mobile, total_invested, gold_grams, silver_grams
             FROM users ORDER BY total_invested DESC LIMIT 10'
        )->fetchAll();

        return [
            'period' => $period,
            'purchases' => $purchases,
            'top_investors' => $topInvestors,
        ];
    }

    public static function sendNotification(array $input, int $adminId): array
    {
        $title = sanitizeString($input['title'] ?? '');
        $message = sanitizeString($input['message'] ?? '');
        $type = sanitizeString($input['type'] ?? 'general');

        if ($title === '' || $message === '') {
            Response::error('Title and message are required', 422);
        }

        $allowed = ['gold_rate', 'silver_rate', 'offer', 'announcement', 'general'];
        if (!in_array($type, $allowed, true)) {
            $type = 'general';
        }

        $pdo = Database::connection();
        $pdo->beginTransaction();

        try {
            $pdo->prepare(
                'INSERT INTO notifications (title, message, type, sent_by) VALUES (?, ?, ?, ?)'
            )->execute([$title, $message, $type, $adminId]);

            $notificationId = (int) $pdo->lastInsertId();

            $users = $pdo->query('SELECT id FROM users WHERE status = "active"')->fetchAll();

            $insert = $pdo->prepare(
                'INSERT INTO user_notifications (user_id, notification_id) VALUES (?, ?)'
            );

            foreach ($users as $user) {
                $insert->execute([(int) $user['id'], $notificationId]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        return ['notification_id' => $notificationId, 'recipients' => count($users)];
    }

    public static function buildRateHistory(array $rows): array
    {
        $history = [];
        $count = count($rows);

        for ($i = 0; $i < $count - 1; $i++) {
            $history[] = [
                'previous_rate' => (string) $rows[$i + 1]['price_per_gram'],
                'new_rate' => (string) $rows[$i]['price_per_gram'],
                'created_at' => $rows[$i]['created_at'],
            ];
        }

        return $history;
    }

    public static function getUserTransactions(int $userId, int $limit = 50): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT t.id, t.type, t.amount, t.rate, t.grams, t.carat, t.status, t.created_at
             FROM transactions t
             WHERE t.user_id = ?
             ORDER BY t.id DESC LIMIT ?'
        );
        $stmt->bindValue(1, $userId, PDO::PARAM_INT);
        $stmt->bindValue(2, $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public static function updateUserStatus(int $userId, string $status): void
    {
        if (!in_array($status, ['active', 'suspended', 'deleted'], true)) {
            Response::error('Invalid status', 422);
        }

        $pdo = Database::connection();
        $pdo->prepare('UPDATE users SET status = ? WHERE id = ?')->execute([$status, $userId]);
    }
}
