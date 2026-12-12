/**
 * Admin Café Sub-Controller: General Info Form
 * (js/admin/panels/cafe/cafe-info-form.js)
 *
 * Binds NATIF Café hours, resident discount text, and VI/EN description inputs.
 */
(function () {
  'use strict';

  class CafeInfoForm {
    constructor(cafe, onUpdate) {
      this.cafe = cafe;
      this.onUpdate = onUpdate;
    }

    init() {
      this.bindField('cafe-hours-vi', 'hoursTextVi');
      this.bindField('cafe-discount-vi', 'discountVi');
      this.bindField('cafe-desc-vi', 'descVi');
      this.bindField('cafe-desc-en', 'descEn');
    }

    bindField(elementId, key) {
      const el = document.getElementById(elementId);
      if (!el) return;
      el.value = this.cafe[key] || '';
      el.addEventListener('input', () => {
        this.cafe[key] = el.value;
        if (key === 'hoursTextVi') {
          const match = el.value.match(/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/);
          if (match) this.cafe.hours = match[0];
          if (typeof this.onUpdate === 'function') this.onUpdate();
        }
      });
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeInfoForm = CafeInfoForm;
})();
