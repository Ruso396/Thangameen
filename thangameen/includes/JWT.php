<?php

declare(strict_types=1);

final class JWT
{
    public static function encode(array $payload, int $ttlSeconds): string
    {
        $config = require __DIR__ . '/../config/app.php';
        $header = self::base64UrlEncode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $now = time();

        $payload = array_merge($payload, [
            'iss' => $config['jwt_issuer'],
            'iat' => $now,
            'exp' => $now + $ttlSeconds,
        ]);

        $body = self::base64UrlEncode(json_encode($payload));
        $signature = self::base64UrlEncode(
            hash_hmac('sha256', "{$header}.{$body}", $config['jwt_secret'], true)
        );

        return "{$header}.{$body}.{$signature}";
    }

    public static function decode(string $token): array
    {
        $config = require __DIR__ . '/../config/app.php';
        $parts = explode('.', $token);

        if (count($parts) !== 3) {
            throw new RuntimeException('Invalid token format');
        }

        [$header, $body, $signature] = $parts;
        $expected = self::base64UrlEncode(
            hash_hmac('sha256', "{$header}.{$body}", $config['jwt_secret'], true)
        );

        if (!hash_equals($expected, $signature)) {
            throw new RuntimeException('Invalid token signature');
        }

        $payload = json_decode(self::base64UrlDecode($body), true);

        if (!is_array($payload)) {
            throw new RuntimeException('Invalid token payload');
        }

        if (($payload['exp'] ?? 0) < time()) {
            throw new RuntimeException('Token expired');
        }

        return $payload;
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }

        return base64_decode(strtr($data, '-_', '+/'), true) ?: '';
    }
}
