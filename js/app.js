/**
 * PAWS - Animal Adoption & Maintenance Management System
 * App Shell Controller (Sidebar, Header, Theme, Navigation & Auth Mock)
 * 
 * FUTURE PHP INTEGRATION NOTE:
 * In XAMPP PHP environment, include session verification at top of each page:
 * <?php
 *   session_start();
 *   if (!isset($_SESSION['user_id'])) {
 *       header("Location: login.html");
 *       exit();
 *   }
 * ?>
 */

import { Charts } from './ui/charts.js';
import { Toast } from './ui/toast.js';

class AppShell {
  constructor() {
    this.root = document.body.getAttribute('data-root') || './';
    this.currentPage = document.body.getAttribute('data-page') || 'dashboard';
    this.theme = 'system';
  }

  init() {
    this._initTheme();
    this._renderSharedShell();
    this._bindEvents();
  }

  /**
   * Theme Initialization & Sync
   */
  _initTheme() {
    try {
      const prefs = localStorage.getItem('paws_app_settings');
      if (prefs) {
        const parsed = JSON.parse(prefs);
        if (parsed.theme) this.theme = parsed.theme;
      }
    } catch (e) {}

    this.applyTheme(this.theme);

    // Listen for OS theme preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (this.theme === 'system') {
        this.applyTheme('system');
      }
    });
  }

  applyTheme(theme) {
    this.theme = theme;
    let effective = theme;

    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      effective = prefersDark ? 'dark' : 'light';
    }

    document.documentElement.setAttribute('data-theme', effective);

    // Save to settings
    try {
      const existing = localStorage.getItem('paws_app_settings');
      const prefs = existing ? JSON.parse(existing) : {};
      prefs.theme = theme;
      localStorage.setItem('paws_app_settings', JSON.stringify(prefs));
    } catch (e) {}

    // Update theme toggle button icon
    const themeIcon = document.getElementById('theme-toggle-icon');
    if (themeIcon) {
      themeIcon.className = effective === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    // Refresh Chart.js palettes
    if (typeof Charts !== 'undefined') {
      Charts.updateAllCharts();
    }
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const target = current === 'dark' ? 'light' : 'dark';
    this.applyTheme(target);
    Toast.info('Theme Changed', `Switched interface to ${target} mode.`);
  }

  /**
   * Injects Shared Sidebar and Top Header
   */
  _renderSharedShell() {
    const sidebarEl = document.getElementById('app-sidebar');
    const headerEl = document.getElementById('app-header');

    if (sidebarEl) {
      sidebarEl.innerHTML = this._getSidebarHTML();
    }

    if (headerEl) {
      headerEl.innerHTML = this._getHeaderHTML();
    }

    // Append mobile drawer backdrop if missing
    let backdrop = document.querySelector('.drawer-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'drawer-backdrop';
      document.body.appendChild(backdrop);
    }

    // Append standard footer if missing
    const mainWrap = document.querySelector('.app-main');
    if (mainWrap && !document.querySelector('.app-footer')) {
      const footer = document.createElement('footer');
      footer.className = 'app-footer';
      footer.innerHTML = `
        <div>
          <strong>PAWS &ndash; Animal Adoption &amp; Maintenance Management System</strong> 
          <span style="margin: 0 8px;">&bull;</span> College Final Project Demo
        </div>
        <div style="color: var(--text-muted);">
          Frontend Prototype (In-Memory Session Data &bull; Ready for PHP/MySQLi)
        </div>
      `;
      mainWrap.appendChild(footer);
    }
  }

  _getSidebarHTML() {
    const r = this.root;
    const page = this.currentPage;

    const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: 'fa-gauge-high', href: `${r}index.html` },
      { id: 'animals', label: 'Animals', icon: 'fa-paw', href: `${r}pages/animals.html` },
      { id: 'adopters', label: 'Adopters', icon: 'fa-users', href: `${r}pages/adopters.html` },
      { id: 'adoptions', label: 'Adoptions', icon: 'fa-heart-circle-check', href: `${r}pages/adoptions.html` },
      { id: 'foster-care', label: 'Foster Care', icon: 'fa-house-chimney-medical', href: `${r}pages/foster-care.html` },
      { id: 'donations', label: 'Donations', icon: 'fa-hand-holding-dollar', href: `${r}pages/donations.html` },
      { id: 'veterinarians', label: 'Veterinarians', icon: 'fa-user-doctor', href: `${r}pages/veterinarians.html` },
      { id: 'medical-records', label: 'Medical Records', icon: 'fa-notes-medical', href: `${r}pages/medical-records.html` },
      { id: 'staff', label: 'Staff', icon: 'fa-id-card-clip', href: `${r}pages/staff.html` },
      { id: 'volunteers', label: 'Volunteers', icon: 'fa-hands-holding-child', href: `${r}pages/volunteers.html` },
      { id: 'settings', label: 'Settings', icon: 'fa-gear', href: `${r}pages/settings.html` }
    ];

    return `
      <!-- Brand Logo Header -->
      <a href="${r}index.html" class="sidebar-brand">
        <div class="brand-logo-wrap">
          <img src="${r}assets/images/logo.svg" alt="PAWS Logo" />
        </div>
        <div class="brand-text">
          <span class="brand-name">PAWS</span>
          <span class="brand-tagline">Shelter &amp; Adoption ERP</span>
        </div>
      </a>

      <!-- Navigation Links -->
      <nav class="sidebar-nav">
        <div class="sidebar-section-title">Operations</div>
        ${navItems.slice(0, 5).map(item => `
          <a href="${item.href}" class="nav-item ${page === item.id ? 'active' : ''}">
            <i class="fa-solid ${item.icon}"></i>
            <span>${item.label}</span>
          </a>
        `).join('')}

        <div class="sidebar-section-title">Support &amp; Care</div>
        ${navItems.slice(5, 8).map(item => `
          <a href="${item.href}" class="nav-item ${page === item.id ? 'active' : ''}">
            <i class="fa-solid ${item.icon}"></i>
            <span>${item.label}</span>
          </a>
        `).join('')}

        <div class="sidebar-section-title">Administration</div>
        ${navItems.slice(8).map(item => `
          <a href="${item.href}" class="nav-item ${page === item.id ? 'active' : ''}">
            <i class="fa-solid ${item.icon}"></i>
            <span>${item.label}</span>
          </a>
        `).join('')}
      </nav>

      <!-- Sidebar Footer (Logout) -->
      <div class="sidebar-footer">
        <a href="${r}login.html" class="nav-item sidebar-logout" id="sidebar-logout-btn">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
          <span>Logout (Demo)</span>
        </a>
      </div>
    `;
  }

  _getHeaderHTML() {
    const titles = {
      'dashboard': { title: 'Shelter Overview', breadcrumb: 'Dashboard' },
      'animals': { title: 'Animals Directory', breadcrumb: 'Operations / Animals' },
      'adopters': { title: 'Registered Adopters', breadcrumb: 'Operations / Adopters' },
      'adoptions': { title: 'Adoption Applications', breadcrumb: 'Operations / Adoptions' },
      'foster-care': { title: 'Foster Care Management', breadcrumb: 'Operations / Foster Care' },
      'donations': { title: 'Donations &amp; Grants', breadcrumb: 'Support / Donations' },
      'veterinarians': { title: 'Veterinary Specialists', breadcrumb: 'Support / Veterinarians' },
      'medical-records': { title: 'Animal Health &amp; History', breadcrumb: 'Support / Medical Records' },
      'staff': { title: 'Shelter Staff Directory', breadcrumb: 'Administration / Staff' },
      'volunteers': { title: 'Volunteer Network', breadcrumb: 'Administration / Volunteers' },
      'settings': { title: 'System Preferences', breadcrumb: 'Administration / Settings' }
    };

    const currentInfo = titles[this.currentPage] || { title: 'PAWS Management', breadcrumb: 'System' };
    const r = this.root;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    return `
      <!-- Left: Mobile Toggle & Page Title -->
      <div class="header-left">
        <button type="button" class="sidebar-toggle-btn" id="sidebar-toggle-btn" aria-label="Toggle Sidebar Navigation">
          <i class="fa-solid fa-bars"></i>
        </button>
        <div class="header-title-wrap">
          <h1 class="header-title">${currentInfo.title}</h1>
          <span class="header-breadcrumb">${currentInfo.breadcrumb}</span>
        </div>
      </div>

      <!-- Right: Search, Notifications, Theme, Profile -->
      <div class="header-right">
        <!-- Demo Banner Pill -->
        <div class="demo-mode-tag" title="Frontend prototype with in-memory session persistence">
          <i class="fa-solid fa-flask"></i>
          <span class="long-text">Demo Mode (In-Memory)</span>
        </div>

        <!-- Notifications Dropdown -->
        <div class="dropdown-container">
          <button type="button" class="header-btn" id="notifications-menu-btn" aria-label="View Shelter Notifications">
            <i class="fa-regular fa-bell"></i>
            <span class="badge-dot"></span>
          </button>
          <div class="dropdown-menu" id="notifications-dropdown" style="width: 320px; right: 0;">
            <div style="padding: 10px 16px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
              <strong style="font-size: 13px;">Shelter Alerts</strong>
              <span class="badge badge-warning" style="font-size: 10px;">3 New</span>
            </div>
            <div style="max-height: 240px; overflow-y: auto;">
              <div class="dropdown-item" style="padding: 10px 16px; align-items: flex-start; gap: 10px;">
                <i class="fa-solid fa-clock-rotate-left text-danger" style="margin-top: 3px;"></i>
                <div style="display: flex; flex-direction: column;">
                  <span style="font-size: 12.5px; font-weight: 600;">Foster Placement Overdue</span>
                  <span style="font-size: 11.5px; color: var(--text-muted);">Ginger (Cat) overdue return by 15 days</span>
                </div>
              </div>
              <div class="dropdown-item" style="padding: 10px 16px; align-items: flex-start; gap: 10px;">
                <i class="fa-solid fa-hand-holding-dollar text-success" style="margin-top: 3px;"></i>
                <div style="display: flex; flex-direction: column;">
                  <span style="font-size: 12.5px; font-weight: 600;">New UPI Donation: &#8377;15,000</span>
                  <span style="font-size: 11.5px; color: var(--text-muted);">From Sanjay Tendulkar for Medical Fund</span>
                </div>
              </div>
              <div class="dropdown-item" style="padding: 10px 16px; align-items: flex-start; gap: 10px;">
                <i class="fa-solid fa-notes-medical text-warning" style="margin-top: 3px;"></i>
                <div style="display: flex; flex-direction: column;">
                  <span style="font-size: 12.5px; font-weight: 600;">Follow-up Checkup Due</span>
                  <span style="font-size: 11.5px; color: var(--text-muted);">Bruno (Dog) leg mobility re-assessment</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Theme Toggle Shortcut -->
        <button type="button" class="header-btn" id="theme-toggle-btn" aria-label="Toggle Light/Dark Theme" title="Toggle theme">
          <i id="theme-toggle-icon" class="${isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}"></i>
        </button>

        <!-- Admin Profile Menu -->
        <div class="dropdown-container">
          <button type="button" class="profile-menu-btn" id="profile-menu-btn" aria-label="Administrator Menu">
            <img src="${r}assets/images/avatar.svg" alt="Admin Avatar" class="profile-avatar" />
            <div class="profile-info">
              <span class="profile-name">Admin User</span>
              <span class="profile-role">Shelter Administrator</span>
            </div>
            <i class="fa-solid fa-chevron-down" style="font-size: 0.75rem; color: var(--text-muted); margin-left: 4px;"></i>
          </button>
          
          <div class="dropdown-menu" id="profile-dropdown" style="min-width: 210px;">
            <div style="padding: 8px 16px; border-bottom: 1px solid var(--border-color);">
              <div style="font-weight: 600; font-size: 13px;">Dr. Santosh Kerkar</div>
              <div style="font-size: 11px; color: var(--text-muted);">admin@paws-shelter.org</div>
            </div>
            <a href="${r}pages/settings.html" class="dropdown-item">
              <i class="fa-solid fa-sliders"></i> System Settings
            </a>
            <div class="dropdown-divider"></div>
            <!-- FUTURE: In PHP XAMPP, this will invoke auth/logout.php to destroy session -->
            <a href="${r}login.html" class="dropdown-item text-danger">
              <i class="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
            </a>
          </div>
        </div>
      </div>
    `;
  }

  _bindEvents() {
    // Mobile Drawer Toggle
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.querySelector('.drawer-backdrop');

    if (toggleBtn && sidebar && backdrop) {
      const closeDrawer = () => {
        sidebar.classList.remove('open');
        backdrop.classList.remove('active');
      };
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        backdrop.classList.toggle('active');
      });
      backdrop.addEventListener('click', closeDrawer);
      document.addEventListener('keydown', (e) => {
        if ((e.key === 'Escape' || e.key === 'Esc') && sidebar.classList.contains('open')) {
          closeDrawer();
        }
      });
    }

    // Theme Toggle Button
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    // Profile & Notifications Dropdowns
    const profileBtn = document.getElementById('profile-menu-btn');
    const profileDropdown = document.getElementById('profile-dropdown');
    const notifBtn = document.getElementById('notifications-menu-btn');
    const notificationsDropdown = document.getElementById('notifications-dropdown');

    if (profileBtn && profileDropdown) {
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('active');
        if (notificationsDropdown) notificationsDropdown.classList.remove('active');
      });
    }

    if (notifBtn && notificationsDropdown) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notificationsDropdown.classList.toggle('active');
        if (profileDropdown) profileDropdown.classList.remove('active');
      });
    }

    // Close Dropdowns on Click Outside
    document.addEventListener('click', () => {
      if (profileDropdown) profileDropdown.classList.remove('active');
      if (notificationsDropdown) notificationsDropdown.classList.remove('active');
    });
  }
}

export const app = new AppShell();
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
