/**
 * Admin Inquiries Sub-Module: Phone/Zalo Booking Modal
 * (js/admin/panels/inquiries/inquiry-booking-modal.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class InquiryBookingModal {
    constructor(siteData, callbacks = {}) {
      this.siteData = siteData;
      this.onSaved = callbacks.onSaved;
      this.editingIdx = -1;
    }

    init() {
      this.modalEl = document.getElementById('inq-booking-modal');
      this.formEl = document.getElementById('inq-booking-form');
      this.titleEl = document.getElementById('ibm-title');
      this.nameEl = document.getElementById('ibm-name');
      this.phoneEl = document.getElementById('ibm-phone');
      this.channelEl = document.getElementById('ibm-channel');
      this.roomTypeEl = document.getElementById('ibm-room-type');
      this.rentTypeEl = document.getElementById('ibm-rent-type');
      this.unitCodeEl = document.getElementById('ibm-unit-code');
      this.statusEl = document.getElementById('ibm-status');
      this.checkInEl = document.getElementById('ibm-checkin');
      this.checkOutEl = document.getElementById('ibm-checkout');
      this.noteEl = document.getElementById('ibm-note');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      this.roomTypeEl?.addEventListener('change', () => {
        this.populateUnitOptions(this.roomTypeEl.value, this.unitCodeEl?.value || '');
      });

      document.getElementById('ibm-close')?.addEventListener('click', () => this.close());
      document.getElementById('ibm-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) {
          this.close();
        }
      };
      document.addEventListener('keydown', activeKeyHandler);

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    populateUnitOptions(roomType, selectedCode = '') {
      if (!this.unitCodeEl) return;
      const { escapeHtml } = window.NatifAdminUtils;
      const { BookingSyncService } = window.NatifBookingService;
      const units = Array.isArray(this.siteData.units) ? this.siteData.units : [];

      const sorted = [...units].sort((a, b) => {
        const aMatch = a.type === roomType ? 0 : 1;
        const bMatch = b.type === roomType ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        const aAvail = BookingSyncService.normalizeRoomStatus(a.status) === 'avail' ? 0 : 1;
        const bAvail = BookingSyncService.normalizeRoomStatus(b.status) === 'avail' ? 0 : 1;
        if (aAvail !== bAvail) return aAvail - bAvail;
        return String(a.code).localeCompare(String(b.code), 'vi', { numeric: true });
      });

      const opts = ['<option value="">-- Chưa chọn phòng --</option>'];
      sorted.forEach((u) => {
        const typeLbl = u.type === '2br' ? '2PN 50m²' : '1PN 30m²';
        const stLbl = BookingSyncService.getRoomStatusMeta(u.status).label;
        const sel = u.code === selectedCode ? 'selected' : '';
        opts.push(`<option value="${escapeHtml(u.code)}" ${sel}>${escapeHtml(u.code)} (${typeLbl} • ${stLbl})</option>`);
      });
      this.unitCodeEl.innerHTML = opts.join('');
    }

    open(idx = -1, presetStatus = null) {
      if (!this.modalEl) return;
      const list = Array.isArray(this.siteData.inquiries) ? this.siteData.inquiries : [];
      const units = Array.isArray(this.siteData.units) ? this.siteData.units : [];
      const { BookingSyncService } = window.NatifBookingService;

      this.editingIdx = idx;
      const isEdit = idx >= 0 && list[idx];
      const inq = isEdit ? list[idx] : null;

      if (this.titleEl) {
        this.titleEl.textContent = isEdit
          ? `Cập nhật đơn đặt phòng — ${inq.name}`
          : 'Tạo đơn đặt phòng mới (Điện thoại / Zalo)';
      }
      if (this.nameEl) this.nameEl.value = inq?.name || '';
      if (this.phoneEl) this.phoneEl.value = inq?.phone || '';
      if (this.channelEl) this.channelEl.value = inq?.channel || 'Điện thoại';
      if (this.roomTypeEl) this.roomTypeEl.value = inq?.roomType || '1br';
      if (this.rentTypeEl) this.rentTypeEl.value = inq?.rentType || 'night';

      let suggestedUnit = inq?.unitCode || '';
      if (!suggestedUnit && presetStatus === 'confirmed') {
        const firstAvail = units.find(
          (u) => u.type === (inq?.roomType || '1br') && BookingSyncService.normalizeRoomStatus(u.status) === 'avail'
        );
        if (firstAvail) suggestedUnit = firstAvail.code;
      }
      this.populateUnitOptions(this.roomTypeEl?.value || '1br', suggestedUnit);

      if (this.statusEl) this.statusEl.value = presetStatus || inq?.status || (isEdit ? 'new' : 'confirmed');
      if (this.checkInEl) this.checkInEl.value = inq?.checkin || new Date().toISOString().slice(0, 10);
      if (this.checkOutEl) this.checkOutEl.value = inq?.checkout || '';
      if (this.noteEl) this.noteEl.value = inq?.note || '';

      this.modalEl.classList.remove('hidden');
      this.nameEl?.focus();
    }

    close() {
      this.editingIdx = -1;
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      const { persist, showToast } = window.NatifAdminUtils;
      const { BookingSyncService } = window.NatifBookingService;

      const name = (this.nameEl?.value || '').trim();
      const phone = (this.phoneEl?.value || '').trim();
      if (!name || !phone) {
        showToast('Vui lòng nhập tên khách và số điện thoại.', 'err');
        return;
      }

      const list = this.siteData.inquiries;
      const isEdit = this.editingIdx >= 0 && list[this.editingIdx];
      const prevUnitCode = isEdit ? list[this.editingIdx].unitCode || '' : '';

      const record = {
        id: isEdit ? list[this.editingIdx].id || 'inq-' + Date.now() : 'inq-' + Date.now(),
        name,
        phone,
        channel: this.channelEl?.value || 'Điện thoại',
        roomType: this.roomTypeEl?.value || '1br',
        rentType: this.rentTypeEl?.value || 'night',
        unitCode: this.unitCodeEl?.value || '',
        status: this.statusEl?.value || 'confirmed',
        checkin: this.checkInEl?.value || '',
        checkout: this.checkOutEl?.value || '',
        note: (this.noteEl?.value || '').trim(),
        updatedAt: new Date().toISOString()
      };

      if (isEdit) list[this.editingIdx] = record;
      else list.unshift(record);

      const syncedCode = BookingSyncService.syncInquiryToUnits(this.siteData, record, prevUnitCode);
      this.close();

      if (typeof this.onSaved === 'function') this.onSaved();

      const msg = syncedCode
        ? `Đã lưu đơn & đồng bộ trực tiếp sang phòng ${syncedCode} (#rooms)!`
        : 'Đã lưu yêu cầu đặt phòng!';
      await persist(this.siteData, msg);
    }
  }

  window.NatifInquiriesAdminModules = window.NatifInquiriesAdminModules || {};
  window.NatifInquiriesAdminModules.InquiryBookingModal = InquiryBookingModal;
})();
