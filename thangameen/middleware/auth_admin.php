<?php

declare(strict_types=1);

function requireAdminAuth(): array
{
    $token = bearerToken();

    if (!$token) {
        Response::error('Admin authorization required. Token missing — restart Apache after .htaccess update.', 401);
    }

    try {
        $payload = JWT::decode($token);
    } catch (Throwable) {
        Response::error('Invalid or expired admin token', 401);
    }

    if (($payload['type'] ?? '') !== 'admin') {
        Response::error('Admin access only', 403);
    }

    return $payload;
}

function getAuthAdminId(): int
{
    $payload = requireAdminAuth();

    return (int) ($payload['sub'] ?? 0);
}
