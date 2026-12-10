/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Mock Data Store (Goa, Indian Context)
 * 
 * NOTE FOR FUTURE BACKEND:
 * These objects match future MySQL schema columns in snake_case.
 * In production XAMPP, this file is replaced by real MySQL database tables.
 */

export const INITIAL_MOCK_DATA = {
  // 1. ANIMALS
  animals: [
    {
      animal_id: 1,
      name: "Sheru",
      species: "Dog",
      breed: "Indian Pariah (Indie)",
      age: 2,
      gender: "Male",
      health_status: "Healthy",
      adoption_status: "Available",
      photo_url: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80",
      description: "Extremely energetic, affectionate indie pup rescued from Mapusa market. Fully vaccinated and sterilised.",
      admission_date: "2026-01-14"
    },
    {
      animal_id: 2,
      name: "Bella",
      species: "Dog",
      breed: "Golden Retriever Mix",
      age: 3,
      gender: "Female",
      health_status: "Healthy",
      adoption_status: "Adopted",
      photo_url: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=600&q=80",
      description: "Gentle golden girl, loves children and swimming. Successfully adopted by the Deshmukh family in Miramar.",
      admission_date: "2026-01-20"
    },
    {
      animal_id: 3,
      name: "Milo",
      species: "Cat",
      breed: "Domestic Shorthair",
      age: 1,
      gender: "Male",
      health_status: "Healthy",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80",
      description: "Playful ginger tabby kitten who loves feather toys and warm sunny windowsills. Litter box trained.",
      admission_date: "2026-02-02"
    },
    {
      animal_id: 4,
      name: "Bruno",
      species: "Dog",
      breed: "German Shepherd Mix",
      age: 4,
      gender: "Male",
      health_status: "Recovered",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&w=600&q=80",
      description: "Alert and protective companion. Recovered from a minor leg sprain. Adoption screening in progress.",
      admission_date: "2026-02-15"
    },
    {
      animal_id: 5,
      name: "Luna",
      species: "Cat",
      breed: "Persian Mix",
      age: 2,
      gender: "Female",
      health_status: "Vaccinated",
      adoption_status: "In Foster",
      photo_url: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=80",
      description: "Long-haired calico cat with a serene demeanor. Currently in post-operative foster care in Panaji.",
      admission_date: "2026-02-28"
    },
    {
      animal_id: 6,
      name: "Gauri",
      species: "Cattle",
      breed: "Gir Cow Cross",
      age: 5,
      gender: "Female",
      health_status: "Under Treatment",
      adoption_status: "Under Treatment",
      photo_url: "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80",
      description: "Rescued from road traffic near Ponda bypass. Receiving antibiotic treatment and hoof care.",
      admission_date: "2026-03-05"
    },
    {
      animal_id: 7,
      name: "Simba",
      species: "Dog",
      breed: "Labrador Retriever",
      age: 2,
      gender: "Male",
      health_status: "Healthy",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=600&q=80",
      description: "Chocolate coat, very loving and friendly with other dogs. Surrendered due to owner relocation abroad.",
      admission_date: "2026-03-12"
    },
    {
      animal_id: 8,
      name: "Daisy",
      species: "Dog",
      breed: "Beagle",
      age: 1,
      gender: "Female",
      health_status: "Healthy",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=600&q=80",
      description: "Curious and spirited beagle girl. Loves sniffing adventures and cuddle time. Great family dog.",
      admission_date: "2026-03-20"
    },
    {
      animal_id: 9,
      name: "Chiku",
      species: "Rabbit",
      breed: "Indian White",
      age: 1,
      gender: "Male",
      health_status: "Healthy",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=600&q=80",
      description: "Gentle bunny rescued from an abandoned pet cage. Enjoys fresh carrots, cilantro, and timothy hay.",
      admission_date: "2026-04-01"
    },
    {
      animal_id: 10,
      name: "Rani",
      species: "Dog",
      breed: "Indian Pariah (Indie)",
      age: 3,
      gender: "Female",
      health_status: "Healthy",
      adoption_status: "Adopted",
      photo_url: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=600&q=80",
      description: "Calm, intelligent, and fiercely loyal indie dog. Adopted by the Kamat family in Margao.",
      admission_date: "2026-04-10"
    },
    {
      animal_id: 11,
      name: "Oscar",
      species: "Cat",
      breed: "Siamese Mix",
      age: 2,
      gender: "Male",
      health_status: "Special Needs",
      adoption_status: "In Foster",
      photo_url: "https://images.unsplash.com/photo-1513360309081-37ff0c47bd0c?auto=format&fit=crop&w=600&q=80",
      description: "Three-legged champion with blue eyes. Adapts well to quiet home settings. Very vocal purr.",
      admission_date: "2026-04-18"
    },
    {
      animal_id: 12,
      name: "Rocky",
      species: "Dog",
      breed: "Rottweiler Mix",
      age: 4,
      gender: "Male",
      health_status: "Vaccinated",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1567752881298-894bb81f9379?auto=format&fit=crop&w=600&q=80",
      description: "Strong, well-mannered companion dog. Needs an experienced handler with open yard space.",
      admission_date: "2026-05-02"
    },
    {
      animal_id: 13,
      name: "Ginger",
      species: "Cat",
      breed: "Tabby",
      age: 2,
      gender: "Female",
      health_status: "Healthy",
      adoption_status: "In Foster",
      photo_url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=600&q=80",
      description: "Friendly orange tabby who enjoys being brushed. In temporary foster care in Porvorim.",
      admission_date: "2026-05-14"
    },
    {
      animal_id: 14,
      name: "Coco",
      species: "Dog",
      breed: "Cocker Spaniel Mix",
      age: 2,
      gender: "Female",
      health_status: "Healthy",
      adoption_status: "In Foster",
      photo_url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80",
      description: "Silky ears, bouncy step, loves fetch games. Rescued in Calangute.",
      admission_date: "2026-05-25"
    },
    {
      animal_id: 15,
      name: "Moti",
      species: "Dog",
      breed: "Indian Spitz",
      age: 5,
      gender: "Male",
      health_status: "Healthy",
      adoption_status: "Pending",
      photo_url: "https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?auto=format&fit=crop&w=600&q=80",
      description: "White fluffy Indian spitz. Alert guard dog with a loyal heart. Loves evening strolls.",
      admission_date: "2026-06-08"
    }
  ],

  // 2. ADOPTERS
  adopters: [
    {
      adopter_id: 1,
      name: "Rohan Deshmukh",
      phone: "+91 98221 45678",
      email: "rohan.deshmukh@gmail.com",
      address: "B-402, Sea Breeze Residency, Miramar Beach",
      city: "Panaji",
      registration_date: "2026-01-18",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-4512",
      total_adoptions: 1
    },
    {
      adopter_id: 2,
      name: "Priya Fernandes",
      phone: "+91 94238 12345",
      email: "priya.fernandes@outlook.com",
      address: "House No. 128, St. Jerome Church Road",
      city: "Mapusa",
      registration_date: "2026-01-25",
      id_proof_type: "PAN Card",
      id_proof_number: "ABCDE1234F",
      total_adoptions: 0
    },
    {
      adopter_id: 3,
      name: "Vikram Kamat",
      phone: "+91 98230 67890",
      email: "vikram.kamat@kamatgroup.in",
      address: "Villa 12, Green Hills Estate, Aquem",
      city: "Margao",
      registration_date: "2026-02-05",
      id_proof_type: "Passport",
      id_proof_number: "P1298456",
      total_adoptions: 1
    },
    {
      adopter_id: 4,
      name: "Sunita Prabhu",
      phone: "+91 94220 98765",
      email: "sunita.prabhu@gmail.com",
      address: "15, Garden View Apts, Near Old Bus Stand",
      city: "Ponda",
      registration_date: "2026-02-12",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-7834",
      total_adoptions: 0
    },
    {
      adopter_id: 5,
      name: "Ananya D'Souza",
      phone: "+91 98229 11223",
      email: "ananya.dsouza@gmail.com",
      address: "Plot 89, Chogm Road, Alto-Porvorim",
      city: "Porvorim",
      registration_date: "2026-02-20",
      id_proof_type: "Driving License",
      id_proof_number: "GA-07-2018-00912",
      total_adoptions: 0
    },
    {
      adopter_id: 6,
      name: "Rajesh Shirodkar",
      phone: "+91 98224 33445",
      email: "rajesh.shirodkar@rediffmail.com",
      address: "House No. 44, Baina Beach Road",
      city: "Vasco da Gama",
      registration_date: "2026-03-01",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-3498",
      total_adoptions: 0
    },
    {
      adopter_id: 7,
      name: "Kavita Shenoy",
      phone: "+91 94235 55667",
      email: "kavita.shenoy@yahoo.com",
      address: "A-10, Sunrise Enclave, Caranzalem",
      city: "Panaji",
      registration_date: "2026-03-15",
      id_proof_type: "Voter ID",
      id_proof_number: "GA/01/045/889102",
      total_adoptions: 0
    },
    {
      adopter_id: 8,
      name: "Amit Sawant",
      phone: "+91 98221 77889",
      email: "amit.sawant@tcs.com",
      address: "B-2, Sunshine Meadows, Near Circle",
      city: "Mapusa",
      registration_date: "2026-04-02",
      id_proof_type: "PAN Card",
      id_proof_number: "FGHIJ5678K",
      total_adoptions: 0
    },
    {
      adopter_id: 9,
      name: "Deepa Gounder",
      phone: "+91 98236 99001",
      email: "deepa.gounder@gmail.com",
      address: "Flat 204, River Palm Residency, Ribandar",
      city: "Panaji",
      registration_date: "2026-04-18",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-6512",
      total_adoptions: 0
    },
    {
      adopter_id: 10,
      name: "Neha Gaonkar",
      phone: "+91 94228 22334",
      email: "neha.gaonkar@gmail.com",
      address: "House 56, Tisk Usgao Road",
      city: "Ponda",
      registration_date: "2026-05-04",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-9123",
      total_adoptions: 0
    },
    {
      adopter_id: 11,
      name: "Suresh Rane",
      phone: "+91 98234 44556",
      email: "suresh.rane1980@gmail.com",
      address: "78, Main Market Road, Calangute",
      city: "Calangute",
      registration_date: "2026-05-19",
      id_proof_type: "Passport",
      id_proof_number: "K8923412",
      total_adoptions: 0
    },
    {
      adopter_id: 12,
      name: "Pooja Borkar",
      phone: "+91 94239 88990",
      email: "pooja.borkar@gmail.com",
      address: "C-14, Green Valley Apartments, Fatorda",
      city: "Margao",
      registration_date: "2026-06-01",
      id_proof_type: "Aadhaar Card",
      id_proof_number: "XXXX-XXXX-1934",
      total_adoptions: 0
    },
    {
      adopter_id: 13,
      name: "Rahul Chodankar",
      phone: "+91 98223 12456",
      email: "rahul.chodankar@techcorp.in",
      address: "Plot 32, Housing Board Colony",
      city: "Porvorim",
      registration_date: "2026-06-15",
      id_proof_type: "Driving License",
      id_proof_number: "GA-03-2020-00456",
      total_adoptions: 0
    }
  ],

  // 3. ADOPTIONS
  adoptions: [
    {
      adoption_id: 1,
      animal_id: 2, // Bella
      adopter_id: 1, // Rohan Deshmukh
      application_date: "2026-01-22",
      adoption_date: "2026-02-05",
      status: "Completed",
      notes: "Home verification passed. Bella is happily settled in Miramar apartment with a fenced terrace."
    },
    {
      adoption_id: 2,
      animal_id: 10, // Rani
      adopter_id: 3, // Vikram Kamat
      application_date: "2026-04-12",
      adoption_date: "2026-04-28",
      status: "Completed",
      notes: "Full adoption completed. Follow-up 1 month inspection confirmed healthy integration."
    },
    {
      adoption_id: 3,
      animal_id: 4, // Bruno
      adopter_id: 2, // Priya Fernandes
      application_date: "2026-09-28",
      adoption_date: null,
      status: "Pending",
      notes: "Application under background check and home visit scheduling."
    },
    {
      adoption_id: 4,
      animal_id: 12, // Rocky
      adopter_id: 6, // Rajesh Shirodkar
      application_date: "2026-10-02",
      adoption_date: null,
      status: "Pending",
      notes: "Applicant has prior German Shepherd experience. Waiting for landlord pet NOC."
    },
    {
      adoption_id: 5,
      animal_id: 3, // Milo
      adopter_id: 5, // Ananya D'Souza
      application_date: "2026-09-15",
      adoption_date: null,
      status: "Approved",
      notes: "Adoption approved by manager. Scheduled handover on coming weekend."
    },
    {
      adoption_id: 6,
      animal_id: 1, // Sheru
      adopter_id: 8, // Amit Sawant
      application_date: "2026-08-10",
      adoption_date: null,
      status: "Rejected",
      notes: "Inadequate shelter space in rental premises. Applicant advised to re-apply after relocation."
    },
    {
      adoption_id: 7,
      animal_id: 7, // Simba
      adopter_id: 4, // Sunita Prabhu
      application_date: "2026-09-20",
      adoption_date: null,
      status: "Pending",
      notes: "Initial phone interview completed. Family visit to shelter planned."
    },
    {
      adoption_id: 8,
      animal_id: 8, // Daisy
      adopter_id: 7, // Kavita Shenoy
      application_date: "2026-10-05",
      adoption_date: null,
      status: "Pending",
      notes: "Document verification in progress for beagle puppy adoption."
    },
    {
      adoption_id: 9,
      animal_id: 14, // Coco
      adopter_id: 9, // Deepa Gounder
      application_date: "2026-08-22",
      adoption_date: null,
      status: "Approved",
      notes: "Approved. Waiting on adopter completing basic dog training prep."
    },
    {
      adoption_id: 10,
      animal_id: 11, // Oscar
      adopter_id: 10, // Neha Gaonkar
      application_date: "2026-07-15",
      adoption_date: null,
      status: "Rejected",
      notes: "Applicant unable to accommodate special needs care for three-legged cat."
    },
    {
      adoption_id: 11,
      animal_id: 15, // Moti
      adopter_id: 11, // Suresh Rane
      application_date: "2026-09-02",
      adoption_date: null,
      status: "Approved",
      notes: "Home inspection passed with flying colours. Handover scheduled."
    },
    {
      adoption_id: 12,
      animal_id: 9, // Chiku
      adopter_id: 12, // Pooja Borkar
      application_date: "2026-10-08",
      adoption_date: null,
      status: "Pending",
      notes: "Rabbit adoption application submitted by high school teacher."
    }
  ],

  // 4. FOSTER CARE
  foster_care: [
    {
      foster_id: 1,
      animal_id: 5, // Luna
      caregiver_name: "Maria D'Costa",
      phone: "+91 98230 11223",
      email: "maria.dcosta@gmail.com",
      address: "House No. 45, Fontainhas Latin Quarter",
      placement_date: "2026-09-10",
      expected_return_date: "2026-10-25",
      status: "Active",
      notes: "Quiet post-surgical care. Luna is recovering appetite nicely."
    },
    {
      foster_id: 2,
      animal_id: 13, // Ginger
      caregiver_name: "Nikhil Vernekar",
      phone: "+91 94238 66778",
      email: "nikhil.vernekar@yahoo.com",
      address: "Flat 102, Green Acres, Socorro",
      placement_date: "2026-09-01",
      expected_return_date: "2026-10-01", // Overdue!
      status: "Overdue",
      notes: "Return date elapsed. Caregiver contacted; extension requested for full immunization."
    },
    {
      foster_id: 3,
      animal_id: 1, // Sheru (past foster)
      caregiver_name: "Shweta Angle",
      phone: "+91 98224 88990",
      email: "shweta.angle@gmail.com",
      address: "18, Palm Grove Villa, Caranzalem",
      placement_date: "2026-02-01",
      expected_return_date: "2026-03-01",
      status: "Returned",
      notes: "Pup socialisation completed. Sheru returned to shelter in healthy condition."
    },
    {
      foster_id: 4,
      animal_id: 4, // Bruno (past foster)
      caregiver_name: "Devendra Parsekar",
      phone: "+91 94220 33221",
      email: "devendra.p@rediffmail.com",
      address: "House 90, Near Old Bridge, Aldona",
      placement_date: "2026-03-15",
      expected_return_date: "2026-04-15",
      status: "Returned",
      notes: "Limb therapy and exercise regimen successfully finished."
    },
    {
      foster_id: 5,
      animal_id: 11, // Oscar
      caregiver_name: "Clara Mendonca",
      phone: "+91 98235 77112",
      email: "clara.mendonca@gmail.com",
      address: "Plot 14, Dona Paula Cliff",
      placement_date: "2026-09-18",
      expected_return_date: "2026-11-05",
      status: "Active",
      notes: "Physical therapy foster to build hind leg stamina."
    },
    {
      foster_id: 6,
      animal_id: 9, // Chiku (past foster)
      caregiver_name: "Siddhesh Narvekar",
      phone: "+91 98229 55443",
      email: "siddhesh.n@gmail.com",
      address: "Flat 303, Lotus Apts, Porvorim",
      placement_date: "2026-04-10",
      expected_return_date: "2026-05-10",
      status: "Returned",
      notes: "Weight regained; returned for adoption enlistment."
    },
    {
      foster_id: 7,
      animal_id: 14, // Coco
      caregiver_name: "Gauri Tendulkar",
      phone: "+91 94231 99887",
      email: "gauri.tendulkar@gmail.com",
      address: "B-5, Hill View Colony, Taleigao",
      placement_date: "2026-08-20",
      expected_return_date: "2026-09-20", // Overdue!
      status: "Overdue",
      notes: "Follow-up visit pending. Caregiver considers adopting permanently."
    },
    {
      foster_id: 8,
      animal_id: 7, // Simba
      caregiver_name: "Melroy Coutinho",
      phone: "+91 98227 44332",
      email: "melroy.coutinho@gmail.com",
      address: "House 204, Benaulim Beach Road",
      placement_date: "2026-04-05",
      expected_return_date: "2026-05-05",
      status: "Returned",
      notes: "Foster completed with positive socialisation notes."
    },
    {
      foster_id: 9,
      animal_id: 8, // Daisy
      caregiver_name: "Natasha Alvares",
      phone: "+91 94236 12890",
      email: "natasha.alvares@outlook.com",
      address: "Row House 7, Kadamba Plateau",
      placement_date: "2026-10-01",
      expected_return_date: "2026-11-15",
      status: "Active",
      notes: "Active fostering for young puppy training."
    },
    {
      foster_id: 10,
      animal_id: 12, // Rocky
      caregiver_name: "Anand Lotlikar",
      phone: "+91 98232 87654",
      email: "anand.lotlikar@gmail.com",
      address: "House 12, Marcela Road, Banastarim",
      placement_date: "2026-06-10",
      expected_return_date: "2026-07-10",
      status: "Returned",
      notes: "Foster returned on schedule."
    },
    {
      foster_id: 11,
      animal_id: 3, // Milo
      caregiver_name: "Brenda Pinto",
      phone: "+91 94223 45987",
      email: "brenda.pinto@gmail.com",
      address: "House 88, Saligao Main Road",
      placement_date: "2026-03-01",
      expected_return_date: "2026-03-25",
      status: "Returned",
      notes: "Bottle-feeding foster completed successfully."
    },
    {
      foster_id: 12,
      animal_id: 15, // Moti
      caregiver_name: "Farhan Sayed",
      phone: "+91 98226 78123",
      email: "farhan.sayed@gmail.com",
      address: "Flat 12, Horizon Towers, Vasco",
      placement_date: "2026-09-25",
      expected_return_date: "2026-11-20",
      status: "Active",
      notes: "Senior dog comfort care placement."
    }
  ],

  // 5. DONATIONS
  donations: [
    {
      donation_id: 1,
      donor_name: "Sanjay Tendulkar",
      email: "sanjay.t@yahoo.co.in",
      phone: "+91 98229 87654",
      amount: 15000,
      payment_method: "UPI",
      donation_type: "Medical Fund",
      date: "2026-10-14",
      receipt_number: "PAWS-DON-2026-001",
      notes: "Contribution towards surgical treatment of rescued indie dogs."
    },
    {
      donation_id: 2,
      donor_name: "Goa Animal Lovers Trust",
      email: "info@goaanimaltrust.org",
      phone: "+91 98221 11222",
      amount: 50000,
      payment_method: "Bank Transfer",
      donation_type: "General",
      date: "2026-10-10",
      receipt_number: "PAWS-DON-2026-002",
      notes: "Quarterly institutional grant for shelter operation and sanitation."
    },
    {
      donation_id: 3,
      donor_name: "Leela Sinai",
      email: "leela.sinai@gmail.com",
      phone: "+91 94238 99887",
      amount: 5000,
      payment_method: "Card",
      donation_type: "Food & Nutrition",
      date: "2026-10-06",
      receipt_number: "PAWS-DON-2026-003",
      notes: "High-protein dry food procurement for shelter puppies."
    },
    {
      donation_id: 4,
      donor_name: "Keith Vaz",
      email: "keith.vaz@hotmail.com",
      phone: "+91 98230 45678",
      amount: 10000,
      payment_method: "UPI",
      donation_type: "Medical Fund",
      date: "2026-09-28",
      receipt_number: "PAWS-DON-2026-004",
      notes: "Dedicated for cattle emergency ambulance medication."
    },
    {
      donation_id: 5,
      donor_name: "Alok Mehta",
      email: "alok.mehta@gmail.com",
      phone: "+91 94220 12345",
      amount: 2500,
      payment_method: "Cash",
      donation_type: "General",
      date: "2026-09-22",
      receipt_number: "PAWS-DON-2026-005",
      notes: "Cash donation during weekend shelter adoption drive."
    },
    {
      donation_id: 6,
      donor_name: "Farhan Sheikh",
      email: "farhan.sheikh@gmail.com",
      phone: "+91 98224 88776",
      amount: 8000,
      payment_method: "UPI",
      donation_type: "Shelter Expansion",
      date: "2026-09-15",
      receipt_number: "PAWS-DON-2026-006",
      notes: "Brick contribution for new cattery solar ventilation unit."
    },
    {
      donation_id: 7,
      donor_name: "Dr. Cheryl Miranda",
      email: "dr.cheryl@vetcare.in",
      phone: "+91 94231 77665",
      amount: 12000,
      payment_method: "Bank Transfer",
      donation_type: "Medical Fund",
      date: "2026-08-30",
      receipt_number: "PAWS-DON-2026-007",
      notes: "Veterinary medicine supply sponsorship."
    },
    {
      donation_id: 8,
      donor_name: "Pooja Borkar",
      email: "pooja.borkar@gmail.com",
      phone: "+91 94239 88990",
      amount: 3500,
      payment_method: "UPI",
      donation_type: "Food & Nutrition",
      date: "2026-08-18",
      receipt_number: "PAWS-DON-2026-008",
      notes: "Monthly recurring feed donation."
    },
    {
      donation_id: 9,
      donor_name: "Vikram Kamat",
      email: "vikram.kamat@kamatgroup.in",
      phone: "+91 98230 67890",
      amount: 25000,
      payment_method: "Card",
      donation_type: "General",
      date: "2026-07-25",
      receipt_number: "PAWS-DON-2026-009",
      notes: "Annual CSR support from Kamat Hospitality Goa."
    },
    {
      donation_id: 10,
      donor_name: "Sunita Prabhu",
      email: "sunita.prabhu@gmail.com",
      phone: "+91 94220 98765",
      amount: 2000,
      payment_method: "UPI",
      donation_type: "Food & Nutrition",
      date: "2026-07-11",
      receipt_number: "PAWS-DON-2026-010",
      notes: "Kitten milk formula supply fund."
    },
    {
      donation_id: 11,
      donor_name: "Miramar Residents Association",
      email: "miramar.residents@gmail.com",
      phone: "+91 98225 33441",
      amount: 20000,
      payment_method: "Bank Transfer",
      donation_type: "Medical Fund",
      date: "2026-06-20",
      receipt_number: "PAWS-DON-2026-011",
      notes: "Rabies vaccination drive sponsorship across Miramar ward."
    },
    {
      donation_id: 12,
      donor_name: "Dominic Sequeira",
      email: "dominic.seq@gmail.com",
      phone: "+91 94234 56712",
      amount: 5000,
      payment_method: "UPI",
      donation_type: "General",
      date: "2026-06-05",
      receipt_number: "PAWS-DON-2026-012",
      notes: "Shelter maintenance support."
    },
    {
      donation_id: 13,
      donor_name: "Rohan Deshmukh",
      email: "rohan.deshmukh@gmail.com",
      phone: "+91 98221 45678",
      amount: 7500,
      payment_method: "Card",
      donation_type: "Food & Nutrition",
      date: "2026-05-18",
      receipt_number: "PAWS-DON-2026-013",
      notes: "In honour of Bella's 6-month adoption anniversary."
    },
    {
      donation_id: 14,
      donor_name: "Fatima Shaikh",
      email: "fatima.shaikh@gmail.com",
      phone: "+91 98231 66554",
      amount: 1500,
      payment_method: "Cash",
      donation_type: "General",
      date: "2026-05-02",
      receipt_number: "PAWS-DON-2026-014",
      notes: "Visitor drop-in donation."
    },
    {
      donation_id: 15,
      donor_name: "Kavita Shenoy",
      email: "kavita.shenoy@yahoo.com",
      phone: "+91 94235 55667",
      amount: 4000,
      payment_method: "UPI",
      donation_type: "Medical Fund",
      date: "2026-04-14",
      receipt_number: "PAWS-DON-2026-015",
      notes: "Antibiotic vials and sterile dressings."
    }
  ],

  // 6. VETERINARIANS
  veterinarians: [
    {
      vet_id: 1,
      name: "Dr. Santosh Kerkar",
      specialization: "Small Animal Surgery",
      phone: "+91 98224 56789",
      email: "dr.kerkar@paws-vetcare.org",
      license_number: "GA-VET-2015-884",
      experience_years: 12,
      clinic_name: "Goa Pet Hospital, Miramar",
      availability: "Mon to Sat (9:00 AM - 2:00 PM)"
    },
    {
      vet_id: 2,
      name: "Dr. Cheryl Miranda",
      specialization: "Internal Medicine & Diagnostics",
      phone: "+91 94231 77665",
      email: "dr.cheryl@paws-vetcare.org",
      license_number: "GA-VET-2018-912",
      experience_years: 8,
      clinic_name: "Panaji Animal Polyclinic",
      availability: "Tue, Thu, Sat (3:00 PM - 7:00 PM)"
    },
    {
      vet_id: 3,
      name: "Dr. Ramesh Kulkarni",
      specialization: "Large Animal & Cattle Care",
      phone: "+91 98230 22334",
      email: "dr.kulkarni@paws-vetcare.org",
      license_number: "GA-VET-2010-452",
      experience_years: 16,
      clinic_name: "Ponda Rural Veterinary Centre",
      availability: "Mon, Wed, Fri (8:00 AM - 1:00 PM)"
    },
    {
      vet_id: 4,
      name: "Dr. Fatima Shaikh",
      specialization: "Veterinary Ophthalmology",
      phone: "+91 94228 11229",
      email: "dr.fatima@paws-vetcare.org",
      license_number: "GA-VET-2020-104",
      experience_years: 5,
      clinic_name: "Margao Specialty Eye Care",
      availability: "Wed & Sat (10:00 AM - 4:00 PM)"
    },
    {
      vet_id: 5,
      name: "Dr. Anthony Lobo",
      specialization: "Orthopedics & Trauma Surgery",
      phone: "+91 98226 99881",
      email: "dr.lobo@paws-vetcare.org",
      license_number: "GA-VET-2012-671",
      experience_years: 14,
      clinic_name: "Mapusa Trauma & Pet Clinic",
      availability: "Daily Emergency On-Call"
    },
    {
      vet_id: 6,
      name: "Dr. Meenakshi Sunderam",
      specialization: "Dermatology & Allergies",
      phone: "+91 94235 44332",
      email: "dr.meenakshi@paws-vetcare.org",
      license_number: "GA-VET-2017-789",
      experience_years: 9,
      clinic_name: "Porvorim Pet Dermatology Hub",
      availability: "Mon to Fri (4:00 PM - 8:00 PM)"
    },
    {
      vet_id: 7,
      name: "Dr. Gregory D'Silva",
      specialization: "General Practice & Preventive Health",
      phone: "+91 98222 34567",
      email: "dr.gregory@paws-vetcare.org",
      license_number: "GA-VET-2019-331",
      experience_years: 7,
      clinic_name: "Vasco Marine Animal Trust",
      availability: "Tue to Sun (9:00 AM - 1:00 PM)"
    },
    {
      vet_id: 8,
      name: "Dr. Shalini Parsekar",
      specialization: "Avian & Exotic Pets",
      phone: "+91 94225 67890",
      email: "dr.shalini@paws-vetcare.org",
      license_number: "GA-VET-2021-508",
      experience_years: 4,
      clinic_name: "Panaji Avian & Small Mammal Clinic",
      availability: "Mon, Wed, Fri (2:00 PM - 6:00 PM)"
    },
    {
      vet_id: 9,
      name: "Dr. Vivek Chari",
      specialization: "Cardiology & Geriatric Pets",
      phone: "+91 98234 11445",
      email: "dr.chari@paws-vetcare.org",
      license_number: "GA-VET-2014-990",
      experience_years: 11,
      clinic_name: "South Goa Pet Wellness",
      availability: "Thu & Sun (10:00 AM - 3:00 PM)"
    },
    {
      vet_id: 10,
      name: "Dr. Tanya Rebello",
      specialization: "Pediatric Veterinary Care",
      phone: "+91 94239 88123",
      email: "dr.tanya@paws-vetcare.org",
      license_number: "GA-VET-2022-115",
      experience_years: 3,
      clinic_name: "Calangute Beach Pet Clinic",
      availability: "Mon to Fri (10:00 AM - 2:00 PM)"
    },
    {
      vet_id: 11,
      name: "Dr. Nitin Dessai",
      specialization: "Emergency & Critical Care",
      phone: "+91 98227 65432",
      email: "dr.dessai@paws-vetcare.org",
      license_number: "GA-VET-2016-419",
      experience_years: 10,
      clinic_name: "Goa Central Pet Emergency Unit",
      availability: "Night Shift (8:00 PM - 6:00 AM)"
    },
    {
      vet_id: 12,
      name: "Dr. Hazel Norohna",
      specialization: "Dental & Oral Surgery",
      phone: "+91 94222 78901",
      email: "dr.hazel@paws-vetcare.org",
      license_number: "GA-VET-2018-720",
      experience_years: 8,
      clinic_name: "Margao Dental Vet Suite",
      availability: "Tue & Fri (9:00 AM - 3:00 PM)"
    }
  ],

  // 7. MEDICAL RECORDS
  medical_records: [
    {
      record_id: 1,
      animal_id: 6, // Gauri (Cattle)
      vet_id: 3, // Dr. Ramesh Kulkarni
      diagnosis: "Deep hoof puncture wound & bacterial infection",
      treatment: "Debridement, antiseptic dressing, daily Ceftiofur sodium injections",
      visit_date: "2026-10-08",
      follow_up_date: "2026-10-22",
      cost: 2800,
      status: "Under Treatment",
      notes: "Gauri is walking with less limp. Hoof bandage to be replaced every 48 hours."
    },
    {
      record_id: 2,
      animal_id: 1, // Sheru (Dog)
      vet_id: 1, // Dr. Santosh Kerkar
      diagnosis: "Routine Sterilisation & Microchipping",
      treatment: "Elective orchiectomy under general anaesthesia + ISO microchip implant",
      visit_date: "2026-02-14",
      follow_up_date: "2026-02-21",
      cost: 1500,
      status: "Completed",
      notes: "Sutures healed cleanly, microchip registered with PAWS database."
    },
    {
      record_id: 3,
      animal_id: 4, // Bruno (Dog)
      vet_id: 5, // Dr. Anthony Lobo
      diagnosis: "Right stifle joint ligament sprain",
      treatment: "NSAIDs (Carprofen 75mg), cold laser therapy, strict cage rest for 10 days",
      visit_date: "2026-09-12",
      follow_up_date: "2026-10-02", // Overdue follow-up!
      cost: 3200,
      status: "Follow-up Required",
      notes: "Mobility test required before clearing for final adoption handover."
    },
    {
      record_id: 4,
      animal_id: 5, // Luna (Cat)
      vet_id: 1, // Dr. Santosh Kerkar
      diagnosis: "Ovariohysterectomy (Spaying) & Ear Mite Infestation",
      treatment: "Flank spay surgery + Selamectin spot-on application",
      visit_date: "2026-09-10",
      follow_up_date: "2026-09-24",
      cost: 1800,
      status: "Completed",
      notes: "Incision completely healed. Ear swabs clear of parasite eggs."
    },
    {
      record_id: 5,
      animal_id: 11, // Oscar (Cat)
      vet_id: 5, // Dr. Anthony Lobo
      diagnosis: "Right forelimb crush trauma (Post-amputation checkup)",
      treatment: "Radiograph of shoulder joint, joint supplement syrup, vitamin B-complex",
      visit_date: "2026-08-15",
      follow_up_date: "2026-10-28",
      cost: 2100,
      status: "Under Treatment",
      notes: "Adapting remarkably well. Muscle tone in remaining limbs is excellent."
    },
    {
      record_id: 6,
      animal_id: 12, // Rocky (Dog)
      vet_id: 6, // Dr. Meenakshi Sunderam
      diagnosis: "Allergic Dermatitis & Flea Bite Hypersensitivity",
      treatment: "Chlorhexidine medicated baths, Apoquel 16mg, NexGard Spectra chewable",
      visit_date: "2026-09-20",
      follow_up_date: "2026-10-18",
      cost: 4100,
      status: "Under Treatment",
      notes: "Pruritus score reduced from 8/10 to 2/10. Coat regrowing evenly."
    },
    {
      record_id: 7,
      animal_id: 3, // Milo (Cat)
      vet_id: 2, // Dr. Cheryl Miranda
      diagnosis: "Feline Panleukopenia Preventive Vaccination & Deworming",
      treatment: "Fel-O-Vax IV vaccine + Pyrantel pamoate oral suspension",
      visit_date: "2026-03-05",
      follow_up_date: "2026-03-26",
      cost: 950,
      status: "Completed",
      notes: "All primary vaccinations completed. Next annual booster due March 2027."
    },
    {
      record_id: 8,
      animal_id: 7, // Simba (Dog)
      vet_id: 12, // Dr. Hazel Norohna
      diagnosis: "Mild Dental Plaque & Gingivitis",
      treatment: "Ultrasonic ultrasonic scaling and polishing, Chlorhexidine oral spray",
      visit_date: "2026-08-28",
      follow_up_date: "2026-09-12",
      cost: 1600,
      status: "Completed",
      notes: "Gums healthy, no loose teeth detected. Adopter given dental chew kit."
    },
    {
      record_id: 9,
      animal_id: 8, // Daisy (Dog)
      vet_id: 2, // Dr. Cheryl Miranda
      diagnosis: "General Wellness Exam & Core DHPPiL Booster",
      treatment: "Nobivac DHPPi + Lepto booster injection and flea prevention",
      visit_date: "2026-09-25",
      follow_up_date: "2026-10-25",
      cost: 850,
      status: "Completed",
      notes: "Optimal body condition score 5/9. Ready for adoption."
    },
    {
      record_id: 10,
      animal_id: 9, // Chiku (Rabbit)
      vet_id: 8, // Dr. Shalini Parsekar
      diagnosis: "Incisor Malocclusion (Overgrown front teeth)",
      treatment: "Dental burr trimming under light sedation, high-fiber dietary plan",
      visit_date: "2026-06-18",
      follow_up_date: "2026-07-20",
      cost: 750,
      status: "Completed",
      notes: "Eating hay enthusiastically. No signs of anorexia or gut stasis."
    },
    {
      record_id: 11,
      animal_id: 14, // Coco (Dog)
      vet_id: 6, // Dr. Meenakshi Sunderam
      diagnosis: "Otitis Externa (Bacterial ear infection)",
      treatment: "Ear canal flush + Posatex otic suspension twice daily for 7 days",
      visit_date: "2026-10-02",
      follow_up_date: "2026-10-12", // Overdue follow-up!
      cost: 1250,
      status: "Follow-up Required",
      notes: "Need otoscopic re-examination of tympanic membrane."
    },
    {
      record_id: 12,
      animal_id: 15, // Moti (Dog)
      vet_id: 9, // Dr. Vivek Chari
      diagnosis: "Senior Pet Geriatric Arthritis Assessment",
      treatment: "Glucosamine + Chondroitin chewables, Meloxicam syrup for flare-ups",
      visit_date: "2026-07-10",
      follow_up_date: "2026-10-30",
      cost: 1900,
      status: "Under Treatment",
      notes: "Comfort improved on orthopedic bedding. Moderate short walks advised."
    }
  ],

  // 8. STAFF
  staff: [
    {
      staff_id: 1,
      name: "Mahesh Gaonkar",
      role: "Senior Shelter Manager",
      department: "Administration",
      phone: "+91 94231 65432",
      email: "mahesh.gaonkar@paws-shelter.org",
      joining_date: "2021-03-10",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 2,
      name: "Sunita Tari",
      role: "Adoption Coordinator",
      department: "Adoptions",
      phone: "+91 98224 11990",
      email: "sunita.tari@paws-shelter.org",
      joining_date: "2022-06-15",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 3,
      name: "Dominic Sequeira",
      role: "Senior Veterinary Nurse",
      department: "Medical",
      phone: "+91 98230 77889",
      email: "dominic.s@paws-shelter.org",
      joining_date: "2022-11-01",
      employment_status: "Active",
      leave_status: "On Leave" // On leave!
    },
    {
      staff_id: 4,
      name: "Pradeep Naik",
      role: "Rescue Operations Driver",
      department: "Logistics",
      phone: "+91 94220 55441",
      email: "pradeep.naik@paws-shelter.org",
      joining_date: "2023-01-20",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 5,
      name: "Zeenat Khan",
      role: "Animal Welfare & Care Attendant",
      department: "Animal Care",
      phone: "+91 98228 33221",
      email: "zeenat.khan@paws-shelter.org",
      joining_date: "2023-05-12",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 6,
      name: "Vinay Mandrekar",
      role: "Facility Maintenance Supervisor",
      department: "Operations",
      phone: "+91 94235 66778",
      email: "vinay.m@paws-shelter.org",
      joining_date: "2023-09-01",
      employment_status: "Active",
      leave_status: "On Leave" // On leave!
    },
    {
      staff_id: 7,
      name: "Sangeeta Pednekar",
      role: "Accountant & Donor Liaison",
      department: "Finance",
      phone: "+91 98223 99002",
      email: "sangeeta.p@paws-shelter.org",
      joining_date: "2024-02-15",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 8,
      name: "Ashley Coutinho",
      role: "Kennel Caretaker",
      department: "Animal Care",
      phone: "+91 94229 12345",
      email: "ashley.c@paws-shelter.org",
      joining_date: "2024-04-10",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 9,
      name: "Manish Shirodkar",
      role: "Cattle Sanctuary Handler",
      department: "Animal Care",
      phone: "+91 98236 44556",
      email: "manish.s@paws-shelter.org",
      joining_date: "2024-07-01",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 10,
      name: "Laxmi Velip",
      role: "Cattery Attendant",
      department: "Animal Care",
      phone: "+91 94232 77889",
      email: "laxmi.velip@paws-shelter.org",
      joining_date: "2024-09-18",
      employment_status: "Active",
      leave_status: "Active"
    },
    {
      staff_id: 11,
      name: "Clinton D'Cruz",
      role: "Night Emergency Handler",
      department: "Logistics",
      phone: "+91 98221 88990",
      email: "clinton.dc@paws-shelter.org",
      joining_date: "2025-01-10",
      employment_status: "Active",
      leave_status: "On Leave" // On leave!
    },
    {
      staff_id: 12,
      name: "Prakash Chawan",
      role: "Grounds & Sanitation Worker",
      department: "Operations",
      phone: "+91 94224 33211",
      email: "prakash.c@paws-shelter.org",
      joining_date: "2025-04-05",
      employment_status: "Inactive",
      leave_status: "Inactive"
    }
  ],

  // 9. VOLUNTEERS
  volunteers: [
    {
      volunteer_id: 1,
      name: "Tanisha Salgaonkar",
      phone: "+91 97645 12345",
      email: "tanisha.salgaonkar@gmail.com",
      joining_date: "2025-03-10",
      assigned_responsibility: "Dog Walking & Socialisation",
      availability: "Weekends (Sat & Sun mornings)",
      status: "Active"
    },
    {
      volunteer_id: 2,
      name: "Chris De Souza",
      phone: "+91 98230 99881",
      email: "chris.desouza@outlook.com",
      joining_date: "2025-04-12",
      assigned_responsibility: "Social Media & Pet Photography",
      availability: "Flexible / Evenings",
      status: "Active"
    },
    {
      volunteer_id: 3,
      name: "Gautami Prabhu",
      phone: "+91 94238 77665",
      email: "gautami.p@gmail.com",
      joining_date: "2025-05-18",
      assigned_responsibility: "Adoption Drive Event Support",
      availability: "Sunday Afternoons",
      status: "Active"
    },
    {
      volunteer_id: 4,
      name: "Reuben Dias",
      phone: "+91 98224 33211",
      email: "reuben.dias@yahoo.com",
      assigned_responsibility: "Rescue Ambulance Volunteer",
      availability: "Weekday On-Call (7:00 PM - 11:00 PM)",
      status: "Active"
    },
    {
      volunteer_id: 5,
      name: "Shraddha Halarnkar",
      phone: "+91 94220 11998",
      email: "shraddha.h@gmail.com",
      assigned_responsibility: "Kitten & Puppy Feeding Assistant",
      availability: "Tue & Thu Mornings (8:00 AM - 11:00 AM)",
      status: "Active"
    },
    {
      volunteer_id: 6,
      name: "Jason Fernandes",
      phone: "+91 98235 44112",
      email: "jason.fernandes@gmail.com",
      assigned_responsibility: "Shelter Bathing & Grooming Sessions",
      availability: "Saturday Mornings",
      status: "Active"
    },
    {
      volunteer_id: 7,
      name: "Harshada Shirodkar",
      phone: "+91 94231 66554",
      email: "harshada.s@gmail.com",
      assigned_responsibility: "Foster Home Verification Visits",
      availability: "Weekends Only",
      status: "Active"
    },
    {
      volunteer_id: 8,
      name: "Nathaniel Lobo",
      phone: "+91 98229 88334",
      email: "nathaniel.lobo@gmail.com",
      assigned_responsibility: "Website & Content Updates",
      availability: "Remote / Weekly Evenings",
      status: "Active"
    },
    {
      volunteer_id: 9,
      name: "Anupama Vernekar",
      phone: "+91 94228 55443",
      email: "anupama.v@rediffmail.com",
      assigned_responsibility: "Shelter Garden & Enrichment Crafting",
      availability: "Wednesday Afternoons",
      status: "Active"
    },
    {
      volunteer_id: 10,
      name: "Keith Gonsalves",
      phone: "+91 98233 12987",
      email: "keith.gonsalves@gmail.com",
      assigned_responsibility: "Dog Walking & Agility Training",
      availability: "Daily Early Mornings (6:30 AM - 8:00 AM)",
      status: "Active"
    },
    {
      volunteer_id: 11,
      name: "Devaki Shet",
      phone: "+91 94239 44321",
      email: "devaki.shet@gmail.com",
      assigned_responsibility: "Donation Campaign Outreach",
      availability: "Friday Evenings",
      status: "Active"
    },
    {
      volunteer_id: 12,
      name: "Joel Rodrigues",
      phone: "+91 98227 66110",
      email: "joel.rodrigues@gmail.com",
      assigned_responsibility: "Event Logistical Setup",
      availability: "Weekends Only",
      status: "Inactive"
    },
    {
      volunteer_id: 13,
      name: "Meera Gaonkar",
      phone: "+91 94223 99882",
      email: "meera.gaonkar@gmail.com",
      assigned_responsibility: "Puppy Socialisation",
      availability: "Sundays (10:00 AM - 1:00 PM)",
      status: "Active"
    }
  ]
};
