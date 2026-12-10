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
          const esc = PAWS.escapeHtml;
          if (!animal) return `Animal #${esc(val)}`;
          return `
            <div style="display: flex; align-items: center; gap: 8px;">
              <img src="${esc(animal.photo_url || fallback)}" style="width: 32px; height: 32px; border-radius: 6px; object-fit: cover;" onerror="this.onerror=null;this.src='${fallback}';" />
              <strong>${esc(animal.name)}</strong> <span class="text-muted" style="font-size: 12px;">(${esc(animal.species)})</span>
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
          const esc = PAWS.escapeHtml;
          return vet ? `<strong>${esc(vet.name)}</strong>` : `Vet #${esc(val)}`;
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
          const todayStr = new Date().toLocaleDateString('en-CA');
          const isPast = Boolean(val < todayStr && item.status !== 'Completed');
          const escVal = PAWS.escapeHtml ? PAWS.escapeHtml(val) : val;
          if (isPast) {
            return `<span class="badge-overdue-tag"><i class="fa-solid fa-triangle-exclamation"></i> ${escVal} (Overdue)</span>`;
          }
          return `<span>${escVal}</span>`;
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
    renderCard: (item, engine) => {
      const esc = (v) => (engine ? engine._escapeHTML(v) : (PAWS.escapeHtml ? PAWS.escapeHtml(v) : v));
      const animal = PAWS.DataService.getByIdSync('animals', item.animal_id);
      const vet = PAWS.DataService.getByIdSync('veterinarians', item.vet_id);
      const sLower = String(item.status || '').toLowerCase().replace(/[\s_]+/g, '-');
      const fallback = '../assets/images/animal-placeholder.svg';
      const photoSrc = animal && animal.photo_url ? esc(animal.photo_url) : fallback;
      const animalName = animal ? esc(animal.name) : `Animal #${esc(item.animal_id)}`;
      const animalSub = animal ? `${esc(animal.species)} &bull; ${esc(animal.breed)}` : '';
      const vetLabel = vet ? esc(vet.name) : `Vet #${esc(item.vet_id)}`;

      return `
        <div class="card" style="padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 12px;">
              <div>
                <span style="font-size: 11px; font-weight: 700; color: var(--text-muted);">RECORD #${esc(item.record_id)} &bull; ${esc(item.visit_date)}</span>
                <h4 style="margin: 4px 0 0; font-size: 15px; font-weight: 700;">${esc(item.diagnosis)}</h4>
              </div>
              <span class="badge badge-${sLower}">
                <span class="badge-dot"></span>${esc(item.status)}
              </span>
            </div>

            <div style="display: flex; gap: 12px; margin-bottom: 12px; align-items: center;">
              <img src="${photoSrc}" 
                   style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid var(--border-color);" 
                   onerror="this.onerror=null;this.src='${fallback}';" />
              <div>
                <strong style="font-size: 14px;">${animalName}</strong>
                <div style="font-size: 12px; color: var(--text-muted);">${animalSub}</div>
                <div style="font-size: 12px; color: var(--primary-700);"><i class="fa-solid fa-user-doctor"></i> ${vetLabel}</div>
              </div>
            </div>

            <div style="font-size: 12.5px; padding: 10px 12px; background: var(--bg-surface-secondary); border-radius: 6px; border: 1px solid var(--border-color); margin-bottom: 12px;">
              <div><strong>Treatment:</strong> ${esc(item.treatment)}</div>
              <div style="margin-top: 4px; display: flex; justify-content: space-between;">
                <span><strong>Follow-up:</strong> ${item.follow_up_date ? esc(item.follow_up_date) : 'None'}</span>
                <span style="font-weight: 700; color: var(--success-600);">${PAWS.DataService.formatCurrency(item.cost)}</span>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(item.record_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(item.record_id)}" title="Edit Record">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(item.record_id)}" title="Delete Record">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  PAWS.MedicalRecordsModule = new PAWS.CrudEngine(PAWS.MedicalRecordsConfig);

})(window);
