<?php

declare(strict_types=1);

require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../middleware/auth_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    requireAdminAuth();
    $pdo = Database::connection();
    $limit = min(30, max(1, (int) ($_GET['limit'] ?? 15)));

    $goldStmt = $pdo->prepare(
        'SELECT price_per_gram, created_at FROM gold_rates
         WHERE carat = ? ORDER BY id DESC LIMIT ?'
    );
    $goldStmt->bindValue(1, '24');
    $goldStmt->bindValue(2, $limit, PDO::PARAM_INT);
    $goldStmt->execute();
    $goldRows = $goldStmt->fetchAll();

    $silverStmt = $pdo->prepare(
        'SELECT price_per_gram, created_at FROM silver_rates ORDER BY id DESC LIMIT ?'
    );
    $silverStmt->bindValue(1, $limit, PDO::PARAM_INT);
    $silverStmt->execute();
    $silverRows = $silverStmt->fetchAll();

    Response::success([
        'gold' => AdminService::buildRateHistory($goldRows),
        'silver' => AdminService::buildRateHistory($silverRows),
    ]);
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
