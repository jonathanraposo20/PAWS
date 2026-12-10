<?php
/**
 * PAWS - Database & Application Configuration Template
 *
 * Copy this file to `config/database.php` and set your local XAMPP or
 * production credentials. Never commit `config/database.php` to Git.
 */

return [
    'db' => [
        'host'     => getenv('PAWS_DB_HOST') ?: '127.0.0.1',
        'port'     => (int)(getenv('PAWS_DB_PORT') ?: 3306),
        'name'     => getenv('PAWS_DB_NAME') ?: 'paws_db',
        'username' => getenv('PAWS_DB_USER') ?: 'root',
        'password' => getenv('PAWS_DB_PASS') ?: '',
        'charset'  => 'utf8mb4',
    ],
    'session' => [
        'name'     => 'PAWS_SESSID',
        'lifetime' => 0, // Session cookie (expires on browser close)
        'samesite' => 'Lax',
    ],
];
