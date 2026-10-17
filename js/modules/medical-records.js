/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Medical Records Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.MedicalRecordsConfig = {
    moduleKey: 'medical_records',
    title: 'Medical Record',
    titlePlural: 'Medical Records',
    primaryKey: 'record_id',
    searchFields: ['diagnosis', 'treatment', 'notes', 'status'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'record_id', label: 'Record #', sortable: true, render: (val) => `#${val}` },
      { 
        key: 'animal_id', 
        label: 'Patient Animal', 
        sortable: true,
        render: (val) => {
          const animal = PAWS.DataService.getByIdSync('animals', val);
          const fallback = '../assets/images/animal-placeholder.svg';
          if (!animal) return `Animal #${val}`;
          return `
            <div style="display: flex; align-items: center; gap: 8px;">
              <img src="${animal.photo_url || fallback}" style="width: 32px; height: 32px; border-radius: 6px; object-fit: cover;" onerror="this.onerror=null;this.src='${fallback}';" />
              <strong>${animal.name}</strong> <span class="text-muted" style="font-size: 12px;">(${animal.species})</span>
            </div>
          `;
        }
      },
      { 
        key: 'vet_id', 
        label: 'Attending Doctor', 
        sortable: true,
        render: (val) => {
          const vet = PAWS.DataService.getByIdSync('veterinarians', val);
          return vet ? `<strong>${vet.name}</strong>` : `Vet #${val}`;
        }
      },
      { key: 'diagnosis', label: 'Clinical Diagnosis', sortable: true },
      { key: 'visit_date', label: 'Visit Date', sortable: true },
      { 
        key: 'follow_up_date', 
        label: 'Follow-up Date', 
        sortable: true,
        render: (val, item) => {
          if (!val) return '<span class="text-muted">None Scheduled</span>';
          const isPast = new Date(val) < new Date() && item.status !== 'Completed';
          if (isPast) {
            return `<span class="badge-overdue-tag"><i class="fa-solid fa-triangle-exclamation"></i> ${val} (Overdue)</span>`;
          }
          return `<span>${val}</span>`;
        }
      },
      { 
        key: 'cost', 
        label: 'Treatment Cost', 
        type: 'currency', 
        sortable: true 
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
        label: 'Animal Patient', 
        type: 'select', 
        required: true,
        lookupModule: 'animals',
        lookupKey: 'animal_id',
        hint: 'Select the animal receiving medical treatment.'
      },
      { 
        name: 'vet_id', 
        label: 'Attending Veterinarian', 
        type: 'select', 
        required: true,
        lookupModule: 'veterinarians',
        lookupKey: 'vet_id',
        hint: 'Select licensed doctor in charge.'
      },
      { name: 'diagnosis', label: 'Diagnosis / Symptom Summary', type: 'text', required: true, placeholder: 'e.g. Canine Parvovirus, Fractured Tibia' },
      { name: 'visit_date', label: 'Consultation / Surgery Date', type: 'date', required: true },
      { name: 'follow_up_date', label: 'Scheduled Follow-up Date', type: 'date', hint: 'Leave blank if single routine examination.' },
      { name: 'cost', label: 'Treatment & Medicine Cost (₹)', type: 'number', required: true, min: 0, placeholder: 'e.g. 1500' },
      { 
        name: 'status', 
        label: 'Health & Case Status', 
        type: 'select', 
        required: true,
        options: ['Completed', 'Under Treatment', 'Follow-up Required'],
        defaultValue: 'Under Treatment'
      },
      { 
        name: 'treatment', 
        label: 'Prescribed Treatment & Medications', 
        type: 'textarea', 
        colSpan: 2, 
        required: true, 
        placeholder: 'Dosages, antibiotic courses, surgery details, wound dressing schedule...'
      },
      { 
        name: 'notes', 
        label: 'Clinical Notes & Recovery Observations', 
        type: 'textarea', 
        colSpan: 2,
        placeholder: 'Patient vitals, behavioral notes, temperature readings, recovery milestones...'
      }
    ],
    filters: [
      {
        key: 'status',
        label: 'Status',
        options: ['Under Treatment', 'Follow-up Required', 'Completed']
      }
    ],
    renderCard: (item) => {
      const animal = PAWS.DataService.getByIdSync('animals', item.animal_id);
      const vet = PAWS.DataService.getByIdSync('veterinarians', item.vet_id);
      const sLower = String(item.status || '').toLowerCase().replace(/[\s_]+/g, '-');
      const fallback = '../assets/images/animal-placeholder.svg';

      return `
        <div class="card" style="padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 12px;">
              <div>
                <span style="font-size: 11px; font-weight: 700; color: var(--text-muted);">RECORD #${item.record_id} &bull; ${item.visit_date}</span>
                <h4 style="margin: 4px 0 0; font-size: 15px; font-weight: 700;">${item.diagnosis}</h4>
              </div>
              <span class="badge badge-${sLower}">
                <span class="badge-dot"></span>${item.status}
              </span>
            </div>

            <div style="display: flex; gap: 12px; margin-bottom: 12px; align-items: center;">
              <img src="${animal ? (animal.photo_url || fallback) : fallback}" 
                   style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid var(--border-color);" 
                   onerror="this.onerror=null;this.src='${fallback}';" />
              <div>
                <strong style="font-size: 14px;">${animal ? animal.name : 'Animal #' + item.animal_id}</strong>
                <div style="font-size: 12px; color: var(--text-muted);">${animal ? `${animal.species} &bull; ${animal.breed}` : ''}</div>
                <div style="font-size: 12px; color: var(--primary-700);"><i class="fa-solid fa-user-doctor"></i> ${vet ? vet.name : 'Vet #' + item.vet_id}</div>
              </div>
            </div>

            <div style="font-size: 12.5px; padding: 10px 12px; background: var(--bg-surface-secondary); border-radius: 6px; border: 1px solid var(--border-color); margin-bottom: 12px;">
              <div><strong>Treatment:</strong> ${item.treatment}</div>
              <div style="margin-top: 4px; display: flex; justify-content: space-between;">
                <span><strong>Follow-up:</strong> ${item.follow_up_date || 'None'}</span>
                <span style="font-weight: 700; color: var(--success-600);">${PAWS.DataService.formatCurrency(item.cost)}</span>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${item.record_id}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${item.record_id}" title="Edit Record">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${item.record_id}" title="Delete Record">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.MedicalRecordsModule = new PAWS.CrudEngine(PAWS.MedicalRecordsConfig);

})(window);
