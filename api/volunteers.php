<?php
/**
 * PAWS - Volunteers REST API Endpoint
 *
 * GET    /api/volunteers.php          List volunteers (search, filters, allowlisted sort, pagination)
 * GET    /api/volunteers.php?id=1     Get single volunteer
 * POST   /api/volunteers.php          Create volunteer (CSRF + role protected)
 * PUT    /api/volunteers.php?id=1     Update volunteer (CSRF + role protected)
 * PATCH  /api/volunteers.php?id=1     Partial update volunteer (CSRF + role protected)
 * DELETE /api/volunteers.php?id=1     Delete volunteer (CSRF + role protected)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const VOLUNTEER_STATUSES = ['Active', 'Inactive'];
const VOLUNTEER_SORT_COLUMNS = [
    'volunteer_id'            => 'volunteer_id',
    'name'                    => 'name',
    'assigned_responsibility' => 'assigned_responsibility',
    'status'                  => 'status',
    'joining_date'            => 'joining_date',
];

function parse_volunteer_id($raw): ?int
{
    if ($raw === null || $raw === '' || is_array($raw) || is_object($raw)) {
        return null;
    }
    if (!preg_match('/^\d+$/', (string)$raw)) {
        return null;
    }
    $id = (int)$raw;
    return $id > 0 ? $id : null;
}

function format_volunteer_row(array $row): array
{
    return [
        'volunteer_id'            => (int)$row['volunteer_id'],
        'name'                    => (string)$row['name'],
        'phone'                   => (string)$row['phone'],
        'email'                   => (string)$row['email'],
        'joining_date'            => (string)$row['joining_date'],
        'assigned_responsibility' => (string)$row['assigned_responsibility'],
        'availability'            => (string)$row['availability'],
        'status'                  => (string)$row['status'],
    ];
}

function validate_volunteer_payload(array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $name = validate_required_string($source['name'] ?? null, 'Volunteer Full Name', 120, $errors, 'name');
    $responsibility = validate_required_string($source['assigned_responsibility'] ?? null, 'Core Responsibility', 150, $errors, 'assigned_responsibility');
    $availability = validate_required_string($source['availability'] ?? null, 'Availability Window', 120, $errors, 'availability');

    $phone = validate_required_string($source['phone'] ?? null, 'Mobile Number', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $email = validate_required_string($source['email'] ?? null, 'Email Address', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $joiningDate = validate_date($source['joining_date'] ?? null, 'Enrollment Date', true, $errors, 'joining_date');
    $status = validate_enum($source['status'] ?? 'Active', VOLUNTEER_STATUSES, 'Volunteer Status', $errors, 'status');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    return [
        'name'                    => $name,
        'phone'                   => $phone,
        'email'                   => $email,
        'joining_date'            => $joiningDate,
        'assigned_responsibility' => $responsibility,
        'availability'            => $availability,
        'status'                  => $status,
    ];
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_volunteer_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid volunteer ID.', 400);
        }
        try {
            $stmt = $conn->prepare('SELECT * FROM volunteers WHERE volunteer_id = ? LIMIT 1');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $stmt->close();
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Volunteers GET] ' . $e->getMessage());
            json_error('Failed to retrieve volunteer record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Volunteer record not found.', 404);
        }
        json_success(format_volunteer_row($row), 'Volunteer retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['assigned_responsibility']) && is_string($_GET['assigned_responsibility']) && $_GET['assigned_responsibility'] !== 'all') {
        $where[] = 'assigned_responsibility = ?';
        $types .= 's';
        $params[] = trim($_GET['assigned_responsibility']);
    }

    if (!empty($_GET['status']) && is_string($_GET['status']) && $_GET['status'] !== 'all') {
        if (!in_array($_GET['status'], VOLUNTEER_STATUSES, true)) {
            json_error('Invalid status filter.', 400);
        }
        $where[] = 'status = ?';
        $types .= 's';
        $params[] = $_GET['status'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(name LIKE ? OR assigned_responsibility LIKE ? OR phone LIKE ? OR email LIKE ? OR availability LIKE ?)';
            $types .= 'sssss';
            array_push($params, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'volunteer_id';
    $sortCol = VOLUNTEER_SORT_COLUMNS[$sortKey] ?? 'volunteer_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM volunteers {$whereSql}");
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT * FROM volunteers {$whereSql} ORDER BY {$sortCol} {$sortOrder}";
        if ($usePagination) {
            $sql .= ' LIMIT ? OFFSET ?';
        }
        $stmt = $conn->prepare($sql);
        if ($usePagination) {
            $execTypes = $types . 'ii';
            $execParams = array_merge($params, [$pageSize, $offset]);
            $stmt->bind_param($execTypes, ...$execParams);
        } elseif ($types !== '') {
            $stmt->bind_param($types, ...$params);
        }
        $stmt->execute();
        $res = $stmt->get_result();
        $items = [];
        while ($row = $res->fetch_assoc()) {
            $items[] = format_volunteer_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Volunteers LIST] ' . $e->getMessage());
        json_error('Failed to retrieve volunteers.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Volunteers retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_volunteer_payload($body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO volunteers (name, phone, email, joining_date, assigned_responsibility, availability, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'sssssss',
            $clean['name'],
            $clean['phone'],
            $clean['email'],
            $clean['joining_date'],
            $clean['assigned_responsibility'],
            $clean['availability'],
            $clean['status']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM volunteers WHERE volunteer_id = ? LIMIT 1');
        $fetch->bind_param('i', $newId);
        $fetch->execute();
        $created = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A volunteer with this email address already exists.', 409);
        }
        error_log('[PAWS Volunteers CREATE] ' . $e->getMessage());
        json_error('Failed to create volunteer record.', 500);
        exit;
    }

    json_success(format_volunteer_row($created), 'Volunteer registered.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_volunteer_id($_GET['id'] ?? ($body['volunteer_id'] ?? null));
    if ($id === null) {
        json_error('Valid volunteer ID is required for update.', 400);
    }

    try {
        $check = $conn->prepare('SELECT * FROM volunteers WHERE volunteer_id = ? LIMIT 1');
        $check->bind_param('i', $id);
        $check->execute();
        $existingRow = $check->get_result()->fetch_assoc();
        $check->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Volunteers UPDATE CHECK] ' . $e->getMessage());
        json_error('Failed to load volunteer record.', 500);
        exit;
    }

    if (!$existingRow) {
        json_error('Volunteer record not found.', 404);
    }

    $clean = validate_volunteer_payload($body, $method === 'PATCH', format_volunteer_row($existingRow));

    try {
        $stmt = $conn->prepare(
            'UPDATE volunteers
             SET name = ?, phone = ?, email = ?, joining_date = ?, assigned_responsibility = ?, availability = ?, status = ?
             WHERE volunteer_id = ?'
        );
        $stmt->bind_param(
            'sssssssi',
            $clean['name'],
            $clean['phone'],
            $clean['email'],
            $clean['joining_date'],
            $clean['assigned_responsibility'],
            $clean['availability'],
            $clean['status'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM volunteers WHERE volunteer_id = ? LIMIT 1');
        $fetch->bind_param('i', $id);
        $fetch->execute();
        $updated = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A volunteer with this email address already exists.', 409);
        }
        error_log('[PAWS Volunteers UPDATE] ' . $e->getMessage());
        json_error('Failed to update volunteer record.', 500);
        exit;
    }

    json_success(format_volunteer_row($updated), 'Volunteer updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_volunteer_id($_GET['id'] ?? ($body['volunteer_id'] ?? null));
    if ($id === null) {
        json_error('Valid volunteer ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM volunteers WHERE volunteer_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Volunteers DELETE] ' . $e->getMessage());
        json_error('Failed to delete volunteer record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Volunteer record not found.', 404);
    }

    json_success(['volunteer_id' => $id], 'Volunteer deleted.', 200);
}
