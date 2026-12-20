/**
 * Shared Booking Domain & Sync Service (js/admin/booking-service.js)
 *
 * Reusable OOP service shared by both Rooms (#rooms) and Inquiries (#inquiries)
 * admin panels: status metadata, formatting helpers, and 2-way `units` <-> `inquiries` sync.
 */
(function () {
  'use strict';

  const ROOM_STATUS_META = {
    avail: {
      label: 'Còn trống',
      order: 1,
      dotCls: 'bg-emerald-600',
      badgeCls: 'bg-emerald-600 text-white',
      rowCls: 'bg-emerald-100/90 hover:bg-emerald-200/70 border-l-4 border-l-emerald-600',
      cardCls: 'bg-emerald-100 border-emerald-300 border-t-4 border-t-emerald-600',
      selectCls: 'bg-emerald-200/85 border-emerald-400 text-emerald-950 font-semibold',
      pillActiveCls: 'bg-emerald-600 text-white border-emerald-600',
      pillIdleCls: 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200/80'
    },
    booked: {
      label: 'Đã đặt cọc',
      order: 2,
      dotCls: 'bg-amber-500',
      badgeCls: 'bg-amber-500 text-white',
      rowCls: 'bg-amber-100/95 hover:bg-amber-200/75 border-l-4 border-l-amber-500',
      cardCls: 'bg-amber-100 border-amber-300 border-t-4 border-t-amber-500',
      selectCls: 'bg-amber-200/85 border-amber-400 text-amber-950 font-semibold',
      pillActiveCls: 'bg-amber-500 text-white border-amber-500',
      pillIdleCls: 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200/80'
    },
    occupied: {
      label: 'Đang ở',
      order: 3,
      dotCls: 'bg-sky-600',
      badgeCls: 'bg-sky-600 text-white',
      rowCls: 'bg-sky-100/90 hover:bg-sky-200/70 border-l-4 border-l-sky-600',
      cardCls: 'bg-sky-100 border-sky-300 border-t-4 border-t-sky-600',
      selectCls: 'bg-sky-200/85 border-sky-400 text-sky-950 font-semibold',
      pillActiveCls: 'bg-sky-600 text-white border-sky-600',
      pillIdleCls: 'bg-sky-100 text-sky-900 border-sky-300 hover:bg-sky-200/80'
    },
    maintenance: {
      label: 'Bảo trì',
      order: 4,
      dotCls: 'bg-rose-600',
      badgeCls: 'bg-rose-600 text-white',
      rowCls: 'bg-rose-100/90 hover:bg-rose-200/70 border-l-4 border-l-rose-600',
      cardCls: 'bg-rose-100 border-rose-300 border-t-4 border-t-rose-600',
      selectCls: 'bg-rose-200/85 border-rose-400 text-rose-950 font-semibold',
      pillActiveCls: 'bg-rose-600 text-white border-rose-600',
      pillIdleCls: 'bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200/80'
    }
  };

  const INQUIRY_STATUS_META = {
    new: { label: 'Chờ xử lý', badgeCls: 'bg-amber-100 text-amber-800' },
    confirmed: { label: 'Đã giữ phòng', badgeCls: 'bg-light-surface-variant text-light-primary' },
    checked_in: { label: 'Đã nhận phòng', badgeCls: 'bg-emerald-100 text-emerald-800' },
    completed: { label: 'Đã trả phòng', badgeCls: 'bg-light-surface-container-high text-light-on-surface-variant' },
    cancelled: { label: 'Đã hủy', badgeCls: 'bg-red-100 text-red-700' }
  };

  class BookingSyncService {
    static normalizeRoomStatus(raw) {
      const s = String(raw || '').toLowerCase();
      if (s === 'available' || s === 'avail') return 'avail';
      if (s === 'booked' || s === 'reserved') return 'booked';
      if (s === 'maintenance' || s === 'cleaning') return 'maintenance';
      return 'occupied';
    }

    static getRoomStatusMeta(status) {
      return ROOM_STATUS_META[this.normalizeRoomStatus(status)] || ROOM_STATUS_META.occupied;
    }

    static getInquiryStatusMeta(status) {
      return INQUIRY_STATUS_META[status] || INQUIRY_STATUS_META.new;
    }

    static formatDateShort(iso) {
      if (!iso) return '';
      const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
    }

    static rentBadgeHtml(rentType) {
      if (rentType === 'night') {
        return '<span class="px-2 py-0.5 rounded bg-light-surface-variant text-light-primary font-label text-[11px]">Theo đêm</span>';
      }
      if (rentType === 'month') {
        return '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-label text-[11px]">Theo tháng</span>';
      }
      return '';
    }

    static releaseUnit(unit) {
      if (!unit) return;
      unit.status = 'avail';
      unit.guestName = '';
      unit.guestPhone = '';
      unit.checkIn = '';
      unit.checkOut = '';
      unit.rentType = '';
      unit.deposit = 0;
      unit.inquiryId = '';
      unit.note = '';
    }

    static syncInquiryToUnits(siteData, inq, prevUnitCode = '') {
      const units = Array.isArray(siteData?.units) ? siteData.units : [];

      if (prevUnitCode && prevUnitCode !== inq.unitCode) {
        const oldUnit = units.find((u) => u.code === prevUnitCode);
        if (oldUnit && (!oldUnit.inquiryId || oldUnit.inquiryId === inq.id)) {
          this.releaseUnit(oldUnit);
        }
      }

      if (!inq.unitCode) return null;
      const target = units.find((u) => u.code === inq.unitCode);
      if (!target) return null;

      if (inq.status === 'confirmed' || inq.status === 'checked_in') {
        target.status = inq.status === 'checked_in' ? 'occupied' : 'booked';
        target.guestName = inq.name || '';
        target.guestPhone = inq.phone || '';
        target.checkIn = inq.checkin || '';
        target.checkOut = inq.checkout || '';
        target.rentType = inq.rentType || '';
        target.inquiryId = inq.id;
        const channelTag = inq.channel ? `[${inq.channel}] ` : '';
        target.note = inq.note ? `${channelTag}${inq.note}` : `${channelTag}Khách ${inq.name}`;
        return target.code;
      }

      if (inq.status === 'completed' || inq.status === 'cancelled') {
        if (!target.inquiryId || target.inquiryId === inq.id) {
          this.releaseUnit(target);
          return target.code;
        }
      }

      return null;
    }

    static syncUnitToInquiry(siteData, unit, isCheckout = false) {
      if (!unit || !unit.inquiryId || !Array.isArray(siteData?.inquiries)) return;
      const linked = siteData.inquiries.find((inq) => inq && inq.id === unit.inquiryId);
      if (!linked) return;

      if (isCheckout) {
        linked.status = 'completed';
        linked.updatedAt = new Date().toISOString();
        return;
      }

      if (unit.guestName) linked.name = unit.guestName;
      if (unit.guestPhone) linked.phone = unit.guestPhone;
      if (unit.checkIn !== undefined) linked.checkin = unit.checkIn;
      if (unit.checkOut !== undefined) linked.checkout = unit.checkOut;
      if (unit.rentType !== undefined) linked.rentType = unit.rentType;

      const st = this.normalizeRoomStatus(unit.status);
      if (st === 'booked') linked.status = 'confirmed';
      else if (st === 'occupied') linked.status = 'checked_in';
      else if (st === 'avail') linked.status = 'completed';

      linked.updatedAt = new Date().toISOString();
    }

    static checkoutUnit(siteData, unit) {
      if (!unit) return;
      this.syncUnitToInquiry(siteData, unit, true);
      this.releaseUnit(unit);
    }
  }

  window.NatifBookingService = {
    ROOM_STATUS_META,
    INQUIRY_STATUS_META,
    BookingSyncService
  };
})();
