/**
 * Admin Rooms Sub-Module: Nightly & Monthly Rate Modal Editor
 * (js/admin/panels/rooms/rate-editor.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class RoomRateEditor {
    constructor(siteData) {
      this.siteData = siteData;
      this.apartments = siteData.apartments || {};
      this.editingKey = '';
    }

    init() {
      this.modalEl = document.getElementById('rate-edit-modal');
      this.formEl = document.getElementById('rate-edit-form');
      this.titleEl = document.getElementById('rem-title');
      this.nightEl = document.getElementById('rem-night');
      this.monthEl = document.getElementById('rem-month');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      document.querySelectorAll('[data-edit-rate]').forEach((btn) => {
        btn.addEventListener('click', () => this.open(btn.getAttribute('data-edit-rate')));
      });

      document.getElementById('rem-close')?.addEventListener('click', () => this.close());
      document.getElementById('rem-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) this.close();
      };
      document.addEventListener('keydown', activeKeyHandler);

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
      this.renderViews();
    }

    renderViews() {
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val ? `${val}đ` : '—';
      };
      set('view-rate-1br-night', this.apartments['1br']?.priceNight);
      set('view-rate-1br-month', this.apartments['1br']?.priceMonth);
      set('view-rate-2br-night', this.apartments['2br']?.priceNight);
      set('view-rate-2br-month', this.apartments['2br']?.priceMonth);
    }

    open(key) {
      if (!key || !this.apartments[key] || !this.modalEl) return;
      this.editingKey = key;
      const label = key === '2br' ? 'Căn hộ 2 Phòng ngủ (50m²)' : 'Căn hộ 1 Phòng ngủ (30m²)';
      if (this.titleEl) this.titleEl.textContent = `Sửa giá — ${label}`;
      if (this.nightEl) this.nightEl.value = this.apartments[key].priceNight || '';
      if (this.monthEl) this.monthEl.value = this.apartments[key].priceMonth || '';
      this.modalEl.classList.remove('hidden');
      this.nightEl?.focus();
    }

    close() {
      this.editingKey = '';
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      if (!this.editingKey || !this.apartments[this.editingKey]) return;
      const { persist } = window.NatifAdminUtils;
      this.apartments[this.editingKey].priceNight = (this.nightEl?.value || '').trim();
      this.apartments[this.editingKey].priceMonth = (this.monthEl?.value || '').trim();
      this.renderViews();
      this.close();
      await persist(this.siteData, 'Đã lưu bảng giá niêm yết lên Firebase!');
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomRateEditor = RoomRateEditor;
})();
