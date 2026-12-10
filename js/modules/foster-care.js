/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Foster Care Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.FosterCareConfig = {
    moduleKey: 'foster_care',
    title: 'Foster Placement',
    titlePlural: 'Foster Care Placements',
    primaryKey: 'foster_id',
    searchFields: ['caregiver_name', 'email', 'phone', 'address', 'notes'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'foster_id', label: 'ID', sortable: true, render: (val) => `#${val}` },
      { 
        key: 'animal_id', 
        label: 'Animal in Foster', 
        sortable: true,
        render: (val) => {
          const animal = PAWS.DataService.getByIdSync('animals', val);
          const fallback = '../assets/images/animal-placeholder.svg';
          if (!animal) return `Animal #${PAWS.escapeHtml(val)}`;
          const esc = PAWS.escapeHtml;
          return `
            <div style="display: flex; align-items: center; gap: 8px;">
              <img src="${esc(animal.photo_url || fallback)}" style="width: 32px; height: 32px; border-radius: 6px; object-fit: cover;" onerror="this.onerror=null;this.src='${fallback}';" />
              <strong>${esc(animal.name)}</strong> <span class="text-muted" style="font-size: 12px;">(${esc(animal.species)})</span>
            </div>
          `;
        }
      },
      { key: 'caregiver_name', label: 'Caregiver', sortable: true },
      { key: 'phone', label: 'Phone', sortable: false },
      { key: 'placement_date', label: 'Placed On', sortable: true },
      { 
        key: 'expected_return_date', 
        label: 'Expected Return', 
        sortable: true,
        render: (val, item) => {
          const todayStr = new Date().toLocaleDateString('en-CA');
          const isPast = Boolean(val && val < todayStr && item.status !== 'Returned');
          const escVal = PAWS.escapeHtml ? PAWS.escapeHtml(val) : val;
          if (isPast) {
            return `<span class="badge-overdue-tag"><i class="fa-solid fa-triangle-exclamation"></i> ${escVal} (Overdue)</span>`;
          }
          return `<span>${escVal}</span>`;
        }
      },
      { 
        key: 'status', 
        label: 'Status', 
        badgeType: 'status', 
        sortable: true 
      }
    ],
    fields: [
      { 
        name: 'animal_id', 
        label: 'Select Animal', 
        type: 'select', 
        required: true,
        lookupModule: 'animals',
        lookupKey: 'animal_id',
        hint: 'Choose animal placed into home fostering.'
      },
      { name: 'caregiver_name', label: 'Caregiver Full Name', type: 'text', required: true, placeholder: 'e.g. Maria D\'Costa' },
      { name: 'phone', label: 'Caregiver Phone (+91)', type: 'tel', required: true, placeholder: '+91 98230 11223' },
      { name: 'email', label: 'Caregiver Email', type: 'email', required: true, placeholder: 'maria.dcosta@gmail.com' },
      { name: 'placement_date', label: 'Placement Date', type: 'date', required: true },
      { name: 'expected_return_date', label: 'Expected Return Date', type: 'date', required: true },
      { 
        name: 'status', 
        label: 'Placement Status', 
        type: 'select', 
        required: true,
        options: ['Active', 'Returned', 'Overdue'],
        defaultValue: 'Active'
      },
      { 
        name: 'address', 
        label: 'Caregiver Residential Address', 
        type: 'textarea', 
        colSpan: 2, 
        required: true,
        placeholder: 'Complete residential address of foster home...'
      },
      { 
        name: 'notes', 
        label: 'Special Dietary or Medical Foster Instructions', 
        type: 'textarea', 
        colSpan: 2,
        placeholder: 'Medication timings, feeding routine, behavioral check-in logs...'
      }
    ],
    filters: [
      {
        key: 'status',
        label: 'Status',
        options: ['Active', 'Returned', 'Overdue']
      }
    ],
    renderCard: (item, engine) => {
      const esc = (v) => (engine ? engine._escapeHTML(v) : (PAWS.escapeHtml ? PAWS.escapeHtml(v) : v));
      const animal = PAWS.DataService.getByIdSync('animals', item.animal_id);
      const todayStr = new Date().toLocaleDateString('en-CA');
      const isPast = Boolean(item.expected_return_date && item.expected_return_date < todayStr && item.status !== 'Returned');
      const sLower = String(item.status || '').toLowerCase().replace(/[\s_]+/g, '-');
      const fallback = '../assets/images/animal-placeholder.svg';
      const photoSrc = animal && animal.photo_url ? esc(animal.photo_url) : fallback;
      const animalName = animal ? esc(animal.name) : `Animal #${esc(item.animal_id)}`;
      const animalSub = animal ? `${esc(animal.species)} &bull; ${esc(animal.breed)}` : '';

      return `
        <div class="card" style="padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
              <span style="font-size: 12px; font-weight: 700; color: var(--text-muted);">Foster #${esc(item.foster_id)}</span>
              <span class="badge badge-${sLower}">
                <span class="badge-dot"></span>${esc(item.status)}
              </span>
            </div>

            <div style="display: flex; gap: 14px; margin-bottom: 14px; align-items: center;">
              <img src="${photoSrc}" 
                   style="width: 58px; height: 58px; border-radius: 10px; object-fit: cover; border: 1px solid var(--border-color);" 
                   onerror="this.onerror=null;this.src='${fallback}';" />
              <div>
                <h4 style="margin: 0; font-size: 15px; font-weight: 700;">${animalName}</h4>
                <span style="font-size: 12.5px; color: var(--text-muted);">${animalSub}</span>
              </div>
            </div>

            <div style="font-size: 13px; display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; background: var(--bg-surface-secondary); border-radius: 6px; border: 1px solid var(--border-color); margin-bottom: 14px;">
              <div><strong>Caregiver:</strong> ${esc(item.caregiver_name)}</div>
              <div><strong>Phone:</strong> ${esc(item.phone)}</div>
              <div><strong>Placed:</strong> ${esc(item.placement_date)}</div>
              <div>
                <strong>Return Due:</strong> 
                ${isPast ? `<span class="badge-overdue-tag"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(item.expected_return_date)} (Overdue)</span>` : esc(item.expected_return_date)}
              </div>
            </div>

            ${item.notes ? `<p class="truncate" style="-webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; font-size: 12.5px; color: var(--text-muted); margin-bottom: 12px;">${esc(item.notes)}</p>` : ''}
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(item.foster_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(item.foster_id)}" title="Edit Placement">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(item.foster_id)}" title="Delete Placement">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.FosterCareModule = new PAWS.CrudEngine(PAWS.FosterCareConfig);

})(window);
