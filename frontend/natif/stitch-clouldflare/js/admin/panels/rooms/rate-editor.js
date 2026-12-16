/**
 * Admin Rooms Sub-Module: Nightly & Monthly Rate Editor
 * (js/admin/panels/rooms/rate-editor.js)
 */
(function () {
  'use strict';

  class RoomRateEditor {
    constructor(apartments) {
      this.apartments = apartments || {};
    }

    init() {
      this.bindRate('rate-1br-night', '1br', 'priceNight');
      this.bindRate('rate-1br-month', '1br', 'priceMonth');
      this.bindRate('rate-2br-night', '2br', 'priceNight');
      this.bindRate('rate-2br-month', '2br', 'priceMonth');
    }

    bindRate(inputId, aptKey, field) {
      const el = document.getElementById(inputId);
      if (!el || !this.apartments[aptKey]) return;
      el.value = this.apartments[aptKey][field] || '';
      el.addEventListener('input', () => {
        this.apartments[aptKey][field] = el.value.trim();
      });
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomRateEditor = RoomRateEditor;
})();
