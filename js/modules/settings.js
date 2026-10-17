/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Settings Module (User Preferences, Table Density, Theme, Reset Demo Data)
 * Standard Script, Zero CORS
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  class SettingsController {
    constructor() {
      this.STORAGE_KEY = 'paws_app_settings';
    }

    init() {
      this.loadSettings();
      this.bindEvents();
    }

    getSettings() {
      try {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return stored ? JSON.parse(stored) : {};
      } catch (e) {
        return {};
      }
    }

    saveSettings(newSettings) {
      const current = this.getSettings();
      const updated = Object.assign({}, current, newSettings);
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    }

    loadSettings() {
      const s = this.getSettings();

      // 1. Theme
      const themeSelect = document.getElementById('setting-theme-select');
      if (themeSelect) {
        themeSelect.value = s.theme || 'system';
      }

      // 2. Table Density
      const densitySelect = document.getElementById('setting-density-select');
      if (densitySelect) {
        densitySelect.value = s.tableDensity || 'comfortable';
      }

      // 3. Rows per page
      const rowsSelect = document.getElementById('setting-rows-select');
      if (rowsSelect) {
        rowsSelect.value = s.rowsPerPage || 10;
      }

      // 4. Default Animal View
      const animalViewSelect = document.getElementById('setting-animal-view-select');
      if (animalViewSelect) {
        animalViewSelect.value = s.defaultAnimalView || 'cards';
      }

      // 5. Toast notifications
      const toastToggle = document.getElementById('setting-toast-toggle');
      if (toastToggle) {
        toastToggle.checked = s.toastEnabled !== false;
      }
    }

    bindEvents() {
      // Theme select change
      const themeSelect = document.getElementById('setting-theme-select');
      if (themeSelect) {
        themeSelect.addEventListener('change', (e) => {
          const val = e.target.value;
          this.saveSettings({ theme: val });
          let appliedTheme = val;
          if (val === 'system') {
            appliedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          }
          document.documentElement.setAttribute('data-theme', appliedTheme);
          const icon = document.getElementById('theme-toggle-icon');
          if (icon) icon.className = appliedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
          if (PAWS.Charts) PAWS.Charts.updateAll();
          PAWS.Toast.success('Setting Saved', `Theme updated to ${val}.`);
        });
      }

      // Table Density
      const densitySelect = document.getElementById('setting-density-select');
      if (densitySelect) {
        densitySelect.addEventListener('change', (e) => {
          this.saveSettings({ tableDensity: e.target.value });
          PAWS.Toast.success('Setting Saved', `Table density set to ${e.target.value}.`);
        });
      }

      // Rows per page
      const rowsSelect = document.getElementById('setting-rows-select');
      if (rowsSelect) {
        rowsSelect.addEventListener('change', (e) => {
          this.saveSettings({ rowsPerPage: Number(e.target.value) });
          PAWS.Toast.success('Setting Saved', `Default page size set to ${e.target.value} rows.`);
        });
      }

      // Default animal view
      const animalViewSelect = document.getElementById('setting-animal-view-select');
      if (animalViewSelect) {
        animalViewSelect.addEventListener('change', (e) => {
          this.saveSettings({ defaultAnimalView: e.target.value });
          PAWS.Toast.success('Setting Saved', `Default animal view set to ${e.target.value}.`);
        });
      }

      // Toast toggle
      const toastToggle = document.getElementById('setting-toast-toggle');
      if (toastToggle) {
        toastToggle.addEventListener('change', (e) => {
          this.saveSettings({ toastEnabled: e.target.checked });
          PAWS.Toast.info('Notification Setting', `Toasts ${e.target.checked ? 'enabled' : 'disabled'}.`);
        });
      }

      // Reset Demo Data Button
      const resetBtn = document.getElementById('reset-demo-data-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
          const confirmed = await PAWS.Confirm.ask({
            title: 'Reset Demo Data to Initial State?',
            message: 'All added, edited, or removed records in this browser session will be restored to original sample data.',
            confirmText: 'Reset All Data',
            cancelText: 'Cancel',
            type: 'warning'
          });

          if (confirmed) {
            PAWS.DataService.resetData();
            PAWS.Toast.success('Demo Reset', 'Sample records successfully restored to defaults.');
            setTimeout(() => {
              window.location.reload();
            }, 800);
          }
        });
      }
    }
  }

  PAWS.Settings = new SettingsController();

})(window);
