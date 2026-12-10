<?php
/**
 * PAWS - User Login Endpoint
 * POST /api/auth/login.php
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/response.php';
require_once __DIR__ . '/../../includes/db.php';
require_once __DIR__ . '/../../includes/auth_guard.php';

require_method('POST');
$body = read_json_body();

// @todo Production Security: Implement persistent login-attempt rate limiting / throttling
// (e.g., MySQL-backed failed_logins table or web-server/reverse-proxy rate limit) before deployment.
$rawEmail = $body['email'] ?? ($body['username'] ?? null);
$rawPassword = $body['password'] ?? null;

$errors = [];
if (!is_string($rawEmail)) {
    $errors['email'] = 'Email address must be a valid string.';
} else {
    $email = trim($rawEmail);
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'A valid email address is required.';
    }
}

if (!is_string($rawPassword) || $rawPassword === '') {
    $errors['password'] = 'Password must be a non-empty string.';
}

if (!empty($errors)) {
    json_error('Please enter valid login credentials.', 422, $errors);
}

$password = $rawPassword;
$conn = get_db();

try {
    $stmt = $conn->prepare(
        'SELECT user_id, full_name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1'
    );
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    $stmt->close();
} catch (mysqli_sql_exception $e) {
    error_log('[PAWS Login] Query error: ' . $e->getMessage());
    json_error('Authentication service error.', 500);
    exit;
}

if (!$user || !password_verify($password, (string)$user['password_hash'])) {
    json_error('Invalid email or password.', 401);
}

if ((int)$user['is_active'] !== 1) {
    error_log('[PAWS Login] Inactive account login attempt for user_id=' . (int)$user['user_id']);
    json_error('Invalid email or password.', 401);
}

start_secure_session();
session_regenerate_id(true);

$_SESSION['user_id']   = (int)$user['user_id'];
$_SESSION['full_name'] = (string)$user['full_name'];
$_SESSION['email']     = (string)$user['email'];
$_SESSION['role']      = (string)$user['role'];

$csrfToken = rotate_csrf_token();

// Update last_login_at timestamp (non-fatal if fails)
try {
    $uid = (int)$user['user_id'];
    $upd = $conn->prepare('UPDATE users SET last_login_at = NOW() WHERE user_id = ?');
    $upd->bind_param('i', $uid);
    $upd->execute();
    $upd->close();
} catch (mysqli_sql_exception $e) {
    error_log('[PAWS Login] Failed to update last_login_at: ' . $e->getMessage());
}

json_success([
    'user' => [
        'user_id'   => (int)$user['user_id'],
        'full_name' => (string)$user['full_name'],
        'email'     => (string)$user['email'],
        'role'      => (string)$user['role'],
    ],
    'csrf_token' => $csrfToken,
], 'Login successful.', 200);
