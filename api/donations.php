<?php
/**
 * PAWS - Donations REST API Endpoint
 *
 * GET    /api/donations.php          List donations (search, filters, allowlisted sort, pagination)
 * GET    /api/donations.php?id=1     Get single donation by ID
 * POST   /api/donations.php          Create donation (auto-generates unique receipt_number if omitted)
 * PUT    /api/donations.php?id=1     Update donation
 * PATCH  /api/donations.php?id=1     Partial update donation
 * DELETE /api/donations.php?id=1     Delete donation
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';
require_once __DIR__ . '/../includes/validator.php';

const DONATION_PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Card', 'Cash', 'Cheque'];
const DONATION_TYPES = ['General', 'Medical Fund', 'Food & Nutrition', 'Shelter Expansion', 'Rescue Operations'];
const DONATION_SORT_COLUMNS = [
    'donation_id'    => 'donation_id',
    'receipt_number' => 'receipt_number',
    'donor_name'     => 'donor_name',
    'amount'         => 'amount',
    'payment_method' => 'payment_method',
    'donation_type'  => 'donation_type',
    'date'           => 'date',
];

function parse_donation_id($raw): ?int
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

function format_donation_row(array $row): array
{
    return [
        'donation_id'    => (int)$row['donation_id'],
        'donor_name'     => (string)$row['donor_name'],
        'email'          => $row['email'] !== null ? (string)$row['email'] : '',
        'phone'          => $row['phone'] !== null ? (string)$row['phone'] : '',
        'amount'         => (float)$row['amount'],
        'payment_method' => (string)$row['payment_method'],
        'donation_type'  => (string)$row['donation_type'],
        'date'           => (string)$row['date'],
        'receipt_number' => (string)$row['receipt_number'],
        'notes'          => $row['notes'] !== null ? (string)$row['notes'] : '',
    ];
}

function generate_unique_receipt(mysqli $conn, string $dateStr): string
{
    $year = substr($dateStr, 0, 4);
    if (!preg_match('/^\d{4}$/', $year)) {
        $year = date('Y');
    }

    $res = $conn->query('SELECT COALESCE(MAX(donation_id), 0) AS max_id FROM donations');
    $row = $res->fetch_assoc();
    $seq = ((int)($row['max_id'] ?? 0)) + 1;

    for ($attempt = 0; $attempt < 10; $attempt++) {
        $candidate = sprintf('PAWS-DON-%s-%03d', $year, $seq + $attempt);
        $chk = $conn->prepare('SELECT 1 FROM donations WHERE receipt_number = ? LIMIT 1');
        $chk->bind_param('s', $candidate);
        $chk->execute();
        $exists = (bool)$chk->get_result()->fetch_row();
        $chk->close();
        if (!$exists) {
            return $candidate;
        }
    }

    return sprintf('PAWS-DON-%s-%s', $year, strtoupper(bin2hex(random_bytes(3))));
}

function validate_donation_payload(mysqli $conn, array $body, bool $isPartial = false, ?array $existing = null): array
{
    $errors = [];
    $source = ($isPartial && $existing !== null) ? array_merge($existing, $body) : $body;

    $donorName = validate_required_string($source['donor_name'] ?? null, 'Donor Name', 120, $errors, 'donor_name');
    $amount = validate_number($source['amount'] ?? null, 'Donation Amount', 0.01, 999999999.99, $errors, 'amount');
    $paymentMethod = validate_enum($source['payment_method'] ?? null, DONATION_PAYMENT_METHODS, 'Payment Method', $errors, 'payment_method');
    $donationType = validate_enum($source['donation_type'] ?? null, DONATION_TYPES, 'Fund Category', $errors, 'donation_type');
    $date = validate_date($source['date'] ?? null, 'Donation Date', true, $errors, 'date');

    $email = validate_optional_string($source['email'] ?? null, 'Donor Email', 150, $errors, 'email');
    if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $phone = validate_optional_string($source['phone'] ?? null, 'Donor Phone', 25, $errors, 'phone');
    if ($phone !== null && !preg_match('/^(\+91|91|0)?[6-9]\d{9}$/', preg_replace('/[\s\-()]/', '', $phone))) {
        $errors['phone'] = 'Please enter a valid 10-digit mobile number (+91).';
    }

    $receiptNumber = validate_optional_string($source['receipt_number'] ?? null, 'Receipt Number', 50, $errors, 'receipt_number');
    $notes = validate_optional_string($source['notes'] ?? null, 'Notes', 2000, $errors, 'notes');

    if (!empty($errors)) {
        json_error('Validation failed.', 422, $errors);
    }

    if ($receiptNumber === null) {
        if ($existing !== null && !empty($existing['receipt_number'])) {
            $receiptNumber = (string)$existing['receipt_number'];
        } else {
            $receiptNumber = generate_unique_receipt($conn, (string)$date);
        }
    }

    return [
        'donor_name'     => $donorName,
        'email'          => $email,
        'phone'          => $phone,
        'amount'         => round((float)$amount, 2),
        'payment_method' => $paymentMethod,
        'donation_type'  => $donationType,
        'date'           => $date,
        'receipt_number' => $receiptNumber,
        'notes'          => $notes,
    ];
}

$method = require_method('GET', 'POST', 'PUT', 'PATCH', 'DELETE');
$user = require_auth();
$conn = get_db();

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = parse_donation_id($_GET['id']);
        if ($id === null) {
            json_error('Invalid donation ID.', 400);
        }
        try {
            $stmt = $conn->prepare('SELECT * FROM donations WHERE donation_id = ? LIMIT 1');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $stmt->close();
        } catch (mysqli_sql_exception $e) {
            error_log('[PAWS Donations GET] ' . $e->getMessage());
            json_error('Failed to retrieve donation record.', 500);
            exit;
        }
        if (!$row) {
            json_error('Donation record not found.', 404);
        }
        json_success(format_donation_row($row), 'Donation retrieved.', 200);
    }

    $where = [];
    $types = '';
    $params = [];

    if (!empty($_GET['payment_method']) && is_string($_GET['payment_method']) && $_GET['payment_method'] !== 'all') {
        if (!in_array($_GET['payment_method'], DONATION_PAYMENT_METHODS, true)) {
            json_error('Invalid payment method filter.', 400);
        }
        $where[] = 'payment_method = ?';
        $types .= 's';
        $params[] = $_GET['payment_method'];
    }

    if (!empty($_GET['donation_type']) && is_string($_GET['donation_type']) && $_GET['donation_type'] !== 'all') {
        if (!in_array($_GET['donation_type'], DONATION_TYPES, true)) {
            json_error('Invalid donation type filter.', 400);
        }
        $where[] = 'donation_type = ?';
        $types .= 's';
        $params[] = $_GET['donation_type'];
    }

    if (!empty($_GET['search']) && is_string($_GET['search'])) {
        $q = trim($_GET['search']);
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(donor_name LIKE ? OR email LIKE ? OR phone LIKE ? OR receipt_number LIKE ? OR notes LIKE ? OR payment_method LIKE ?)';
            $types .= 'ssssss';
            array_push($params, $like, $like, $like, $like, $like, $like);
        }
    }

    $sortKey = (isset($_GET['sort']) && is_string($_GET['sort'])) ? $_GET['sort'] : 'donation_id';
    $sortCol = DONATION_SORT_COLUMNS[$sortKey] ?? 'donation_id';
    $sortOrder = (isset($_GET['order']) && is_string($_GET['order']) && strtolower($_GET['order']) === 'asc') ? 'ASC' : 'DESC';
    $whereSql = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $usePagination = isset($_GET['page']) || isset($_GET['page_size']);
    $page = max(1, (int)($_GET['page'] ?? 1));
    $pageSize = min(100, max(1, (int)($_GET['page_size'] ?? 20)));
    $offset = ($page - 1) * $pageSize;

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM donations {$whereSql}");
        if ($types !== '') {
            $countStmt->bind_param($types, ...$params);
        }
        $countStmt->execute();
        $totalCount = (int)($countStmt->get_result()->fetch_assoc()['total'] ?? 0);
        $countStmt->close();

        $sql = "SELECT * FROM donations {$whereSql} ORDER BY {$sortCol} {$sortOrder}";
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
            $items[] = format_donation_row($row);
        }
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Donations LIST] ' . $e->getMessage());
        json_error('Failed to retrieve donations.', 500);
        exit;
    }

    json_success(['items' => $items, 'total' => $totalCount], 'Donations retrieved.', 200);
}

$user = require_role(['admin', 'staff']);
$body = read_json_body();
verify_csrf_token($body);

if ($method === 'POST') {
    $clean = validate_donation_payload($conn, $body, false);

    try {
        $stmt = $conn->prepare(
            'INSERT INTO donations (donor_name, email, phone, amount, payment_method, donation_type, date, receipt_number, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param(
            'sssdsssss',
            $clean['donor_name'],
            $clean['email'],
            $clean['phone'],
            $clean['amount'],
            $clean['payment_method'],
            $clean['donation_type'],
            $clean['date'],
            $clean['receipt_number'],
            $clean['notes']
        );
        $stmt->execute();
        $newId = (int)$conn->insert_id;
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM donations WHERE donation_id = ? LIMIT 1');
        $fetch->bind_param('i', $newId);
        $fetch->execute();
        $created = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A donation with this receipt number already exists.', 409);
        }
        error_log('[PAWS Donations CREATE] ' . $e->getMessage());
        json_error('Failed to record donation.', 500);
        exit;
    }

    json_success(format_donation_row($created), 'Donation recorded.', 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    $id = parse_donation_id($_GET['id'] ?? ($body['donation_id'] ?? null));
    if ($id === null) {
        json_error('Valid donation ID is required for update.', 400);
    }

    try {
        $check = $conn->prepare('SELECT * FROM donations WHERE donation_id = ? LIMIT 1');
        $check->bind_param('i', $id);
        $check->execute();
        $existingRow = $check->get_result()->fetch_assoc();
        $check->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Donations UPDATE CHECK] ' . $e->getMessage());
        json_error('Failed to load donation record.', 500);
        exit;
    }

    if (!$existingRow) {
        json_error('Donation record not found.', 404);
    }

    $clean = validate_donation_payload($conn, $body, $method === 'PATCH', format_donation_row($existingRow));

    try {
        $stmt = $conn->prepare(
            'UPDATE donations
             SET donor_name = ?, email = ?, phone = ?, amount = ?, payment_method = ?, donation_type = ?, date = ?, receipt_number = ?, notes = ?
             WHERE donation_id = ?'
        );
        $stmt->bind_param(
            'sssdsssssi',
            $clean['donor_name'],
            $clean['email'],
            $clean['phone'],
            $clean['amount'],
            $clean['payment_method'],
            $clean['donation_type'],
            $clean['date'],
            $clean['receipt_number'],
            $clean['notes'],
            $id
        );
        $stmt->execute();
        $stmt->close();

        $fetch = $conn->prepare('SELECT * FROM donations WHERE donation_id = ? LIMIT 1');
        $fetch->bind_param('i', $id);
        $fetch->execute();
        $updated = $fetch->get_result()->fetch_assoc();
        $fetch->close();
    } catch (mysqli_sql_exception $e) {
        if ((int)$e->getCode() === 1062) {
            json_error('A donation with this receipt number already exists.', 409);
        }
        error_log('[PAWS Donations UPDATE] ' . $e->getMessage());
        json_error('Failed to update donation record.', 500);
        exit;
    }

    json_success(format_donation_row($updated), 'Donation updated.', 200);
}

if ($method === 'DELETE') {
    $id = parse_donation_id($_GET['id'] ?? ($body['donation_id'] ?? null));
    if ($id === null) {
        json_error('Valid donation ID is required for deletion.', 400);
    }

    try {
        $stmt = $conn->prepare('DELETE FROM donations WHERE donation_id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
    } catch (mysqli_sql_exception $e) {
        error_log('[PAWS Donations DELETE] ' . $e->getMessage());
        json_error('Failed to delete donation record.', 500);
        exit;
    }

    if ($affected === 0) {
        json_error('Donation record not found.', 404);
    }

    json_success(['donation_id' => $id], 'Donation deleted.', 200);
}
