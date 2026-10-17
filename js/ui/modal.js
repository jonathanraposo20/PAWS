/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Accessible Modal System with Focus Trap & Keyboard Navigation
 */

class ModalService {
  constructor() {
    this._activeBackdrop = null;
    this._triggerElement = null;
    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  /**
   * Opens a modal dialog with header, body content, and optional footer
   * @param {Object} options 
   * @param {string} options.title
   * @param {string|HTMLElement} options.content
   * @param {string|HTMLElement} [options.footer]
   * @param {string} [options.size] 'sm' | 'md' | 'lg'
   * @param {Function} [options.onClose]
   * @returns {HTMLElement} modal dialog element
   */
  open({ title, content, footer = '', size = 'md', onClose = null }) {
    this.close(); // Close any currently open modal first

    this._triggerElement = document.activeElement;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'modal-dialog-title');

    const maxClass = size === 'lg' ? 'style="max-width: 820px;"' : size === 'sm' ? 'style="max-width: 440px;"' : '';

    backdrop.innerHTML = `
      <div class="modal-dialog" ${maxClass}>
        <div class="modal-header">
          <h3 class="modal-title" id="modal-dialog-title">${this._escapeHTML(title)}</h3>
          <button type="button" class="modal-close-btn" aria-label="Close modal">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="modal-body" id="modal-dialog-body"></div>
        ${footer ? `<div class="modal-footer" id="modal-dialog-footer"></div>` : ''}
      </div>
    `;

    const bodyEl = backdrop.querySelector('#modal-dialog-body');
    if (typeof content === 'string') {
      bodyEl.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      bodyEl.appendChild(content);
    }

    if (footer) {
      const footerEl = backdrop.querySelector('#modal-dialog-footer');
      if (typeof footer === 'string') {
        footerEl.innerHTML = footer;
      } else if (footer instanceof HTMLElement) {
        footerEl.appendChild(footer);
      }
    }

    // Attach Close Handlers
    const closeBtn = backdrop.querySelector('.modal-close-btn');
    closeBtn.addEventListener('click', () => this.close());

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.close();
      }
    });

    this._onCloseCallback = onClose;
    this._activeBackdrop = backdrop;
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    // Trigger CSS transition animation
    requestAnimationFrame(() => {
      backdrop.classList.add('active');
      this._trapFocus(backdrop);
    });

    document.addEventListener('keydown', this._handleKeyDown);

    return backdrop;
  }

  close() {
    if (!this._activeBackdrop) return;

    const backdrop = this._activeBackdrop;
    backdrop.classList.remove('active');
    document.removeEventListener('keydown', this._handleKeyDown);
    document.body.style.overflow = '';

    setTimeout(() => {
      if (backdrop.parentElement) {
        backdrop.remove();
      }
    }, 250);

    if (this._onCloseCallback) {
      this._onCloseCallback();
      this._onCloseCallback = null;
    }

    // Return focus to triggering element
    if (this._triggerElement && typeof this._triggerElement.focus === 'function') {
      this._triggerElement.focus();
    }
    this._activeBackdrop = null;
  }

  _handleKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      this.close();
      return;
    }

    if (e.key === 'Tab' && this._activeBackdrop) {
      const focusables = this._getFocusableElements(this._activeBackdrop);
      if (focusables.length === 0) return;

      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    }
  }

  _getFocusableElements(parent) {
    return Array.from(parent.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ));
  }

  _trapFocus(parent) {
    const focusables = this._getFocusableElements(parent);
    // Prefer the first input or primary button, otherwise close button
    const firstInput = parent.querySelector('input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    if (firstInput) {
      firstInput.focus();
    } else if (focusables.length > 0) {
      focusables[0].focus();
    }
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

export const Modal = new ModalService();
