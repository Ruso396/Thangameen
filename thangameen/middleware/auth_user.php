<?php

declare(strict_types=1);

function requireUserAuth(): array
{
    $token = bearerToken();

    if (!$token) {
        Response::error('Authorization token required. Please login again.', 401);
    }

    try {
        $payload = JWT::decode($token);
    } catch (Throwable) {
        Response::error('Invalid or expired token', 401);
    }

    if (($payload['type'] ?? '') !== 'user') {
        Response::error('Unauthorized', 403);
    }

    return $payload;
}

function getAuthUserId(): int
{
    $payload = requireUserAuth();

    return (int) ($payload['sub'] ?? 0);
}
