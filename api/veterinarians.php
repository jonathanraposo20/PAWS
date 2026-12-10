<?php
/**
 * PAWS - Veterinarians REST API Endpoint
 *
 * GET    /api/veterinarians.php          List veterinarians (search, specialization filter, allowlisted sort, pagination)
 * GET    /api/veterinarians.php?id=1     Get single veterinarian by ID
 * POST   /api/veterinarians.php          Create veterinarian (CSRF + role protected)
 * PUT    /api/veterinarians.php?id=1     Update veterinarian (CSRF + role protected)
 * PATCH  /api/veterinarians.php?id=1     Partial update veterinarian (CSRF + role protected)
 * DELETE /api/veterinarians.php?id=1     Delete veterinarian (FK-protected with 409 Conflict)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const VET_SORT_COLUMNS = [
    'vet_id'           => 'vet_id',
    'name'             => 'name',
    'specialization'   => 'specialization',
    'clinic_name'      => 'clinic_name',
    'experience_years' => 'experience_years',
];

function parse_vet_id($raw): ?int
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

function format_vet_row(array $row): array
{
    return [
        'vet_id'           => (int)$row['vet_id'],
        'name'             => (string)$row['name'],
        'specialization'   => (string)$row['specialization'],
        'license_number'   => (string)$row['license_number'],
        'experience_years' => (int)$row['experience_years'],
        'phone'            => (string)$row['phone'],
        'email'            => (string)$row['email'],
        'clinic_name'      => (string)$row['clinic_name'],
        'availability'     => (string)$row['availability'],
    ];
}

function validate_vet_payload(array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $name = validate_required_string($source['name'] ?? null, 'Doctor Name', 120, $errors, 'name');
    $specialization = validate_required_string($source['specialization'] ?? null, 'Specialization', 120, $errors, 'specialization');
    $licenseNumber = validate_required_string($source['license_number'] ?? null, 'License Number', 80, $errors, 'license_number');
    $experience = validate_number($source['experience_years'] ?? null, 'Years of Experience', 0.0, 80.0, $errors, 'experience_years');

    $phone = validate_required_string($source['phone'] ?? null, 'Phone Number', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $email = validate_required_string($source['email'] ?? null, 'Professional Email', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $clinicName = validate_required_string($source['clinic_name'] ?? null, 'Clinic / Hospital', 150, $errors, 'clinic_name');
    $availability = validate_required_string($source['availability'] ?? null, 'Availability', 150, $errors, 'availability');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    return [
        'name'             => $name,
        'specialization'   => $specialization,
        'license_number'   => $licenseNumber,
        'experience_years' => (int)round((float)$experience),
        'phone'            => $phone,
        'email'            => $email,
        'clinic_name'      => $clinicName,
        'availability'     => $availability,
    ];
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_vet_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid veterinarian ID.', 400);
        }
        try {
            $stmt = $conn->prepare('SELECT * FROM veterinarians WHERE vet_id = ? LIMIT 1');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $stmt->close();
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Vets GET] ' . $e->getMessage());
            json_error('Failed to retrieve veterinarian record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Veterinarian record not found.', 404);
        }
        json_success(format_vet_row($row), 'Veterinarian retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['specialization']) && is_string($_GET['specialization']) && $_GET['specialization'] !== 'all') {
        $where[] = 'specialization = ?';
        $types .= 's';
        $params[] = trim($_GET['specialization']);
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(name LIKE ? OR specialization LIKE ? OR clinic_name LIKE ? OR license_number LIKE ? OR email LIKE ? OR phone LIKE ?)';
            $types .= 'ssssss';
            array_push($params, $like, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'vet_id';
    $sortCol = VET_SORT_COLUMNS[$sortKey] ?? 'vet_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM veterinarians {$whereSql}");
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT * FROM veterinarians {$whereSql} ORDER BY {$sortCol} {$sortOrder}";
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
            $items[] = format_vet_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Vets LIST] ' . $e->getMessage());
        json_error('Failed to retrieve veterinarians.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Veterinarians retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_vet_payload($body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO veterinarians (name, specialization, license_number, experience_years, phone, email, clinic_name, availability)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'sssissss',
            $clean['name'],
            $clean['specialization'],
            $clean['license_number'],
            $clean['experience_years'],
            $clean['phone'],
            $clean['email'],
            $clean['clinic_name'],
            $clean['availability']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM veterinarians WHERE vet_id = ? LIMIT 1');
        $fetch->bind_param('i', $newId);
        $fetch->execute();
        $created = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A veterinarian with this license number or email already exists.', 409);
        }
        error_log('[PAWS Vets CREATE] ' . $e->getMessage());
        json_error('Failed to create veterinarian record.', 500);
        exit;
    }

    json_success(format_vet_row($created), 'Veterinarian created.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_vet_id($_GET['id'] ?? ($body['vet_id'] ?? null));
    if ($id === null) {
        json_error('Valid veterinarian ID is required for update.', 400);
    }

    try {
        $check = $conn->prepare('SELECT * FROM veterinarians WHERE vet_id = ? LIMIT 1');
        $check->bind_param('i', $id);
        $check->execute();
        $existingRow = $check->get_result()->fetch_assoc();
        $check->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Vets UPDATE CHECK] ' . $e->getMessage());
        json_error('Failed to load veterinarian record.', 500);
        exit;
    }

    if (!$existingRow) {
        json_error('Veterinarian record not found.', 404);
    }

    $clean = validate_vet_payload($body, $method === 'PATCH', format_vet_row($existingRow));

    try {
        $stmt = $conn->prepare(
            'UPDATE veterinarians
             SET name = ?, specialization = ?, license_number = ?, experience_years = ?, phone = ?, email = ?, clinic_name = ?, availability = ?
             WHERE vet_id = ?'
        );
        $stmt->bind_param(
            'sssissssi',
            $clean['name'],
            $clean['specialization'],
            $clean['license_number'],
            $clean['experience_years'],
            $clean['phone'],
            $clean['email'],
            $clean['clinic_name'],
            $clean['availability'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM veterinarians WHERE vet_id = ? LIMIT 1');
        $fetch->bind_param('i', $id);
        $fetch->execute();
        $updated = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A veterinarian with this license number or email already exists.', 409);
        }
        error_log('[PAWS Vets UPDATE] ' . $e->getMessage());
        json_error('Failed to update veterinarian record.', 500);
        exit;
    }

    json_success(format_vet_row($updated), 'Veterinarian updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_vet_id($_GET['id'] ?? ($body['vet_id'] ?? null));
    if ($id === null) {
        json_error('Valid veterinarian ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM veterinarians WHERE vet_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete veterinarian: linked medical records exist.', 409);
        }
        error_log('[PAWS Vets DELETE] ' . $e->getMessage());
        json_error('Failed to delete veterinarian record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Veterinarian record not found.', 404);
    }

    json_success(['vet_id' => $id], 'Veterinarian deleted.', 200);
}
