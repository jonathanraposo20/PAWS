<?php
/**
 * PAWS - Foster Care REST API Endpoint
 *
 * GET    /api/foster-care.php          List foster placements (search, status filter, allowlisted sort, pagination)
 * GET    /api/foster-care.php?id=1     Get single foster placement
 * POST   /api/foster-care.php          Create foster placement + transactional animal status sync
 * PUT    /api/foster-care.php?id=1     Update foster placement + transactional animal status sync
 * PATCH  /api/foster-care.php?id=1     Partial update foster placement + transactional animal status sync
 * DELETE /api/foster-care.php?id=1     Delete foster placement + transactional animal status sync
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';
require_once __DIR__ . '/../includes/status_sync.php';

const FOSTER_STATUSES = ['Active', 'Returned', 'Overdue'];
const FOSTER_SORT_COLUMNS = [
    'foster_id'            => 'fc.foster_id',
    'animal_id'            => 'fc.animal_id',
    'caregiver_name'       => 'fc.caregiver_name',
    'placement_date'       => 'fc.placement_date',
    'expected_return_date' => 'fc.expected_return_date',
    'status'               => 'fc.status',
];

function parse_foster_id($raw): ?int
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

function format_foster_row(array $row): array
{
    return [
        'foster_id'            => (int)$row['foster_id'],
        'animal_id'            => (int)$row['animal_id'],
        'caregiver_name'       => (string)$row['caregiver_name'],
        'phone'                => (string)$row['phone'],
        'email'                => $row['email'] !== null ? (string)$row['email'] : '',
        'address'              => $row['address'] !== null ? (string)$row['address'] : '',
        'placement_date'       => (string)$row['placement_date'],
        'expected_return_date' => (string)$row['expected_return_date'],
        'status'               => (string)$row['status'],
        'notes'                => $row['notes'] !== null ? (string)$row['notes'] : '',
        'animal_name'          => isset($row['animal_name']) ? (string)$row['animal_name'] : null,
        'animal_species'       => isset($row['animal_species']) ? (string)$row['animal_species'] : null,
    ];
}

function validate_foster_payload(mysqli $conn, array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $animalId = parse_foster_id($source['animal_id'] ?? null);
    if ($animalId === null) {
        $errors['animal_id'] = 'A valid Animal selection is required.';
    }

    $caregiverName = validate_required_string($source['caregiver_name'] ?? null, 'Caregiver Name', 120, $errors, 'caregiver_name');

    $phone = validate_required_string($source['phone'] ?? null, 'Caregiver Phone', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $email = validate_required_string($source['email'] ?? null, 'Caregiver Email', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $placementDate = validate_date($source['placement_date'] ?? null, 'Placement Date', true, $errors, 'placement_date');
    $expectedReturnDate = validate_date($source['expected_return_date'] ?? null, 'Expected Return Date', true, $errors, 'expected_return_date');
    $status = validate_enum($source['status'] ?? 'Active', FOSTER_STATUSES, 'Placement Status', $errors, 'status');
    $address = validate_required_string($source['address'] ?? null, 'Caregiver Address', 1000, $errors, 'address');
    $notes = validate_optional_string($source['notes'] ?? null, 'Notes', 2000, $errors, 'notes');

    if ($placementDate !== null && $expectedReturnDate !== null && $expectedReturnDate < $placementDate) {
        $errors['expected_return_date'] = 'Expected Return Date cannot be earlier than Placement Date.';
    }

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    // Verify referenced animal exists
    $chk = $conn->prepare('SELECT 1 FROM animals WHERE animal_id = ? LIMIT 1');
    $chk->bind_param('i', $animalId);
    $chk->execute();
    $exists = (bool)$chk->get_result()->fetch_row();
    $chk->close();

    if (!$exists) {
        json_error('Referenced animal does not exist.', 422, ['animal_id' => 'Selected animal was not found.']);
    }

    return [
        'animal_id'            => $animalId,
        'caregiver_name'       => $caregiverName,
        'phone'                => $phone,
        'email'                => $email,
        'address'              => $address,
        'placement_date'       => $placementDate,
        'expected_return_date' => $expectedReturnDate,
        'status'               => $status,
        'notes'                => $notes,
    ];
}

function fetch_foster_by_id(mysqli $conn, int $id): ?array
{
    $stmt = $conn->prepare(
        'SELECT fc.*, a.name AS animal_name, a.species AS animal_species
         FROM foster_care fc
         LEFT JOIN animals a ON a.animal_id = fc.animal_id
         WHERE fc.foster_id = ? LIMIT 1'
    );
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    return $row ?: null;
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_foster_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid foster ID.', 400);
        }
        try {
            $row = fetch_foster_by_id($conn, $id);
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Foster GET] ' . $e->getMessage());
            json_error('Failed to retrieve foster record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Foster record not found.', 404);
        }
        json_success(format_foster_row($row), 'Foster record retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['status']) && is_string($_GET['status']) && $_GET['status'] !== 'all') {
        if (!in_array($_GET['status'], FOSTER_STATUSES, true)) {
            json_error('Invalid status filter.', 400);
        }
        $where[] = 'fc.status = ?';
        $types .= 's';
        $params[] = $_GET['status'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(fc.caregiver_name LIKE ? OR fc.email LIKE ? OR fc.phone LIKE ? OR fc.address LIKE ? OR fc.notes LIKE ? OR a.name LIKE ?)';
            $types .= 'ssssss';
            array_push($params, $like, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'foster_id';
    $sortCol = FOSTER_SORT_COLUMNS[$sortKey] ?? 'fc.foster_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $sql = "SELECT fc.*, a.name AS animal_name, a.species AS animal_species
                FROM foster_care fc
                LEFT JOIN animals a ON a.animal_id = fc.animal_id
                {$whereSql}
                ORDER BY {$sortCol} {$sortOrder}";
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
            $items[] = format_foster_row($row);
        }
        $stmt->close();

        // Count all matching records independently of the current page.
        $countSql = "SELECT COUNT(*) AS total FROM foster_care fc LEFT JOIN animals a ON a.animal_id = fc.animal_id {$whereSql}";
        $countStmt = $conn->prepare($countSql);
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $countRow = $countStmt->get_result()->fetch_assoc();
        $total = (int)($countRow['total'] ?? 0);
        $countStmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Foster LIST] ' . $e->getMessage());
        json_error('Failed to retrieve foster placements.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $total], 'Foster placements retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_foster_payload($conn, $body, false);

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare(
            'INSERT INTO foster_care (animal_id, caregiver_name, phone, email, address, placement_date, expected_return_date, status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'issssssss',
            $clean['animal_id'],
            $clean['caregiver_name'],
            $clean['phone'],
            $clean['email'],
            $clean['address'],
            $clean['placement_date'],
            $clean['expected_return_date'],
            $clean['status'],
            $clean['notes']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        sync_animal_status($conn, $clean['animal_id']);
        $conn->commit();

        $created = fetch_foster_by_id($conn, $newId);
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        error_log('[PAWS Foster CREATE] ' . $e->getMessage());
        json_error('Failed to create foster placement.', 500);
        exit;
    }

    json_success(format_foster_row($created), 'Foster placement created.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_foster_id($_GET['id'] ?? ($body['foster_id'] ?? null));
    if ($id === null) {
        json_error('Valid foster ID is required for update.', 400);
    }

    $existing = fetch_foster_by_id($conn, $id);
    if (!$existing) {
        json_error('Foster record not found.', 404);
    }

    $existingFormatted = format_foster_row($existing);
    $clean = validate_foster_payload($conn, $body, $method === 'PATCH', $existingFormatted);
    $oldAnimalId = (int)$existing['animal_id'];

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare(
            'UPDATE foster_care
             SET animal_id = ?, caregiver_name = ?, phone = ?, email = ?, address = ?, placement_date = ?, expected_return_date = ?, status = ?, notes = ?
             WHERE foster_id = ?'
        );
        $stmt->bind_param(
            'issssssssi',
            $clean['animal_id'],
            $clean['caregiver_name'],
            $clean['phone'],
            $clean['email'],
            $clean['address'],
            $clean['placement_date'],
            $clean['expected_return_date'],
            $clean['status'],
            $clean['notes'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        sync_animal_status($conn, $clean['animal_id']);
        if ($oldAnimalId !== $clean['animal_id']) {
            sync_animal_status($conn, $oldAnimalId);
        }
        $conn->commit();

        $updated = fetch_foster_by_id($conn, $id);
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        error_log('[PAWS Foster UPDATE] ' . $e->getMessage());
        json_error('Failed to update foster placement.', 500);
        exit;
    }

    json_success(format_foster_row($updated), 'Foster placement updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_foster_id($_GET['id'] ?? ($body['foster_id'] ?? null));
    if ($id === null) {
        json_error('Valid foster ID is required for deletion.', 400);
    }

    $existing = fetch_foster_by_id($conn, $id);
    if (!$existing) {
        json_error('Foster record not found.', 404);
    }
    $animalId = (int)$existing['animal_id'];

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare('DELETE FROM foster_care WHERE foster_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $stmt->close();

        sync_animal_status($conn, $animalId);
        $conn->commit();
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete foster record due to existing database dependencies.', 409);
        }
        error_log('[PAWS Foster DELETE] ' . $e->getMessage());
        json_error('Failed to delete foster placement.', 500);
        exit;
    }

    json_success(['foster_id' => $id], 'Foster placement deleted.', 200);
}
