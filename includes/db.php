<?php
/**
 * PAWS - Centralized MySQLi Database Connector & Config Loader
 */

declare(strict_types=1);

require_once __DIR__ . '/response.php';

/**
 * Load configuration from config/database.php or fallback to env-based defaults.
 */
function paws_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $localPath = dirname(__DIR__) . '/config/database.php';
    if (is_file($localPath)) {
        $loaded = require $localPath;
        if (is_array($loaded)) {
            $config = $loaded;
            return $config;
        }
    }

    $config = [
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
            'lifetime' => 0,
            'samesite' => 'Lax',
        ],
    ];

    return $config;
}

/**
 * Obtain a shared MySQLi connection with strict error reporting and utf8mb4.
 */
function get_db(): mysqli
{
    static $conn = null;
    if ($conn instanceof mysqli) {
        return $conn;
    }

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $cfg = paws_config()['db'];

    try {
        $conn = new mysqli(
            (string)$cfg['host'],
            (string)$cfg['username'],
            (string)$cfg['password'],
            (string)$cfg['name'],
            (int)$cfg['port']
        );
        $conn->set_charset((string)($cfg['charset'] ?? 'utf8mb4'));
        return $conn;
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS DB] Connection failed: ' . $e->getMessage());
        json_error('Database service is temporarily unavailable.', 500);
        exit;
    }
}
