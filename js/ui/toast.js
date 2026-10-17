/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Accessible Toast Notification System
 */

class ToastService {
  constructor() {
    this._container = null;
    this._ensureContainer();
  }

  _ensureContainer() {
    if (!this._container) {
      let el = document.getElementById('toast-container');
      if (!el) {
        el = document.createElement('div');
        el.id = 'toast-container';
        el.className = 'toast-container';
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('aria-atomic', 'true');
        document.body.appendChild(el);
      }
      this._container = el;
    }
  }

  /**
   * Check if user disabled notifications in settings
   */
  _isToastEnabled() {
    try {
      const prefs = localStorage.getItem('paws_app_settings');
      if (prefs) {
        const parsed = JSON.parse(prefs);
        if (parsed.toastEnabled === false) return false;
      }
    } catch (e) {}
    return true;
  }

  /**
   * Show a toast message
   * @param {string} title 
   * @param {string} message 
   * @param {'success'|'error'|'warning'|'info'} type 
   * @param {number} duration ms
   */
  show(title, message, type = 'info', duration = 4000) {
    if (!this._isToastEnabled()) return;
    this._ensureContainer();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');

    const iconMap = {
      success: 'fa-solid fa-circle-check',
      error: 'fa-solid fa-circle-xmark',
      warning: 'fa-solid fa-triangle-exclamation',
      info: 'fa-solid fa-circle-info'
    };

    toast.innerHTML = `
      <i class="${iconMap[type] || iconMap.info} toast-icon"></i>
      <div class="toast-content">
        <div class="toast-title">${this._escapeHTML(title)}</div>
        <div class="toast-message">${this._escapeHTML(message)}</div>
      </div>
      <button type="button" class="toast-close" aria-label="Close notification">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    let timerId = null;

    const dismiss = () => {
      if (timerId) clearTimeout(timerId);
      toast.classList.add('removing');
      setTimeout(() => {
        if (toast.parentElement) {
          toast.remove();
        }
      }, 250);
    };

    closeBtn.addEventListener('click', dismiss);

    // Auto-dismiss timer
    if (duration > 0) {
      timerId = setTimeout(dismiss, duration);

      // Pause on hover
      toast.addEventListener('mouseenter', () => {
        if (timerId) clearTimeout(timerId);
      });
      toast.addEventListener('mouseleave', () => {
        timerId = setTimeout(dismiss, duration / 2);
      });
    }

    this._container.appendChild(toast);
  }

  success(title, message, duration) {
    this.show(title, message, 'success', duration);
  }

  error(title, message, duration) {
    this.show(title, message, 'error', duration || 5000);
  }

  warning(title, message, duration) {
    this.show(title, message, 'warning', duration || 4500);
  }

  info(title, message, duration) {
    this.show(title, message, 'info', duration);
  }

  _escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

export const Toast = new ToastService();
