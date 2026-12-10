/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Core Architecture & Engine (Zero-CORS, Standard Script for file:/// and HTTP)
 */

(function(window) {
  'use strict';

  // Initialize PAWS namespace
  const PAWS = window.PAWS || {};
  window.PAWS = PAWS;

  /* ==========================================================================
     1. MOCK DATA STORE (Goa, Indian Context)
     ========================================================================== */
  PAWS.INITIAL_MOCK_DATA = {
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
        photo_url: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=80",
        description: "Extremely energetic, affectionate indie pup rescued from Mapusa market. Fully vaccinated, sterilised, and loves playing fetch.",
        admission_date: "2026-01-14",
        traits: ["High Energy", "Child Friendly", "Vaccinated", "House Trained"]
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
        photo_url: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=80",
        description: "Gentle golden girl with warm honey eyes. Successfully adopted by the Deshmukh family in Miramar. Loves swimming in gentle waters.",
        admission_date: "2026-01-20",
        traits: ["Calm Temperament", "Swimmer", "Gentle with Kids"]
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
        photo_url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=700&q=80",
        description: "Playful ginger tabby kitten who loves feather teasers and warm sunny windowsills. 100% litter-box trained and purrs loudly.",
        admission_date: "2026-02-02",
        traits: ["Litter Trained", "Playful", "Indoor Cat", "Purr Machine"]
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
        photo_url: "https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&w=700&q=80",
        description: "Alert, disciplined companion dog. Fully recovered from a minor stifle joint sprain. Adoption screening in progress with Priya Fernandes.",
        admission_date: "2026-02-15",
        traits: ["Loyal Guard", "Leash Trained", "Intelligent"]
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
        photo_url: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=80",
        description: "Serene calico long-hair cat. Currently staying in a peaceful foster home in Fontainhas, Panaji, recovering after routine spay surgery.",
        admission_date: "2026-02-28",
        traits: ["Quiet", "Affectionate", "Indoor Lap Cat"]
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
        photo_url: "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=700&q=80",
        description: "Rescued from road traffic near Ponda bypass. Receiving antiseptic hoof care and nutritive feed in our sanctuary paddock.",
        admission_date: "2026-03-05",
        traits: ["Sanctuary Resident", "Docile", "Hoof Care Active"]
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
        photo_url: "https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=700&q=80",
        description: "Gorgeous chocolate Labrador. Loving, polite, and great with children and other pets. Surrendered due to family relocation.",
        admission_date: "2026-03-12",
        traits: ["Water Lover", "Friendly", "Obedient", "Great with Dogs"]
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
        photo_url: "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=700&q=80",
        description: "Spirited tri-color beagle puppy with a cheerful tail wag. Loves sniffing backyard trails and snuggling on blankets.",
        admission_date: "2026-03-20",
        traits: ["Playful Puppy", "Curious", "Cuddle Bug"]
      },
      {
        animal_id: 9,
        name: "Chiku",
        species: "Rabbit",
        breed: "Indian White Bunny",
        age: 1,
        gender: "Male",
        health_status: "Healthy",
        adoption_status: "Pending",
        photo_url: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=700&q=80",
        description: "Gentle white bunny with soft velvet ears. Rescued from an abandoned cage. Enjoys fresh coriander, carrots, and clean straw.",
        admission_date: "2026-04-01",
        traits: ["Herbivore", "Quiet", "Gentle Handler"]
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
        photo_url: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=700&q=80",
        description: "Highly intelligent and loyal indie dog. Adopted by the Kamat family in Margao with a fenced yard.",
        admission_date: "2026-04-10",
        traits: ["Intelligent", "Loyal", "Adopted"]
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
        photo_url: "https://images.unsplash.com/photo-1513360309081-37ff0c47bd0c?auto=format&fit=crop&w=700&q=80",
        description: "Three-legged champion with striking blue eyes. Amputated after an old injury, now climbs and hops with joy. Looking for an indoor home.",
        admission_date: "2026-04-18",
        traits: ["Special Needs", "Vocal", "Affectionate", "Inspiring"]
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
        photo_url: "https://images.unsplash.com/photo-1567752881298-894bb81f9379?auto=format&fit=crop&w=700&q=80",
        description: "Sturdy, well-mannered boy. Understands basic commands in English and Konkani. Application under verification with Rajesh Shirodkar.",
        admission_date: "2026-05-02",
        traits: ["Strong Companion", "Trained", "Protective"]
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
        photo_url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=700&q=80",
        description: "Warm-hearted orange tabby. Currently staying with caregiver Nikhil in Socorro for socialisation and comfort care.",
        admission_date: "2026-05-14",
        traits: ["Friendly", "Loves Brushing", "Curious"]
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
        photo_url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=700&q=80",
        description: "Silky ears, bouncy step, loves ball games. Rescued in Calangute and now healthy and eager for a loving family.",
        admission_date: "2026-05-25",
        traits: ["Playful", "Silky Coat", "Kid Friendly"]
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
        photo_url: "https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?auto=format&fit=crop&w=700&q=80",
        description: "Snow-white Indian Spitz with fluffy tail. Very alert guard dog with a loyal heart. Loves evening strolls around Panaji promenade.",
        admission_date: "2026-06-08",
        traits: ["Alert", "Fluffy", "Companion Dog"]
      }
    ],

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
      }
    ],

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
        adoption_date: "",
        status: "Pending",
        notes: "Application under background check and home visit scheduling."
      },
      {
        adoption_id: 4,
        animal_id: 12, // Rocky
        adopter_id: 6, // Rajesh Shirodkar
        application_date: "2026-10-02",
        adoption_date: "",
        status: "Pending",
        notes: "Applicant has prior German Shepherd experience. Waiting for landlord pet NOC."
      },
      {
        adoption_id: 5,
        animal_id: 3, // Milo
        adopter_id: 5, // Ananya D'Souza
        application_date: "2026-09-15",
        adoption_date: "",
        status: "Approved",
        notes: "Adoption approved by manager. Scheduled handover on coming weekend."
      },
      {
        adoption_id: 6,
        animal_id: 1, // Sheru
        adopter_id: 8, // Amit Sawant
        application_date: "2026-08-10",
        adoption_date: "",
        status: "Rejected",
        notes: "Inadequate shelter space in rental premises. Applicant advised to re-apply after relocation."
      },
      {
        adoption_id: 7,
        animal_id: 7, // Simba
        adopter_id: 4, // Sunita Prabhu
        application_date: "2026-09-20",
        adoption_date: "",
        status: "Pending",
        notes: "Initial phone interview completed. Family visit to shelter planned."
      },
      {
        adoption_id: 8,
        animal_id: 8, // Daisy
        adopter_id: 7, // Kavita Shenoy
        application_date: "2026-10-05",
        adoption_date: "",
        status: "Pending",
        notes: "Document verification in progress for beagle puppy adoption."
      },
      {
        adoption_id: 9,
        animal_id: 14, // Coco
        adopter_id: 9, // Deepa Gounder
        application_date: "2026-08-22",
        adoption_date: "",
        status: "Approved",
        notes: "Approved. Waiting on adopter completing basic dog training prep."
      },
      {
        adoption_id: 10,
        animal_id: 11, // Oscar
        adopter_id: 10, // Neha Gaonkar
        application_date: "2026-07-15",
        adoption_date: "",
        status: "Rejected",
        notes: "Applicant unable to accommodate special needs care for three-legged cat."
      },
      {
        adoption_id: 11,
        animal_id: 15, // Moti
        adopter_id: 11, // Suresh Rane
        application_date: "2026-09-02",
        adoption_date: "",
        status: "Approved",
        notes: "Home inspection passed with flying colours. Handover scheduled."
      },
      {
        adoption_id: 12,
        animal_id: 9, // Chiku
        adopter_id: 12, // Pooja Borkar
        application_date: "2026-10-08",
        adoption_date: "",
        status: "Pending",
        notes: "Rabbit adoption application submitted by high school teacher."
      }
    ],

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
        expected_return_date: "2026-10-01",
        status: "Overdue",
        notes: "Return date elapsed. Caregiver contacted; extension requested for full immunization."
      },
      {
        foster_id: 3,
        animal_id: 1, // Sheru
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
        animal_id: 4, // Bruno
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
        animal_id: 14, // Coco
        caregiver_name: "Gauri Tendulkar",
        phone: "+91 94231 99887",
        email: "gauri.tendulkar@gmail.com",
        address: "B-5, Hill View Colony, Taleigao",
        placement_date: "2026-08-20",
        expected_return_date: "2026-09-20",
        status: "Overdue",
        notes: "Follow-up visit pending. Caregiver considers adopting permanently."
      }
    ],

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
        donor_name: "Vikram Kamat",
        email: "vikram.kamat@kamatgroup.in",
        phone: "+91 98230 67890",
        amount: 25000,
        payment_method: "Card",
        donation_type: "General",
        date: "2026-07-25",
        receipt_number: "PAWS-DON-2026-006",
        notes: "Annual CSR support from Kamat Hospitality Goa."
      }
    ],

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
        name: "Dr. Anthony Lobo",
        specialization: "Orthopedics & Trauma Surgery",
        phone: "+91 98226 99881",
        email: "dr.lobo@paws-vetcare.org",
        license_number: "GA-VET-2012-671",
        experience_years: 14,
        clinic_name: "Mapusa Trauma & Pet Clinic",
        availability: "Daily Emergency On-Call"
      }
    ],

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
        notes: "Gauri is walking with less limp. Hoof bandage replaced regularly."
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
        vet_id: 4, // Dr. Anthony Lobo
        diagnosis: "Right stifle joint ligament sprain",
        treatment: "NSAIDs (Carprofen 75mg), cold laser therapy, strict cage rest for 10 days",
        visit_date: "2026-09-12",
        follow_up_date: "2026-10-02",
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
      }
    ],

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
        leave_status: "On Leave"
      },
      {
        staff_id: 4,
        name: "Vinay Mandrekar",
        role: "Facility Maintenance Supervisor",
        department: "Operations",
        phone: "+91 94235 66778",
        email: "vinay.m@paws-shelter.org",
        joining_date: "2023-09-01",
        employment_status: "Active",
        leave_status: "On Leave"
      }
    ],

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
      }
    ]
  };

  /* ==========================================================================
     2. DATA SERVICE (Single Swap Point for Future PHP Backend)
     ========================================================================== */
  const PRIMARY_KEYS = {
    animals: 'animal_id',
    adopters: 'adopter_id',
    adoptions: 'adoption_id',
    foster_care: 'foster_id',
    donations: 'donation_id',
    veterinarians: 'vet_id',
    medical_records: 'record_id',
    staff: 'staff_id',
    volunteers: 'volunteer_id'
  };

  const STORAGE_SESSION_KEY = 'paws_in_memory_session_store_v2';

  const API_MODULES = {
    animals: 'api/animals.php',
    adopters: 'api/adopters.php',
    adoptions: 'api/adoptions.php',
    foster_care: 'api/foster-care.php',
    donations: 'api/donations.php',
    veterinarians: 'api/veterinarians.php',
    medical_records: 'api/medical_records.php',
    staff: 'api/staff.php',
    volunteers: 'api/volunteers.php'
  };

  function getApiRoot() {
    return window.location.pathname.includes('/pages/') ? '../' : '';
  }

  /* ==========================================================================
     1B. PHP SESSION & CSRF MANAGER
     ========================================================================== */
  PAWS.Session = {
    user: null,
    csrfToken: null,
    _inflight: null,

    async ensureAuth(redirectOnFail = true) {
      if (this.user && this.csrfToken) {
        return { user: this.user, csrf_token: this.csrfToken };
      }
      if (this._inflight) {
        return this._inflight;
      }

      const root = getApiRoot();
      this._inflight = (async () => {
        try {
          const res = await fetch(`${root}api/auth/me.php`, {
            method: 'GET',
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json' }
          });

          if (res.status === 401 || res.status === 403) {
            this.user = null;
            this.csrfToken = null;
            if (redirectOnFail) {
              window.location.href = `${root}login.html`;
            }
            return null;
          }

          const payload = await res.json();
          if (!res.ok || !payload || !payload.success || !payload.data) {
            if (redirectOnFail) {
              window.location.href = `${root}login.html`;
            }
            return null;
          }

          this.user = payload.data.user || null;
          this.csrfToken = payload.data.csrf_token || null;
          return payload.data;
        } catch (err) {
          if (redirectOnFail) {
            window.location.href = `${root}login.html`;
          }
          return null;
        } finally {
          this._inflight = null;
        }
      })();

      return this._inflight;
    },

    async logout() {
      const root = getApiRoot();
      try {
        await fetch(`${root}api/auth/logout.php`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...(this.csrfToken ? { 'X-CSRF-Token': this.csrfToken } : {})
          },
          body: JSON.stringify({})
        });
      } catch (e) {
        // Proceed to login redirect even if request fails
      } finally {
        this.user = null;
        this.csrfToken = null;
        window.location.href = `${root}login.html`;
      }
    }
  };

  class DataServiceEngine {
    constructor() {
      this._store = null;
      this._initStore();
    }

    _initStore() {
      try {
        const existing = sessionStorage.getItem(STORAGE_SESSION_KEY);
        if (existing) {
          this._store = JSON.parse(existing);
        } else {
          this._store = JSON.parse(JSON.stringify(PAWS.INITIAL_MOCK_DATA));
          this._persist();
        }
      } catch (e) {
        this._store = JSON.parse(JSON.stringify(PAWS.INITIAL_MOCK_DATA));
      }
    }

    _persist() {
      try {
        sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(this._store));
      } catch (e) {}
    }

    resetData() {
      this._store = JSON.parse(JSON.stringify(PAWS.INITIAL_MOCK_DATA));
      this._persist();
    }

    async _apiRequest(relativePath, options = {}) {
      const root = getApiRoot();
      const method = (options.method || 'GET').toUpperCase();
      const headers = Object.assign({ 'Accept': 'application/json' }, options.headers || {});

      if (method !== 'GET' && method !== 'HEAD') {
        if (!PAWS.Session.csrfToken) {
          await PAWS.Session.ensureAuth(true);
        }
        headers['Content-Type'] = 'application/json';
        if (PAWS.Session.csrfToken) {
          headers['X-CSRF-Token'] = PAWS.Session.csrfToken;
        }
      }

      const res = await fetch(`${root}${relativePath}`, {
        method,
        credentials: 'same-origin',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined
      });

      if (res.status === 401) {
        PAWS.Session.user = null;
        PAWS.Session.csrfToken = null;
        window.location.href = `${root}login.html`;
        throw new Error('Your session has expired. Redirecting to login...');
      }

      let payload = null;
      try {
        payload = await res.json();
      } catch (e) {
        throw new Error('Unexpected server response.');
      }

      if (!res.ok || !payload || !payload.success) {
        let msg = (payload && payload.message) ? payload.message : `Request failed (${res.status}).`;
        if (payload && payload.errors && typeof payload.errors === 'object') {
          const firstErr = Object.values(payload.errors)[0];
          if (firstErr) msg = firstErr;
        }
        throw new Error(msg);
      }

      return payload.data;
    }

    async preload(modules = []) {
      const unique = [...new Set((modules || []).filter(Boolean))];
      await Promise.all(unique.map(m => this.getAll(m)));
    }

    async getDashboardData() {
      return this._apiRequest('api/dashboard.php');
    }

    // Asynchronous read with PHP API (animals) and Supabase/mock fallback
    async getAll(moduleName) {
      if (moduleName === 'animals' && window.PAWS && window.PAWS.supabase && window.PAWS.isSupabaseConfigured) {
        try {
          const { data, error } = await window.PAWS.supabase
            .from('animals')
            .select('*')
            .order('animal_id', { ascending: false });

          if (error) throw error;
          if (Array.isArray(data)) {
            // Synchronize in-memory cache for synchronous render paths
            this._store.animals = JSON.parse(JSON.stringify(data));
            return data;
          }
        } catch (err) {
          console.warn('[PAWS DataService] Supabase getAll("animals") failed, falling back to local cache:', err.message);
        }
      }

      if (API_MODULES[moduleName]) {
        const data = await this._apiRequest(API_MODULES[moduleName]);
        const list = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
        this._store[moduleName] = JSON.parse(JSON.stringify(list));
        return JSON.parse(JSON.stringify(list));
      }

      if (!this._store[moduleName]) return [];
      return JSON.parse(JSON.stringify(this._store[moduleName]));
    }

    // Synchronous lookup for rapid UI rendering
    getAllSync(moduleName) {
      if (!this._store[moduleName]) return [];
      return JSON.parse(JSON.stringify(this._store[moduleName]));
    }

    // Asynchronous getById with PHP API (animals) and Supabase/mock fallback
    async getById(moduleName, id) {
      if (moduleName === 'animals' && window.PAWS && window.PAWS.supabase && window.PAWS.isSupabaseConfigured) {
        try {
          const { data, error } = await window.PAWS.supabase
            .from('animals')
            .select('*')
            .eq('animal_id', Number(id))
            .single();

          if (error) throw error;
          if (data) {
            // Update in cache
            const idx = (this._store.animals || []).findIndex(a => Number(a.animal_id) === Number(id));
            if (idx >= 0) this._store.animals[idx] = data;
            else if (this._store.animals) this._store.animals.push(data);
            return data;
          }
        } catch (err) {
          console.warn(`[PAWS DataService] Supabase getById("animals", ${id}) failed:`, err.message);
        }
      }

      if (API_MODULES[moduleName]) {
        const numId = Number(id);
        const pk = PRIMARY_KEYS[moduleName] || 'id';
        const data = await this._apiRequest(`${API_MODULES[moduleName]}?id=${encodeURIComponent(numId)}`);
        if (data) {
          if (!this._store[moduleName]) this._store[moduleName] = [];
          const idx = this._store[moduleName].findIndex(r => Number(r[pk]) === numId);
          if (idx >= 0) this._store[moduleName][idx] = JSON.parse(JSON.stringify(data));
          else this._store[moduleName].push(JSON.parse(JSON.stringify(data)));
        }
        return data ? JSON.parse(JSON.stringify(data)) : null;
      }

      return this.getByIdSync(moduleName, id);
    }

    getByIdSync(moduleName, id) {
      const list = this._store[moduleName] || [];
      const pk = PRIMARY_KEYS[moduleName] || 'id';
      const numId = Number(id);
      const item = list.find(r => r[pk] === numId || r[pk] === id);
      return item ? JSON.parse(JSON.stringify(item)) : null;
    }

    _syncAnimalStatus(animalId) {
      if (!animalId) return;
      const numId = Number(animalId);
      const animal = (this._store.animals || []).find(a => Number(a.animal_id) === numId);
      if (!animal) return;

      const hasCompleted = (this._store.adoptions || []).some(
        a => Number(a.animal_id) === numId && a.status === 'Completed'
      );
      if (hasCompleted) {
        animal.adoption_status = 'Adopted';
        return;
      }

      const hasFoster = (this._store.foster_care || []).some(
        f => Number(f.animal_id) === numId && (f.status === 'Active' || f.status === 'Overdue')
      );
      if (hasFoster) {
        animal.adoption_status = 'In Foster';
        return;
      }

      const hasPendingOrApproved = (this._store.adoptions || []).some(
        a => Number(a.animal_id) === numId && (a.status === 'Pending' || a.status === 'Approved')
      );
      if (hasPendingOrApproved) {
        animal.adoption_status = 'Pending';
        return;
      }

      if (animal.adoption_status === 'Adopted' || animal.adoption_status === 'In Foster' || animal.adoption_status === 'Pending') {
        animal.adoption_status = 'Available';
      }
    }

    // Asynchronous create with Supabase client support
    async create(moduleName, itemData) {
      if (moduleName === 'animals' && window.PAWS && window.PAWS.supabase && window.PAWS.isSupabaseConfigured) {
        // Clean data: eliminate empty strings for nullable numbers/dates if any
        const payload = Object.assign({}, itemData);
        delete payload.animal_id;
        if (payload.age !== undefined && payload.age !== '') payload.age = Number(payload.age);
        if (!payload.traits) payload.traits = [];

        const { data, error } = await window.PAWS.supabase
          .from('animals')
          .insert([payload])
          .select()
          .single();

        if (error) {
          throw new Error(`[Supabase Error] ${error.message}`);
        }

        if (data) {
          if (!this._store.animals) this._store.animals = [];
          this._store.animals.unshift(data);
          return data;
        }
      }

      if (API_MODULES[moduleName]) {
        const pk = PRIMARY_KEYS[moduleName] || 'id';
        const payload = Object.assign({}, itemData);
        delete payload[pk];
        if (moduleName === 'animals' && payload.age !== undefined && payload.age !== '') payload.age = Number(payload.age);
        if (payload.animal_id !== undefined && payload.animal_id !== '') payload.animal_id = Number(payload.animal_id);
        if (payload.adopter_id !== undefined && payload.adopter_id !== '') payload.adopter_id = Number(payload.adopter_id);
        if (payload.vet_id !== undefined && payload.vet_id !== '') payload.vet_id = Number(payload.vet_id);
        if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
        if (payload.cost !== undefined && payload.cost !== '') payload.cost = Number(payload.cost);
        if (payload.experience_years !== undefined && payload.experience_years !== '') payload.experience_years = Number(payload.experience_years);

        const created = await this._apiRequest(API_MODULES[moduleName], {
          method: 'POST',
          body: payload
        });
        if (!this._store[moduleName]) this._store[moduleName] = [];
        this._store[moduleName].unshift(JSON.parse(JSON.stringify(created)));
        if (moduleName === 'adoptions' || moduleName === 'foster_care') {
          await this.getAll('animals');
        }
        return JSON.parse(JSON.stringify(created));
      }

      if (!this._store[moduleName]) this._store[moduleName] = [];
      const pk = PRIMARY_KEYS[moduleName] || 'id';
      const maxId = this._store[moduleName].reduce((max, cur) => {
        const val = Number(cur[pk]) || 0;
        return val > max ? val : max;
      }, 0);

      const newRecord = Object.assign({}, itemData, { [pk]: maxId + 1 });
      this._store[moduleName].unshift(newRecord);

      // Cross-module side effects
      if (moduleName === 'adoptions' || moduleName === 'foster_care') {
        this._syncAnimalStatus(newRecord.animal_id);
      }

      this._persist();
      return JSON.parse(JSON.stringify(newRecord));
    }

    // Asynchronous update with Supabase client support
    async update(moduleName, id, itemData) {
      if (moduleName === 'animals' && window.PAWS && window.PAWS.supabase && window.PAWS.isSupabaseConfigured) {
        const payload = Object.assign({}, itemData);
        delete payload.animal_id;
        if (payload.age !== undefined && payload.age !== '') payload.age = Number(payload.age);

        const { data, error } = await window.PAWS.supabase
          .from('animals')
          .update(payload)
          .eq('animal_id', Number(id))
          .select()
          .single();

        if (error) {
          throw new Error(`[Supabase Error] ${error.message}`);
        }

        if (data) {
          const idx = (this._store.animals || []).findIndex(a => Number(a.animal_id) === Number(id));
          if (idx >= 0) this._store.animals[idx] = data;
          return data;
        }
      }

      if (API_MODULES[moduleName]) {
        const numId = Number(id);
        const pk = PRIMARY_KEYS[moduleName] || 'id';
        const payload = Object.assign({}, itemData);
        delete payload[pk];
        if (moduleName === 'animals' && payload.age !== undefined && payload.age !== '') payload.age = Number(payload.age);
        if (payload.animal_id !== undefined && payload.animal_id !== '') payload.animal_id = Number(payload.animal_id);
        if (payload.adopter_id !== undefined && payload.adopter_id !== '') payload.adopter_id = Number(payload.adopter_id);
        if (payload.vet_id !== undefined && payload.vet_id !== '') payload.vet_id = Number(payload.vet_id);
        if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
        if (payload.cost !== undefined && payload.cost !== '') payload.cost = Number(payload.cost);
        if (payload.experience_years !== undefined && payload.experience_years !== '') payload.experience_years = Number(payload.experience_years);

        const updated = await this._apiRequest(`${API_MODULES[moduleName]}?id=${encodeURIComponent(numId)}`, {
          method: 'PUT',
          body: payload
        });
        if (!this._store[moduleName]) this._store[moduleName] = [];
        const idx = this._store[moduleName].findIndex(r => Number(r[pk]) === numId);
        if (idx >= 0) this._store[moduleName][idx] = JSON.parse(JSON.stringify(updated));
        else this._store[moduleName].unshift(JSON.parse(JSON.stringify(updated)));
        if (moduleName === 'adoptions' || moduleName === 'foster_care') {
          await this.getAll('animals');
        }
        return JSON.parse(JSON.stringify(updated));
      }

      const list = this._store[moduleName] || [];
      const pk = PRIMARY_KEYS[moduleName] || 'id';
      const numId = Number(id);
      const index = list.findIndex(r => r[pk] === numId || r[pk] === id);

      if (index === -1) throw new Error(`Record #${id} not found.`);

      const prev = list[index];
      const updated = Object.assign({}, list[index], itemData, { [pk]: list[index][pk] });
      list[index] = updated;

      // Cross-module side effects
      if (moduleName === 'adoptions' || moduleName === 'foster_care') {
        this._syncAnimalStatus(updated.animal_id);
        if (Number(prev.animal_id) !== Number(updated.animal_id)) {
          this._syncAnimalStatus(prev.animal_id);
        }
      }

      this._persist();
      return JSON.parse(JSON.stringify(updated));
    }

    // Asynchronous remove with Supabase client support
    async remove(moduleName, id) {
      if (moduleName === 'animals' && window.PAWS && window.PAWS.supabase && window.PAWS.isSupabaseConfigured) {
        const { error } = await window.PAWS.supabase
          .from('animals')
          .delete()
          .eq('animal_id', Number(id));

        if (error) {
          if (error.code === '23503') {
            throw new Error('Cannot delete animal: Active adoption or foster records exist (Foreign Key Constraint).');
          }
          throw new Error(`[Supabase Error] ${error.message}`);
        }

        const idx = (this._store.animals || []).findIndex(a => Number(a.animal_id) === Number(id));
        if (idx >= 0) {
          const removed = this._store.animals.splice(idx, 1)[0];
          return removed;
        }
        return { animal_id: Number(id) };
      }

      if (API_MODULES[moduleName]) {
        const numId = Number(id);
        const pk = PRIMARY_KEYS[moduleName] || 'id';
        await this._apiRequest(`${API_MODULES[moduleName]}?id=${encodeURIComponent(numId)}`, {
          method: 'DELETE',
          body: { [pk]: numId }
        });
        const idx = (this._store[moduleName] || []).findIndex(r => Number(r[pk]) === numId);
        let removed = { [pk]: numId };
        if (idx >= 0) {
          removed = this._store[moduleName].splice(idx, 1)[0];
        }
        if (moduleName === 'adoptions' || moduleName === 'foster_care') {
          await this.getAll('animals');
        }
        return removed;
      }

      const list = this._store[moduleName] || [];
      const pk = PRIMARY_KEYS[moduleName] || 'id';
      const numId = Number(id);
      const index = list.findIndex(r => r[pk] === numId || r[pk] === id);

      if (index === -1) throw new Error(`Record #${id} not found.`);
      const removed = list.splice(index, 1)[0];

      // Revert side effects on deletion
      if (moduleName === 'adoptions' || moduleName === 'foster_care') {
        this._syncAnimalStatus(removed.animal_id);
      }

      this._persist();
      return JSON.parse(JSON.stringify(removed));
    }

    checkDependencies(moduleName, id) {
      const numId = Number(id);
      const warnings = [];

      if (moduleName === 'animals') {
        const adoptions = (this._store.adoptions || []).filter(a => Number(a.animal_id) === numId);
        if (adoptions.length > 0) warnings.push(`This animal is referenced in ${adoptions.length} adoption record(s).`);
        const fosters = (this._store.foster_care || []).filter(f => Number(f.animal_id) === numId);
        if (fosters.length > 0) warnings.push(`This animal is referenced in ${fosters.length} foster care placement(s).`);
      }

      if (moduleName === 'adopters') {
        const adoptions = (this._store.adoptions || []).filter(a => Number(a.adopter_id) === numId);
        if (adoptions.length > 0) warnings.push(`This adopter has ${adoptions.length} linked adoption application(s).`);
      }

      return warnings;
    }

    getDashboardStats() {
      const animals = this._store.animals || [];
      const adopters = this._store.adopters || [];
      const adoptions = this._store.adoptions || [];
      const donations = this._store.donations || [];
      const staff = this._store.staff || [];

      return {
        totalAnimals: animals.length,
        availableAnimals: animals.filter(a => a.adoption_status === 'Available').length,
        totalAdopters: adopters.length,
        pendingAdoptions: adoptions.filter(a => a.status === 'Pending').length,
        totalDonations: donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0),
        staffOnLeave: staff.filter(s => s.leave_status === 'On Leave').length
      };
    }

    formatCurrency(num) {
      if (isNaN(num)) return '₹0';
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(num);
    }

    resolveForeignKey(moduleName, id) {
      const record = this.getByIdSync(moduleName, id);
      if (!record) return `ID #${id}`;
      return record.name || `Record #${id}`;
    }
  }

  PAWS.DataService = new DataServiceEngine();

  /* ==========================================================================
     3. TOAST NOTIFICATIONS
     ========================================================================== */
  class ToastService {
    constructor() {
      this._container = null;
    }

    _ensureContainer() {
      if (!this._container) {
        let el = document.getElementById('toast-container');
        if (!el) {
          el = document.createElement('div');
          el.id = 'toast-container';
          el.className = 'toast-container';
          document.body.appendChild(el);
        }
        this._container = el;
      }
    }

    show(title, message, type = 'info', duration = 3500) {
      try {
        const s = localStorage.getItem('paws_app_settings');
        if (s) {
          const p = JSON.parse(s);
          if (p.toastEnabled === false) return;
        }
      } catch (e) {}

      this._ensureContainer();
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;

      const iconMap = {
        success: 'fa-circle-check',
        error: 'fa-circle-xmark',
        warning: 'fa-triangle-exclamation',
        info: 'fa-circle-info'
      };

      toast.innerHTML = `
        <i class="fa-solid ${iconMap[type] || 'fa-circle-info'} toast-icon"></i>
        <div class="toast-content">
          <div class="toast-title">${this._escape(title)}</div>
          <div class="toast-message">${this._escape(message)}</div>
        </div>
        <button type="button" class="toast-close">&times;</button>
      `;

      toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
      });

      if (duration > 0) {
        setTimeout(() => {
          toast.classList.add('removing');
          setTimeout(() => toast.remove(), 250);
        }, duration);
      }

      this._container.appendChild(toast);
    }

    success(title, msg) { this.show(title, msg, 'success'); }
    error(title, msg) { this.show(title, msg, 'error'); }
    warning(title, msg) { this.show(title, msg, 'warning'); }
    info(title, msg) { this.show(title, msg, 'info'); }

    _escape(str) {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  }

  PAWS.Toast = new ToastService();

  /* ==========================================================================
     4. MODAL DIALOGS
     ========================================================================== */
  class ModalService {
    constructor() {
      this._active = null;
      this._handleEsc = (e) => {
        if (e.key === 'Escape' || e.key === 'Esc') this.close();
      };
    }

    open({ title, content, footer = '', size = 'md', onClose = null }) {
      this.close();

      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      const maxStyle = size === 'lg' ? 'style="max-width: 780px;"' : size === 'sm' ? 'style="max-width: 440px;"' : '';

      backdrop.innerHTML = `
        <div class="modal-dialog" ${maxStyle}>
          <div class="modal-header">
            <h3 class="modal-title">${this._escape(title)}</h3>
            <button type="button" class="modal-close-btn">&times;</button>
          </div>
          <div class="modal-body" id="modal-active-body"></div>
          ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
        </div>
      `;

      const bodyTarget = backdrop.querySelector('#modal-active-body');
      if (typeof content === 'string') bodyTarget.innerHTML = content;
      else if (content instanceof HTMLElement) bodyTarget.appendChild(content);

      backdrop.querySelector('.modal-close-btn').addEventListener('click', () => this.close());
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close();
      });

      this._onClose = onClose;
      this._active = backdrop;
      document.body.appendChild(backdrop);
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => backdrop.classList.add('active'));
      document.addEventListener('keydown', this._handleEsc);
      return backdrop;
    }

    close() {
      if (!this._active) return;
      const b = this._active;
      b.classList.remove('active');
      document.removeEventListener('keydown', this._handleEsc);
      document.body.style.overflow = '';
      setTimeout(() => b.remove(), 250);
      if (this._onClose) {
        this._onClose();
        this._onClose = null;
      }
      this._active = null;
    }

    _escape(str) {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  }

  PAWS.Modal = new ModalService();

  /* ==========================================================================
     5. CONFIRMATION DIALOG
     ========================================================================== */
  class ConfirmService {
    ask({ title = 'Confirm Action', message, warnings = [], confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }) {
      return new Promise((resolve) => {
        let done = false;
        const btnClass = type === 'danger' ? 'btn-danger' : 'btn-primary';

        let warnHtml = '';
        if (warnings && warnings.length > 0) {
          warnHtml = `
            <div style="margin-top: 14px; padding: 12px; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); border-radius: 8px;">
              <div style="font-weight: 700; font-size: 13px; color: var(--accent-red); margin-bottom: 4px;">
                <i class="fa-solid fa-triangle-exclamation"></i> Relational Warnings:
              </div>
              <ul style="padding-left: 18px; margin: 0; font-size: 13px;">
                ${warnings.map(w => `<li>${w}</li>`).join('')}
              </ul>
            </div>
          `;
        }

        const content = `
          <div style="display: flex; gap: 16px; align-items: flex-start;">
            <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--bg-surface-secondary); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0;">
              <i class="fa-solid fa-triangle-exclamation text-danger"></i>
            </div>
            <div style="flex: 1;">
              <p style="margin: 0; font-size: 14.5px; line-height: 1.5;">${message}</p>
              ${warnHtml}
            </div>
          </div>
        `;

        const footer = `
          <button type="button" class="btn btn-secondary" id="confirm-cancel-btn">${cancelText}</button>
          <button type="button" class="btn ${btnClass}" id="confirm-proceed-btn">${confirmText}</button>
        `;

        const modalBackdrop = PAWS.Modal.open({
          title,
          content,
          footer,
          size: 'sm',
          onClose: () => {
            if (!done) { done = true; resolve(false); }
          }
        });

        const cancel = modalBackdrop ? modalBackdrop.querySelector('#confirm-cancel-btn') : document.getElementById('confirm-cancel-btn');
        const proceed = modalBackdrop ? modalBackdrop.querySelector('#confirm-proceed-btn') : document.getElementById('confirm-proceed-btn');

        if (cancel) cancel.addEventListener('click', () => {
          if (!done) { done = true; PAWS.Modal.close(); resolve(false); }
        });

        if (proceed) proceed.addEventListener('click', () => {
          if (!done) { done = true; PAWS.Modal.close(); resolve(true); }
        });
      });
    }
  }

  PAWS.Confirm = new ConfirmService();

  /* ==========================================================================
     6. FORM VALIDATOR
     ========================================================================== */
  PAWS.FormValidator = {
    validate(form, fieldsConfig = []) {
      form.querySelectorAll('.form-error').forEach(e => e.remove());
      form.querySelectorAll('[aria-invalid="true"]').forEach(i => i.removeAttribute('aria-invalid'));

      const formData = new FormData(form);
      const data = {};
      const errors = {};

      for (const [k, v] of formData.entries()) {
        data[k] = typeof v === 'string' ? v.trim() : v;
      }

      for (const field of fieldsConfig) {
        const val = data[field.name];

        if (field.required && (val === undefined || val === null || val === '')) {
          errors[field.name] = `${field.label || field.name} is required.`;
          continue;
        }

        if (!val) continue;

        if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          errors[field.name] = 'Please enter a valid email address.';
        }

        if (field.type === 'tel' && !/^(\+91|91|0)?[6-9]\d{9}$/.test(val.replace(/[\s\-()]/g, ''))) {
          errors[field.name] = 'Please enter a valid 10-digit mobile number (+91).';
        }

        if (field.type === 'number' && isNaN(Number(val))) {
          errors[field.name] = 'Must be a valid number.';
        }
      }

      const keys = Object.keys(errors);
      if (keys.length > 0) {
        let first = null;
        for (const k of keys) {
          const input = form.querySelector(`[name="${k}"]`);
          if (input) {
            input.setAttribute('aria-invalid', 'true');
            const parent = input.closest('.form-group') || input.parentElement;
            const err = document.createElement('div');
            err.className = 'form-error';
            err.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${errors[k]}`;
            parent.appendChild(err);
            if (!first) first = input;
          }
        }
        if (first) first.focus();
        return { isValid: false, data, errors };
      }

      return { isValid: true, data, errors: {} };
    }
  };

  /* ==========================================================================
     7. PAGINATION CONTROLLER
     ========================================================================== */
  class PaginationController {
    constructor({ totalItems = 0, pageSize = 10, currentPage = 1, onPageChange, onPageSizeChange }) {
      this.totalItems = totalItems;
      this.pageSize = pageSize;
      this.currentPage = currentPage;
      this.onPageChange = onPageChange || (() => {});
      this.onPageSizeChange = onPageSizeChange || (() => {});
    }

    get totalPages() {
      return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
    }

    get startIndex() {
      return (this.currentPage - 1) * this.pageSize;
    }

    get endIndex() {
      return Math.min(this.startIndex + this.pageSize, this.totalItems);
    }

    slice(items = []) {
      return items.slice(this.startIndex, this.endIndex);
    }

    render() {
      const start = this.totalItems > 0 ? this.startIndex + 1 : 0;
      const end = this.endIndex;

      return `
        <div class="pagination-wrapper">
          <div class="pagination-info">
            Showing <strong>${start}</strong> to <strong>${end}</strong> of <strong>${this.totalItems}</strong> entries
          </div>
          <div class="pagination-controls">
            <button type="button" class="page-btn" data-page="${this.currentPage - 1}" ${this.currentPage <= 1 ? 'disabled' : ''}>
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <span style="padding: 0 8px; font-weight: 700; font-size: 13px;">Page ${this.currentPage} of ${this.totalPages}</span>
            <button type="button" class="page-btn" data-page="${this.currentPage + 1}" ${this.currentPage >= this.totalPages ? 'disabled' : ''}>
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        </div>
      `;
    }

    attachEvents(container) {
      if (!container) return;
      container.querySelectorAll('.page-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
          const page = Number(btn.getAttribute('data-page'));
          if (page && page >= 1 && page <= this.totalPages && page !== this.currentPage) {
            this.currentPage = page;
            this.onPageChange(page);
          }
        });
      });
    }
  }

  PAWS.Pagination = PaginationController;

  /* ==========================================================================
     8. CHART.JS MANAGER
     ========================================================================== */
  class ChartManager {
    constructor() {
      this._instances = new Map();
    }

    getThemeColors() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      return {
        isDark,
        textColor: isDark ? '#94a3b8' : '#64748b',
        gridColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        primaryLine: isDark ? '#52b788' : '#2d6a4f',
        primaryFill: isDark ? 'rgba(82, 183, 136, 0.15)' : 'rgba(45, 106, 79, 0.12)',
        doughnut: ['#2d6a4f', '#f59e0b', '#0d9488', '#8b5cf6', '#ef4444']
      };
    }

    renderAdoptionsChart(canvas, data = [4, 6, 8, 5, 9, 12, 10, 14, 11, 15, 18, 16], labels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']) {
      if (!canvas || typeof Chart === 'undefined') return;
      if (this._instances.has(canvas)) this._instances.get(canvas).destroy();

      const t = this.getThemeColors();
      const chart = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Completed Adoptions',
            data,
            borderColor: t.primaryLine,
            backgroundColor: t.primaryFill,
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            pointBackgroundColor: t.primaryLine,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: t.gridColor }, ticks: { color: t.textColor } },
            y: { beginAtZero: true, grid: { color: t.gridColor }, ticks: { color: t.textColor } }
          }
        }
      });

      this._instances.set(canvas, chart);
      return chart;
    }

    renderAvailabilityChart(canvas, counts = { available: 8, pending: 2, adopted: 2, inFoster: 2, treatment: 1 }) {
      if (!canvas || typeof Chart === 'undefined') return;
      if (this._instances.has(canvas)) this._instances.get(canvas).destroy();

      const t = this.getThemeColors();
      const chart = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment'],
          datasets: [{
            data: [counts.available, counts.pending, counts.adopted, counts.inFoster, counts.treatment],
            backgroundColor: t.doughnut,
            borderWidth: 2,
            borderColor: t.isDark ? '#131c26' : '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { position: 'bottom', labels: { color: t.textColor, padding: 12, font: { size: 12 } } }
          }
        }
      });

      this._instances.set(canvas, chart);
      return chart;
    }

    updateAll() {
      this._instances.forEach(chart => {
        const t = this.getThemeColors();
        if (chart.config.type === 'line') {
          chart.data.datasets[0].borderColor = t.primaryLine;
          chart.data.datasets[0].backgroundColor = t.primaryFill;
          chart.options.scales.x.grid.color = t.gridColor;
          chart.options.scales.x.ticks.color = t.textColor;
          chart.options.scales.y.grid.color = t.gridColor;
          chart.options.scales.y.ticks.color = t.textColor;
        } else if (chart.config.type === 'doughnut') {
          chart.data.datasets[0].borderColor = t.isDark ? '#131c26' : '#ffffff';
          chart.options.plugins.legend.labels.color = t.textColor;
        }
        chart.update();
      });
    }
  }

  PAWS.Charts = new ChartManager();

  PAWS.escapeHtml = function(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /* ==========================================================================
     9. CRUD ENGINE (Generic Table & View System)
     ========================================================================== */
  class CrudEngine {
    constructor(config) {
      this.config = Object.assign({
        moduleKey: '',
        title: 'Item',
        titlePlural: 'Items',
        primaryKey: 'id',
        columns: [],
        fields: [],
        filters: [],
        searchFields: [],
        viewModes: ['table'],
        defaultView: 'table',
        renderCard: null
      }, config);

      this.items = [];
      this.filteredItems = [];
      this.searchTerm = '';
      this.activeFilters = {};
      this.currentSort = { key: this.config.primaryKey, order: 'desc' };
      this.currentView = this.config.defaultView;
      this.container = null;

      let defaultPageSize = 8;
      this.density = 'comfortable';
      try {
        const s = localStorage.getItem('paws_app_settings');
        if (s) {
          const p = JSON.parse(s);
          if (p.rowsPerPage && Number(p.rowsPerPage) > 0) {
            defaultPageSize = Number(p.rowsPerPage);
          }
          if (p.tableDensity === 'compact') {
            this.density = 'compact';
          }
        }
      } catch (e) {}

      this.pagination = new PAWS.Pagination({
        pageSize: defaultPageSize,
        currentPage: 1,
        totalItems: 0,
        onPageChange: () => this._renderData()
      });
    }

    _escapeHTML(str) {
      return PAWS.escapeHtml(str);
    }

    async mount(containerId) {
      this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
      if (!this.container) return;

      const isApiMod = Boolean(API_MODULES[this.config.moduleKey]);
      if (isApiMod && window.PAWS && window.PAWS.Session && !(window.PAWS.supabase && window.PAWS.isSupabaseConfigured)) {
        const auth = await PAWS.Session.ensureAuth(true);
        if (!auth) return;
      }

      if (isApiMod) {
        const lookups = (this.config.fields || []).map(f => f.lookupModule).filter(m => m && API_MODULES[m]);
        if (lookups.length) {
          await PAWS.DataService.preload(lookups);
        }
      }

      try {
        await this.refresh();
        this._renderFull();
      } catch (err) {
        const msg = (err && err.message) ? err.message : 'Could not load records.';
        PAWS.Toast.error('Load Failed', msg);
        this.container.innerHTML = `
          <div class="card" style="padding: 36px; text-align: center;">
            <i class="fa-solid fa-triangle-exclamation text-danger" style="font-size: 2rem; margin-bottom: 12px;"></i>
            <h3 style="margin-bottom: 6px;">Unable to load ${this._escapeHTML(this.config.titlePlural)}</h3>
            <p class="text-muted" style="margin-bottom: 0;">${this._escapeHTML(msg)}</p>
          </div>
        `;
      }
    }

    async refresh(options = {}) {
      this.items = await PAWS.DataService.getAll(this.config.moduleKey);
      this._applyFilterSort(options);
    }

    _applyFilterSort(options = {}) {
      let res = [...this.items];

      if (this.searchTerm) {
        const q = this.searchTerm.toLowerCase();
        res = res.filter(item => {
          return this.config.searchFields.some(f => {
            const v = item[f];
            return v && String(v).toLowerCase().includes(q);
          });
        });
      }

      Object.keys(this.activeFilters).forEach(k => {
        const fv = this.activeFilters[k];
        if (fv && fv !== 'all') {
          res = res.filter(item => String(item[k]) === String(fv));
        }
      });

      if (this.currentSort.key) {
        const { key, order } = this.currentSort;
        res.sort((a, b) => {
          let va = a[key];
          let vb = b[key];
          if (typeof va === 'string') va = va.toLowerCase();
          if (typeof vb === 'string') vb = vb.toLowerCase();
          if (va < vb) return order === 'asc' ? -1 : 1;
          if (va > vb) return order === 'asc' ? 1 : -1;
          return 0;
        });
      }

      this.filteredItems = res;
      this.pagination.totalItems = res.length;
      if (options.resetPage === false) {
        const maxPage = Math.max(1, Math.ceil(res.length / this.pagination.pageSize));
        if (this.pagination.currentPage > maxPage) {
          this.pagination.currentPage = maxPage;
        }
      } else {
        this.pagination.currentPage = 1;
      }
    }

    _renderFull() {
      this.container.innerHTML = `
        <div class="filter-toolbar">
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: 1;">
            <div class="search-input-wrap">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" class="search-input" id="crud-search-input" 
                     placeholder="Search ${this.config.titlePlural.toLowerCase()}..." 
                     value="${this.searchTerm}" />
            </div>
            <div class="filters-group">
              ${(this.config.filters || []).map(f => `
                <select class="filter-select" data-filter="${f.key}">
                  <option value="all">All ${f.label}</option>
                  ${f.options.map(o => `<option value="${o}">${o}</option>`).join('')}
                </select>
              `).join('')}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 10px;">
            ${this.config.viewModes.length > 1 ? `
              <div style="display: inline-flex; border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden;">
                <button type="button" class="btn btn-sm ${this.currentView === 'cards' ? 'btn-primary' : 'btn-secondary'}" id="toggle-cards-btn" style="border-radius:0;">
                  <i class="fa-solid fa-grip"></i> Cards
                </button>
                <button type="button" class="btn btn-sm ${this.currentView === 'table' ? 'btn-primary' : 'btn-secondary'}" id="toggle-table-btn" style="border-radius:0;">
                  <i class="fa-solid fa-list"></i> Table
                </button>
              </div>
            ` : ''}
            <button type="button" class="btn btn-primary" id="crud-add-record-btn">
              <i class="fa-solid fa-plus"></i> Add ${this.config.title}
            </button>
          </div>
        </div>

        <div class="card">
          <div id="crud-data-target"></div>
          <div class="card-footer" id="crud-pag-target"></div>
        </div>
      `;

      // Event bindings
      const search = this.container.querySelector('#crud-search-input');
      if (search) {
        search.addEventListener('input', (e) => {
          this.searchTerm = e.target.value.trim();
          this._applyFilterSort();
          this._renderData();
        });
      }

      this.container.querySelectorAll('.filter-select[data-filter]').forEach(sel => {
        sel.addEventListener('change', (e) => {
          this.activeFilters[sel.getAttribute('data-filter')] = e.target.value;
          this._applyFilterSort();
          this._renderData();
        });
      });

      const addBtn = this.container.querySelector('#crud-add-record-btn');
      if (addBtn) addBtn.addEventListener('click', () => this.openAddModal());

      const tCards = this.container.querySelector('#toggle-cards-btn');
      const tTable = this.container.querySelector('#toggle-table-btn');
      if (tCards && tTable) {
        tCards.addEventListener('click', () => {
          this.currentView = 'cards';
          tCards.className = 'btn btn-sm btn-primary';
          tTable.className = 'btn btn-sm btn-secondary';
          this._renderData();
        });
        tTable.addEventListener('click', () => {
          this.currentView = 'table';
          tTable.className = 'btn btn-sm btn-primary';
          tCards.className = 'btn btn-sm btn-secondary';
          this._renderData();
        });
      }

      this._renderData();
    }

    _renderData() {
      const target = this.container.querySelector('#crud-data-target');
      const pagTarget = this.container.querySelector('#crud-pag-target');
      if (!target) return;

      if (this.filteredItems.length === 0) {
        target.innerHTML = `
          <div class="empty-state">
            <h4 class="empty-state-title">No Records Found</h4>
            <p class="empty-state-desc">Try clearing search filters or click Add to create a new entry.</p>
            <button type="button" class="btn btn-primary btn-sm" id="empty-add-btn">
              <i class="fa-solid fa-plus"></i> Add ${this.config.title}
            </button>
          </div>
        `;
        const eb = target.querySelector('#empty-add-btn');
        if (eb) eb.addEventListener('click', () => this.openAddModal());
        if (pagTarget) pagTarget.innerHTML = '';
        return;
      }

      const paged = this.pagination.slice(this.filteredItems);

      if (this.currentView === 'cards' && typeof this.config.renderCard === 'function') {
        target.innerHTML = `
          <div style="padding: 20px;">
            <div class="animals-grid">
              ${paged.map(item => this.config.renderCard(item, this)).join('')}
            </div>
          </div>
        `;
      } else {
        target.innerHTML = `
          <div class="table-responsive">
            <table class="table ${this.density === 'compact' ? 'table-compact' : ''}">
              <thead>
                <tr>
                  ${this.config.columns.map(c => `
                    <th class="sortable" data-key="${c.key}">
                      ${c.label} ${this.currentSort.key === c.key ? (this.currentSort.order === 'asc' ? '▲' : '▼') : ''}
                    </th>
                  `).join('')}
                  <th style="text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${paged.map(item => this._renderRow(item)).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      if (pagTarget) {
        pagTarget.innerHTML = this.pagination.render();
        this.pagination.attachEvents(pagTarget);
      }

      this._bindTableActions(target);
    }

    _renderRow(item) {
      const pk = item[this.config.primaryKey];
      return `
        <tr>
          ${this.config.columns.map(c => `
            <td>${this._formatCell(c, item)}</td>
          `).join('')}
          <td style="text-align: right;">
            <div class="table-actions" style="justify-content: flex-end;">
              <button type="button" class="action-btn view" data-id="${pk}" title="View Details">
                <i class="fa-regular fa-eye"></i>
              </button>
              <button type="button" class="action-btn edit" data-id="${pk}" title="Edit Record">
                <i class="fa-regular fa-pen-to-square"></i>
              </button>
              <button type="button" class="action-btn delete" data-id="${pk}" title="Delete Record">
                <i class="fa-regular fa-trash-can text-danger"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }

    _formatCell(col, item) {
      const val = item[col.key];
      if (typeof col.render === 'function') return col.render(val, item, this);
      if (col.type === 'image') {
        const cleanUrl = this._escapeHTML(val || '../assets/images/animal-placeholder.svg');
        return `<img src="${cleanUrl}" class="table-thumbnail" onerror="this.src='../assets/images/animal-placeholder.svg';" />`;
      }
      if (col.badgeType) {
        const sLower = this._escapeHTML(String(val || '').toLowerCase().replace(/[\s_]+/g, '-'));
        return `<span class="badge badge-${sLower}"><span class="badge-dot"></span>${this._escapeHTML(val || '')}</span>`;
      }
      if (col.type === 'currency') {
        return `<strong>${PAWS.DataService.formatCurrency(val)}</strong>`;
      }
      return val != null && val !== '' ? this._escapeHTML(val) : '<span class="text-muted">&mdash;</span>';
    }

    _bindTableActions(target) {
      target.querySelectorAll('.action-btn.view').forEach(b => {
        b.addEventListener('click', () => this.openDetailModal(b.getAttribute('data-id')));
      });
      target.querySelectorAll('.action-btn.edit').forEach(b => {
        b.addEventListener('click', () => this.openEditModal(b.getAttribute('data-id')));
      });
      target.querySelectorAll('.action-btn.delete').forEach(b => {
        b.addEventListener('click', () => this.deleteRecord(b.getAttribute('data-id')));
      });

      target.querySelectorAll('th.sortable').forEach(th => {
        th.addEventListener('click', () => {
          const k = th.getAttribute('data-key');
          if (this.currentSort.key === k) {
            this.currentSort.order = this.currentSort.order === 'asc' ? 'desc' : 'asc';
          } else {
            this.currentSort = { key: k, order: 'asc' };
          }
          this._applyFilterSort();
          this._renderData();
        });
      });
    }

    async openAddModal() {
      if (API_MODULES[this.config.moduleKey]) {
        const lookups = (this.config.fields || []).map(f => f.lookupModule).filter(m => m && API_MODULES[m]);
        if (lookups.length) await PAWS.DataService.preload(lookups);
      }

      const formHtml = this._buildForm({});
      const footer = `
        <button type="button" class="btn btn-secondary" onclick="PAWS.Modal.close()">Cancel</button>
        <button type="submit" form="crud-active-form" id="crud-submit-btn" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Save Entry</button>
      `;

      PAWS.Modal.open({
        title: `Add New ${this.config.title}`,
        content: formHtml,
        footer,
        size: 'lg'
      });

      const form = document.getElementById('crud-active-form');
      const submitBtn = document.getElementById('crud-submit-btn');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = PAWS.FormValidator.validate(form, this.config.fields);
        if (!v.isValid) return;

        const origHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        }

        try {
          await PAWS.DataService.create(this.config.moduleKey, v.data);
          PAWS.Toast.success('Created', `${this.config.title} saved successfully.`);
          PAWS.Modal.close();
          await this.refresh();
          this._renderData();
          if (this.config.onAfterChange) this.config.onAfterChange();
        } catch (err) {
          PAWS.Toast.error('Failed', err.message);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origHtml;
          }
        }
      });
    }

    async openEditModal(id) {
      if (API_MODULES[this.config.moduleKey]) {
        const lookups = (this.config.fields || []).map(f => f.lookupModule).filter(m => m && API_MODULES[m]);
        if (lookups.length) await PAWS.DataService.preload(lookups);
      }

      const record = await PAWS.DataService.getById(this.config.moduleKey, id);
      if (!record) return;

      const formHtml = this._buildForm(record);
      const footer = `
        <button type="button" class="btn btn-secondary" onclick="PAWS.Modal.close()">Cancel</button>
        <button type="submit" form="crud-active-form" id="crud-submit-btn" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Update Changes</button>
      `;

      PAWS.Modal.open({
        title: `Edit ${this.config.title} (#${id})`,
        content: formHtml,
        footer,
        size: 'lg'
      });

      const form = document.getElementById('crud-active-form');
      const submitBtn = document.getElementById('crud-submit-btn');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = PAWS.FormValidator.validate(form, this.config.fields);
        if (!v.isValid) return;

        const origHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating...';
        }

        try {
          await PAWS.DataService.update(this.config.moduleKey, id, v.data);
          PAWS.Toast.success('Updated', `${this.config.title} #${id} updated.`);
          PAWS.Modal.close();
          await this.refresh({ resetPage: false });
          this._renderData();
          if (this.config.onAfterChange) this.config.onAfterChange();
        } catch (err) {
          PAWS.Toast.error('Failed', err.message);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origHtml;
          }
        }
      });
    }

    async openDetailModal(id) {
      if (API_MODULES[this.config.moduleKey]) {
        const lookups = (this.config.fields || []).map(f => f.lookupModule).filter(m => m && API_MODULES[m]);
        if (lookups.length) await PAWS.DataService.preload(lookups);
      }

      const record = await PAWS.DataService.getById(this.config.moduleKey, id);
      if (!record) return;

      let rows = '';
      for (const f of this.config.fields) {
        let val = record[f.name];
        if (f.lookupModule) val = PAWS.DataService.resolveForeignKey(f.lookupModule, val);
        else if (f.name === 'amount' || f.name === 'cost') val = PAWS.DataService.formatCurrency(val);

        const displayVal = val != null && val !== '' ? this._escapeHTML(val) : '<span class="text-muted">Not specified</span>';

        rows += `
          <div class="detail-item ${f.type === 'textarea' ? 'col-span-2' : ''}">
            <div class="detail-label">${this._escapeHTML(f.label)}</div>
            <div class="detail-value">${displayVal}</div>
          </div>
        `;
      }

      const content = `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${record.photo_url ? `
            <div style="height: 220px; border-radius: 12px; overflow: hidden; background: #eee;">
              <img src="${this._escapeHTML(record.photo_url)}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='../assets/images/animal-placeholder.svg';" />
            </div>
          ` : ''}
          <div class="detail-grid">
            ${rows}
          </div>
        </div>
      `;

      const footer = `
        <button type="button" class="btn btn-secondary" onclick="PAWS.Modal.close()">Close</button>
        <button type="button" class="btn btn-primary" id="detail-edit-btn"><i class="fa-regular fa-pen-to-square"></i> Edit Entry</button>
      `;

      PAWS.Modal.open({
        title: `${this.config.title}: ${record.name || '#' + id}`,
        content,
        footer,
        size: 'lg'
      });

      const eb = document.getElementById('detail-edit-btn');
      if (eb) eb.addEventListener('click', () => {
        PAWS.Modal.close();
        this.openEditModal(id);
      });
    }

    async deleteRecord(id) {
      const record = await PAWS.DataService.getById(this.config.moduleKey, id);
      if (!record) return;

      const warnings = PAWS.DataService.checkDependencies(this.config.moduleKey, id);
      const ok = await PAWS.Confirm.ask({
        title: `Delete ${this.config.title}?`,
        message: `Are you sure you want to remove "${record.name || '#' + id}"?`,
        warnings,
        confirmText: 'Delete Entry',
        type: 'danger'
      });

      if (ok) {
        try {
          await PAWS.DataService.remove(this.config.moduleKey, id);
          PAWS.Toast.success('Deleted', `${this.config.title} removed.`);
          await this.refresh({ resetPage: false });
          this._renderData();
          if (this.config.onAfterChange) this.config.onAfterChange();
        } catch (err) {
          PAWS.Toast.error('Failed', err.message);
        }
      }
    }

    _buildForm(data) {
      let inputs = '';
      for (const f of this.config.fields) {
        const val = data[f.name] !== undefined ? data[f.name] : (f.defaultValue || '');
        const req = f.required ? '<span class="required">*</span>' : '';
        const col = f.colSpan === 2 || f.type === 'textarea' ? 'col-span-2' : '';

        let control = '';
        if (f.type === 'select') {
          let opts = f.options || [];
          if (f.lookupModule) {
            const list = PAWS.DataService.getAllSync(f.lookupModule);
            opts = list.map(r => ({ value: r[f.lookupKey || 'id'] || r.animal_id || r.adopter_id || r.vet_id, label: r.name ? `${r.name} (${r.species || r.city || r.specialization || ''})` : `#${r[f.lookupKey || 'id']}` }));
          }
          control = `
            <select name="${f.name}" class="form-select" ${f.required ? 'required' : ''}>
              <option value="">Select ${f.label}</option>
              ${opts.map(o => {
                const ov = typeof o === 'object' ? o.value : o;
                const ol = typeof o === 'object' ? o.label : o;
                return `<option value="${this._escapeHTML(ov)}" ${String(ov) === String(val) ? 'selected' : ''}>${this._escapeHTML(ol)}</option>`;
              }).join('')}
            </select>
          `;
        } else if (f.type === 'textarea') {
          control = `<textarea name="${f.name}" class="form-textarea" rows="3" placeholder="${this._escapeHTML(f.placeholder || '')}" ${f.required ? 'required' : ''}>${this._escapeHTML(val)}</textarea>`;
        } else {
          control = `<input type="${f.type || 'text'}" name="${f.name}" class="form-control" value="${this._escapeHTML(val)}" placeholder="${this._escapeHTML(f.placeholder || '')}" ${f.required ? 'required' : ''} />`;
        }

        inputs += `
          <div class="form-group ${col}">
            <label class="form-label">${f.label} ${req}</label>
            ${control}
          </div>
        `;
      }

      return `<form id="crud-active-form" class="form-grid">${inputs}</form>`;
    }
  }

  PAWS.CrudEngine = CrudEngine;

  /* ==========================================================================
     10. APP SHELL CONTROLLER
     ========================================================================== */
  class AppController {
    init() {
      this.initTheme();
      this.bindShellEvents();
    }

    initTheme() {
      let t = 'light';
      try {
        const s = localStorage.getItem('paws_app_settings');
        if (s) {
          const p = JSON.parse(s);
          if (p.theme === 'dark' || (p.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) t = 'dark';
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          t = 'dark';
        }
      } catch (e) {}

      document.documentElement.setAttribute('data-theme', t);
      const icon = document.getElementById('theme-toggle-icon');
      if (icon) icon.className = t === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    toggleTheme() {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const target = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', target);
      try {
        const s = localStorage.getItem('paws_app_settings');
        const p = s ? JSON.parse(s) : {};
        p.theme = target;
        localStorage.setItem('paws_app_settings', JSON.stringify(p));
      } catch (e) {}

      const icon = document.getElementById('theme-toggle-icon');
      if (icon) icon.className = target === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      if (PAWS.Charts) PAWS.Charts.updateAll();
      PAWS.Toast.info('Theme', `Switched to ${target} mode.`);
    }

    bindShellEvents() {
      const toggle = document.getElementById('sidebar-toggle-btn');
      const sidebar = document.getElementById('app-sidebar');
      const backdrop = document.querySelector('.drawer-backdrop');

      if (toggle && sidebar && backdrop) {
        const closeDrawer = () => {
          sidebar.classList.remove('open');
          backdrop.classList.remove('active');
        };
        toggle.addEventListener('click', () => {
          sidebar.classList.toggle('open');
          backdrop.classList.toggle('active');
        });
        backdrop.addEventListener('click', closeDrawer);
        document.addEventListener('keydown', (e) => {
          if ((e.key === 'Escape' || e.key === 'Esc') && sidebar.classList.contains('open')) {
            closeDrawer();
          }
        });
      }

      const themeBtn = document.getElementById('theme-toggle-btn');
      if (themeBtn) themeBtn.addEventListener('click', () => this.toggleTheme());

      const profBtn = document.getElementById('profile-menu-btn');
      const profDrop = document.getElementById('profile-dropdown');
      const notifBtn = document.getElementById('notifications-menu-btn');
      const notifDrop = document.getElementById('notifications-dropdown');

      if (profBtn && profDrop) {
        profBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          profDrop.classList.toggle('active');
          if (notifDrop) notifDrop.classList.remove('active');
        });
      }

      if (notifBtn && notifDrop) {
        notifBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          notifDrop.classList.toggle('active');
          if (profDrop) profDrop.classList.remove('active');
        });
      }

      document.addEventListener('click', () => {
        if (profDrop) profDrop.classList.remove('active');
        if (notifDrop) notifDrop.classList.remove('active');
      });

      // Bind Sign Out actions to PHP Session Logout (or Supabase Auth if active)
      const logoutLinks = document.querySelectorAll('a[href$="login.html"].sidebar-logout, a[href$="login.html"].dropdown-item');
      logoutLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          if (window.PAWS && window.PAWS.Auth) {
            e.preventDefault();
            window.PAWS.Auth.signOut();
            return;
          }
          if (window.PAWS && window.PAWS.Session && window.PAWS.Session.user) {
            e.preventDefault();
            window.PAWS.Session.logout();
          }
        });
      });
    }
  }

  PAWS.App = new AppController();

  document.addEventListener('DOMContentLoaded', () => {
    PAWS.App.init();

    // Enforce PHP session guard on all migrated API module pages & dashboard (M4-M7)
    const isApiPage = Boolean(
      document.getElementById('dashboard-stats-container') ||
      document.getElementById('animals-module-target') ||
      document.getElementById('adopters-module-target') ||
      document.getElementById('adoptions-module-target') ||
      document.getElementById('foster-care-module-target') ||
      document.getElementById('donations-module-target') ||
      document.getElementById('veterinarians-module-target') ||
      document.getElementById('medical-records-module-target') ||
      document.getElementById('staff-module-target') ||
      document.getElementById('volunteers-module-target')
    );
    if (isApiPage && window.PAWS && window.PAWS.Session) {
      window.PAWS.Session.ensureAuth(true).then(data => {
        if (data && data.user) {
          const nameEl = document.querySelector('.profile-name');
          const roleEl = document.querySelector('.profile-role');
          if (nameEl) nameEl.textContent = data.user.full_name || data.user.email;
          if (roleEl) roleEl.textContent = data.user.role ? data.user.role.charAt(0).toUpperCase() + data.user.role.slice(1) : 'Staff';
        }
      });
    }

    // Check authentication guard on admin views (except login.html) when Supabase Auth is loaded
    const isLoginPage = window.location.pathname.endsWith('login.html');
    if (!isLoginPage && window.PAWS && window.PAWS.Auth) {
      window.PAWS.Auth.requireAuth().then(allowed => {
        if (allowed) {
          // Hydrate user profile in header if present
          window.PAWS.Auth.getUser().then(user => {
            if (user) {
              const nameEl = document.querySelector('.profile-name');
              const roleEl = document.querySelector('.profile-role');
              if (nameEl) nameEl.textContent = (user.user_metadata && user.user_metadata.full_name) || user.email.split('@')[0];
              if (roleEl) roleEl.textContent = 'Administrator';
            }
          });
        }
      });
    }
  });

})(window);
