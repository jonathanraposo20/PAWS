<?php
/**
 * PAWS - Live Dashboard Aggregate Endpoint
 *
 * GET /api/dashboard.php
 * Computes all dashboard metrics, chart breakdowns, featured animals, and recent adoptions
 * using aggregate SQL queries.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/auth_guard.php';

require_method('GET');
$user = require_auth();
$conn = get_db();

try {
    // 1. Animals aggregates & species/status counts
    $animalRow = $conn->query(
        "SELECT
            COUNT(*) AS total_animals,
            SUM(adoption_status = 'Available') AS available_animals,
            SUM(adoption_status = 'Pending') AS pending_animals,
            SUM(adoption_status = 'Adopted') AS adopted_animals,
            SUM(adoption_status = 'In Foster') AS in_foster_animals,
            SUM(adoption_status = 'Under Treatment') AS treatment_animals,
            COUNT(DISTINCT species) AS distinct_species
         FROM animals"
    )->fetch_assoc();

    // 2. Adopters total
    $adopterRow = $conn->query('SELECT COUNT(*) AS total_adopters FROM adopters')->fetch_assoc();

    // 3. Adoptions pending count & 12-month completed trend
    $adoptionRow = $conn->query(
        "SELECT SUM(status = 'Pending') AS pending_adoptions FROM adoptions"
    )->fetch_assoc();

    $trendMap = [];
    $trendRes = $conn->query(
        "SELECT DATE_FORMAT(COALESCE(adoption_date, application_date), '%Y-%m') AS ym, COUNT(*) AS cnt
         FROM adoptions
         WHERE status = 'Completed'
           AND COALESCE(adoption_date, application_date) >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
         GROUP BY ym"
    );
    while ($tr = $trendRes->fetch_assoc()) {
        $trendMap[(string)$tr['ym']] = (int)$tr['cnt'];
    }

    $trendLabels = [];
    $trendValues = [];
    $now = new DateTimeImmutable('first day of this month');
    for ($i = 11; $i >= 0; $i--) {
        $dt = $now->modify("-{$i} months");
        $ym = $dt->format('Y-m');
        $trendLabels[] = $dt->format('M');
        $trendValues[] = $trendMap[$ym] ?? 0;
    }

    // 4. Foster care aggregates
    $fosterRow = $conn->query(
        "SELECT COUNT(*) AS total_fosters, SUM(status IN ('Active', 'Overdue')) AS active_fosters FROM foster_care"
    )->fetch_assoc();

    // 5. Donations aggregates
    $donationRow = $conn->query('SELECT COALESCE(SUM(amount), 0) AS total_donations FROM donations')->fetch_assoc();

    // 6. Medical records & Veterinarians aggregates
    $medicalRow = $conn->query(
        "SELECT COUNT(*) AS total_medical_records, SUM(status = 'Under Treatment') AS active_treatments FROM medical_records"
    )->fetch_assoc();
    $vetRow = $conn->query('SELECT COUNT(*) AS total_veterinarians FROM veterinarians')->fetch_assoc();

    // 7. Staff & Volunteers aggregates
    $staffRow = $conn->query(
        "SELECT COUNT(*) AS total_staff, SUM(leave_status = 'On Leave') AS staff_on_leave FROM staff"
    )->fetch_assoc();
    $volunteerRow = $conn->query(
        "SELECT COUNT(*) AS total_volunteers, SUM(status = 'Active') AS active_volunteers FROM volunteers"
    )->fetch_assoc();

    // 8. Featured available animals (limit 4)
    $featured = [];
    $featRes = $conn->query(
        "SELECT animal_id, name, species, breed, age, gender, health_status, adoption_status, admission_date, photo_url, description
         FROM animals
         WHERE adoption_status = 'Available'
         ORDER BY animal_id DESC
         LIMIT 4"
    );
    while ($r = $featRes->fetch_assoc()) {
        $r['animal_id'] = (int)$r['animal_id'];
        $r['age'] = (float)$r['age'];
        $featured[] = $r;
    }

    // 9. Recent adoption applications (limit 5)
    $recentAdoptions = [];
    $recRes = $conn->query(
        "SELECT ad.adoption_id, ad.animal_id, ad.adopter_id, ad.application_date, ad.adoption_date, ad.status,
                a.name AS animal_name, a.photo_url AS animal_photo, ap.name AS adopter_name
         FROM adoptions ad
         LEFT JOIN animals a ON a.animal_id = ad.animal_id
         LEFT JOIN adopters ap ON ap.adopter_id = ad.adopter_id
         ORDER BY ad.adoption_id DESC
         LIMIT 5"
    );
    while ($r = $recRes->fetch_assoc()) {
        $r['adoption_id'] = (int)$r['adoption_id'];
        $r['animal_id'] = (int)$r['animal_id'];
        $r['adopter_id'] = (int)$r['adopter_id'];
        $recentAdoptions[] = $r;
    }
} catch (mysqli_sql_exception $e) {
    error_log('[PAWS Dashboard] Aggregate query failed: ' . $e->getMessage());
    json_error('Failed to load dashboard metrics.', 500);
    exit;
}

json_success([
    'stats' => [
        'totalAnimals'         => (int)($animalRow['total_animals'] ?? 0),
        'availableAnimals'     => (int)($animalRow['available_animals'] ?? 0),
        'distinctSpecies'      => (int)($animalRow['distinct_species'] ?? 0),
        'totalAdopters'        => (int)($adopterRow['total_adopters'] ?? 0),
        'pendingAdoptions'     => (int)($adoptionRow['pending_adoptions'] ?? 0),
        'totalDonations'       => (float)($donationRow['total_donations'] ?? 0),
        'staffOnLeave'         => (int)($staffRow['staff_on_leave'] ?? 0),
        'totalStaff'           => (int)($staffRow['total_staff'] ?? 0),
        'totalFosters'         => (int)($fosterRow['total_fosters'] ?? 0),
        'activeFosters'        => (int)($fosterRow['active_fosters'] ?? 0),
        'totalMedicalRecords'  => (int)($medicalRow['total_medical_records'] ?? 0),
        'activeTreatments'     => (int)($medicalRow['active_treatments'] ?? 0),
        'totalVeterinarians'   => (int)($vetRow['total_veterinarians'] ?? 0),
        'totalVolunteers'      => (int)($volunteerRow['total_volunteers'] ?? 0),
        'activeVolunteers'     => (int)($volunteerRow['active_volunteers'] ?? 0),
    ],
    'breakdown' => [
        'available' => (int)($animalRow['available_animals'] ?? 0),
        'pending'   => (int)($animalRow['pending_animals'] ?? 0),
        'adopted'   => (int)($animalRow['adopted_animals'] ?? 0),
        'inFoster'  => (int)($animalRow['in_foster_animals'] ?? 0),
        'treatment' => (int)($animalRow['treatment_animals'] ?? 0),
    ],
    'trend' => [
        'labels' => $trendLabels,
        'values' => $trendValues,
    ],
    'featured_animals' => $featured,
    'recent_adoptions' => $recentAdoptions,
], 'Dashboard metrics retrieved.', 200);
