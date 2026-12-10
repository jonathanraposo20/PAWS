<?php
/**
 * PAWS - User Logout Endpoint
 * POST /api/auth/logout.php
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/response.php';
require_once __DIR__ . '/../../includes/auth_guard.php';

require_method('POST');
$body = read_json_body();

start_secure_session();
if (!empty($_SESSION['user_id'])) {
    verify_csrf_token($body);
}

destroy_secure_session();

json_success(null, 'Logged out successfully.', 200);
