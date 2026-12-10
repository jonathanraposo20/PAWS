/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Donations Module Controller (Standard Script, Zero CORS)
 */

(function(window) {
  'use strict';

  const PAWS = window.PAWS || {};

  PAWS.DonationsConfig = {
    moduleKey: 'donations',
    title: 'Donation',
    titlePlural: 'Donations',
    primaryKey: 'donation_id',
    searchFields: ['donor_name', 'email', 'phone', 'receipt_number', 'notes', 'payment_method'],
    viewModes: ['table', 'cards'],
    defaultView: 'table',
    columns: [
      { key: 'receipt_number', label: 'Receipt #', sortable: true },
      { key: 'donor_name', label: 'Donor Name', sortable: true },
      { key: 'amount', label: 'Amount', type: 'currency', sortable: true },
      { key: 'payment_method', label: 'Payment Mode', sortable: true },
      { 
        key: 'donation_type', 
        label: 'Fund Allocation', 
        sortable: true,
        render: (val) => `<span class="badge badge-info">${PAWS.escapeHtml(val)}</span>`
      },
      { key: 'date', label: 'Date Received', sortable: true }
    ],
    fields: [
      { name: 'donor_name', label: 'Donor Full Name / Entity', type: 'text', required: true, placeholder: 'e.g. Sanjay Tendulkar' },
      { name: 'amount', label: 'Donation Amount (₹)', type: 'number', required: true, min: 10, placeholder: 'e.g. 5000' },
      { 
        name: 'payment_method', 
        label: 'Payment Method', 
        type: 'select', 
        required: true,
        options: ['UPI', 'Bank Transfer', 'Card', 'Cash', 'Cheque']
      },
      { 
        name: 'donation_type', 
        label: 'Fund Category', 
        type: 'select', 
        required: true,
        options: ['General', 'Medical Fund', 'Food & Nutrition', 'Shelter Expansion', 'Rescue Operations']
      },
      { name: 'date', label: 'Donation Date', type: 'date', required: true },
      { name: 'phone', label: 'Donor Phone (+91)', type: 'tel', placeholder: '+91 98229 87654' },
      { name: 'email', label: 'Donor Email', type: 'email', placeholder: 'sanjay.t@yahoo.co.in' },
      { name: 'receipt_number', label: 'Receipt Voucher ID', type: 'text', placeholder: 'Auto-generated e.g. PAWS-DON-2026-099' },
      { 
        name: 'notes', 
        label: 'Purpose or Donor Message', 
        type: 'textarea', 
        colSpan: 2,
        placeholder: 'Special donor dedications, emergency surgery funding, memorial donations...'
      }
    ],
    filters: [
      {
        key: 'payment_method',
        label: 'Payment Mode',
        options: ['UPI', 'Bank Transfer', 'Card', 'Cash', 'Cheque']
      },
      {
        key: 'donation_type',
        label: 'Fund Category',
        options: ['General', 'Medical Fund', 'Food & Nutrition', 'Shelter Expansion', 'Rescue Operations']
      }
    ],
    onAfterChange: () => {
      if (PAWS.DonationsModule) PAWS.DonationsModule.renderSummaryCards();
    },
    renderCard: (item, engine) => {
      const esc = (s) => (engine && engine._escapeHTML ? engine._escapeHTML(s) : PAWS.escapeHtml(s));
      const rNum = item.receipt_number ? esc(item.receipt_number) : 'RECEIPT #' + esc(item.donation_id);
      return `
        <div class="card" style="padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 12px;">
              <div>
                <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">${rNum}</span>
                <h4 style="margin: 4px 0 0; font-size: 16px; font-weight: 700;">${esc(item.donor_name)}</h4>
              </div>
              <div style="font-size: 17px; font-weight: 800; color: var(--success-600);">
                ${PAWS.DataService.formatCurrency(item.amount)}
              </div>
            </div>

            <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px;">
              <span class="badge badge-info">${esc(item.donation_type)}</span>
              <span class="badge badge-neutral"><i class="fa-solid fa-credit-card"></i> ${esc(item.payment_method)}</span>
            </div>

            <div style="font-size: 12.5px; color: var(--text-muted); margin-bottom: 12px;">
              <div><i class="fa-regular fa-calendar"></i> ${esc(item.date)}</div>
              ${item.email ? `<div><i class="fa-regular fa-envelope"></i> ${esc(item.email)}</div>` : ''}
              ${item.notes ? `<div style="margin-top: 6px; font-style: italic;">"${esc(item.notes)}"</div>` : ''}
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-color); padding-top: 12px;">
            <button type="button" class="btn btn-secondary btn-sm action-btn view" data-id="${esc(item.donation_id)}" title="View Details">
              <i class="fa-regular fa-eye"></i> View
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn edit" data-id="${esc(item.donation_id)}" title="Edit Donation">
              <i class="fa-regular fa-pen-to-square"></i> Edit
            </button>
            <button type="button" class="btn btn-secondary btn-sm action-btn delete" data-id="${esc(item.donation_id)}" title="Delete Donation">
              <i class="fa-regular fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>
      `;
    }
  };

  class DonationsEngine extends PAWS.CrudEngine {
    constructor(config) {
      super(config);
    }

    async mount(containerId) {
      await super.mount(containerId);
      this.renderSummaryCards();
    }

    renderSummaryCards() {
      const summaryTarget = document.getElementById('donation-summary-cards');
      if (!summaryTarget) return;

      const items = this.items || PAWS.DataService.getAllSync('donations');
      const totalCollected = items.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
      
      const currentMonthPrefix = new Date().toLocaleDateString('en-CA').slice(0, 7);
      const thisMonthDonations = items.filter(d => d.date && String(d.date).startsWith(currentMonthPrefix));
      const thisMonthTotal = thisMonthDonations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

      const avgDonation = items.length > 0 ? Math.round(totalCollected / items.length) : 0;
      const uniqueDonors = new Set(items.map(d => String(d.donor_name || '').trim().toLowerCase()).filter(Boolean)).size;

      summaryTarget.innerHTML = `
        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Total Contributions</span>
            <span class="stat-value text-success">${PAWS.DataService.formatCurrency(totalCollected)}</span>
            <span class="stat-subtext"><i class="fa-solid fa-chart-line text-success"></i> Cumulative donations</span>
          </div>
          <div class="stat-icon stat-icon-green"><i class="fa-solid fa-hand-holding-dollar"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Collected This Month</span>
            <span class="stat-value">${PAWS.DataService.formatCurrency(thisMonthTotal)}</span>
            <span class="stat-subtext"><i class="fa-solid fa-calendar-check text-success"></i> ${thisMonthDonations.length} transactions</span>
          </div>
          <div class="stat-icon stat-icon-teal"><i class="fa-solid fa-calendar-day"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Average Contribution</span>
            <span class="stat-value">${PAWS.DataService.formatCurrency(avgDonation)}</span>
            <span class="stat-subtext"><i class="fa-solid fa-calculator text-muted"></i> Per donation entry</span>
          </div>
          <div class="stat-icon stat-icon-blue"><i class="fa-solid fa-scale-balanced"></i></div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Generous Donors</span>
            <span class="stat-value">${uniqueDonors}</span>
            <span class="stat-subtext"><i class="fa-solid fa-heart text-danger"></i> Community champions</span>
          </div>
          <div class="stat-icon stat-icon-amber"><i class="fa-solid fa-users-line"></i></div>
        </div>
      `;
    }
  }

  PAWS.DonationsModule = new DonationsEngine(PAWS.DonationsConfig);

})(window);
