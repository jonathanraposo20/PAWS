<?php
/**
 * PAWS - Animals REST API Endpoint
 *
 * GET    /api/animals.php          List animals (supports search, filters, allowlisted sort, optional pagination)
 * GET    /api/animals.php?id=1     Get single animal by ID
 * POST   /api/animals.php          Create animal (CSRF + role protected)
 * PUT    /api/animals.php?id=1     Update animal (CSRF + role protected)
 * PATCH  /api/animals.php?id=1     Update animal (CSRF + role protected)
 * DELETE /api/animals.php?id=1     Delete animal (CSRF + role protected, FK-safe)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const ANIMAL_SPECIES = ['Dog', 'Cat', 'Cattle', 'Rabbit', 'Bird', 'Other'];
const ANIMAL_GENDERS = ['Male', 'Female'];
const ANIMAL_HEALTH_STATUSES = ['Healthy', 'Vaccinated', 'Under Treatment', 'Recovered', 'Special Needs'];
const ANIMAL_ADOPTION_STATUSES = ['Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment'];
const ANIMAL_SORT_COLUMNS = [
    'animal_id'       => 'animal_id',
    'name'            => 'name',
    'species'         => 'species',
    'breed'           => 'breed',
    'age'             => 'age',
    'gender'          => 'gender',
    'health_status'   => 'health_status',
    'adoption_status' => 'adoption_status',
    'admission_date'  => 'admission_date',
];

function format_animal_row(array $row): array
{
    $traits = [];
    if (!empty($row['traits'])) {
        $decoded = json_decode((string)$row['traits'], true);
        if (is_array($decoded)) {
            $traits = $decoded;
        }
    }

    return [
        'animal_id'       => (int)$row['animal_id'],
        'name'            => (string)$row['name'],
        'species'         => (string)$row['species'],
        'breed'           => (string)$row['breed'],
        'age'             => (float)$row['age'],
        'gender'          => (string)$row['gender'],
        'health_status'   => (string)$row['health_status'],
        'adoption_status' => (string)$row['adoption_status'],
        'admission_date'  => (string)$row['admission_date'],
        'photo_url'       => $row['photo_url'] !== null ? (string)$row['photo_url'] : '',
        'description'     => $row['description'] !== null ? (string)$row['description'] : '',
        'traits'          => $traits,
    ];
}

function parse_positive_id($raw): ?int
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

function validate_animal_payload(array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];

    $source = $body;
    if ($isPartial && $existing !== null) {
        $source = array_merge($existing, $body);
    }

    $name = validate_required_string($source['name'] ?? null, 'Animal Name', 100, $errors, 'name');
    $species = validate_enum($source['species'] ?? null, ANIMAL_SPECIES, 'Species', $errors, 'species');
    $breed = validate_required_string($source['breed'] ?? null, 'Breed', 100, $errors, 'breed');
    $age = validate_number($source['age'] ?? null, 'Age', 0.0, 99.9, $errors, 'age');
    $gender = validate_enum($source['gender'] ?? null, ANIMAL_GENDERS, 'Gender', $errors, 'gender');
    $healthStatus = validate_enum($source['health_status'] ?? null, ANIMAL_HEALTH_STATUSES, 'Health Status', $errors, 'health_status');
    $adoptionStatus = validate_enum($source['adoption_status'] ?? 'Available', ANIMAL_ADOPTION_STATUSES, 'Adoption Status', $errors, 'adoption_status');
    $admissionDate = validate_date($source['admission_date'] ?? null, 'Admission Date', true, $errors, 'admission_date');
    $photoUrl = validate_photo_url($source['photo_url'] ?? null, $errors, 'photo_url');
    $description = validate_optional_string($source['description'] ?? null, 'Description', 2000, $errors, 'description');
    $traits = validate_traits($source['traits'] ?? [], $errors, 'traits');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    return [
        'name'            => $name,
        'species'         => $species,
        'breed'           => $breed,
        'age'             => round((float)$age, 1),
        'gender'          => $gender,
        'health_status'   => $healthStatus,
        'adoption_status' => $adoptionStatus,
        'admission_date'  => $admissionDate,
        'photo_url'       => $photoUrl,
        'description'     => $description,
        'traits_json'     => json_encode($traits, JSON_UNESCAPED_UNICODE),
    ];
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_positive_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid animal ID.', 400);
        }

        try {
            $stmt = $conn->prepare('SELECT * FROM animals WHERE animal_id = ? LIMIT 1');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $stmt->close();
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Animals GET] ' . $e->getMessage());
            json_error('Failed to retrieve animal record.', 500);
            exit;
        }

        if (!$row) {
            json_error('Animal record not found.', 404);
        }

        json_success(format_animal_row($row), 'Animal retrieved.', 200);
    }

    // List animals with optional search, allowlisted filters, sort, and pagination
    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['species']) && is_string($_GET['species']) && $_GET['species'] !== 'all') {
        if (!in_array($_GET['species'], ANIMAL_SPECIES, true)) {
            json_error('Invalid species filter.', 400);
        }
        $where[] = 'species = ?';
        $types .= 's';
        $params[] = $_GET['species'];
    }

    if (!empty($_GET['adoption_status']) && is_string($_GET['adoption_status']) && $_GET['adoption_status'] !== 'all') {
        if (!in_array($_GET['adoption_status'], ANIMAL_ADOPTION_STATUSES, true)) {
            json_error('Invalid adoption status filter.', 400);
        }
        $where[] = 'adoption_status = ?';
        $types .= 's';
        $params[] = $_GET['adoption_status'];
    }

    if (!empty($_GET['gender']) && is_string($_GET['gender']) && $_GET['gender'] !== 'all') {
        if (!in_array($_GET['gender'], ANIMAL_GENDERS, true)) {
            json_error('Invalid gender filter.', 400);
        }
        $where[] = 'gender = ?';
        $types .= 's';
        $params[] = $_GET['gender'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(name LIKE ? OR breed LIKE ? OR species LIKE ? OR description LIKE ?)';
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'animal_id';
    $sortCol = ANIMAL_SORT_COLUMNS[$sortKey] ?? 'animal_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';

    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $sql = "SELECT * FROM animals {$whereSql} ORDER BY {$sortCol} {$sortOrder}";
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
            $items[] = format_animal_row($row);
        }
        $stmt->close();

        // Count all matching records independently of the current page.
        $countSql = "SELECT COUNT(*) AS total FROM animals {$whereSql}";
        $countStmt = $conn->prepare($countSql);
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $countRow = $countStmt->get_result()->fetch_assoc();
        $total = (int)($countRow['total'] ?? 0);
        $countStmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Animals LIST] ' . $e->getMessage());
        json_error('Failed to retrieve animals.', 500);
        exit;
    }

    json_success([
        'items' => $items,
        'total' => $total,
    ], 'Animals retrieved.', 200);
}

// State-changing operations require admin or staff role + CSRF verification
$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_animal_payload($body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO animals (name, species, breed, age, gender, health_status, adoption_status, admission_date, photo_url, description, traits)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'sssdsssssss',
            $clean['name'],
            $clean['species'],
            $clean['breed'],
            $clean['age'],
            $clean['gender'],
            $clean['health_status'],
            $clean['adoption_status'],
            $clean['admission_date'],
            $clean['photo_url'],
            $clean['description'],
            $clean['traits_json']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM animals WHERE animal_id = ? LIMIT 1');
        $fetch->bind_param('i', $newId);
        $fetch->execute();
        $created = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Animals CREATE] ' . $e->getMessage());
        json_error('Failed to create animal record.', 500);
        exit;
    }

    json_success(format_animal_row($created), 'Animal created.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_positive_id($_GET['id'] ?? ($body['animal_id'] ?? null));
    if ($id === null) {
        json_error('Valid animal ID is required for update.', 400);
    }

    try {
        $check = $conn->prepare('SELECT * FROM animals WHERE animal_id = ? LIMIT 1');
        $check->bind_param('i', $id);
        $check->execute();
        $existingRow = $check->get_result()->fetch_assoc();
        $check->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Animals UPDATE CHECK] ' . $e->getMessage());
        json_error('Failed to load animal record.', 500);
        exit;
    }

    if (!$existingRow) {
        json_error('Animal record not found.', 404);
    }

    $existingFormatted = format_animal_row($existingRow);
    $clean = validate_animal_payload($body, $method === 'PATCH', $existingFormatted);

    try {
        $stmt = $conn->prepare(
            'UPDATE animals
             SET name = ?, species = ?, breed = ?, age = ?, gender = ?, health_status = ?, adoption_status = ?, admission_date = ?, photo_url = ?, description = ?, traits = ?
             WHERE animal_id = ?'
        );
        $stmt->bind_param(
            'sssdsssssssi',
            $clean['name'],
            $clean['species'],
            $clean['breed'],
            $clean['age'],
            $clean['gender'],
            $clean['health_status'],
            $clean['adoption_status'],
            $clean['admission_date'],
            $clean['photo_url'],
            $clean['description'],
            $clean['traits_json'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM animals WHERE animal_id = ? LIMIT 1');
        $fetch->bind_param('i', $id);
        $fetch->execute();
        $updated = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Animals UPDATE] ' . $e->getMessage());
        json_error('Failed to update animal record.', 500);
        exit;
    }

    json_success(format_animal_row($updated), 'Animal updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_positive_id($_GET['id'] ?? ($body['animal_id'] ?? null));
    if ($id === null) {
        json_error('Valid animal ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM animals WHERE animal_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete animal: linked adoption, foster care, or medical records exist.', 409);
        }
        error_log('[PAWS Animals DELETE] ' . $e->getMessage());
        json_error('Failed to delete animal record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Animal record not found.', 404);
    }

    json_success(['animal_id' => $id], 'Animal deleted.', 200);
}
