<?php
/**
 * PAWS - Session Security, Authentication, RBAC & CSRF Guards
 */

declare(strict_types=1);

require_once __DIR__ . '/response.php';
require_once __DIR__ . '/db.php';

/**
 * Detect whether the current request arrived over HTTPS.
 */
function is_https_request(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') {
        return true;
    }
    return false;
}

/**
 * Start a hardened PHP session with HttpOnly, SameSite, and conditional Secure cookie flags.
 */
function start_secure_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $sessCfg = paws_config()['session'] ?? [];
    $sessionName = (string)($sessCfg['name'] ?? 'PAWS_SESSID');
    $lifetime = (int)($sessCfg['lifetime'] ?? 0);
    $samesite = (string)($sessCfg['samesite'] ?? 'Lax');

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');

    session_name($sessionName);
    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path'     => '/',
        'domain'   => '',
        'secure'   => is_https_request(),
        'httponly' => true,
        'samesite' => $samesite,
    ]);

    session_start();
}

/**
 * Retrieve or generate the session-bound CSRF token.
 */
function get_csrf_token(): string
{
    start_secure_session();
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Rotate the session-bound CSRF token (e.g. upon login).
 */
function rotate_csrf_token(): string
{
    start_secure_session();
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf_token'];
}

/**
 * Validate the X-CSRF-Token header (or fallback _csrf field) using constant-time comparison.
 */
function verify_csrf_token(?array $body = null): void
{
    start_secure_session();
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if ($provided === '' && is_array($body) && isset($body['_csrf']) && is_string($body['_csrf'])) {
        $provided = $body['_csrf'];
    }

    if (!is_string($sessionToken) || $sessionToken === '' || !is_string($provided) || $provided === '') {
        json_error('Missing or invalid CSRF token.', 403);
    }

    if (!hash_equals($sessionToken, $provided)) {
        json_error('CSRF token validation failed.', 403);
    }
}

/**
 * Destroy the current PHP session and clear its cookie cleanly.
 */
function destroy_secure_session(): void
{
    start_secure_session();
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            [
                'expires'  => time() - 42000,
                'path'     => $params['path'] ?: '/',
                'domain'   => $params['domain'] ?: '',
                'secure'   => (bool)$params['secure'],
                'httponly' => (bool)$params['httponly'],
                'samesite' => $params['samesite'] ?? 'Lax',
            ]
        );
    }

    session_destroy();
}

/**
 * Require an authenticated, active database user.
 * Re-verifies active status against MySQL so deactivated users are immediately blocked.
 */
function require_auth(): array
{
    start_secure_session();

    if (empty($_SESSION['user_id'])) {
        json_error('Authentication required.', 401);
    }

    $userId = (int)$_SESSION['user_id'];
    $conn = get_db();

    try {
        $stmt = $conn->prepare(
            'SELECT user_id, full_name, email, role, is_active FROM users WHERE user_id = ? LIMIT 1'
        );
        $stmt->bind_param('i', $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        $user = $result->fetch_assoc();
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Auth] Session check query failed: ' . $e->getMessage());
        json_error('Unable to verify session.', 500);
        exit;
    }

    if (!$user) {
        destroy_secure_session();
        json_error('Session expired or invalid.', 401);
    }

    if ((int)$user['is_active'] !== 1) {
        destroy_secure_session();
        json_error('Account is inactive. Contact an administrator.', 403);
    }

    return [
        'user_id'   => (int)$user['user_id'],
        'full_name' => (string)$user['full_name'],
        'email'     => (string)$user['email'],
        'role'      => (string)$user['role'],
    ];
}

/**
 * Enforce role-based access control (RBAC).
 */
function require_role(array $allowedRoles): array
{
    $user = require_auth();
    if (!in_array($user['role'], $allowedRoles, true)) {
        json_error('You do not have permission to perform this action.', 403);
    }
    return $user;
}
