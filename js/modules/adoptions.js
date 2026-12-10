/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Adoptions Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.AdoptionsConfig = {
    moduleKey: 'adoptions',
    title: 'Adoption Application',
    titlePlural: 'Adoptions',
    primaryKey: 'adoption_id',
    searchFields: ['notes', 'status'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'adoption_id', label: 'App ID', sortable: true, render: (val) => `#${val}` },
      { 
        key: 'animal_id', 
        label: 'Animal', 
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
      { 
        key: 'adopter_id', 
        label: 'Adopter', 
        sortable: true,
        render: (val) => {
          const adopter = PAWS.DataService.getByIdSync('adopters', val);
          const esc = PAWS.escapeHtml;
          return adopter ? `<strong>${esc(adopter.name)}</strong> <span class="text-muted" style="font-size: 11.5px;">(${esc(adopter.city)})</span>` : `Adopter #${esc(val)}`;
        }
      },
      { key: 'application_date', label: 'Applied On', sortable: true },
      { 
        key: 'adoption_date', 
        label: 'Handover Date', 
        sortable: true,
        render: (val) => val ? val : '<span class="text-muted">Pending Handover</span>'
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
        hint: 'Choose from shelter animals.'
      },
      { 
        name: 'adopter_id', 
        label: 'Registered Adopter', 
        type: 'select', 
        required: true,
        lookupModule: 'adopters',
        lookupKey: 'adopter_id',
        hint: 'Select the verified prospective adopter.'
      },
      { name: 'application_date', label: 'Application Date', type: 'date', required: true },
      { 
        name: 'adoption_date', 
        label: 'Handover / Final Adoption Date', 
        type: 'date', 
        hint: 'Leave blank if screening is still pending.' 
      },
      { 
        name: 'status', 
        label: 'Application Status', 
        type: 'select', 
        required: true,
        options: ['Pending', 'Approved', 'Rejected', 'Completed'],
        defaultValue: 'Pending'
      },
      { 
        name: 'notes', 
        label: 'Screening & Home Verification Notes', 
        type: 'textarea', 
        colSpan: 2,
        placeholder: 'Note home inspection findings, landlord NOC, family member interviews...'
      }
    ],
    filters: [
      {
        key: 'status',
        label: 'Status',
        options: ['Pending', 'Approved', 'Completed', 'Rejected']
      }
    ],
    renderCard: (item, engine) => {
      const esc = (v) => (engine ? engine._escapeHTML(v) : (PAWS.escapeHtml ? PAWS.escapeHtml(v) : v));
      const animal = PAWS.DataService.getByIdSync('animals', item.animal_id);
      const adopter = PAWS.DataService.getByIdSync('adopters', item.adopter_id);
      const sLower = String(item.status || '').toLowerCase().replace(/[\s_]+/g, '-');
      const fallback = '../assets/images/animal-placeholder.svg';
      const photoSrc = animal && animal.photo_url ? esc(animal.photo_url) : fallback;
      const animalName = animal ? esc(animal.name) : `Animal #${esc(item.animal_id)}`;
      const animalSub = animal ? `${esc(animal.species)} &bull; ${esc(animal.breed)}` : '';
      const adopterLabel = adopter ? `${esc(adopter.name)} (${esc(adopter.city || '')})` : `ID #${esc(item.adopter_id)}`;

      return `
        <div class="card" style="padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
              <span style="font-size: 12px; font-weight: 700; color: var(--text-muted);">Application #${esc(item.adoption_id)}</span>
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
              <div><strong>Adopter:</strong> ${adopterLabel}</div>
              <div><strong>Applied:</strong> ${esc(item.application_date)}</div>
              <div><strong>Handover:</strong> ${item.adoption_date ? esc(item.adoption_date) : 'Pending screening'}</div>
            </div>

            ${item.notes ? `<p class="truncate" style="-webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; font-size: 12.5px; color: var(--text-muted); margin-bottom: 12px;">${esc(item.notes)}</p>` : ''}
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(item.adoption_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(item.adoption_id)}" title="Edit Application">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(item.adoption_id)}" title="Delete Application">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.AdoptionsModule = new PAWS.CrudEngine(PAWS.AdoptionsConfig);

})(window);
