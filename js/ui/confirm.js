/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Custom Accessible Confirmation Dialog (Replaces native window.confirm)
 */

import { Modal } from './modal.js';

class ConfirmService {
  /**
   * Prompts user with custom styled modal and returns Promise<boolean>
   * @param {Object} options
   * @param {string} options.title
   * @param {string} options.message
   * @param {string[]} [options.warnings] Array of warning bullet points (e.g. relational dependencies)
   * @param {string} [options.confirmText]
   * @param {string} [options.cancelText]
   * @param {'danger'|'warning'|'primary'} [options.type]
   * @returns {Promise<boolean>}
   */
  async ask({
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    warnings = [],
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'danger'
  }) {
    return new Promise((resolve) => {
      let resolved = false;

      const confirmBtnClass = type === 'danger' ? 'btn-danger' : type === 'warning' ? 'btn-primary' : 'btn-primary';
      const iconClass = type === 'danger' ? 'fa-triangle-exclamation text-danger' : 'fa-circle-question text-warning';

      let warningsHTML = '';
      if (warnings && warnings.length > 0) {
        warningsHTML = `
          <div style="margin-top: 14px; padding: 12px; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); border-radius: 8px;">
            <div style="font-weight: 600; font-size: 13px; color: var(--danger-500); margin-bottom: 6px;">
              <i class="fa-solid fa-triangle-exclamation"></i> Relational Warnings:
            </div>
            <ul style="padding-left: 18px; margin: 0; font-size: 13px; color: var(--text-main);">
              ${warnings.map(w => `<li style="margin-bottom: 4px;">${this._escapeHTML(w)}</li>`).join('')}
            </ul>
          </div>
        `;
      }

      const content = `
        <div style="display: flex; gap: 16px; align-items: flex-start;">
          <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--bg-surface-secondary); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0;">
            <i class="fa-solid ${iconClass}"></i>
          </div>
          <div style="flex: 1;">
            <p style="margin: 0; font-size: 14.5px; color: var(--text-main); line-height: 1.5;">
              ${this._escapeHTML(message)}
            </p>
            ${warningsHTML}
          </div>
        </div>
      `;

      const footer = `
        <button type="button" class="btn btn-secondary" id="confirm-cancel-btn">${this._escapeHTML(cancelText)}</button>
        <button type="button" class="btn ${confirmBtnClass}" id="confirm-proceed-btn">${this._escapeHTML(confirmText)}</button>
      `;

      const modalBackdrop = Modal.open({
        title,
        content,
        footer,
        size: 'sm',
        onClose: () => {
          if (!resolved) {
            resolved = true;
            resolve(false);
          }
        }
      });

      const modalEl = modalBackdrop || document.querySelector('.modal-backdrop');
      if (modalEl) {
        const cancelBtn = modalEl.querySelector('#confirm-cancel-btn');
        const proceedBtn = modalEl.querySelector('#confirm-proceed-btn');

        cancelBtn.addEventListener('click', () => {
          if (!resolved) {
            resolved = true;
            Modal.close();
            resolve(false);
          }
        });

        proceedBtn.addEventListener('click', () => {
          if (!resolved) {
            resolved = true;
            Modal.close();
            resolve(true);
          }
        });

        // Default focus to cancel for safety on destructive actions
        if (cancelBtn) cancelBtn.focus();
      }
    });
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

export const Confirm = new ConfirmService();
