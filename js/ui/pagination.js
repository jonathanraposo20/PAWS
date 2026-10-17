/**
 * PAWS - Animal Adoption & Maintenance Management System
 * Pagination Controller & View Generator
 */

export class Pagination {
  constructor({ totalItems = 0, pageSize = 10, currentPage = 1, onPageChange, onPageSizeChange }) {
    this.totalItems = totalItems;
    this.pageSize = pageSize;
    this.currentPage = currentPage;
    this.onPageChange = onPageChange || (() => {});
    this.onPageSizeChange = onPageSizeChange || (() => {});
  }

  get totalPages() {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get startIndex() {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex() {
    return Math.min(this.startIndex + this.pageSize, this.totalItems);
  }

  slice(items = []) {
    return items.slice(this.startIndex, this.endIndex);
  }

  update({ totalItems, currentPage, pageSize }) {
    if (totalItems !== undefined) this.totalItems = totalItems;
    if (pageSize !== undefined) this.pageSize = pageSize;
    if (currentPage !== undefined) this.currentPage = Math.min(currentPage, this.totalPages);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
  }

  render() {
    if (this.totalItems === 0) {
      return `
        <div class="pagination-wrapper">
          <div class="pagination-info">No records to display</div>
        </div>
      `;
    }

    const start = this.totalItems > 0 ? this.startIndex + 1 : 0;
    const end = this.endIndex;
    const total = this.totalItems;

    return `
      <div class="pagination-wrapper">
        <div class="pagination-info">
          Showing <strong>${start}</strong> to <strong>${end}</strong> of <strong>${total}</strong> entries
        </div>

        <div class="pagination-controls">
          <button type="button" class="page-btn prev-btn" data-page="${this.currentPage - 1}" ${this.currentPage <= 1 ? 'disabled aria-disabled="true"' : ''} aria-label="Previous Page">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          
          ${this._renderPageNumbers()}

          <button type="button" class="page-btn next-btn" data-page="${this.currentPage + 1}" ${this.currentPage >= this.totalPages ? 'disabled aria-disabled="true"' : ''} aria-label="Next Page">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>

        <div class="page-size-wrap">
          <label for="page-size-select">Rows per page:</label>
          <select id="page-size-select" class="filter-select" style="padding: 4px 8px; font-size: 13px;">
            ${[5, 10, 25, 50].map(s => `<option value="${s}" ${s === this.pageSize ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
    `;
  }

  _renderPageNumbers() {
    const total = this.totalPages;
    const current = this.currentPage;
    const buttons = [];

    const addBtn = (p) => {
      buttons.push(`
        <button type="button" class="page-btn ${p === current ? 'active' : ''}" data-page="${p}" ${p === current ? 'aria-current="page"' : ''}>
          ${p}
        </button>
      `);
    };

    const addEllipsis = () => {
      buttons.push(`<span style="padding: 0 4px; color: var(--text-muted);">&hellip;</span>`);
    };

    if (total <= 7) {
      for (let i = 1; i <= total; i++) addBtn(i);
    } else {
      addBtn(1);
      if (current > 3) addEllipsis();

      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);

      for (let i = start; i <= end; i++) addBtn(i);

      if (current < total - 2) addEllipsis();
      addBtn(total);
    }

    return buttons.join('');
  }

  attachEvents(container) {
    if (!container) return;

    const pageBtns = container.querySelectorAll('.page-btn[data-page]');
    pageBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const page = Number(btn.getAttribute('data-page'));
        if (page && page >= 1 && page <= this.totalPages && page !== this.currentPage) {
          this.currentPage = page;
          this.onPageChange(page);
        }
      });
    });

    const sizeSelect = container.querySelector('#page-size-select');
    if (sizeSelect) {
      sizeSelect.addEventListener('change', (e) => {
        const newSize = Number(e.target.value);
        if (newSize && newSize !== this.pageSize) {
          this.pageSize = newSize;
          this.currentPage = 1;
          this.onPageSizeChange(newSize);
        }
      });
    }
  }
}
