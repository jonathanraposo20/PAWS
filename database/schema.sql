-- ============================================================================
-- PAWS - Animal Adoption & Maintenance Management System
-- Normalized MySQL / MariaDB Schema (XAMPP Compatible)
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `paws_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `paws_db`;

-- ----------------------------------------------------------------------------
-- 1. Users (Authentication & Role-Based Access Control)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'staff', 'vet') NOT NULL DEFAULT 'staff',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_active` (`role`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Animals
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `animals` (
  `animal_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `species` ENUM('Dog', 'Cat', 'Cattle', 'Rabbit', 'Bird', 'Other') NOT NULL,
  `breed` VARCHAR(100) NOT NULL,
  `age` DECIMAL(4, 1) NOT NULL,
  `gender` ENUM('Male', 'Female') NOT NULL,
  `health_status` ENUM('Healthy', 'Vaccinated', 'Under Treatment', 'Recovered', 'Special Needs') NOT NULL,
  `adoption_status` ENUM('Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment') NOT NULL DEFAULT 'Available',
  `admission_date` DATE NOT NULL,
  `photo_url` VARCHAR(500) NULL DEFAULT NULL,
  `description` TEXT NULL,
  `traits` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`animal_id`),
  KEY `idx_animals_adoption_status` (`adoption_status`),
  KEY `idx_animals_species` (`species`),
  KEY `idx_animals_gender` (`gender`),
  KEY `idx_animals_admission_date` (`admission_date`),
  CONSTRAINT `chk_animals_age_non_negative` CHECK (`age` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Adopters
-- Note: total_adoptions is NOT stored as a column; it is computed dynamically
-- from `adoptions` (COUNT where status = 'Completed').
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `adopters` (
  `adopter_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `address` TEXT NOT NULL,
  `id_proof_type` ENUM('Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport', 'Driving License') NOT NULL,
  `id_proof_number` VARCHAR(64) NOT NULL,
  `registration_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`adopter_id`),
  UNIQUE KEY `uq_adopters_email` (`email`),
  KEY `idx_adopters_city` (`city`),
  KEY `idx_adopters_id_proof_type` (`id_proof_type`),
  KEY `idx_adopters_registration_date` (`registration_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Adoptions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `adoptions` (
  `adoption_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `animal_id` INT UNSIGNED NOT NULL,
  `adopter_id` INT UNSIGNED NOT NULL,
  `application_date` DATE NOT NULL,
  `adoption_date` DATE NULL DEFAULT NULL,
  `status` ENUM('Pending', 'Approved', 'Rejected', 'Completed') NOT NULL DEFAULT 'Pending',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`adoption_id`),
  KEY `idx_adoptions_animal_id` (`animal_id`),
  KEY `idx_adoptions_adopter_id` (`adopter_id`),
  KEY `idx_adoptions_status` (`status`),
  KEY `idx_adoptions_application_date` (`application_date`),
  CONSTRAINT `fk_adoptions_animal` FOREIGN KEY (`animal_id`) REFERENCES `animals` (`animal_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_adoptions_adopter` FOREIGN KEY (`adopter_id`) REFERENCES `adopters` (`adopter_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_adoptions_dates` CHECK (`adoption_date` IS NULL OR `adoption_date` >= `application_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Foster Care
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `foster_care` (
  `foster_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `animal_id` INT UNSIGNED NOT NULL,
  `caregiver_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NULL DEFAULT NULL,
  `address` TEXT NULL,
  `placement_date` DATE NOT NULL,
  `expected_return_date` DATE NOT NULL,
  `status` ENUM('Active', 'Returned', 'Overdue') NOT NULL DEFAULT 'Active',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`foster_id`),
  KEY `idx_foster_animal_id` (`animal_id`),
  KEY `idx_foster_status` (`status`),
  KEY `idx_foster_expected_return` (`expected_return_date`),
  CONSTRAINT `fk_foster_animal` FOREIGN KEY (`animal_id`) REFERENCES `animals` (`animal_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_foster_dates` CHECK (`expected_return_date` >= `placement_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Donations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `donations` (
  `donation_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `donor_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NULL DEFAULT NULL,
  `phone` VARCHAR(25) NULL DEFAULT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `payment_method` ENUM('UPI', 'Bank Transfer', 'Card', 'Cash', 'Cheque') NOT NULL,
  `donation_type` ENUM('General', 'Medical Fund', 'Food & Nutrition', 'Shelter Expansion', 'Rescue Operations') NOT NULL,
  `date` DATE NOT NULL,
  -- Note: receipt_number is optional in the existing donation form (js/modules/donations.js);
  -- the future PHP API (api/donations.php) must auto-generate a unique receipt number when omitted.
  `receipt_number` VARCHAR(50) NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`donation_id`),
  UNIQUE KEY `uq_donations_receipt_number` (`receipt_number`),
  KEY `idx_donations_date` (`date`),
  KEY `idx_donations_type` (`donation_type`),
  KEY `idx_donations_payment_method` (`payment_method`),
  CONSTRAINT `chk_donations_amount_positive` CHECK (`amount` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Veterinarians
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `veterinarians` (
  `vet_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `specialization` VARCHAR(120) NOT NULL,
  `license_number` VARCHAR(80) NOT NULL,
  `experience_years` INT UNSIGNED NOT NULL DEFAULT 0,
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `clinic_name` VARCHAR(150) NOT NULL,
  `availability` VARCHAR(150) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`vet_id`),
  UNIQUE KEY `uq_veterinarians_license` (`license_number`),
  UNIQUE KEY `uq_veterinarians_email` (`email`),
  KEY `idx_veterinarians_specialization` (`specialization`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Medical Records
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `medical_records` (
  `record_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `animal_id` INT UNSIGNED NOT NULL,
  `vet_id` INT UNSIGNED NOT NULL,
  `diagnosis` VARCHAR(255) NOT NULL,
  `treatment` TEXT NOT NULL,
  `visit_date` DATE NOT NULL,
  `follow_up_date` DATE NULL DEFAULT NULL,
  `cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `status` ENUM('Completed', 'Under Treatment', 'Follow-up Required') NOT NULL DEFAULT 'Under Treatment',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`record_id`),
  KEY `idx_medical_animal_id` (`animal_id`),
  KEY `idx_medical_vet_id` (`vet_id`),
  KEY `idx_medical_visit_date` (`visit_date`),
  KEY `idx_medical_status` (`status`),
  CONSTRAINT `fk_medical_animal` FOREIGN KEY (`animal_id`) REFERENCES `animals` (`animal_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_medical_vet` FOREIGN KEY (`vet_id`) REFERENCES `veterinarians` (`vet_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_medical_cost_non_negative` CHECK (`cost` >= 0),
  CONSTRAINT `chk_medical_dates` CHECK (`follow_up_date` IS NULL OR `follow_up_date` >= `visit_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Staff
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `staff` (
  `staff_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `role` VARCHAR(100) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `joining_date` DATE NOT NULL,
  `employment_status` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `leave_status` ENUM('Active', 'On Leave') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`staff_id`),
  UNIQUE KEY `uq_staff_email` (`email`),
  KEY `idx_staff_department` (`department`),
  KEY `idx_staff_employment_leave` (`employment_status`, `leave_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Volunteers
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `volunteers` (
  `volunteer_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `joining_date` DATE NOT NULL,
  `assigned_responsibility` VARCHAR(150) NOT NULL,
  `availability` VARCHAR(120) NOT NULL,
  `status` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`volunteer_id`),
  UNIQUE KEY `uq_volunteers_email` (`email`),
  KEY `idx_volunteers_status` (`status`),
  KEY `idx_volunteers_responsibility` (`assigned_responsibility`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
