/**
 * Admin Rooms Sub-Module: Check-out, Billing Calculation & Print Invoice Modal
 * (js/admin/panels/rooms/checkout-modal.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class RoomCheckoutModal {
    constructor(siteData, callbacks = {}) {
      this.siteData = siteData;
      this.onCompleted = callbacks.onCompleted;
      this.onQuickReset = callbacks.onQuickReset;
      this.unitIdx = -1;
      this.currentBillId = '';
    }

    init() {
      this.modalEl = document.getElementById('room-checkout-modal');
      this.formEl = document.getElementById('room-checkout-form');
      this.titleEl = document.getElementById('rcm-title');
      this.subEl = document.getElementById('rcm-subtitle');
      this.guestEl = document.getElementById('rcm-guest-name');
      this.phoneEl = document.getElementById('rcm-guest-phone');
      this.checkInEl = document.getElementById('rcm-checkin');
      this.checkOutEl = document.getElementById('rcm-checkout');
      this.rentTypeEl = document.getElementById('rcm-rent-type');
      this.qtyLabelEl = document.getElementById('rcm-qty-label');
      this.qtyEl = document.getElementById('rcm-quantity');
      this.priceEl = document.getElementById('rcm-unit-price');
      this.paymentEl = document.getElementById('rcm-payment-method');
      this.extraFeeEl = document.getElementById('rcm-extra-fee');
      this.discountEl = document.getElementById('rcm-discount');
      this.depositEl = document.getElementById('rcm-deposit');
      this.extraNoteEl = document.getElementById('rcm-extra-note');
      this.noteEl = document.getElementById('rcm-note');

      this.sumRoomEl = document.getElementById('rcm-sum-room');
      this.sumAdjEl = document.getElementById('rcm-sum-adj');
      this.sumTotalEl = document.getElementById('rcm-sum-total');
      this.sumRemEl = document.getElementById('rcm-sum-remaining');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      document.getElementById('rcm-close')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) {
          this.close();
        }
      };
      document.addEventListener('keydown', activeKeyHandler);

      [this.checkInEl, this.checkOutEl].forEach((el) => {
        el?.addEventListener('change', () => {
          this.recalcDuration();
          this.recalcTotals();
        });
      });

      this.rentTypeEl?.addEventListener('change', () => {
        this.applyDefaultPrice();
        this.recalcDuration();
        this.recalcTotals();
      });

      [this.qtyEl, this.priceEl, this.extraFeeEl, this.discountEl, this.depositEl].forEach((el) => {
        el?.addEventListener('input', () => this.recalcTotals());
      });

      document.getElementById('rcm-print-btn')?.addEventListener('click', () => {
        const bill = this.buildBillRecord();
        window.NatifRevenueAdminModules?.BillPrinter?.print(bill, this.siteData.info);
      });

      document.getElementById('rcm-quick-reset')?.addEventListener('click', () => {
        if (this.unitIdx >= 0) {
          const idx = this.unitIdx;
          this.close();
          if (typeof this.onQuickReset === 'function') this.onQuickReset(idx);
        }
      });

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    getUnit() {
      const units = Array.isArray(this.siteData.units) ? this.siteData.units : [];
      return units[this.unitIdx] || null;
    }

    applyDefaultPrice() {
      const u = this.getUnit();
      if (!u || !this.priceEl) return;
      const Store = window.NatifBookingsStore;
      const apt = this.siteData.apartments?.[u.type] || {};
      const isMonth = this.rentTypeEl?.value === 'month';
      if (this.qtyLabelEl) this.qtyLabelEl.textContent = isMonth ? 'Số tháng' : 'Số đêm';
      const rawRate = isMonth ? apt.priceMonth : apt.priceNight;
      this.priceEl.value = String(Store.parseVndNumber(rawRate));
    }

    recalcDuration() {
      if (!this.qtyEl) return;
      const Store = window.NatifBookingsStore;
      const qty = Store.calcDuration(this.checkInEl?.value, this.checkOutEl?.value, this.rentTypeEl?.value);
      this.qtyEl.value = String(qty);
    }

    recalcTotals() {
      const Store = window.NatifBookingsStore;
      const qty = Math.max(0, Number(this.qtyEl?.value || 0));
      const unitPrice = Store.parseVndNumber(this.priceEl?.value);
      const extraFee = Store.parseVndNumber(this.extraFeeEl?.value);
      const discount = Store.parseVndNumber(this.discountEl?.value);
      const deposit = Store.parseVndNumber(this.depositEl?.value);

      const roomTotal = Math.round(qty * unitPrice);
      const adj = extraFee - discount;
      const totalAmount = Math.max(0, roomTotal + adj);
      const remaining = Math.max(0, totalAmount - deposit);

      if (this.sumRoomEl) this.sumRoomEl.textContent = Store.formatVnd(roomTotal);
      if (this.sumAdjEl) this.sumAdjEl.textContent = (adj >= 0 ? '+' : '') + Store.formatVnd(adj);
      if (this.sumTotalEl) this.sumTotalEl.textContent = Store.formatVnd(totalAmount);
      if (this.sumRemEl) this.sumRemEl.textContent = Store.formatVnd(remaining);
    }

    buildBillRecord() {
      const Store = window.NatifBookingsStore;
      const u = this.getUnit() || {};
      const qty = Math.max(0, Number(this.qtyEl?.value || 1));
      const unitPrice = Store.parseVndNumber(this.priceEl?.value);
      const extraFee = Store.parseVndNumber(this.extraFeeEl?.value);
      const discount = Store.parseVndNumber(this.discountEl?.value);
      const deposit = Store.parseVndNumber(this.depositEl?.value);
      const roomTotal = Math.round(qty * unitPrice);
      const totalAmount = Math.max(0, roomTotal + extraFee - discount);

      return {
        id: this.currentBillId || 'HD-' + Date.now(),
        unitCode: u.code || '',
        roomType: u.type || '1br',
        floor: u.floor || '',
        guestName: (this.guestEl?.value || '').trim() || 'Khách lẻ',
        guestPhone: (this.phoneEl?.value || '').trim(),
        checkIn: this.checkInEl?.value || '',
        checkOut: this.checkOutEl?.value || new Date().toISOString().slice(0, 10),
        rentType: this.rentTypeEl?.value || 'night',
        quantity: qty,
        unitPrice,
        roomTotal,
        extraFee,
        extraNote: (this.extraNoteEl?.value || '').trim(),
        discount,
        deposit,
        totalAmount,
        remainingAmount: Math.max(0, totalAmount - deposit),
        paymentMethod: this.paymentEl?.value || 'Chuyển khoản',
        note: (this.noteEl?.value || '').trim(),
        inquiryId: u.inquiryId || '',
        checkedOutAt: new Date().toISOString()
      };
    }

    open(idx) {
      this.unitIdx = idx;
      const u = this.getUnit();
      if (!u || !this.modalEl) return;

      const today = new Date().toISOString().slice(0, 10);
      this.currentBillId = 'HD-' + today.replace(/-/g, '') + '-' + String(Date.now()).slice(-4);
      const specLabel = u.type === '2br' ? '2 Phòng ngủ • 50m²' : '1 Phòng ngủ • 30m²';

      if (this.titleEl) this.titleEl.textContent = `Check-out & Tính tiền — ${u.code}`;
      if (this.subEl) this.subEl.textContent = `Tầng ${u.floor} • ${specLabel} • Mã HĐ: ${this.currentBillId}`;
      if (this.guestEl) this.guestEl.value = u.guestName || '';
      if (this.phoneEl) this.phoneEl.value = u.guestPhone || '';
      if (this.checkInEl) this.checkInEl.value = u.checkIn || today;
      if (this.checkOutEl) this.checkOutEl.value = u.checkOut || today;
      if (this.rentTypeEl) this.rentTypeEl.value = u.rentType === 'month' ? 'month' : 'night';
      if (this.extraFeeEl) this.extraFeeEl.value = '0';
      if (this.discountEl) this.discountEl.value = '0';
      if (this.depositEl) this.depositEl.value = String(u.deposit || 0);
      if (this.extraNoteEl) this.extraNoteEl.value = '';
      if (this.noteEl) this.noteEl.value = u.note || '';

      this.applyDefaultPrice();
      this.recalcDuration();
      this.recalcTotals();

      this.modalEl.classList.remove('hidden');
    }

    close() {
      this.unitIdx = -1;
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      const u = this.getUnit();
      if (!u) return;

      const Store = window.NatifBookingsStore;
      const { BookingSyncService } = window.NatifBookingService;
      const { persist } = window.NatifAdminUtils;

      const bill = this.buildBillRecord();
      await Store.saveBooking(bill);

      BookingSyncService.checkoutUnit(this.siteData, u);
      this.close();

      if (typeof this.onCompleted === 'function') this.onCompleted(bill);
      await persist(
        this.siteData,
        `Đã check-out ${bill.unitCode} (${Store.formatVnd(bill.totalAmount)}) & lưu vào Doanh thu (#revenue)!`
      );
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomCheckoutModal = RoomCheckoutModal;
})();
