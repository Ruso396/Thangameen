<?php

declare(strict_types=1);

$configApp = require __DIR__ . '/../config/app.php';
$configDb = require __DIR__ . '/../config/database.php';

date_default_timezone_set($configApp['timezone']);

require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Response.php';
require_once __DIR__ . '/JWT.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/Auth.php';
require_once __DIR__ . '/RateService.php';
require_once __DIR__ . '/PurchaseService.php';
require_once __DIR__ . '/PortfolioService.php';
require_once __DIR__ . '/AdminService.php';

if (PHP_SAPI !== 'cli') {
    require_once __DIR__ . '/../middleware/cors.php';
}
