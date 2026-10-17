/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Veterinarians Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.VeterinariansConfig = {
    moduleKey: 'veterinarians',
    title: 'Veterinarian',
    titlePlural: 'Veterinarians',
    primaryKey: 'vet_id',
    searchFields: ['name', 'specialization', 'clinic_name', 'license_number', 'email', 'phone'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'vet_id', label: 'ID', sortable: true, render: (val) => `#${val}` },
      { key: 'name', label: 'Doctor Name', sortable: true },
      { 
        key: 'specialization', 
        label: 'Specialization', 
        sortable: true,
        render: (val) => `<span class="badge badge-info">${val}</span>`
      },
      { key: 'clinic_name', label: 'Clinic / Hospital', sortable: true },
      { 
        key: 'experience_years', 
        label: 'Experience', 
        sortable: true,
        render: (val) => `${val} years`
      },
      { key: 'phone', label: 'Contact Phone', sortable: false },
      { key: 'availability', label: 'Weekly Schedule', sortable: false }
    ],
    fields: [
      { name: 'name', label: 'Doctor Full Name', type: 'text', required: true, placeholder: 'e.g. Dr. Santosh Kerkar' },
      { 
        name: 'specialization', 
        label: 'Medical Specialization', 
        type: 'select', 
        required: true,
        options: [
          'Small Animal Surgery',
          'Internal Medicine & Diagnostics',
          'Large Animal & Cattle Care',
          'Veterinary Ophthalmology',
          'Orthopedics & Trauma Surgery',
          'Dermatology & Allergies',
          'General Practice & Preventive Health',
          'Avian & Exotic Pets',
          'Cardiology & Geriatric Pets',
          'Pediatric Veterinary Care',
          'Emergency & Critical Care',
          'Dental & Oral Surgery'
        ]
      },
      { name: 'license_number', label: 'State Vet Council License #', type: 'text', required: true, placeholder: 'GA-VET-2015-884' },
      { name: 'experience_years', label: 'Years of Experience', type: 'number', required: true, min: 0, placeholder: '10' },
      { name: 'phone', label: 'Phone Number (+91)', type: 'tel', required: true, placeholder: '+91 98224 56789' },
      { name: 'email', label: 'Professional Email', type: 'email', required: true, placeholder: 'dr.kerkar@paws-vetcare.org' },
      { name: 'clinic_name', label: 'Affiliated Hospital / Clinic', type: 'text', required: true, placeholder: 'e.g. Goa Pet Hospital, Miramar' },
      { name: 'availability', label: 'Consultation Hours & Availability', type: 'text', required: true, placeholder: 'e.g. Mon to Sat (9:00 AM - 2:00 PM)' }
    ],
    filters: [
      {
        key: 'specialization',
        label: 'Specialization',
        options: [
          'Small Animal Surgery',
          'Internal Medicine & Diagnostics',
          'Large Animal & Cattle Care',
          'Orthopedics & Trauma Surgery',
          'Emergency & Critical Care'
        ]
      }
    ],
    renderCard: (vet) => {
      return `
        <div class="card" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 46px; height: 46px; border-radius: 50%; background: var(--teal-100); color: var(--teal-700); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
                  <i class="fa-solid fa-user-doctor"></i>
                </div>
                <div>
                  <h4 style="margin: 0; font-size: 15px; font-weight: 700; color: var(--text-main);">${vet.name}</h4>
                  <span style="font-size: 12px; color: var(--text-muted);"><i class="fa-solid fa-hospital"></i> ${vet.clinic_name}</span>
                </div>
              </div>
              <span class="badge badge-teal">${vet.experience_years} yrs exp</span>
            </div>

            <div style="margin: 10px 0;">
              <span class="badge badge-info">${vet.specialization}</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-muted); margin: 12px 0;">
              <div><i class="fa-solid fa-phone" style="width: 18px;"></i> ${vet.phone}</div>
              <div><i class="fa-regular fa-envelope" style="width: 18px;"></i> ${vet.email}</div>
              <div><i class="fa-solid fa-id-badge" style="width: 18px;"></i> License: ${vet.license_number}</div>
              <div><i class="fa-regular fa-clock" style="width: 18px;"></i> ${vet.availability}</div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${vet.vet_id}" title="View Details">
              <i class="fa-regular fa-eye"></i> Profile
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${vet.vet_id}" title="Edit Veterinarian">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${vet.vet_id}" title="Delete Veterinarian">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.VeterinariansModule = new PAWS.CrudEngine(PAWS.VeterinariansConfig);

})(window);
