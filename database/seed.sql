-- ============================================================================
-- PAWS - Animal Adoption & Maintenance Management System
-- MySQL / MariaDB Seed Data (Extracted from js/paws-core.js INITIAL_MOCK_DATA)
-- ============================================================================

USE `paws_db`;

-- ----------------------------------------------------------------------------
-- Initial Administrator Account (NOT seeded with a hardcoded password)
-- Generate a secure bcrypt hash locally using XAMPP PHP CLI:
--   C:\xampp\php\php.exe -r "echo password_hash('YourStrongPassword', PASSWORD_DEFAULT), PHP_EOL;"
-- Then insert via phpMyAdmin or MySQL CLI:
--   INSERT INTO `users` (`full_name`, `email`, `password_hash`, `role`, `is_active`)
--   VALUES ('Shelter Admin', 'admin@paws-shelter.org', '<PASTE_GENERATED_HASH>', 'admin', 1);
-- ----------------------------------------------------------------------------

-- Table: animals (15 rows)
INSERT IGNORE INTO `animals` (`animal_id`, `name`, `species`, `breed`, `age`, `gender`, `health_status`, `adoption_status`, `photo_url`, `description`, `admission_date`, `traits`) VALUES
  (1, 'Sheru', 'Dog', 'Indian Pariah (Indie)', 2, 'Male', 'Healthy', 'Available', 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=80', 'Extremely energetic, affectionate indie pup rescued from Mapusa market. Fully vaccinated, sterilised, and loves playing fetch.', '2026-01-14', '["High Energy","Child Friendly","Vaccinated","House Trained"]'),
  (2, 'Bella', 'Dog', 'Golden Retriever Mix', 3, 'Female', 'Healthy', 'Adopted', 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=80', 'Gentle golden girl with warm honey eyes. Successfully adopted by the Deshmukh family in Miramar. Loves swimming in gentle waters.', '2026-01-20', '["Calm Temperament","Swimmer","Gentle with Kids"]'),
  (3, 'Milo', 'Cat', 'Domestic Shorthair', 1, 'Male', 'Healthy', 'Pending', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=700&q=80', 'Playful ginger tabby kitten who loves feather teasers and warm sunny windowsills. 100% litter-box trained and purrs loudly.', '2026-02-02', '["Litter Trained","Playful","Indoor Cat","Purr Machine"]'),
  (4, 'Bruno', 'Dog', 'German Shepherd Mix', 4, 'Male', 'Recovered', 'Pending', 'https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&w=700&q=80', 'Alert, disciplined companion dog. Fully recovered from a minor stifle joint sprain. Adoption screening in progress with Priya Fernandes.', '2026-02-15', '["Loyal Guard","Leash Trained","Intelligent"]'),
  (5, 'Luna', 'Cat', 'Persian Mix', 2, 'Female', 'Vaccinated', 'In Foster', 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=80', 'Serene calico long-hair cat. Currently staying in a peaceful foster home in Fontainhas, Panaji, recovering after routine spay surgery.', '2026-02-28', '["Quiet","Affectionate","Indoor Lap Cat"]'),
  (6, 'Gauri', 'Cattle', 'Gir Cow Cross', 5, 'Female', 'Under Treatment', 'Under Treatment', 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=700&q=80', 'Rescued from road traffic near Ponda bypass. Receiving antiseptic hoof care and nutritive feed in our sanctuary paddock.', '2026-03-05', '["Sanctuary Resident","Docile","Hoof Care Active"]'),
  (7, 'Simba', 'Dog', 'Labrador Retriever', 2, 'Male', 'Healthy', 'Pending', 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=700&q=80', 'Gorgeous chocolate Labrador. Loving, polite, and great with children and other pets. Surrendered due to family relocation.', '2026-03-12', '["Water Lover","Friendly","Obedient","Great with Dogs"]'),
  (8, 'Daisy', 'Dog', 'Beagle', 1, 'Female', 'Healthy', 'Pending', 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=700&q=80', 'Spirited tri-color beagle puppy with a cheerful tail wag. Loves sniffing backyard trails and snuggling on blankets.', '2026-03-20', '["Playful Puppy","Curious","Cuddle Bug"]'),
  (9, 'Chiku', 'Rabbit', 'Indian White Bunny', 1, 'Male', 'Healthy', 'Pending', 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=700&q=80', 'Gentle white bunny with soft velvet ears. Rescued from an abandoned cage. Enjoys fresh coriander, carrots, and clean straw.', '2026-04-01', '["Herbivore","Quiet","Gentle Handler"]'),
  (10, 'Rani', 'Dog', 'Indian Pariah (Indie)', 3, 'Female', 'Healthy', 'Adopted', 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=700&q=80', 'Highly intelligent and loyal indie dog. Adopted by the Kamat family in Margao with a fenced yard.', '2026-04-10', '["Intelligent","Loyal","Adopted"]'),
  (11, 'Oscar', 'Cat', 'Siamese Mix', 2, 'Male', 'Special Needs', 'In Foster', 'https://images.unsplash.com/photo-1513360309081-37ff0c47bd0c?auto=format&fit=crop&w=700&q=80', 'Three-legged champion with striking blue eyes. Amputated after an old injury, now climbs and hops with joy. Looking for an indoor home.', '2026-04-18', '["Special Needs","Vocal","Affectionate","Inspiring"]'),
  (12, 'Rocky', 'Dog', 'Rottweiler Mix', 4, 'Male', 'Vaccinated', 'Pending', 'https://images.unsplash.com/photo-1567752881298-894bb81f9379?auto=format&fit=crop&w=700&q=80', 'Sturdy, well-mannered boy. Understands basic commands in English and Konkani. Application under verification with Rajesh Shirodkar.', '2026-05-02', '["Strong Companion","Trained","Protective"]'),
  (13, 'Ginger', 'Cat', 'Tabby', 2, 'Female', 'Healthy', 'In Foster', 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=700&q=80', 'Warm-hearted orange tabby. Currently staying with caregiver Nikhil in Socorro for socialisation and comfort care.', '2026-05-14', '["Friendly","Loves Brushing","Curious"]'),
  (14, 'Coco', 'Dog', 'Cocker Spaniel Mix', 2, 'Female', 'Healthy', 'In Foster', 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=700&q=80', 'Silky ears, bouncy step, loves ball games. Rescued in Calangute and now healthy and eager for a loving family.', '2026-05-25', '["Playful","Silky Coat","Kid Friendly"]'),
  (15, 'Moti', 'Dog', 'Indian Spitz', 5, 'Male', 'Healthy', 'Pending', 'https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?auto=format&fit=crop&w=700&q=80', 'Snow-white Indian Spitz with fluffy tail. Very alert guard dog with a loyal heart. Loves evening strolls around Panaji promenade.', '2026-06-08', '["Alert","Fluffy","Companion Dog"]');

-- Table: adopters (12 rows)
INSERT IGNORE INTO `adopters` (`adopter_id`, `name`, `phone`, `email`, `address`, `city`, `registration_date`, `id_proof_type`, `id_proof_number`) VALUES
  (1, 'Rohan Deshmukh', '+91 98221 45678', 'rohan.deshmukh@gmail.com', 'B-402, Sea Breeze Residency, Miramar Beach', 'Panaji', '2026-01-18', 'Aadhaar Card', 'XXXX-XXXX-4512'),
  (2, 'Priya Fernandes', '+91 94238 12345', 'priya.fernandes@outlook.com', 'House No. 128, St. Jerome Church Road', 'Mapusa', '2026-01-25', 'PAN Card', 'ABCDE1234F'),
  (3, 'Vikram Kamat', '+91 98230 67890', 'vikram.kamat@kamatgroup.in', 'Villa 12, Green Hills Estate, Aquem', 'Margao', '2026-02-05', 'Passport', 'P1298456'),
  (4, 'Sunita Prabhu', '+91 94220 98765', 'sunita.prabhu@gmail.com', '15, Garden View Apts, Near Old Bus Stand', 'Ponda', '2026-02-12', 'Aadhaar Card', 'XXXX-XXXX-7834'),
  (5, 'Ananya D''Souza', '+91 98229 11223', 'ananya.dsouza@gmail.com', 'Plot 89, Chogm Road, Alto-Porvorim', 'Porvorim', '2026-02-20', 'Driving License', 'GA-07-2018-00912'),
  (6, 'Rajesh Shirodkar', '+91 98224 33445', 'rajesh.shirodkar@rediffmail.com', 'House No. 44, Baina Beach Road', 'Vasco da Gama', '2026-03-01', 'Aadhaar Card', 'XXXX-XXXX-3498'),
  (7, 'Kavita Shenoy', '+91 94235 55667', 'kavita.shenoy@yahoo.com', 'A-10, Sunrise Enclave, Caranzalem', 'Panaji', '2026-03-15', 'Voter ID', 'GA/01/045/889102'),
  (8, 'Amit Sawant', '+91 98221 77889', 'amit.sawant@tcs.com', 'B-2, Sunshine Meadows, Near Circle', 'Mapusa', '2026-04-02', 'PAN Card', 'FGHIJ5678K'),
  (9, 'Deepa Gounder', '+91 98236 99001', 'deepa.gounder@gmail.com', 'Flat 204, River Palm Residency, Ribandar', 'Panaji', '2026-04-18', 'Aadhaar Card', 'XXXX-XXXX-6512'),
  (10, 'Neha Gaonkar', '+91 94228 22334', 'neha.gaonkar@gmail.com', 'House 56, Tisk Usgao Road', 'Ponda', '2026-05-04', 'Aadhaar Card', 'XXXX-XXXX-9123'),
  (11, 'Suresh Rane', '+91 98234 44556', 'suresh.rane1980@gmail.com', '78, Main Market Road, Calangute', 'Calangute', '2026-05-19', 'Passport', 'K8923412'),
  (12, 'Pooja Borkar', '+91 94239 88990', 'pooja.borkar@gmail.com', 'C-14, Green Valley Apartments, Fatorda', 'Margao', '2026-06-01', 'Aadhaar Card', 'XXXX-XXXX-1934');

-- Table: veterinarians (4 rows)
INSERT IGNORE INTO `veterinarians` (`vet_id`, `name`, `specialization`, `phone`, `email`, `license_number`, `experience_years`, `clinic_name`, `availability`) VALUES
  (1, 'Dr. Santosh Kerkar', 'Small Animal Surgery', '+91 98224 56789', 'dr.kerkar@paws-vetcare.org', 'GA-VET-2015-884', 12, 'Goa Pet Hospital, Miramar', 'Mon to Sat (9:00 AM - 2:00 PM)'),
  (2, 'Dr. Cheryl Miranda', 'Internal Medicine & Diagnostics', '+91 94231 77665', 'dr.cheryl@paws-vetcare.org', 'GA-VET-2018-912', 8, 'Panaji Animal Polyclinic', 'Tue, Thu, Sat (3:00 PM - 7:00 PM)'),
  (3, 'Dr. Ramesh Kulkarni', 'Large Animal & Cattle Care', '+91 98230 22334', 'dr.kulkarni@paws-vetcare.org', 'GA-VET-2010-452', 16, 'Ponda Rural Veterinary Centre', 'Mon, Wed, Fri (8:00 AM - 1:00 PM)'),
  (4, 'Dr. Anthony Lobo', 'Orthopedics & Trauma Surgery', '+91 98226 99881', 'dr.lobo@paws-vetcare.org', 'GA-VET-2012-671', 14, 'Mapusa Trauma & Pet Clinic', 'Daily Emergency On-Call');

-- Table: adoptions (12 rows)
INSERT IGNORE INTO `adoptions` (`adoption_id`, `animal_id`, `adopter_id`, `application_date`, `adoption_date`, `status`, `notes`) VALUES
  (1, 2, 1, '2026-01-22', '2026-02-05', 'Completed', 'Home verification passed. Bella is happily settled in Miramar apartment with a fenced terrace.'),
  (2, 10, 3, '2026-04-12', '2026-04-28', 'Completed', 'Full adoption completed. Follow-up 1 month inspection confirmed healthy integration.'),
  (3, 4, 2, '2026-09-28', '', 'Pending', 'Application under background check and home visit scheduling.'),
  (4, 12, 6, '2026-10-02', '', 'Pending', 'Applicant has prior German Shepherd experience. Waiting for landlord pet NOC.'),
  (5, 3, 5, '2026-09-15', '', 'Approved', 'Adoption approved by manager. Scheduled handover on coming weekend.'),
  (6, 1, 8, '2026-08-10', '', 'Rejected', 'Inadequate shelter space in rental premises. Applicant advised to re-apply after relocation.'),
  (7, 7, 4, '2026-09-20', '', 'Pending', 'Initial phone interview completed. Family visit to shelter planned.'),
  (8, 8, 7, '2026-10-05', '', 'Pending', 'Document verification in progress for beagle puppy adoption.'),
  (9, 14, 9, '2026-08-22', '', 'Approved', 'Approved. Waiting on adopter completing basic dog training prep.'),
  (10, 11, 10, '2026-07-15', '', 'Rejected', 'Applicant unable to accommodate special needs care for three-legged cat.'),
  (11, 15, 11, '2026-09-02', '', 'Approved', 'Home inspection passed with flying colours. Handover scheduled.'),
  (12, 9, 12, '2026-10-08', '', 'Pending', 'Rabbit adoption application submitted by high school teacher.');

-- Table: foster_care (6 rows)
INSERT IGNORE INTO `foster_care` (`foster_id`, `animal_id`, `caregiver_name`, `phone`, `email`, `address`, `placement_date`, `expected_return_date`, `status`, `notes`) VALUES
  (1, 5, 'Maria D''Costa', '+91 98230 11223', 'maria.dcosta@gmail.com', 'House No. 45, Fontainhas Latin Quarter', '2026-09-10', '2026-10-25', 'Active', 'Quiet post-surgical care. Luna is recovering appetite nicely.'),
  (2, 13, 'Nikhil Vernekar', '+91 94238 66778', 'nikhil.vernekar@yahoo.com', 'Flat 102, Green Acres, Socorro', '2026-09-01', '2026-10-01', 'Overdue', 'Return date elapsed. Caregiver contacted; extension requested for full immunization.'),
  (3, 1, 'Shweta Angle', '+91 98224 88990', 'shweta.angle@gmail.com', '18, Palm Grove Villa, Caranzalem', '2026-02-01', '2026-03-01', 'Returned', 'Pup socialisation completed. Sheru returned to shelter in healthy condition.'),
  (4, 4, 'Devendra Parsekar', '+91 94220 33221', 'devendra.p@rediffmail.com', 'House 90, Near Old Bridge, Aldona', '2026-03-15', '2026-04-15', 'Returned', 'Limb therapy and exercise regimen successfully finished.'),
  (5, 11, 'Clara Mendonca', '+91 98235 77112', 'clara.mendonca@gmail.com', 'Plot 14, Dona Paula Cliff', '2026-09-18', '2026-11-05', 'Active', 'Physical therapy foster to build hind leg stamina.'),
  (6, 14, 'Gauri Tendulkar', '+91 94231 99887', 'gauri.tendulkar@gmail.com', 'B-5, Hill View Colony, Taleigao', '2026-08-20', '2026-09-20', 'Overdue', 'Follow-up visit pending. Caregiver considers adopting permanently.');

-- Table: donations (6 rows)
INSERT IGNORE INTO `donations` (`donation_id`, `donor_name`, `email`, `phone`, `amount`, `payment_method`, `donation_type`, `date`, `receipt_number`, `notes`) VALUES
  (1, 'Sanjay Tendulkar', 'sanjay.t@yahoo.co.in', '+91 98229 87654', 15000, 'UPI', 'Medical Fund', '2026-10-14', 'PAWS-DON-2026-001', 'Contribution towards surgical treatment of rescued indie dogs.'),
  (2, 'Goa Animal Lovers Trust', 'info@goaanimaltrust.org', '+91 98221 11222', 50000, 'Bank Transfer', 'General', '2026-10-10', 'PAWS-DON-2026-002', 'Quarterly institutional grant for shelter operation and sanitation.'),
  (3, 'Leela Sinai', 'leela.sinai@gmail.com', '+91 94238 99887', 5000, 'Card', 'Food & Nutrition', '2026-10-06', 'PAWS-DON-2026-003', 'High-protein dry food procurement for shelter puppies.'),
  (4, 'Keith Vaz', 'keith.vaz@hotmail.com', '+91 98230 45678', 10000, 'UPI', 'Medical Fund', '2026-09-28', 'PAWS-DON-2026-004', 'Dedicated for cattle emergency ambulance medication.'),
  (5, 'Alok Mehta', 'alok.mehta@gmail.com', '+91 94220 12345', 2500, 'Cash', 'General', '2026-09-22', 'PAWS-DON-2026-005', 'Cash donation during weekend shelter adoption drive.'),
  (6, 'Vikram Kamat', 'vikram.kamat@kamatgroup.in', '+91 98230 67890', 25000, 'Card', 'General', '2026-07-25', 'PAWS-DON-2026-006', 'Annual CSR support from Kamat Hospitality Goa.');

-- Table: medical_records (4 rows)
INSERT IGNORE INTO `medical_records` (`record_id`, `animal_id`, `vet_id`, `diagnosis`, `treatment`, `visit_date`, `follow_up_date`, `cost`, `status`, `notes`) VALUES
  (1, 6, 3, 'Deep hoof puncture wound & bacterial infection', 'Debridement, antiseptic dressing, daily Ceftiofur sodium injections', '2026-10-08', '2026-10-22', 2800, 'Under Treatment', 'Gauri is walking with less limp. Hoof bandage replaced regularly.'),
  (2, 1, 1, 'Routine Sterilisation & Microchipping', 'Elective orchiectomy under general anaesthesia + ISO microchip implant', '2026-02-14', '2026-02-21', 1500, 'Completed', 'Sutures healed cleanly, microchip registered with PAWS database.'),
  (3, 4, 4, 'Right stifle joint ligament sprain', 'NSAIDs (Carprofen 75mg), cold laser therapy, strict cage rest for 10 days', '2026-09-12', '2026-10-02', 3200, 'Follow-up Required', 'Mobility test required before clearing for final adoption handover.'),
  (4, 5, 1, 'Ovariohysterectomy (Spaying) & Ear Mite Infestation', 'Flank spay surgery + Selamectin spot-on application', '2026-09-10', '2026-09-24', 1800, 'Completed', 'Incision completely healed. Ear swabs clear of parasite eggs.');

-- Table: staff (4 rows)
INSERT IGNORE INTO `staff` (`staff_id`, `name`, `role`, `department`, `phone`, `email`, `joining_date`, `employment_status`, `leave_status`) VALUES
  (1, 'Mahesh Gaonkar', 'Senior Shelter Manager', 'Administration', '+91 94231 65432', 'mahesh.gaonkar@paws-shelter.org', '2021-03-10', 'Active', 'Active'),
  (2, 'Sunita Tari', 'Adoption Coordinator', 'Adoptions', '+91 98224 11990', 'sunita.tari@paws-shelter.org', '2022-06-15', 'Active', 'Active'),
  (3, 'Dominic Sequeira', 'Senior Veterinary Nurse', 'Medical', '+91 98230 77889', 'dominic.s@paws-shelter.org', '2022-11-01', 'Active', 'On Leave'),
  (4, 'Vinay Mandrekar', 'Facility Maintenance Supervisor', 'Operations', '+91 94235 66778', 'vinay.m@paws-shelter.org', '2023-09-01', 'Active', 'On Leave');

-- Table: volunteers (3 rows)
INSERT IGNORE INTO `volunteers` (`volunteer_id`, `name`, `phone`, `email`, `joining_date`, `assigned_responsibility`, `availability`, `status`) VALUES
  (1, 'Tanisha Salgaonkar', '+91 97645 12345', 'tanisha.salgaonkar@gmail.com', '2025-03-10', 'Dog Walking & Socialisation', 'Weekends (Sat & Sun mornings)', 'Active'),
  (2, 'Chris De Souza', '+91 98230 99881', 'chris.desouza@outlook.com', '2025-04-12', 'Social Media & Pet Photography', 'Flexible / Evenings', 'Active'),
  (3, 'Gautami Prabhu', '+91 94238 77665', 'gautami.p@gmail.com', '2025-05-18', 'Adoption Drive Event Support', 'Sunday Afternoons', 'Active');

