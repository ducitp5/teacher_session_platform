/**
 * Admin Café Sub-Controller: General Info Modal Editor
 * (js/admin/panels/cafe/cafe-info-form.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class CafeInfoForm {
    constructor(siteData, onUpdate) {
      this.siteData = siteData;
      this.cafe = siteData.cafe;
      this.onUpdate = onUpdate;
    }

    init() {
      this.modalEl = document.getElementById('cafe-info-modal');
      this.formEl = document.getElementById('cafe-info-form');
      this.hoursEl = document.getElementById('cafe-hours-vi');
      this.discountEl = document.getElementById('cafe-discount-vi');
      this.descViEl = document.getElementById('cafe-desc-vi');
      this.descEnEl = document.getElementById('cafe-desc-en');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      document.getElementById('btn-edit-cafe-info')?.addEventListener('click', () => this.open());
      document.getElementById('cim-close')?.addEventListener('click', () => this.close());
      document.getElementById('cim-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) this.close();
      };
      document.addEventListener('keydown', activeKeyHandler);

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
      this.renderSummary();
    }

    renderSummary() {
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val || '—';
      };
      set('view-cafe-hours-vi', this.cafe.hoursTextVi || this.cafe.hours);
      set('view-cafe-discount-vi', this.cafe.discountVi);
      set('view-cafe-desc-vi', this.cafe.descVi);
      set('view-cafe-desc-en', this.cafe.descEn);
    }

    open() {
      if (!this.modalEl) return;
      if (this.hoursEl) this.hoursEl.value = this.cafe.hoursTextVi || '';
      if (this.discountEl) this.discountEl.value = this.cafe.discountVi || '';
      if (this.descViEl) this.descViEl.value = this.cafe.descVi || '';
      if (this.descEnEl) this.descEnEl.value = this.cafe.descEn || '';
      this.modalEl.classList.remove('hidden');
      this.hoursEl?.focus();
    }

    close() {
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      const { persist } = window.NatifAdminUtils;
      this.cafe.hoursTextVi = (this.hoursEl?.value || '').trim();
      this.cafe.discountVi = (this.discountEl?.value || '').trim();
      this.cafe.descVi = (this.descViEl?.value || '').trim();
      this.cafe.descEn = (this.descEnEl?.value || '').trim();

      const match = this.cafe.hoursTextVi.match(/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/);
      if (match) this.cafe.hours = match[0];

      this.renderSummary();
      this.close();
      if (typeof this.onUpdate === 'function') this.onUpdate();
      await persist(this.siteData, 'Đã lưu thông tin NATIF Café lên Firebase!');
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeInfoForm = CafeInfoForm;
})();
