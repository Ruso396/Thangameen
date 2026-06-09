<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

echo json_encode([
    'app' => 'ThangaMeen API',
    'version' => '1.0.0',
    'status' => 'online',
    'documentation' => '/thangameen/README.md',
], JSON_PRETTY_PRINT);
