/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Adopters Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.AdoptersConfig = {
    moduleKey: 'adopters',
    title: 'Adopter',
    titlePlural: 'Adopters',
    primaryKey: 'adopter_id',
    searchFields: ['name', 'email', 'phone', 'city', 'id_proof_number'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'adopter_id', label: 'ID', sortable: true, render: (val) => `#${PAWS.escapeHtml(val)}` },
      { key: 'name', label: 'Adopter Name', sortable: true },
      { key: 'phone', label: 'Contact Phone', sortable: false },
      { key: 'email', label: 'Email Address', sortable: false },
      { key: 'city', label: 'City / Location', sortable: true },
      { key: 'id_proof_type', label: 'ID Verification', sortable: true },
      { 
        key: 'total_adoptions', 
        label: 'Adoptions', 
        sortable: true,
        render: (val) => {
          const count = Number(val) || 0;
          return `<span class="badge ${count > 0 ? 'badge-completed' : 'badge-neutral'}"><span class="badge-dot"></span>${count} adopted</span>`;
        }
      },
      { key: 'registration_date', label: 'Registered On', sortable: true }
    ],
    fields: [
      { name: 'name', label: 'Full Legal Name', type: 'text', required: true, placeholder: 'e.g. Rohan Deshmukh' },
      { name: 'phone', label: 'Mobile Number (+91)', type: 'tel', required: true, placeholder: '+91 98221 45678' },
      { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'rohan.deshmukh@gmail.com' },
      { 
        name: 'city', 
        label: 'City / Region', 
        type: 'select', 
        required: true,
        options: ['Panaji', 'Mapusa', 'Margao', 'Vasco da Gama', 'Ponda', 'Porvorim', 'Calangute', 'Other']
      },
      { 
        name: 'id_proof_type', 
        label: 'ID Proof Document', 
        type: 'select', 
        required: true,
        options: ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport', 'Driving License']
      },
      { name: 'id_proof_number', label: 'ID Reference Number', type: 'text', required: true, placeholder: 'e.g. XXXX-XXXX-4512' },
      { name: 'registration_date', label: 'Registration Date', type: 'date', required: true },
      { name: 'total_adoptions', label: 'Prior Approved Adoptions', type: 'number', min: 0, defaultValue: 0 },
      { 
        name: 'address', 
        label: 'Residential Address', 
        type: 'textarea', 
        colSpan: 2, 
        required: true, 
        placeholder: 'Full address including house/flat number, landmark and pin code...'
      }
    ],
    filters: [
      {
        key: 'city',
        label: 'City',
        options: ['Panaji', 'Mapusa', 'Margao', 'Vasco da Gama', 'Ponda', 'Porvorim', 'Calangute']
      },
      {
        key: 'id_proof_type',
        label: 'ID Type',
        options: ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport', 'Driving License']
      }
    ],
    renderCard: (adopter, engine) => {
      const esc = (s) => (engine && engine._escapeHTML ? engine._escapeHTML(s) : PAWS.escapeHtml(s));
      const initial = adopter.name ? esc(adopter.name.charAt(0)) : 'A';
      return `
        <div class="card" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--primary-100); color: var(--primary-800); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem;">
                  ${initial}
                </div>
                <div>
                  <h4 style="margin: 0; font-size: 15px; font-weight: 700; color: var(--text-main);">${esc(adopter.name)}</h4>
                  <span style="font-size: 12.5px; color: var(--text-muted);"><i class="fa-solid fa-location-dot"></i> ${esc(adopter.city)}</span>
                </div>
              </div>
              <span class="badge ${adopter.total_adoptions > 0 ? 'badge-completed' : 'badge-neutral'}">
                <span class="badge-dot"></span>${Number(adopter.total_adoptions) || 0} Adopted
              </span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-muted); margin: 12px 0;">
              <div><i class="fa-solid fa-phone" style="width: 18px;"></i> ${esc(adopter.phone)}</div>
              <div><i class="fa-regular fa-envelope" style="width: 18px;"></i> ${esc(adopter.email)}</div>
              <div><i class="fa-solid fa-id-card" style="width: 18px;"></i> ${esc(adopter.id_proof_type)}: ${esc(adopter.id_proof_number)}</div>
            </div>

            <div style="font-size: 12.5px; color: var(--text-muted); padding: 8px 12px; background: var(--bg-surface-secondary); border-radius: 6px; border: 1px solid var(--border-color); margin-bottom: 16px;">
              <strong>Registered:</strong> ${esc(adopter.registration_date)}
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(adopter.adopter_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(adopter.adopter_id)}" title="Edit Adopter">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(adopter.adopter_id)}" title="Delete Adopter">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.AdoptersModule = new PAWS.CrudEngine(PAWS.AdoptersConfig);

})(window);
