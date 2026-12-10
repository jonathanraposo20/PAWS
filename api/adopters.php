<?php
/**
 * PAWS - Adopters REST API Endpoint
 *
 * GET    /api/adopters.php          List adopters with dynamically computed total_adoptions
 * GET    /api/adopters.php?id=1     Get single adopter by ID
 * POST   /api/adopters.php          Create adopter (CSRF + role protected)
 * PUT    /api/adopters.php?id=1     Update adopter (CSRF + role protected)
 * PATCH  /api/adopters.php?id=1     Partial update adopter (CSRF + role protected)
 * DELETE /api/adopters.php?id=1     Delete adopter (FK-protected with 409 Conflict)
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const ADOPTER_ID_PROOFS = ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport', 'Driving License'];
const ADOPTER_SORT_COLUMNS = [
    'adopter_id'        => 'ap.adopter_id',
    'name'              => 'ap.name',
    'city'              => 'ap.city',
    'id_proof_type'     => 'ap.id_proof_type',
    'total_adoptions'   => 'total_adoptions',
    'registration_date' => 'ap.registration_date',
];

function parse_adopter_id($raw): ?int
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

function format_adopter_row(array $row): array
{
    return [
        'adopter_id'        => (int)$row['adopter_id'],
        'name'              => (string)$row['name'],
        'phone'             => (string)$row['phone'],
        'email'             => (string)$row['email'],
        'city'              => (string)$row['city'],
        'address'           => (string)$row['address'],
        'id_proof_type'     => (string)$row['id_proof_type'],
        'id_proof_number'   => (string)$row['id_proof_number'],
        'registration_date' => (string)$row['registration_date'],
        'total_adoptions'   => (int)($row['total_adoptions'] ?? 0),
    ];
}

function validate_adopter_payload(array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $name = validate_required_string($source['name'] ?? null, 'Full Legal Name', 120, $errors, 'name');

    $phone = validate_required_string($source['phone'] ?? null, 'Mobile Number', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $email = validate_required_string($source['email'] ?? null, 'Email Address', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $city = validate_required_string($source['city'] ?? null, 'City / Region', 100, $errors, 'city');
    $address = validate_required_string($source['address'] ?? null, 'Residential Address', 1000, $errors, 'address');
    $idProofType = validate_enum($source['id_proof_type'] ?? null, ADOPTER_ID_PROOFS, 'ID Proof Document', $errors, 'id_proof_type');
    $idProofNumber = validate_required_string($source['id_proof_number'] ?? null, 'ID Reference Number', 64, $errors, 'id_proof_number');
    $regDate = validate_date($source['registration_date'] ?? null, 'Registration Date', true, $errors, 'registration_date');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    return [
        'name'              => $name,
        'phone'             => $phone,
        'email'             => $email,
        'city'              => $city,
        'address'           => $address,
        'id_proof_type'     => $idProofType,
        'id_proof_number'   => $idProofNumber,
        'registration_date' => $regDate,
    ];
}

function fetch_adopter_by_id(mysqli $conn, int $id): ?array
{
    $stmt = $conn->prepare(
        "SELECT ap.*, COUNT(ad.adoption_id) AS total_adoptions
         FROM adopters ap
         LEFT JOIN adoptions ad ON ad.adopter_id = ap.adopter_id AND ad.status = 'Completed'
         WHERE ap.adopter_id = ?
         GROUP BY ap.adopter_id
         LIMIT 1"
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
        $id = parse_adopter_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid adopter ID.', 400);
        }
        try {
            $row = fetch_adopter_by_id($conn, $id);
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Adopters GET] ' . $e->getMessage());
            json_error('Failed to retrieve adopter record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Adopter record not found.', 404);
        }
        json_success(format_adopter_row($row), 'Adopter retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['city']) && is_string($_GET['city']) && $_GET['city'] !== 'all') {
        $where[] = 'ap.city = ?';
        $types .= 's';
        $params[] = trim($_GET['city']);
    }

    if (!empty($_GET['id_proof_type']) && is_string($_GET['id_proof_type']) && $_GET['id_proof_type'] !== 'all') {
        if (!in_array($_GET['id_proof_type'], ADOPTER_ID_PROOFS, true)) {
            json_error('Invalid ID proof filter.', 400);
        }
        $where[] = 'ap.id_proof_type = ?';
        $types .= 's';
        $params[] = $_GET['id_proof_type'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(ap.name LIKE ? OR ap.email LIKE ? OR ap.phone LIKE ? OR ap.city LIKE ? OR ap.id_proof_number LIKE ?)';
            $types .= 'sssss';
            array_push($params, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'adopter_id';
    $sortCol = ADOPTER_SORT_COLUMNS[$sortKey] ?? 'ap.adopter_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM adopters ap {$whereSql}");
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT ap.*, COUNT(ad.adoption_id) AS total_adoptions
                FROM adopters ap
                LEFT JOIN adoptions ad ON ad.adopter_id = ap.adopter_id AND ad.status = 'Completed'
                {$whereSql}
                GROUP BY ap.adopter_id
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
            $items[] = format_adopter_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Adopters LIST] ' . $e->getMessage());
        json_error('Failed to retrieve adopters.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Adopters retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_adopter_payload($body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO adopters (name, phone, email, city, address, id_proof_type, id_proof_number, registration_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'ssssssss',
            $clean['name'],
            $clean['phone'],
            $clean['email'],
            $clean['city'],
            $clean['address'],
            $clean['id_proof_type'],
            $clean['id_proof_number'],
            $clean['registration_date']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $created = fetch_adopter_by_id($conn, $newId);
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('An adopter with this email address already exists.', 409);
        }
        error_log('[PAWS Adopters CREATE] ' . $e->getMessage());
        json_error('Failed to create adopter record.', 500);
        exit;
    }

    json_success(format_adopter_row($created), 'Adopter registered.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_adopter_id($_GET['id'] ?? ($body['adopter_id'] ?? null));
    if ($id === null) {
        json_error('Valid adopter ID is required for update.', 400);
    }

    $existing = fetch_adopter_by_id($conn, $id);
    if (!$existing) {
        json_error('Adopter record not found.', 404);
    }

    $clean = validate_adopter_payload($body, $method === 'PATCH', format_adopter_row($existing));

    try {
        $stmt = $conn->prepare(
            'UPDATE adopters
             SET name = ?, phone = ?, email = ?, city = ?, address = ?, id_proof_type = ?, id_proof_number = ?, registration_date = ?
             WHERE adopter_id = ?'
        );
        $stmt->bind_param(
            'ssssssssi',
            $clean['name'],
            $clean['phone'],
            $clean['email'],
            $clean['city'],
            $clean['address'],
            $clean['id_proof_type'],
            $clean['id_proof_number'],
            $clean['registration_date'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $updated = fetch_adopter_by_id($conn, $id);
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('An adopter with this email address already exists.', 409);
        }
        error_log('[PAWS Adopters UPDATE] ' . $e->getMessage());
        json_error('Failed to update adopter record.', 500);
        exit;
    }

    json_success(format_adopter_row($updated), 'Adopter updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_adopter_id($_GET['id'] ?? ($body['adopter_id'] ?? null));
    if ($id === null) {
        json_error('Valid adopter ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM adopters WHERE adopter_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1451) {
            json_error('Cannot delete adopter: linked adoption records exist.', 409);
        }
        error_log('[PAWS Adopters DELETE] ' . $e->getMessage());
        json_error('Failed to delete adopter record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Adopter record not found.', 404);
    }

    json_success(['adopter_id' => $id], 'Adopter deleted.', 200);
}
