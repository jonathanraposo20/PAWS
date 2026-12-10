<?php
/**
 * PAWS - Current Authenticated User & CSRF Token Endpoint
 * GET /api/auth/me.php
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/response.php';
require_once __DIR__ . '/../../includes/auth_guard.php';

require_method('GET');

$user = require_auth();
$csrfToken = get_csrf_token();

json_success([
    'user'       => $user,
    'csrf_token' => $csrfToken,
], 'Authenticated session active.', 200);
