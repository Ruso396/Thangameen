<?php

declare(strict_types=1);

function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);

    return is_array($data) ? $data : [];
}

function sanitizeString(?string $value): string
{
    return trim((string) $value);
}

function validateEmail(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function validateMobile(string $mobile): bool
{
    return (bool) preg_match('/^[6-9]\d{9}$/', $mobile);
}

function gramsFromAmount(float $amount, float $rate): string
{
    if ($rate <= 0) {
        throw new InvalidArgumentException('Rate must be greater than zero');
    }

    return bcdiv((string) $amount, (string) $rate, 8);
}

function formatGramsDisplay(string $grams): string
{
    return rtrim(rtrim($grams, '0'), '.');
}

function generateReferralCode(int $userId): string
{
    return 'TM' . strtoupper(base_convert((string) $userId, 10, 36)) . random_int(100, 999);
}

function generateOtp(): string
{
    return (string) random_int(100000, 999999);
}

function bearerToken(): ?string
{
    // Fallback for Apache / XAMPP (Authorization header often not passed to PHP)
    if (!empty($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        return trim((string) $_SERVER['HTTP_X_AUTH_TOKEN']);
    }

    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($header === '' && function_exists('apache_request_headers')) {
        $apacheHeaders = apache_request_headers();
        if (isset($apacheHeaders['Authorization'])) {
            $header = $apacheHeaders['Authorization'];
        } elseif (isset($apacheHeaders['authorization'])) {
            $header = $apacheHeaders['authorization'];
        }
    }

    if ($header === '' && function_exists('getallheaders')) {
        $allHeaders = getallheaders();
        if (is_array($allHeaders)) {
            foreach ($allHeaders as $name => $value) {
                if (strtolower((string) $name) === 'authorization') {
                    $header = (string) $value;
                    break;
                }
            }
        }
    }

    if (preg_match('/Bearer\s+(.+)$/i', $header, $matches)) {
        return trim($matches[1]);
    }

    return null;
}
