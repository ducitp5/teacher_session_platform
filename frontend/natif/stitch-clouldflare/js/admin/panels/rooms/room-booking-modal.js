/**
 * Admin Rooms Sub-Module: Room Booking Detail Modal
 * (js/admin/panels/rooms/room-booking-modal.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class RoomBookingModal {
    constructor(siteData, callbacks = {}) {
      this.siteData = siteData;
      this.onChange = callbacks.onChange;
      this.onCheckout = callbacks.onCheckout;
      this.editingIdx = -1;
    }

    init() {
      this.modalEl = document.getElementById('room-booking-modal');
      this.formEl = document.getElementById('room-booking-form');
      this.titleEl = document.getElementById('rbm-title');
      this.subEl = document.getElementById('rbm-subtitle');
      this.statusEl = document.getElementById('rbm-status');
      this.rentEl = document.getElementById('rbm-rent-type');
      this.guestEl = document.getElementById('rbm-guest-name');
      this.phoneEl = document.getElementById('rbm-guest-phone');
      this.checkInEl = document.getElementById('rbm-checkin');
      this.checkOutEl = document.getElementById('rbm-checkout');
      this.noteEl = document.getElementById('rbm-note');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      document.getElementById('rbm-close')?.addEventListener('click', () => this.close());
      document.getElementById('rbm-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) {
          this.close();
        }
      };
      document.addEventListener('keydown', activeKeyHandler);

      document.getElementById('rbm-checkout-reset')?.addEventListener('click', () => {
        if (this.editingIdx >= 0) {
          const idx = this.editingIdx;
          this.close();
          if (typeof this.onCheckout === 'function') this.onCheckout(idx);
        }
      });

      this.statusEl?.addEventListener('change', () => {
        if (this.statusEl.value === 'avail') {
          if (this.rentEl) this.rentEl.value = '';
          if (this.guestEl) this.guestEl.value = '';
          if (this.phoneEl) this.phoneEl.value = '';
          if (this.checkInEl) this.checkInEl.value = '';
          if (this.checkOutEl) this.checkOutEl.value = '';
          if (this.noteEl) this.noteEl.value = '';
        }
      });

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    open(idx) {
      const units = Array.isArray(this.siteData.units) ? this.siteData.units : [];
      const u = units[idx];
      if (!u || !this.modalEl) return;

      const { BookingSyncService } = window.NatifBookingService;
      this.editingIdx = idx;
      const specLabel = u.type === '2br' ? '2 Phòng ngủ • 50m²' : '1 Phòng ngủ • 30m²';

      if (this.titleEl) this.titleEl.textContent = `Quản lý đặt phòng ${u.code}`;
      if (this.subEl) this.subEl.textContent = `Tầng ${u.floor} • ${specLabel}`;
      if (this.statusEl) this.statusEl.value = BookingSyncService.normalizeRoomStatus(u.status);
      if (this.rentEl) this.rentEl.value = u.rentType || '';
      if (this.guestEl) this.guestEl.value = u.guestName || '';
      if (this.phoneEl) this.phoneEl.value = u.guestPhone || '';
      if (this.checkInEl) this.checkInEl.value = u.checkIn || '';
      if (this.checkOutEl) this.checkOutEl.value = u.checkOut || '';
      if (this.noteEl) this.noteEl.value = u.note || '';

      this.modalEl.classList.remove('hidden');
      this.guestEl?.focus();
    }

    close() {
      this.editingIdx = -1;
      this.modalEl?.classList.add('hidden');
    }

    handleSubmit(e) {
      e.preventDefault();
      const units = Array.isArray(this.siteData.units) ? this.siteData.units : [];
      const u = units[this.editingIdx];
      if (!u) return;

      const { BookingSyncService } = window.NatifBookingService;
      const { showToast } = window.NatifAdminUtils;

      const nextStatus = BookingSyncService.normalizeRoomStatus(this.statusEl?.value);
      if (nextStatus === 'avail') {
        BookingSyncService.checkoutUnit(this.siteData, u);
      } else {
        u.status = nextStatus;
        u.rentType = this.rentEl?.value || '';
        u.guestName = (this.guestEl?.value || '').trim();
        u.guestPhone = (this.phoneEl?.value || '').trim();
        u.checkIn = this.checkInEl?.value || '';
        u.checkOut = this.checkOutEl?.value || '';
        u.note = (this.noteEl?.value || '').trim();
        BookingSyncService.syncUnitToInquiry(this.siteData, u, false);
      }
      this.close();
      if (typeof this.onChange === 'function') this.onChange();
      showToast(`Đã cập nhật thông tin phòng ${u.code} — bấm Lưu & Cập nhật web để đồng bộ.`, 'ok');
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomBookingModal = RoomBookingModal;
})();
