<?php

declare(strict_types=1);

return [
    'app_name' => 'ThangaMeen',
    'env' => getenv('APP_ENV') ?: 'development',
    'debug' => (getenv('APP_DEBUG') ?: 'true') === 'true',
    'base_url' => getenv('APP_BASE_URL') ?: 'http://192.168.1.17/thangameen',
    'timezone' => 'Asia/Kolkata',
    'jwt_secret' => getenv('JWT_SECRET') ?: 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_KEY_IN_PRODUCTION',
    'jwt_issuer' => 'thangameen-api',
    'jwt_user_ttl' => 60 * 60 * 24 * 7,      // 7 days
    'jwt_admin_ttl' => 60 * 60 * 8,           // 8 hours
    'otp_expiry_minutes' => 10,
    'default_gold_carat' => '24',
    'upload_path' => __DIR__ . '/../uploads',
    'allowed_origins' => ['*'],
];
