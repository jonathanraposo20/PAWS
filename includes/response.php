<?php
/**
 * PAWS - Standardized JSON Response & Error Handling Helpers
 */

declare(strict_types=1);

/**
 * Send a JSON response and terminate execution.
 */
function send_json(int $statusCode, array $payload): void
{
    if (!headers_sent()) {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Send a standardized success JSON response.
 */
function json_success($data = null, string $message = 'OK', int $statusCode = 200): void
{
    send_json($statusCode, [
        'success' => true,
        'message' => $message,
        'data'    => $data,
    ]);
}

/**
 * Send a standardized error JSON response without exposing internals.
 */
function json_error(string $message, int $statusCode = 400, array $errors = []): void
{
    $payload = [
        'success' => false,
        'message' => $message,
    ];
    if (!empty($errors)) {
        $payload['errors'] = $errors;
    }
    send_json($statusCode, $payload);
}

/**
 * Parse and validate a JSON request body.
 */
function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        json_error('Invalid JSON request body.', 400);
    }

    return $decoded;
}

/**
 * Enforce expected HTTP method(s).
 */
function require_method(string ...$allowedMethods): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($method, $allowedMethods, true)) {
        if (!headers_sent()) {
            header('Allow: ' . implode(', ', $allowedMethods));
        }
        json_error('Method not allowed.', 405);
    }
    return $method;
}
