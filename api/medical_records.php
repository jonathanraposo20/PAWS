<?php
/**
 * PAWS - Medical Records REST API Endpoint
 *
 * GET    /api/medical_records.php          List medical records (search, status filter, allowlisted sort, pagination)
 * GET    /api/medical_records.php?id=1     Get single medical record by ID
 * POST   /api/medical_records.php          Create medical record (CSRF + role protected)
 * PUT    /api/medical_records.php?id=1     Update medical record (CSRF + role protected)
 * PATCH  /api/medical_records.php?id=1     Partial update medical record (CSRF + role protected)
 * DELETE /api/medical_records.php?id=1     Delete medical record (CSRF + role protected)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const MEDICAL_STATUSES = ['Completed', 'Under Treatment', 'Follow-up Required'];
const MEDICAL_SORT_COLUMNS = [
    'record_id'      => 'mr.record_id',
    'animal_id'      => 'mr.animal_id',
    'vet_id'         => 'mr.vet_id',
    'diagnosis'      => 'mr.diagnosis',
    'visit_date'     => 'mr.visit_date',
    'follow_up_date' => 'mr.follow_up_date',
    'cost'           => 'mr.cost',
    'status'         => 'mr.status',
];

function parse_record_id($raw): ?int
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

function format_medical_row(array $row): array
{
    return [
        'record_id'      => (int)$row['record_id'],
        'animal_id'      => (int)$row['animal_id'],
        'vet_id'         => (int)$row['vet_id'],
        'diagnosis'      => (string)$row['diagnosis'],
        'treatment'      => (string)$row['treatment'],
        'visit_date'     => (string)$row['visit_date'],
        'follow_up_date' => $row['follow_up_date'] !== null ? (string)$row['follow_up_date'] : '',
        'cost'           => (float)$row['cost'],
        'status'         => (string)$row['status'],
        'notes'          => $row['notes'] !== null ? (string)$row['notes'] : '',
        'animal_name'    => isset($row['animal_name']) ? (string)$row['animal_name'] : null,
        'animal_species' => isset($row['animal_species']) ? (string)$row['animal_species'] : null,
        'vet_name'       => isset($row['vet_name']) ? (string)$row['vet_name'] : null,
    ];
}

function validate_medical_payload(mysqli $conn, array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $animalId = parse_record_id($source['animal_id'] ?? null);
    if ($animalId === null) {
        $errors['animal_id'] = 'A valid Animal Patient selection is required.';
    }

    $vetId = parse_record_id($source['vet_id'] ?? null);
    if ($vetId === null) {
        $errors['vet_id'] = 'A valid Attending Veterinarian selection is required.';
    }

    $diagnosis = validate_required_string($source['diagnosis'] ?? null, 'Diagnosis', 255, $errors, 'diagnosis');
    $treatment = validate_required_string($source['treatment'] ?? null, 'Treatment', 4000, $errors, 'treatment');
    $visitDate = validate_date($source['visit_date'] ?? null, 'Visit Date', true, $errors, 'visit_date');
    $followUpDate = validate_date($source['follow_up_date'] ?? null, 'Follow-up Date', false, $errors, 'follow_up_date');
    $cost = validate_number($source['cost'] ?? 0, 'Treatment Cost', 0.0, 9999999.99, $errors, 'cost');
    $status = validate_enum($source['status'] ?? 'Under Treatment', MEDICAL_STATUSES, 'Health & Case Status', $errors, 'status');
    $notes = validate_optional_string($source['notes'] ?? null, 'Clinical Notes', 4000, $errors, 'notes');

    if ($visitDate !== null && $followUpDate !== null && $followUpDate < $visitDate) {
        $errors['follow_up_date'] = 'Follow-up Date cannot be earlier than Visit Date.';
    }

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    $chkA = $conn->prepare('SELECT 1 FROM animals WHERE animal_id = ? LIMIT 1');
    $chkA->bind_param('i', $animalId);
    $chkA->execute();
    $animalExists = (bool)$chkA->get_result()->fetch_row();
    $chkA->close();

    if (!$animalExists) {
        json_error('Referenced animal does not exist.', 422, ['animal_id' => 'Selected animal was not found.']);
    }

    $chkV = $conn->prepare('SELECT 1 FROM veterinarians WHERE vet_id = ? LIMIT 1');
    $chkV->bind_param('i', $vetId);
    $chkV->execute();
    $vetExists = (bool)$chkV->get_result()->fetch_row();
    $chkV->close();

    if (!$vetExists) {
        json_error('Referenced veterinarian does not exist.', 422, ['vet_id' => 'Selected veterinarian was not found.']);
    }

    return [
        'animal_id'      => $animalId,
        'vet_id'         => $vetId,
        'diagnosis'      => $diagnosis,
        'treatment'      => $treatment,
        'visit_date'     => $visitDate,
        'follow_up_date' => $followUpDate,
        'cost'           => round((float)$cost, 2),
        'status'         => $status,
        'notes'          => $notes,
    ];
}

function fetch_medical_by_id(mysqli $conn, int $id): ?array
{
    $stmt = $conn->prepare(
        'SELECT mr.*, a.name AS animal_name, a.species AS animal_species, v.name AS vet_name
         FROM medical_records mr
         LEFT JOIN animals a ON a.animal_id = mr.animal_id
         LEFT JOIN veterinarians v ON v.vet_id = mr.vet_id
         WHERE mr.record_id = ? LIMIT 1'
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
        $id = parse_record_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid medical record ID.', 400);
        }
        try {
            $row = fetch_medical_by_id($conn, $id);
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Medical GET] ' . $e->getMessage());
            json_error('Failed to retrieve medical record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Medical record not found.', 404);
        }
        json_success(format_medical_row($row), 'Medical record retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['status']) && is_string($_GET['status']) && $_GET['status'] !== 'all') {
        if (!in_array($_GET['status'], MEDICAL_STATUSES, true)) {
            json_error('Invalid status filter.', 400);
        }
        $where[] = 'mr.status = ?';
        $types .= 's';
        $params[] = $_GET['status'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(mr.diagnosis LIKE ? OR mr.treatment LIKE ? OR mr.notes LIKE ? OR mr.status LIKE ? OR a.name LIKE ? OR v.name LIKE ?)';
            $types .= 'ssssss';
            array_push($params, $like, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'record_id';
    $sortCol = MEDICAL_SORT_COLUMNS[$sortKey] ?? 'mr.record_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare(
            "SELECT COUNT(*) AS total
             FROM medical_records mr
             LEFT JOIN animals a ON a.animal_id = mr.animal_id
             LEFT JOIN veterinarians v ON v.vet_id = mr.vet_id
             {$whereSql}"
        );
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT mr.*, a.name AS animal_name, a.species AS animal_species, v.name AS vet_name
                FROM medical_records mr
                LEFT JOIN animals a ON a.animal_id = mr.animal_id
                LEFT JOIN veterinarians v ON v.vet_id = mr.vet_id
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
            $items[] = format_medical_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Medical LIST] ' . $e->getMessage());
        json_error('Failed to retrieve medical records.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Medical records retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_medical_payload($conn, $body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO medical_records (animal_id, vet_id, diagnosis, treatment, visit_date, follow_up_date, cost, status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'iissssdss',
            $clean['animal_id'],
            $clean['vet_id'],
            $clean['diagnosis'],
            $clean['treatment'],
            $clean['visit_date'],
            $clean['follow_up_date'],
            $clean['cost'],
            $clean['status'],
            $clean['notes']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $created = fetch_medical_by_id($conn, $newId);
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1452) {
            json_error('Referenced animal or veterinarian does not exist.', 409);
        }
        error_log('[PAWS Medical CREATE] ' . $e->getMessage());
        json_error('Failed to create medical record.', 500);
        exit;
    }

    json_success(format_medical_row($created), 'Medical record created.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_record_id($_GET['id'] ?? ($body['record_id'] ?? null));
    if ($id === null) {
        json_error('Valid medical record ID is required for update.', 400);
    }

    $existing = fetch_medical_by_id($conn, $id);
    if (!$existing) {
        json_error('Medical record not found.', 404);
    }

    $clean = validate_medical_payload($conn, $body, $method === 'PATCH', format_medical_row($existing));

    try {
        $stmt = $conn->prepare(
            'UPDATE medical_records
             SET animal_id = ?, vet_id = ?, diagnosis = ?, treatment = ?, visit_date = ?, follow_up_date = ?, cost = ?, status = ?, notes = ?
             WHERE record_id = ?'
        );
        $stmt->bind_param(
            'iissssdssi',
            $clean['animal_id'],
            $clean['vet_id'],
            $clean['diagnosis'],
            $clean['treatment'],
            $clean['visit_date'],
            $clean['follow_up_date'],
            $clean['cost'],
            $clean['status'],
            $clean['notes'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $updated = fetch_medical_by_id($conn, $id);
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1452) {
            json_error('Referenced animal or veterinarian does not exist.', 409);
        }
        error_log('[PAWS Medical UPDATE] ' . $e->getMessage());
        json_error('Failed to update medical record.', 500);
        exit;
    }

    json_success(format_medical_row($updated), 'Medical record updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_record_id($_GET['id'] ?? ($body['record_id'] ?? null));
    if ($id === null) {
        json_error('Valid medical record ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM medical_records WHERE record_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete medical record due to existing database dependencies.', 409);
        }
        error_log('[PAWS Medical DELETE] ' . $e->getMessage());
        json_error('Failed to delete medical record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Medical record not found.', 404);
    }

    json_success(['record_id' => $id], 'Medical record deleted.', 200);
}
