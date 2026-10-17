/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Generic Reusable CRUD Engine (Table + Modals + Search + Filter + Sort + Pagination)
 * Drives all 9 modules without duplicating logic.
 */

import { DataService } from '../data-service.js';
import { Modal } from './modal.js';
import { Confirm } from './confirm.js';
import { Toast } from './toast.js';
import { FormValidator } from './form-validator.js';
import { Pagination } from './pagination.js';

export class CrudEngine {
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
      defaultSort: null,
      viewModes: ['table'], // ['table', 'cards']
      defaultView: 'table',
      renderCard: null,
      onBeforeDelete: null,
      onAfterChange: null
    }, config);

    this.items = [];
    this.filteredItems = [];
    this.searchTerm = '';
    this.activeFilters = {};
    this.currentSort = this.config.defaultSort || { key: this.config.primaryKey, order: 'desc' };
    this.currentView = this.config.defaultView;
    this.isLoading = true;

    // Load table density setting from localStorage
    const savedPrefs = this._loadSettings();
    this.density = savedPrefs.tableDensity || 'comfortable'; // 'comfortable' | 'compact'
    this.pageSize = savedPrefs.rowsPerPage || 10;

    this.pagination = new Pagination({
      pageSize: this.pageSize,
      currentPage: 1,
      totalItems: 0,
      onPageChange: () => this._renderData(),
      onPageSizeChange: (newSize) => {
        this.pageSize = newSize;
        this._renderData();
      }
    });

    this.container = null;
    this._searchDebounceTimer = null;
  }

  _loadSettings() {
    try {
      const saved = localStorage.getItem('paws_app_settings');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Initializes and renders the module inside target container
   */
  async mount(containerId) {
    this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    if (!this.container) {
      console.error(`CRUD container not found: ${containerId}`);
      return;
    }

    this._renderSkeleton();

    // Fetch data with simulated short delay for pleasant UX
    setTimeout(async () => {
      await this.refreshData();
      this.isLoading = false;
      this._renderFullView();
    }, 180);
  }

  async refreshData() {
    this.items = await DataService.getAll(this.config.moduleKey);
    this._applyFiltersAndSort();
  }

  _applyFiltersAndSort() {
    let result = [...this.items];

    // 1. Search Query
    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(item => {
        return this.config.searchFields.some(field => {
          const val = item[field];
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(q);
        });
      });
    }

    // 2. Active Dropdown Filters
    Object.keys(this.activeFilters).forEach(key => {
      const filterVal = this.activeFilters[key];
      if (filterVal && filterVal !== 'all') {
        const filterDef = this.config.filters.find(f => f.key === key);
        if (filterDef && typeof filterDef.filterFn === 'function') {
          result = result.filter(item => filterDef.filterFn(item, filterVal));
        } else {
          result = result.filter(item => String(item[key]) === String(filterVal));
        }
      }
    });

    // 3. Sorting
    if (this.currentSort && this.currentSort.key) {
      const { key, order } = this.currentSort;
      result.sort((a, b) => {
        let valA = a[key];
        let valB = b[key];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return order === 'asc' ? -1 : 1;
        if (valA > valB) return order === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.filteredItems = result;
    this.pagination.update({
      totalItems: this.filteredItems.length,
      currentPage: 1
    });
  }

  _renderSkeleton() {
    this.container.innerHTML = `
      <div class="card">
        <div class="card-body">
          <div style="display: flex; gap: 16px; margin-bottom: 20px;">
            <div class="skeleton-box" style="height: 38px; width: 280px;"></div>
            <div class="skeleton-box" style="height: 38px; width: 140px;"></div>
            <div class="skeleton-box" style="height: 38px; width: 140px;"></div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div class="skeleton-box" style="height: 48px; width: 100%;"></div>
            <div class="skeleton-box" style="height: 48px; width: 100%;"></div>
            <div class="skeleton-box" style="height: 48px; width: 100%;"></div>
            <div class="skeleton-box" style="height: 48px; width: 100%;"></div>
          </div>
        </div>
      </div>
    `;
  }

  _renderFullView() {
    this.container.innerHTML = `
      <div class="crud-view-wrapper">
        <!-- Toolbar: Search, Filters & Actions -->
        <div class="filter-toolbar">
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: 1;">
            <div class="search-input-wrap">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" class="search-input" id="crud-search-input" 
                     placeholder="Search ${this._escapeHTML(this.config.titlePlural.toLowerCase())}..." 
                     value="${this._escapeHTML(this.searchTerm)}" />
            </div>

            <div class="filters-group" id="crud-filters-container">
              ${this._renderFilterDropdowns()}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 10px;">
            ${this._renderViewToggle()}
            <button type="button" class="btn btn-primary" id="crud-add-btn">
              <i class="fa-solid fa-plus"></i> Add ${this._escapeHTML(this.config.title)}
            </button>
          </div>
        </div>

        <!-- Main Content Area (Table or Cards) -->
        <div class="card">
          <div id="crud-content-target"></div>
          <div class="card-footer" id="crud-pagination-target" style="padding: 0 16px;"></div>
        </div>
      </div>
    `;

    this._bindToolbarEvents();
    this._renderData();
  }

  _renderFilterDropdowns() {
    if (!this.config.filters || this.config.filters.length === 0) return '';
    return this.config.filters.map(filter => `
      <select class="filter-select" data-filter-key="${filter.key}">
        <option value="all">All ${this._escapeHTML(filter.label)}</option>
        ${filter.options.map(opt => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const label = typeof opt === 'object' ? opt.label : opt;
          const selected = this.activeFilters[filter.key] === val ? 'selected' : '';
          return `<option value="${this._escapeHTML(val)}" ${selected}>${this._escapeHTML(label)}</option>`;
        }).join('')}
      </select>
    `).join('');
  }

  _renderViewToggle() {
    if (!this.config.viewModes || this.config.viewModes.length <= 1) return '';
    return `
      <div style="display: inline-flex; border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; background: var(--bg-surface);">
        <button type="button" class="btn btn-sm ${this.currentView === 'table' ? 'btn-primary' : 'btn-secondary'}" id="view-toggle-table" title="Table View" style="border-radius: 0; border: none;">
          <i class="fa-solid fa-list"></i>
        </button>
        <button type="button" class="btn btn-sm ${this.currentView === 'cards' ? 'btn-primary' : 'btn-secondary'}" id="view-toggle-cards" title="Card View" style="border-radius: 0; border: none;">
          <i class="fa-solid fa-grip"></i>
        </button>
      </div>
    `;
  }

  _bindToolbarEvents() {
    // Search with debounce
    const searchInput = this.container.querySelector('#crud-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(this._searchDebounceTimer);
        this._searchDebounceTimer = setTimeout(() => {
          this.searchTerm = e.target.value.trim();
          this._applyFiltersAndSort();
          this._renderData();
        }, 220);
      });
    }

    // Filter selects
    const filterSelects = this.container.querySelectorAll('.filter-select[data-filter-key]');
    filterSelects.forEach(select => {
      select.addEventListener('change', (e) => {
        const key = select.getAttribute('data-filter-key');
        this.activeFilters[key] = e.target.value;
        this._applyFiltersAndSort();
        this._renderData();
      });
    });

    // View toggle
    const toggleTable = this.container.querySelector('#view-toggle-table');
    const toggleCards = this.container.querySelector('#view-toggle-cards');
    if (toggleTable && toggleCards) {
      toggleTable.addEventListener('click', () => {
        this.currentView = 'table';
        toggleTable.className = 'btn btn-sm btn-primary';
        toggleCards.className = 'btn btn-sm btn-secondary';
        this._renderData();
      });
      toggleCards.addEventListener('click', () => {
        this.currentView = 'cards';
        toggleCards.className = 'btn btn-sm btn-primary';
        toggleTable.className = 'btn btn-sm btn-secondary';
        this._renderData();
      });
    }

    // Add button
    const addBtn = this.container.querySelector('#crud-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.openCreateModal());
    }
  }

  _renderData() {
    const target = this.container.querySelector('#crud-content-target');
    const paginationTarget = this.container.querySelector('#crud-pagination-target');
    if (!target) return;

    if (this.filteredItems.length === 0) {
      target.innerHTML = `
        <div class="empty-state">
          <img src="${this._getRoot()}assets/images/empty-state.svg" alt="No data" class="empty-state-img" />
          <h4 class="empty-state-title">No ${this._escapeHTML(this.config.titlePlural)} Found</h4>
          <p class="empty-state-desc">
            ${this.searchTerm || Object.keys(this.activeFilters).some(k => this.activeFilters[k] !== 'all')
              ? 'No matching records match your filter criteria.'
              : `Your ${this.config.titlePlural.toLowerCase()} directory is currently empty.`}
          </p>
          <div style="display: flex; gap: 8px;">
            ${(this.searchTerm || Object.keys(this.activeFilters).some(k => this.activeFilters[k] !== 'all'))
              ? `<button type="button" class="btn btn-secondary btn-sm" id="crud-clear-filters-btn"><i class="fa-solid fa-filter-circle-xmark"></i> Clear Filters</button>`
              : ''}
            <button type="button" class="btn btn-primary btn-sm" id="crud-empty-add-btn">
              <i class="fa-solid fa-plus"></i> Add ${this._escapeHTML(this.config.title)}
            </button>
          </div>
        </div>
      `;

      if (paginationTarget) paginationTarget.innerHTML = '';

      const clearBtn = target.querySelector('#crud-clear-filters-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          this.searchTerm = '';
          this.activeFilters = {};
          const searchInput = this.container.querySelector('#crud-search-input');
          if (searchInput) searchInput.value = '';
          const selects = this.container.querySelectorAll('.filter-select');
          selects.forEach(s => s.value = 'all');
          this._applyFiltersAndSort();
          this._renderData();
        });
      }

      const emptyAdd = target.querySelector('#crud-empty-add-btn');
      if (emptyAdd) {
        emptyAdd.addEventListener('click', () => this.openCreateModal());
      }
      return;
    }

    const pagedItems = this.pagination.slice(this.filteredItems);

    if (this.currentView === 'cards' && typeof this.config.renderCard === 'function') {
      target.innerHTML = `
        <div style="padding: 20px;">
          <div class="animals-grid">
            ${pagedItems.map(item => this.config.renderCard(item, this)).join('')}
          </div>
        </div>
      `;
    } else {
      target.innerHTML = this._renderTable(pagedItems);
    }

    // Render pagination
    if (paginationTarget) {
      paginationTarget.innerHTML = this.pagination.render();
      this.pagination.attachEvents(paginationTarget);
    }

    this._bindTableActionEvents(target);
  }

  _renderTable(pagedItems) {
    const densityClass = this.density === 'compact' ? 'table-compact' : '';
    return `
      <div class="table-responsive">
        <table class="table ${densityClass}">
          <thead>
            <tr>
              ${this.config.columns.map(col => {
                const isSortable = col.sortable !== false;
                const isSorted = this.currentSort && this.currentSort.key === col.key;
                const sortClass = isSorted ? (this.currentSort.order === 'asc' ? 'sorted-asc' : 'sorted-desc') : '';
                const sortIcon = isSorted 
                  ? (this.currentSort.order === 'asc' ? '<i class="fa-solid fa-arrow-up-short-wide sort-icon"></i>' : '<i class="fa-solid fa-arrow-down-wide-short sort-icon"></i>')
                  : (isSortable ? '<i class="fa-solid fa-sort sort-icon"></i>' : '');

                return `
                  <th class="${isSortable ? 'sortable' : ''} ${sortClass}" data-col-key="${col.key}">
                    ${this._escapeHTML(col.label)} ${sortIcon}
                  </th>
                `;
              }).join('')}
              <th style="width: 120px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${pagedItems.map(item => this._renderTableRow(item)).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  _renderTableRow(item) {
    const pk = this.config.primaryKey;
    const pkVal = item[pk];

    // Check if item is overdue (e.g. foster_care or medical_records)
    const isOverdue = item.status === 'Overdue' || (item.expected_return_date && new Date(item.expected_return_date) < new Date() && item.status === 'Active');
    const rowClass = isOverdue ? 'row-overdue' : '';

    return `
      <tr class="${rowClass}">
        ${this.config.columns.map(col => `
          <td>${this._formatCell(col, item)}</td>
        `).join('')}
        <td style="text-align: right;">
          <div class="table-actions" style="justify-content: flex-end;">
            <button type="button" class="action-btn view" data-id="${pkVal}" title="View Details" aria-label="View Details">
              <i class="fa-regular fa-eye"></i>
            </button>
            <button type="button" class="action-btn edit" data-id="${pkVal}" title="Edit Record" aria-label="Edit Record">
              <i class="fa-regular fa-pen-to-square"></i>
            </button>
            <button type="button" class="action-btn delete" data-id="${pkVal}" title="Delete Record" aria-label="Delete Record">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  _formatCell(col, item) {
    const val = item[col.key];

    if (typeof col.render === 'function') {
      return col.render(val, item, this);
    }

    if (col.type === 'image') {
      const fallback = `${this._getRoot()}assets/images/animal-placeholder.svg`;
      return `
        <img src="${this._escapeHTML(val || fallback)}" 
             alt="${this._escapeHTML(item.name || 'Photo')}" 
             class="table-thumbnail" 
             onerror="this.onerror=null;this.src='${fallback}';" />
      `;
    }

    if (col.badgeType) {
      return this._renderBadge(val, col.badgeType);
    }

    if (col.type === 'currency') {
      return `<strong>${DataService.formatCurrency(val)}</strong>`;
    }

    if (val === null || val === undefined || val === '') {
      return '<span class="text-muted">&mdash;</span>';
    }

    return this._escapeHTML(val);
  }

  _renderBadge(status, type = 'status') {
    if (!status) return '<span class="text-muted">&mdash;</span>';
    const s = String(status).trim();
    const sLower = s.toLowerCase().replace(/[\s_]+/g, '-');

    return `<span class="badge badge-${sLower}"><span class="badge-dot"></span>${this._escapeHTML(s)}</span>`;
  }

  _bindTableActionEvents(container) {
    // Sortable Headers
    const sortHeaders = container.querySelectorAll('th.sortable');
    sortHeaders.forEach(th => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-col-key');
        if (this.currentSort.key === key) {
          this.currentSort.order = this.currentSort.order === 'asc' ? 'desc' : 'asc';
        } else {
          this.currentSort = { key, order: 'asc' };
        }
        this._applyFiltersAndSort();
        this._renderData();
      });
    });

    // View Details
    container.querySelectorAll('.action-btn.view').forEach(btn => {
      btn.addEventListener('click', () => this.openDetailModal(btn.getAttribute('data-id')));
    });

    // Edit Record
    container.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.addEventListener('click', () => this.openEditModal(btn.getAttribute('data-id')));
    });

    // Delete Record
    container.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => this.promptDelete(btn.getAttribute('data-id')));
    });
  }

  /**
   * Opens the Create Modal with empty pre-populated fields
   */
  async openCreateModal() {
    const formHTML = await this._buildFormHTML({});
    const footerHTML = `
      <button type="button" class="btn btn-secondary" onclick="window._closeModal()">Cancel</button>
      <button type="submit" form="crud-entity-form" class="btn btn-primary">
        <i class="fa-solid fa-floppy-disk"></i> Save ${this._escapeHTML(this.config.title)}
      </button>
    `;

    window._closeModal = () => Modal.close();

    Modal.open({
      title: `Add New ${this.config.title}`,
      content: formHTML,
      footer: footerHTML,
      size: 'lg'
    });

    const form = document.getElementById('crud-entity-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const validation = FormValidator.validate(form, this.config.fields);
        if (!validation.isValid) return;

        try {
          await DataService.create(this.config.moduleKey, validation.data);
          Toast.success('Record Added', `${this.config.title} has been created successfully (In-Memory).`);
          Modal.close();
          await this.refreshData();
          this._renderData();
          if (typeof this.config.onAfterChange === 'function') this.config.onAfterChange();
        } catch (err) {
          Toast.error('Creation Failed', err.message);
        }
      });
    }
  }

  /**
   * Opens the Edit Modal prefilled with record data
   */
  async openEditModal(id) {
    const record = await DataService.getById(this.config.moduleKey, id);
    if (!record) {
      Toast.error('Not Found', 'Record could not be retrieved.');
      return;
    }

    const formHTML = await this._buildFormHTML(record);
    const footerHTML = `
      <button type="button" class="btn btn-secondary" onclick="window._closeModal()">Cancel</button>
      <button type="submit" form="crud-entity-form" class="btn btn-primary">
        <i class="fa-solid fa-floppy-disk"></i> Update Changes
      </button>
    `;

    window._closeModal = () => Modal.close();

    Modal.open({
      title: `Edit ${this.config.title} (#${id})`,
      content: formHTML,
      footer: footerHTML,
      size: 'lg'
    });

    const form = document.getElementById('crud-entity-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const validation = FormValidator.validate(form, this.config.fields);
        if (!validation.isValid) return;

        try {
          await DataService.update(this.config.moduleKey, id, validation.data);
          Toast.success('Record Updated', `${this.config.title} #${id} updated successfully.`);
          Modal.close();
          await this.refreshData();
          this._renderData();
          if (typeof this.config.onAfterChange === 'function') this.config.onAfterChange();
        } catch (err) {
          Toast.error('Update Failed', err.message);
        }
      });
    }
  }

  /**
   * Opens Detail View Modal
   */
  async openDetailModal(id) {
    const record = await DataService.getById(this.config.moduleKey, id);
    if (!record) {
      Toast.error('Not Found', 'Record could not be found.');
      return;
    }

    let detailRows = '';
    const pk = this.config.primaryKey;

    for (const field of this.config.fields) {
      let val = record[field.name];
      let displayVal = val;

      // Handle lookups for foreign keys
      if (field.lookupModule) {
        displayVal = DataService.resolveForeignKey(field.lookupModule, val);
      } else if (field.name === 'amount' || field.name === 'cost') {
        displayVal = DataService.formatCurrency(val);
      } else if (val === null || val === undefined || val === '') {
        displayVal = '<span class="text-muted">Not specified</span>';
      }

      detailRows += `
        <div class="detail-item ${field.type === 'textarea' || field.colSpan === 2 ? 'col-span-2' : ''}">
          <div class="detail-label">${this._escapeHTML(field.label)}</div>
          <div class="detail-value">${typeof displayVal === 'string' && displayVal.startsWith('<') ? displayVal : this._escapeHTML(displayVal)}</div>
        </div>
      `;
    }

    const content = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${record.photo_url ? `
          <div style="height: 200px; width: 100%; border-radius: 8px; overflow: hidden; background: #eee;">
            <img src="${this._escapeHTML(record.photo_url)}" alt="${this._escapeHTML(record.name || 'Photo')}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${this._getRoot()}assets/images/animal-placeholder.svg';" />
          </div>
        ` : ''}
        <div class="detail-grid">
          <div class="detail-item">
            <div class="detail-label">Record ID</div>
            <div class="detail-value"><strong>#${this._escapeHTML(record[pk])}</strong></div>
          </div>
          ${detailRows}
        </div>
      </div>
    `;

    const footer = `
      <button type="button" class="btn btn-secondary" onclick="Modal.close()">Close</button>
      <button type="button" class="btn btn-primary" id="modal-detail-edit-btn">
        <i class="fa-regular fa-pen-to-square"></i> Edit
      </button>
    `;

    Modal.open({
      title: `${this.config.title} Details: ${record.name || `#${id}`}`,
      content,
      footer,
      size: 'lg'
    });

    const editBtn = document.querySelector('.modal-backdrop.active #modal-detail-edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        Modal.close();
        this.openEditModal(id);
      });
    }
  }

  /**
   * Prompt user to delete with custom confirmation & relational check
   */
  async promptDelete(id) {
    const record = await DataService.getById(this.config.moduleKey, id);
    if (!record) return;

    // Check relational warnings (e.g. deleting animal with adoptions)
    const warnings = DataService.checkDependencies(this.config.moduleKey, id);

    const displayName = record.name || `Record #${id}`;
    const confirmed = await Confirm.ask({
      title: `Delete ${this.config.title}`,
      message: `Are you sure you want to delete ${displayName}? This action cannot be undone.`,
      warnings,
      confirmText: 'Delete Permanently',
      cancelText: 'Keep Record',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await DataService.remove(this.config.moduleKey, id);
        Toast.success('Record Deleted', `${this.config.title} has been removed from memory.`);
        await this.refreshData();
        this._renderData();
        if (typeof this.config.onAfterChange === 'function') this.config.onAfterChange();
      } catch (err) {
        Toast.error('Delete Failed', err.message);
      }
    }
  }

  /**
   * Builds form HTML dynamically from fields configuration
   */
  async _buildFormHTML(data = {}) {
    let fieldsHTML = '';

    for (const field of this.config.fields) {
      const val = data[field.name] !== undefined ? data[field.name] : (field.defaultValue !== undefined ? field.defaultValue : '');
      const colSpanClass = field.colSpan === 2 || field.type === 'textarea' ? 'col-span-2' : '';
      const requiredMark = field.required ? '<span class="required">*</span>' : '';

      let inputControl = '';

      if (field.type === 'select') {
        let optionsList = field.options || [];

        // Dynamic Foreign Key lookup options
        if (field.lookupModule) {
          const foreignRecords = await DataService.getAll(field.lookupModule);
          // If animals lookup for adoption, prioritize available ones or current record
          optionsList = foreignRecords.map(r => ({
            value: r[field.lookupKey || 'id'] || r.animal_id || r.adopter_id || r.vet_id,
            label: r.name ? `${r.name} (${r.species || r.city || r.specialization || 'ID ' + r[field.lookupKey || 'id']})` : `Record #${r[field.lookupKey || 'id']}`
          }));
        }

        inputControl = `
          <select name="${this._escapeHTML(field.name)}" class="form-select" ${field.required ? 'required' : ''}>
            <option value="">Select ${this._escapeHTML(field.label)}</option>
            ${optionsList.map(opt => {
              const optVal = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              const selected = String(optVal) === String(val) ? 'selected' : '';
              return `<option value="${this._escapeHTML(optVal)}" ${selected}>${this._escapeHTML(optLabel)}</option>`;
            }).join('')}
          </select>
        `;
      } else if (field.type === 'textarea') {
        inputControl = `
          <textarea name="${this._escapeHTML(field.name)}" class="form-textarea" rows="3" placeholder="${this._escapeHTML(field.placeholder || '')}" ${field.required ? 'required' : ''}>${this._escapeHTML(val)}</textarea>
        `;
      } else {
        const inputType = field.type || 'text';
        const minAttr = field.min !== undefined ? `min="${field.min}"` : '';
        const maxAttr = field.max !== undefined ? `max="${field.max}"` : '';
        const stepAttr = field.step ? `step="${field.step}"` : '';

        inputControl = `
          <input type="${inputType}" name="${this._escapeHTML(field.name)}" class="form-control" 
                 value="${this._escapeHTML(val)}" placeholder="${this._escapeHTML(field.placeholder || '')}"
                 ${minAttr} ${maxAttr} ${stepAttr} ${field.required ? 'required' : ''} />
        `;
      }

      fieldsHTML += `
        <div class="form-group ${colSpanClass}">
          <label class="form-label">${this._escapeHTML(field.label)} ${requiredMark}</label>
          ${inputControl}
          ${field.hint ? `<span class="form-hint">${this._escapeHTML(field.hint)}</span>` : ''}
        </div>
      `;
    }

    return `
      <!-- FUTURE: This form has standard name attributes ready for PHP POST/PUT request -->
      <form id="crud-entity-form" class="form-grid" novalidate>
        ${fieldsHTML}
      </form>
    `;
  }

  _escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  _getRoot() {
    return document.body.getAttribute('data-root') || './';
  }
}
