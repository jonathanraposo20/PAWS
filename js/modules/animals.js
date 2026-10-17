/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Animals Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.AnimalsConfig = {
    moduleKey: 'animals',
    title: 'Animal',
    titlePlural: 'Animals',
    primaryKey: 'animal_id',
    searchFields: ['name', 'breed', 'species', 'description', 'health_status', 'adoption_status'],
    viewModes: ['cards', 'table'],
    defaultView: 'cards', // Make Cards the default view for stunning visual presentation!
    columns: [
      { key: 'photo_url', label: 'Photo', type: 'image', sortable: false },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'species', label: 'Species', sortable: true },
      { key: 'breed', label: 'Breed', sortable: true },
      { 
        key: 'age', 
        label: 'Age', 
        sortable: true,
        render: (val) => `${val} ${val === 1 ? 'yr' : 'yrs'}`
      },
      { key: 'gender', label: 'Gender', sortable: true },
      { key: 'health_status', label: 'Health', badgeType: 'health', sortable: true },
      { key: 'adoption_status', label: 'Adoption Status', badgeType: 'status', sortable: true }
    ],
    fields: [
      { name: 'name', label: 'Animal Name', type: 'text', required: true, placeholder: 'e.g. Sheru' },
      { 
        name: 'species', 
        label: 'Species', 
        type: 'select', 
        required: true,
        options: ['Dog', 'Cat', 'Cattle', 'Rabbit', 'Bird', 'Other']
      },
      { name: 'breed', label: 'Breed', type: 'text', required: true, placeholder: 'e.g. Indian Pariah (Indie)' },
      { name: 'age', label: 'Age (Years)', type: 'number', required: true, min: 0, step: '0.5' },
      { 
        name: 'gender', 
        label: 'Gender', 
        type: 'select', 
        required: true,
        options: ['Male', 'Female']
      },
      { 
        name: 'health_status', 
        label: 'Health Status', 
        type: 'select', 
        required: true,
        options: ['Healthy', 'Vaccinated', 'Under Treatment', 'Recovered', 'Special Needs']
      },
      { 
        name: 'adoption_status', 
        label: 'Adoption Status', 
        type: 'select', 
        required: true,
        options: ['Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment']
      },
      { name: 'admission_date', label: 'Admission Date', type: 'date', required: true },
      { 
        name: 'photo_url', 
        label: 'Photo Image URL', 
        type: 'url', 
        colSpan: 2,
        placeholder: 'https://images.unsplash.com/... (or leave blank for placeholder)'
      },
      { 
        name: 'description', 
        label: 'Personality & Rescue Story', 
        type: 'textarea', 
        colSpan: 2,
        placeholder: 'Behavior, rescue history, child friendliness, energy level...'
      }
    ],
    filters: [
      { 
        key: 'species', 
        label: 'Species', 
        options: ['Dog', 'Cat', 'Cattle', 'Rabbit', 'Bird'] 
      },
      { 
        key: 'adoption_status', 
        label: 'Status', 
        options: ['Available', 'Pending', 'Adopted', 'In Foster', 'Under Treatment'] 
      },
      { 
        key: 'gender', 
        label: 'Gender', 
        options: ['Male', 'Female'] 
      }
    ],
    renderCard: (animal, engine) => {
      const sLower = String(animal.adoption_status || '').toLowerCase().replace(/[\s_]+/g, '-');
      const fallback = '../assets/images/animal-placeholder.svg';

      return `
        <div class="animal-card">
          <div class="animal-card-image-wrap">
            <img src="${animal.photo_url || fallback}" 
                 alt="${animal.name}" 
                 class="animal-card-img" 
                 onerror="this.onerror=null;this.src='${fallback}';" />
            <div class="animal-card-status-badge">
              <span class="badge badge-${sLower}">
                <span class="badge-dot"></span>${animal.adoption_status}
              </span>
            </div>
            <span class="animal-card-species-tag">${animal.species}</span>
          </div>

          <div class="animal-card-content">
            <div class="animal-card-header">
              <h4 class="animal-card-name">${animal.name}</h4>
              <span style="font-size: 13px; font-weight: 600; color: var(--text-muted);">
                ${animal.age} ${animal.age === 1 ? 'yr' : 'yrs'} &bull; ${animal.gender}
              </span>
            </div>

            <div class="animal-card-details">
              <span class="animal-detail-pill"><i class="fa-solid fa-dna"></i> ${animal.breed}</span>
              <span class="animal-detail-pill"><i class="fa-solid fa-heart-pulse"></i> ${animal.health_status}</span>
            </div>

            <p class="animal-card-desc truncate" style="-webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; white-space: normal;">
              ${animal.description || 'Gentle companion animal rescued in Goa, ready for a warm loving home.'}
            </p>

            <div class="animal-card-actions">
              <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${animal.animal_id}" title="View Details">
                <i class="fa-regular fa-eye"></i> Profile
              </button>
              <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${animal.animal_id}" title="Edit Animal">
                <i class="fa-regular fa-pen-to-square"></i> Edit
              </button>
              <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${animal.animal_id}" title="Delete Animal">
                <i class="fa-regular fa-trash-can text-danger"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }
  };

  PAWS.AnimalsModule = new PAWS.CrudEngine(PAWS.AnimalsConfig);

})(window);
