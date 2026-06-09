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

    $stmt = $pdo->query(
        'SELECT t.id, u.name, u.mobile, t.type, t.amount, t.rate, t.grams, t.carat, t.created_at
         FROM transactions t
         INNER JOIN users u ON u.id = t.user_id
         ORDER BY t.id DESC'
    );

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=transactions_export.csv');

    $out = fopen('php://output', 'w');
    fputcsv($out, ['ID', 'User', 'Mobile', 'Type', 'Amount', 'Rate', 'Grams', 'Carat', 'Date']);

    while ($row = $stmt->fetch()) {
        fputcsv($out, [
            $row['id'],
            $row['name'],
            $row['mobile'],
            $row['type'],
            $row['amount'],
            $row['rate'],
            $row['grams'],
            $row['carat'],
            $row['created_at'],
        ]);
    }

    fclose($out);
    exit;
} catch (Throwable $e) {
    Response::error($e->getMessage(), 500);
}
