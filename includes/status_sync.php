<?php
/**
 * PAWS - Transactional Animal Adoption Status Synchronization
 *
 * Mirrors the precedence rules of PAWS.DataService._syncAnimalStatus:
 * 1. Completed adoption -> 'Adopted'
 * 2. Active or Overdue foster_care -> 'In Foster'
 * 3. Pending or Approved adoption -> 'Pending'
 * 4. Otherwise, if current status is relationship-driven ('Adopted', 'In Foster', 'Pending'),
 *    revert to 'Available' (preserving manual 'Under Treatment' when medical status requires it).
 *
 * Must be called inside an active MySQLi transaction.
 */

declare(strict_types=1);

function sync_animal_status(mysqli $conn, int $animalId): ?string
{
    if ($animalId <= 0) {
        return null;
    }

    $stmt = $conn->prepare('SELECT adoption_status FROM animals WHERE animal_id = ? FOR UPDATE');
    $stmt->bind_param('i', $animalId);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$row) {
        return null;
    }

    $currentStatus = (string)$row['adoption_status'];
    $nextStatus = $currentStatus;

    // 1. Completed adoption takes highest priority
    $stmt = $conn->prepare("SELECT 1 FROM adoptions WHERE animal_id = ? AND status = 'Completed' LIMIT 1");
    $stmt->bind_param('i', $animalId);
    $stmt->execute();
    $hasCompleted = (bool)$stmt->get_result()->fetch_row();
    $stmt->close();

    if ($hasCompleted) {
        $nextStatus = 'Adopted';
    } else {
        // 2. Active or Overdue foster placement
        $stmt = $conn->prepare("SELECT 1 FROM foster_care WHERE animal_id = ? AND status IN ('Active', 'Overdue') LIMIT 1");
        $stmt->bind_param('i', $animalId);
        $stmt->execute();
        $hasFoster = (bool)$stmt->get_result()->fetch_row();
        $stmt->close();

        if ($hasFoster) {
            $nextStatus = 'In Foster';
        } else {
            // 3. Pending or Approved adoption
            $stmt = $conn->prepare("SELECT 1 FROM adoptions WHERE animal_id = ? AND status IN ('Pending', 'Approved') LIMIT 1");
            $stmt->bind_param('i', $animalId);
            $stmt->execute();
            $hasPending = (bool)$stmt->get_result()->fetch_row();
            $stmt->close();

            if ($hasPending) {
                $nextStatus = 'Pending';
            } elseif (in_array($currentStatus, ['Adopted', 'In Foster', 'Pending'], true)) {
                // 4. Revert relationship-driven statuses to Available; preserve 'Under Treatment'
                $nextStatus = 'Available';
            }
        }
    }

    if ($nextStatus !== $currentStatus) {
        $upd = $conn->prepare('UPDATE animals SET adoption_status = ? WHERE animal_id = ?');
        $upd->bind_param('si', $nextStatus, $animalId);
        $upd->execute();
        $upd->close();
    }

    return $nextStatus;
}
