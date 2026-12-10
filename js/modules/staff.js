/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Staff Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.StaffConfig = {
    moduleKey: 'staff',
    title: 'Staff Member',
    titlePlural: 'Staff Members',
    primaryKey: 'staff_id',
    searchFields: ['name', 'role', 'department', 'phone', 'email'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'staff_id', label: 'Emp ID', sortable: true, render: (val) => `#${val}` },
      { key: 'name', label: 'Full Name', sortable: true },
      { key: 'role', label: 'Job Role', sortable: true },
      { key: 'department', label: 'Department', sortable: true },
      { key: 'phone', label: 'Phone', sortable: false },
      { 
        key: 'leave_status', 
        label: 'Duty Status', 
        badgeType: 'status', 
        sortable: true 
      },
      { 
        key: 'employment_status', 
        label: 'Contract', 
        badgeType: 'status', 
        sortable: true 
      },
      { key: 'joining_date', label: 'Joined', sortable: true }
    ],
    fields: [
      { name: 'name', label: 'Staff Member Name', type: 'text', required: true, placeholder: 'e.g. Mahesh Gaonkar' },
      { name: 'role', label: 'Assigned Role', type: 'text', required: true, placeholder: 'e.g. Senior Shelter Manager' },
      { 
        name: 'department', 
        label: 'Department', 
        type: 'select', 
        required: true,
        options: ['Administration', 'Animal Care', 'Adoptions', 'Medical', 'Finance', 'Logistics', 'Operations']
      },
      { name: 'phone', label: 'Contact Mobile (+91)', type: 'tel', required: true, placeholder: '+91 94231 65432' },
      { name: 'email', label: 'Official / Contact Email', type: 'email', required: true, placeholder: 'mahesh.g@paws-shelter.org' },
      { name: 'joining_date', label: 'Joining Date', type: 'date', required: true },
      { 
        name: 'employment_status', 
        label: 'Employment Status', 
        type: 'select', 
        required: true,
        options: ['Active', 'Inactive'],
        defaultValue: 'Active'
      },
      { 
        name: 'leave_status', 
        label: 'Current Leave Status', 
        type: 'select', 
        required: true,
        options: ['Active', 'On Leave'],
        defaultValue: 'Active',
        hint: 'Set to "On Leave" if staff member is on vacation, medical or personal leave.'
      }
    ],
    filters: [
      {
        key: 'department',
        label: 'Department',
        options: ['Administration', 'Animal Care', 'Adoptions', 'Medical', 'Finance', 'Logistics', 'Operations']
      },
      {
        key: 'leave_status',
        label: 'Duty Status',
        options: ['Active', 'On Leave']
      },
      {
        key: 'employment_status',
        label: 'Contract',
        options: ['Active', 'Inactive']
      }
    ],
    onAfterChange: () => {
      if (PAWS.StaffModule) PAWS.StaffModule.renderLeaveSummary();
    },
    renderCard: (staff, engine) => {
      const esc = (v) => (engine ? engine._escapeHTML(v) : (PAWS.escapeHtml ? PAWS.escapeHtml(v) : v));
      const isOnLeave = staff.leave_status === 'On Leave';
      const initial = staff.name ? esc(staff.name.charAt(0)) : 'S';

      return `
        <div class="card" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background: ${isOnLeave ? 'var(--warning-100)' : 'var(--primary-100)'}; color: ${isOnLeave ? 'var(--warning-800)' : 'var(--primary-800)'}; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem;">
                  ${initial}
                </div>
                <div>
                  <h4 style="margin: 0; font-size: 15px; font-weight: 700;">${esc(staff.name)}</h4>
                  <span style="font-size: 12.5px; color: var(--text-muted);">${esc(staff.role)}</span>
                </div>
              </div>
              <span class="badge ${isOnLeave ? 'badge-warning' : 'badge-success'}">
                <span class="badge-dot"></span>${esc(staff.leave_status)}
              </span>
            </div>

            <div style="margin: 8px 0;">
              <span class="badge badge-info">${esc(staff.department)}</span>
              <span class="badge badge-neutral">${esc(staff.employment_status)}</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text-muted); margin: 12px 0;">
              <div><i class="fa-solid fa-phone" style="width: 18px;"></i> ${esc(staff.phone)}</div>
              <div><i class="fa-regular fa-envelope" style="width: 18px;"></i> ${esc(staff.email)}</div>
              <div><i class="fa-regular fa-calendar-check" style="width: 18px;"></i> Joined: ${esc(staff.joining_date)}</div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(staff.staff_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(staff.staff_id)}" title="Edit Staff Member">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(staff.staff_id)}" title="Delete Staff Member">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  class StaffEngine extends PAWS.CrudEngine {
    constructor(config) {
      super(config);
    }

    async mount(containerId) {
      await super.mount(containerId);
      this.renderLeaveSummary();
    }

    renderLeaveSummary() {
      const summaryTarget = document.getElementById('staff-leave-summary');
      if (!summaryTarget) return;

      const items = Array.isArray(this.items) ? this.items : [];
      const onLeaveList = items.filter(s => s.leave_status === 'On Leave');
      const activeStaff = items.filter(s => s.leave_status === 'Active' && s.employment_status === 'Active').length;

      summaryTarget.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); margin-bottom: 20px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 42px; height: 42px; border-radius: 50%; background: var(--warning-100); color: var(--warning-800); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
              <i class="fa-solid fa-user-clock"></i>
            </div>
            <div>
              <div style="font-size: 14px; font-weight: 600;">Staff Roster &amp; Attendance Overview</div>
              <div style="font-size: 12.5px; color: var(--text-muted);">
                <strong>${activeStaff}</strong> on active duty &bull; 
                <strong>${onLeaveList.length}</strong> currently on scheduled leave
                ${onLeaveList.length > 0 ? `(${onLeaveList.map(s => (PAWS.escapeHtml ? PAWS.escapeHtml(s.name) : s.name)).join(', ')})` : ''}
              </div>
            </div>
          </div>

          <div>
            <span class="badge ${onLeaveList.length > 0 ? 'badge-warning' : 'badge-success'}">
              <span class="badge-dot"></span> ${onLeaveList.length} Staff on Leave
            </span>
          </div>
        </div>
      `;
    }
  }

  PAWS.StaffModule = new StaffEngine(PAWS.StaffConfig);

})(window);
