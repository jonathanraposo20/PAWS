<?php
/**
 * PAWS - Adoptions REST API Endpoint
 *
 * GET    /api/adoptions.php          List adoption applications (search, status filter, allowlisted sort, pagination)
 * GET    /api/adoptions.php?id=1     Get single adoption application
 * POST   /api/adoptions.php          Create adoption application + transactional animal status sync
 * PUT    /api/adoptions.php?id=1     Update adoption application + transactional animal status sync
 * PATCH  /api/adoptions.php?id=1     Partial update adoption application + transactional animal status sync
 * DELETE /api/adoptions.php?id=1     Delete adoption application + transactional animal status sync
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';
require_once __DIR__ . '/../includes/status_sync.php';

const ADOPTION_STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed'];
const ADOPTION_SORT_COLUMNS = [
    'adoption_id'      => 'ad.adoption_id',
    'animal_id'        => 'ad.animal_id',
    'adopter_id'       => 'ad.adopter_id',
    'application_date' => 'ad.application_date',
    'adoption_date'    => 'ad.adoption_date',
    'status'           => 'ad.status',
];

function parse_adoption_id($raw): ?int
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

function format_adoption_row(array $row): array
{
    return [
        'adoption_id'      => (int)$row['adoption_id'],
        'animal_id'        => (int)$row['animal_id'],
        'adopter_id'       => (int)$row['adopter_id'],
        'application_date' => (string)$row['application_date'],
        'adoption_date'    => $row['adoption_date'] !== null ? (string)$row['adoption_date'] : '',
        'status'           => (string)$row['status'],
        'notes'            => $row['notes'] !== null ? (string)$row['notes'] : '',
        'animal_name'      => isset($row['animal_name']) ? (string)$row['animal_name'] : null,
        'animal_species'   => isset($row['animal_species']) ? (string)$row['animal_species'] : null,
        'adopter_name'     => isset($row['adopter_name']) ? (string)$row['adopter_name'] : null,
        'adopter_city'     => isset($row['adopter_city']) ? (string)$row['adopter_city'] : null,
    ];
}

function validate_adoption_payload(mysqli $conn, array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $animalId = parse_adoption_id($source['animal_id'] ?? null);
    if ($animalId === null) {
        $errors['animal_id'] = 'A valid Animal selection is required.';
    }

    $adopterId = parse_adoption_id($source['adopter_id'] ?? null);
    if ($adopterId === null) {
        $errors['adopter_id'] = 'A valid Adopter selection is required.';
    }

    $appDate = validate_date($source['application_date'] ?? null, 'Application Date', true, $errors, 'application_date');
    $adoptDate = validate_date($source['adoption_date'] ?? null, 'Adoption Date', false, $errors, 'adoption_date');
    $status = validate_enum($source['status'] ?? 'Pending', ADOPTION_STATUSES, 'Application Status', $errors, 'status');
    $notes = validate_optional_string($source['notes'] ?? null, 'Notes', 2000, $errors, 'notes');

    if ($appDate !== null && $adoptDate !== null && $adoptDate < $appDate) {
        $errors['adoption_date'] = 'Handover / Adoption Date cannot be earlier than Application Date.';
    }

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    // Verify referenced animal and adopter exist
    $chkA = $conn->prepare('SELECT 1 FROM animals WHERE animal_id = ? LIMIT 1');
    $chkA->bind_param('i', $animalId);
    $chkA->execute();
    $animalExists = (bool)$chkA->get_result()->fetch_row();
    $chkA->close();

    if (!$animalExists) {
        json_error('Referenced animal does not exist.', 422, ['animal_id' => 'Selected animal was not found.']);
    }

    $chkAd = $conn->prepare('SELECT 1 FROM adopters WHERE adopter_id = ? LIMIT 1');
    $chkAd->bind_param('i', $adopterId);
    $chkAd->execute();
    $adopterExists = (bool)$chkAd->get_result()->fetch_row();
    $chkAd->close();

    if (!$adopterExists) {
        json_error('Referenced adopter does not exist.', 422, ['adopter_id' => 'Selected adopter was not found.']);
    }

    return [
        'animal_id'        => $animalId,
        'adopter_id'       => $adopterId,
        'application_date' => $appDate,
        'adoption_date'    => $adoptDate,
        'status'           => $status,
        'notes'            => $notes,
    ];
}

function fetch_adoption_by_id(mysqli $conn, int $id): ?array
{
    $stmt = $conn->prepare(
        'SELECT ad.*, a.name AS animal_name, a.species AS animal_species, ap.name AS adopter_name, ap.city AS adopter_city
         FROM adoptions ad
         LEFT JOIN animals a ON a.animal_id = ad.animal_id
         LEFT JOIN adopters ap ON ap.adopter_id = ad.adopter_id
         WHERE ad.adoption_id = ? LIMIT 1'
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
        $id = parse_adoption_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid adoption ID.', 400);
        }
        try {
            $row = fetch_adoption_by_id($conn, $id);
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Adoptions GET] ' . $e->getMessage());
            json_error('Failed to retrieve adoption record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Adoption record not found.', 404);
        }
        json_success(format_adoption_row($row), 'Adoption retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['status']) && is_string($_GET['status']) && $_GET['status'] !== 'all') {
        if (!in_array($_GET['status'], ADOPTION_STATUSES, true)) {
            json_error('Invalid status filter.', 400);
        }
        $where[] = 'ad.status = ?';
        $types .= 's';
        $params[] = $_GET['status'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(ad.notes LIKE ? OR ad.status LIKE ? OR a.name LIKE ? OR ap.name LIKE ?)';
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'adoption_id';
    $sortCol = ADOPTION_SORT_COLUMNS[$sortKey] ?? 'ad.adoption_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $sql = "SELECT ad.*, a.name AS animal_name, a.species AS animal_species, ap.name AS adopter_name, ap.city AS adopter_city
                FROM adoptions ad
                LEFT JOIN animals a ON a.animal_id = ad.animal_id
                LEFT JOIN adopters ap ON ap.adopter_id = ad.adopter_id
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
            $items[] = format_adoption_row($row);
        }
        $stmt->close();

        // Count all matching records independently of the current page.
        $countSql = "SELECT COUNT(*) AS total FROM adoptions ad LEFT JOIN animals a ON a.animal_id = ad.animal_id LEFT JOIN adopters ap ON ap.adopter_id = ad.adopter_id {$whereSql}";
        $countStmt = $conn->prepare($countSql);
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $countRow = $countStmt->get_result()->fetch_assoc();
        $total = (int)($countRow['total'] ?? 0);
        $countStmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Adoptions LIST] ' . $e->getMessage());
        json_error('Failed to retrieve adoptions.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $total], 'Adoptions retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_adoption_payload($conn, $body, false);

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare(
            'INSERT INTO adoptions (animal_id, adopter_id, application_date, adoption_date, status, notes)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'iissss',
            $clean['animal_id'],
            $clean['adopter_id'],
            $clean['application_date'],
            $clean['adoption_date'],
            $clean['status'],
            $clean['notes']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        sync_animal_status($conn, $clean['animal_id']);
        $conn->commit();

        $created = fetch_adoption_by_id($conn, $newId);
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        error_log('[PAWS Adoptions CREATE] ' . $e->getMessage());
        json_error('Failed to create adoption record.', 500);
        exit;
    }

    json_success(format_adoption_row($created), 'Adoption application created.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_adoption_id($_GET['id'] ?? ($body['adoption_id'] ?? null));
    if ($id === null) {
        json_error('Valid adoption ID is required for update.', 400);
    }

    $existing = fetch_adoption_by_id($conn, $id);
    if (!$existing) {
        json_error('Adoption record not found.', 404);
    }

    $existingFormatted = format_adoption_row($existing);
    $clean = validate_adoption_payload($conn, $body, $method === 'PATCH', $existingFormatted);
    $oldAnimalId = (int)$existing['animal_id'];

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare(
            'UPDATE adoptions
             SET animal_id = ?, adopter_id = ?, application_date = ?, adoption_date = ?, status = ?, notes = ?
             WHERE adoption_id = ?'
        );
        $stmt->bind_param(
            'iissssi',
            $clean['animal_id'],
            $clean['adopter_id'],
            $clean['application_date'],
            $clean['adoption_date'],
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

        $updated = fetch_adoption_by_id($conn, $id);
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        error_log('[PAWS Adoptions UPDATE] ' . $e->getMessage());
        json_error('Failed to update adoption record.', 500);
        exit;
    }

    json_success(format_adoption_row($updated), 'Adoption application updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_adoption_id($_GET['id'] ?? ($body['adoption_id'] ?? null));
    if ($id === null) {
        json_error('Valid adoption ID is required for deletion.', 400);
    }

    $existing = fetch_adoption_by_id($conn, $id);
    if (!$existing) {
        json_error('Adoption record not found.', 404);
    }
    $animalId = (int)$existing['animal_id'];

    try {
        $conn->begin_transaction();
        $stmt = $conn->prepare('DELETE FROM adoptions WHERE adoption_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $stmt->close();

        sync_animal_status($conn, $animalId);
        $conn->commit();
    } catch (mysqli_sql_exception $e) {
        $conn->rollback();
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete adoption record due to existing database dependencies.', 409);
        }
        error_log('[PAWS Adoptions DELETE] ' . $e->getMessage());
        json_error('Failed to delete adoption record.', 500);
        exit;
    }

    json_success(['adoption_id' => $id], 'Adoption application deleted.', 200);
}
