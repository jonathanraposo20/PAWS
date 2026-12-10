/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Data Service Layer (Single Swap Point for Future PHP Backend)
 * 
 * ARCHITECTURE NOTE:
 * This is the ONLY file that interacts with storage.
 * To migrate to PHP + MySQLi in XAMPP:
 * Replace each in-memory method with a `fetch()` call to the respective PHP API script
 * (e.g. `api/animals.php`, `api/adoptions.php`), leaving all UI components unchanged.
 */

import { INITIAL_MOCK_DATA } from './mock-data.js';

// Primary key mapping for future MySQL tables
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

const STORAGE_SESSION_KEY = 'paws_in_memory_session_store_v1';

class DataServiceEngine {
  constructor() {
    this._store = null;
    this._initStore();
  }

  /**
   * Initializes store in browser session memory.
   * Resets when session ends or when user clicks "Reset Demo Data".
   */
  _initStore() {
    try {
      const existing = sessionStorage.getItem(STORAGE_SESSION_KEY);
      if (existing) {
        this._store = JSON.parse(existing);
      } else {
        this._store = JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
        this._persist();
      }
    } catch (e) {
      console.warn('Session storage inaccessible, using transient memory store:', e);
      this._store = JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
    }
  }

  _persist() {
    try {
      sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(this._store));
    } catch (e) {
      // Memory fallback if sessionStorage is full or disabled
    }
  }

  /**
   * Resets in-memory demo data to original initial state
   */
  resetData() {
    this._store = JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
    this._persist();
  }

  /**
   * Retrieve all records for a module
   * 
   * FUTURE: replace with:
   * const res = await fetch(`api/${moduleName}.php?action=list`);
   * return await res.json();
   * -> PHP + MySQLi: SELECT * FROM `paws_${moduleName}` ORDER BY created_at DESC;
   */
  async getAll(moduleName) {
    if (!this._store[moduleName]) {
      console.error(`Unknown module requested: ${moduleName}`);
      return [];
    }
    // Return a clone to prevent accidental outside mutation
    return JSON.parse(JSON.stringify(this._store[moduleName]));
  }

  /**
   * Retrieve a single record by primary key ID
   * 
   * FUTURE: replace with:
   * const res = await fetch(`api/${moduleName}.php?action=get&id=${id}`);
   * return await res.json();
   * -> PHP + MySQLi: SELECT * FROM `paws_${moduleName}` WHERE `pk` = ? LIMIT 1;
   */
  async getById(moduleName, id) {
    const list = this._store[moduleName] || [];
    const pk = PRIMARY_KEYS[moduleName] || 'id';
    const numId = Number(id);
    const item = list.find(r => r[pk] === numId || r[pk] === id);
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  /**
   * Synchronous lookup helper for UI rendering (e.g. resolve foreign keys)
   */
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

  /**
   * Create a new record in the in-memory dataset
   * 
   * FUTURE: replace with:
   * const res = await fetch(`api/${moduleName}.php?action=create`, {
   *   method: 'POST',
   *   headers: { 'Content-Type': 'application/json' },
   *   body: JSON.stringify(itemData)
   * });
   * return await res.json();
   * -> PHP + MySQLi: INSERT INTO `paws_${moduleName}` (col1, col2) VALUES (?, ?);
   */
  async create(moduleName, itemData) {
    if (!this._store[moduleName]) {
      this._store[moduleName] = [];
    }
    const pk = PRIMARY_KEYS[moduleName] || 'id';
    
    // Auto-generate next incremental primary key ID
    const maxId = this._store[moduleName].reduce((max, cur) => {
      const val = Number(cur[pk]) || 0;
      return val > max ? val : max;
    }, 0);

    const newRecord = {
      ...itemData,
      [pk]: maxId + 1
    };

    this._store[moduleName].unshift(newRecord);

    // Cross-module side effects
    if (moduleName === 'adoptions' || moduleName === 'foster_care') {
      this._syncAnimalStatus(newRecord.animal_id);
    }

    this._persist();
    return JSON.parse(JSON.stringify(newRecord));
  }

  /**
   * Update an existing record
   * 
   * FUTURE: replace with:
   * const res = await fetch(`api/${moduleName}.php?action=update&id=${id}`, {
   *   method: 'POST',
   *   headers: { 'Content-Type': 'application/json' },
   *   body: JSON.stringify(itemData)
   * });
   * return await res.json();
   * -> PHP + MySQLi: UPDATE `paws_${moduleName}` SET col1 = ?, col2 = ? WHERE `pk` = ?;
   */
  async update(moduleName, id, itemData) {
    const list = this._store[moduleName] || [];
    const pk = PRIMARY_KEYS[moduleName] || 'id';
    const numId = Number(id);
    const index = list.findIndex(r => r[pk] === numId || r[pk] === id);

    if (index === -1) {
      throw new Error(`Record with ${pk}=${id} not found in ${moduleName}`);
    }

    const prev = list[index];
    const updated = {
      ...list[index],
      ...itemData,
      [pk]: list[index][pk] // Preserve primary key
    };
    list[index] = updated;

    // Synchronize cross-module side effects
    if (moduleName === 'adoptions' || moduleName === 'foster_care') {
      this._syncAnimalStatus(updated.animal_id);
      if (Number(prev.animal_id) !== Number(updated.animal_id)) {
        this._syncAnimalStatus(prev.animal_id);
      }
    }

    this._persist();
    return JSON.parse(JSON.stringify(updated));
  }

  /**
   * Delete a record by primary key ID
   * 
   * FUTURE: replace with:
   * const res = await fetch(`api/${moduleName}.php?action=delete&id=${id}`, { method: 'POST' });
   * return await res.json();
   * -> PHP + MySQLi: DELETE FROM `paws_${moduleName}` WHERE `pk` = ?;
   */
  async remove(moduleName, id) {
    const list = this._store[moduleName] || [];
    const pk = PRIMARY_KEYS[moduleName] || 'id';
    const numId = Number(id);
    const index = list.findIndex(r => r[pk] === numId || r[pk] === id);

    if (index === -1) {
      throw new Error(`Record with ${pk}=${id} not found in ${moduleName}`);
    }

    const removedItem = list.splice(index, 1)[0];

    // Revert side effects on deletion
    if (moduleName === 'adoptions' || moduleName === 'foster_care') {
      this._syncAnimalStatus(removedItem.animal_id);
    }

    this._persist();
    return JSON.parse(JSON.stringify(removedItem));
  }

  /**
   * Checks if deleting a record violates relational integrity
   * (e.g. deleting an animal that has adoption applications or medical records)
   */
  checkDependencies(moduleName, id) {
    const numId = Number(id);
    const warnings = [];

    if (moduleName === 'animals') {
      const adoptions = (this._store.adoptions || []).filter(a => Number(a.animal_id) === numId);
      if (adoptions.length > 0) {
        warnings.push(`This animal is referenced in ${adoptions.length} adoption record(s).`);
      }
      const fosters = (this._store.foster_care || []).filter(f => Number(f.animal_id) === numId);
      if (fosters.length > 0) {
        warnings.push(`This animal is referenced in ${fosters.length} foster care placement(s).`);
      }
      const meds = (this._store.medical_records || []).filter(m => Number(m.animal_id) === numId);
      if (meds.length > 0) {
        warnings.push(`This animal is referenced in ${meds.length} medical history record(s).`);
      }
    }

    if (moduleName === 'adopters') {
      const adoptions = (this._store.adoptions || []).filter(a => Number(a.adopter_id) === numId);
      if (adoptions.length > 0) {
        warnings.push(`This adopter has ${adoptions.length} linked adoption application(s).`);
      }
    }

    if (moduleName === 'veterinarians') {
      const meds = (this._store.medical_records || []).filter(m => Number(m.vet_id) === numId);
      if (meds.length > 0) {
        warnings.push(`This veterinarian is linked to ${meds.length} animal medical record(s).`);
      }
    }

    return warnings;
  }

  /**
   * Computes live stats for Dashboard metric cards
   */
  getDashboardStats() {
    const animals = this._store.animals || [];
    const adopters = this._store.adopters || [];
    const adoptions = this._store.adoptions || [];
    const donations = this._store.donations || [];
    const staff = this._store.staff || [];

    const totalAnimals = animals.length;
    const availableAnimals = animals.filter(a => a.adoption_status === 'Available').length;
    const totalAdopters = adopters.length;
    const pendingAdoptions = adoptions.filter(a => a.status === 'Pending').length;
    const totalDonations = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const staffOnLeave = staff.filter(s => s.leave_status === 'On Leave').length;

    return {
      totalAnimals,
      availableAnimals,
      totalAdopters,
      pendingAdoptions,
      totalDonations,
      staffOnLeave
    };
  }

  /**
   * Helper to format Indian Rupee currency (e.g. ₹1,25,000)
   */
  formatCurrency(num) {
    if (isNaN(num)) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  }

  /**
   * Resolves human-readable label for foreign key relationships
   */
  resolveForeignKey(moduleName, id) {
    const record = this.getByIdSync(moduleName, id);
    if (!record) return `ID #${id} (Unknown)`;
    return record.name || `Record #${id}`;
  }
}

export const DataService = new DataServiceEngine();
