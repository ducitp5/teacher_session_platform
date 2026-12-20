/**
 * Admin Revenue Sub-Module: Revenue Analytics & KPI Calculator
 * (js/admin/panels/revenue/revenue-analytics.js)
 */
(function () {
  'use strict';

  class RevenueAnalytics {
    static compute(bookings) {
      const Store = window.NatifBookingsStore;
      const list = Array.isArray(bookings) ? bookings : [];
      let totalRevenue = 0;
      let totalRoom = 0;
      let totalExtra = 0;
      let totalDiscount = 0;
      let countValid = 0;
      let countCancelled = 0;
      let count1br = 0;
      let count2br = 0;
      const uniqueGuests = new Set();

      list.forEach((b) => {
        if (b.status === 'cancelled') {
          countCancelled += 1;
          return;
        }
        countValid += 1;
        totalRevenue += Store.parseVndNumber(b.totalAmount);
        totalRoom += Store.parseVndNumber(b.roomTotal);
        totalExtra += Store.parseVndNumber(b.extraFee);
        totalDiscount += Store.parseVndNumber(b.discount);
        if (b.roomType === '2br') count2br += 1;
        else count1br += 1;
        const gKey = (b.guestPhone || b.guestName || '').trim().toLowerCase();
        if (gKey) uniqueGuests.add(gKey);
      });

      const avg = countValid > 0 ? Math.round(totalRevenue / countValid) : 0;

      return {
        totalRevenue,
        totalRoom,
        totalExtra,
        totalDiscount,
        count: countValid,
        countCancelled,
        count1br,
        count2br,
        avg,
        uniqueGuests: uniqueGuests.size
      };
    }

    static renderKpis(stats, rangeLabel) {
      const Store = window.NatifBookingsStore;
      const set = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      set('rev-kpi-total', Store.formatVnd(stats.totalRevenue));
      set('rev-kpi-range', rangeLabel || 'Theo bộ lọc hiện tại');
      set('rev-kpi-count', String(stats.count));
      set(
        'rev-kpi-split',
        `${stats.count1br}×1PN • ${stats.count2br}×2PN${stats.countCancelled > 0 ? ` • ${stats.countCancelled} đã hủy` : ''}`
      );
      set('rev-kpi-room', Store.formatVnd(stats.totalRoom));
      set('rev-kpi-extra', `Phụ phí: ${Store.formatVnd(stats.totalExtra)} • Giảm: ${Store.formatVnd(stats.totalDiscount)}`);
      set('rev-kpi-avg', Store.formatVnd(stats.avg));
      set('rev-kpi-guests', `${stats.uniqueGuests} khách hàng`);
    }
  }

  window.NatifRevenueAdminModules = window.NatifRevenueAdminModules || {};
  window.NatifRevenueAdminModules.RevenueAnalytics = RevenueAnalytics;
})();
