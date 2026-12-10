<?php
/**
 * PAWS - Staff REST API Endpoint
 *
 * GET    /api/staff.php          List staff members (search, filters, allowlisted sort, pagination)
 * GET    /api/staff.php?id=1     Get single staff member
 * POST   /api/staff.php          Create staff member (CSRF + role protected)
 * PUT    /api/staff.php?id=1     Update staff member (CSRF + role protected)
 * PATCH  /api/staff.php?id=1     Partial update staff member (CSRF + role protected)
 * DELETE /api/staff.php?id=1     Delete staff member (CSRF + role protected)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const STAFF_EMPLOYMENT_STATUSES = ['Active', 'Inactive'];
const STAFF_LEAVE_STATUSES = ['Active', 'On Leave'];
const STAFF_SORT_COLUMNS = [
    'staff_id'          => 'staff_id',
    'name'              => 'name',
    'role'              => 'role',
    'department'        => 'department',
    'leave_status'      => 'leave_status',
    'employment_status' => 'employment_status',
    'joining_date'      => 'joining_date',
];

function parse_staff_id($raw): ?int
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

function format_staff_row(array $row): array
{
    return [
        'staff_id'          => (int)$row['staff_id'],
        'name'              => (string)$row['name'],
        'role'              => (string)$row['role'],
        'department'        => (string)$row['department'],
        'phone'             => (string)$row['phone'],
        'email'             => (string)$row['email'],
        'joining_date'      => (string)$row['joining_date'],
        'employment_status' => (string)$row['employment_status'],
        'leave_status'      => (string)$row['leave_status'],
    ];
}

function validate_staff_payload(array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $name = validate_required_string($source['name'] ?? null, 'Staff Member Name', 120, $errors, 'name');
    $role = validate_required_string($source['role'] ?? null, 'Assigned Role', 100, $errors, 'role');
    $department = validate_required_string($source['department'] ?? null, 'Department', 100, $errors, 'department');

    $phone = validate_required_string($source['phone'] ?? null, 'Contact Mobile', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $email = validate_required_string($source['email'] ?? null, 'Email Address', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $joiningDate = validate_date($source['joining_date'] ?? null, 'Joining Date', true, $errors, 'joining_date');
    $employmentStatus = validate_enum($source['employment_status'] ?? 'Active', STAFF_EMPLOYMENT_STATUSES, 'Employment Status', $errors, 'employment_status');
    $leaveStatus = validate_enum($source['leave_status'] ?? 'Active', STAFF_LEAVE_STATUSES, 'Leave Status', $errors, 'leave_status');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    return [
        'name'              => $name,
        'role'              => $role,
        'department'        => $department,
        'phone'             => $phone,
        'email'             => $email,
        'joining_date'      => $joiningDate,
        'employment_status' => $employmentStatus,
        'leave_status'      => $leaveStatus,
    ];
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_staff_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid staff ID.', 400);
        }
        try {
            $stmt = $conn->prepare('SELECT * FROM staff WHERE staff_id = ? LIMIT 1');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $stmt->close();
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Staff GET] ' . $e->getMessage());
            json_error('Failed to retrieve staff record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Staff record not found.', 404);
        }
        json_success(format_staff_row($row), 'Staff record retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['department']) && is_string($_GET['department']) && $_GET['department'] !== 'all') {
        $where[] = 'department = ?';
        $types .= 's';
        $params[] = trim($_GET['department']);
    }

    if (!empty($_GET['leave_status']) && is_string($_GET['leave_status']) && $_GET['leave_status'] !== 'all') {
        if (!in_array($_GET['leave_status'], STAFF_LEAVE_STATUSES, true)) {
            json_error('Invalid leave status filter.', 400);
        }
        $where[] = 'leave_status = ?';
        $types .= 's';
        $params[] = $_GET['leave_status'];
    }

    if (!empty($_GET['employment_status']) && is_string($_GET['employment_status']) && $_GET['employment_status'] !== 'all') {
        if (!in_array($_GET['employment_status'], STAFF_EMPLOYMENT_STATUSES, true)) {
            json_error('Invalid employment status filter.', 400);
        }
        $where[] = 'employment_status = ?';
        $types .= 's';
        $params[] = $_GET['employment_status'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(name LIKE ? OR role LIKE ? OR department LIKE ? OR phone LIKE ? OR email LIKE ?)';
            $types .= 'sssss';
            array_push($params, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'staff_id';
    $sortCol = STAFF_SORT_COLUMNS[$sortKey] ?? 'staff_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM staff {$whereSql}");
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT * FROM staff {$whereSql} ORDER BY {$sortCol} {$sortOrder}";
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
            $items[] = format_staff_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Staff LIST] ' . $e->getMessage());
        json_error('Failed to retrieve staff records.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Staff records retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_staff_payload($body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO staff (name, role, department, phone, email, joining_date, employment_status, leave_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'ssssssss',
            $clean['name'],
            $clean['role'],
            $clean['department'],
            $clean['phone'],
            $clean['email'],
            $clean['joining_date'],
            $clean['employment_status'],
            $clean['leave_status']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM staff WHERE staff_id = ? LIMIT 1');
        $fetch->bind_param('i', $newId);
        $fetch->execute();
        $created = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A staff member with this email address already exists.', 409);
        }
        error_log('[PAWS Staff CREATE] ' . $e->getMessage());
        json_error('Failed to create staff record.', 500);
        exit;
    }

    json_success(format_staff_row($created), 'Staff member added.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_staff_id($_GET['id'] ?? ($body['staff_id'] ?? null));
    if ($id === null) {
        json_error('Valid staff ID is required for update.', 400);
    }

    try {
        $check = $conn->prepare('SELECT * FROM staff WHERE staff_id = ? LIMIT 1');
        $check->bind_param('i', $id);
        $check->execute();
        $existingRow = $check->get_result()->fetch_assoc();
        $check->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Staff UPDATE CHECK] ' . $e->getMessage());
        json_error('Failed to load staff record.', 500);
        exit;
    }

    if (!$existingRow) {
        json_error('Staff record not found.', 404);
    }

    $clean = validate_staff_payload($body, $method === 'PATCH', format_staff_row($existingRow));

    try {
        $stmt = $conn->prepare(
            'UPDATE staff
             SET name = ?, role = ?, department = ?, phone = ?, email = ?, joining_date = ?, employment_status = ?, leave_status = ?
             WHERE staff_id = ?'
        );
        $stmt->bind_param(
            'ssssssssi',
            $clean['name'],
            $clean['role'],
            $clean['department'],
            $clean['phone'],
            $clean['email'],
            $clean['joining_date'],
            $clean['employment_status'],
            $clean['leave_status'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM staff WHERE staff_id = ? LIMIT 1');
        $fetch->bind_param('i', $id);
        $fetch->execute();
        $updated = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A staff member with this email address already exists.', 409);
        }
        error_log('[PAWS Staff UPDATE] ' . $e->getMessage());
        json_error('Failed to update staff record.', 500);
        exit;
    }

    json_success(format_staff_row($updated), 'Staff record updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_staff_id($_GET['id'] ?? ($body['staff_id'] ?? null));
    if ($id === null) {
        json_error('Valid staff ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM staff WHERE staff_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Staff DELETE] ' . $e->getMessage());
        json_error('Failed to delete staff record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Staff record not found.', 404);
    }

    json_success(['staff_id' => $id], 'Staff record deleted.', 200);
}
