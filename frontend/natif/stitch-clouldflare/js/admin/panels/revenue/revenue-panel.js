/**
 * Admin Revenue Sub-Module: Revenue Filter, Sort, History Table & CSV Export
 * (js/admin/panels/revenue/revenue-panel.js)
 */
(function () {
  'use strict';

  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getPresetRange(preset) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    if (preset === 'this_month') {
      return { from: isoDate(new Date(y, m, 1)), to: isoDate(new Date(y, m + 1, 0)), label: `Tháng ${m + 1}/${y}` };
    }
    if (preset === 'last_month') {
      return { from: isoDate(new Date(y, m - 1, 1)), to: isoDate(new Date(y, m, 0)), label: `Tháng trước` };
    }
    if (preset === 'this_quarter') {
      const qStart = Math.floor(m / 3) * 3;
      return { from: isoDate(new Date(y, qStart, 1)), to: isoDate(new Date(y, qStart + 3, 0)), label: `Quý ${Math.floor(m / 3) + 1}/${y}` };
    }
    if (preset === 'this_year') {
      return { from: `${y}-01-01`, to: `${y}-12-31`, label: `Năm ${y}` };
    }
    return { from: '', to: '', label: 'Toàn bộ lịch sử' };
  }

  class RevenuePanelManager {
    constructor(mainEl, siteData) {
      this.mainEl = mainEl;
      this.siteData = siteData;
      this.allBookings = [];
      this.filteredBookings = [];

      const initial = getPresetRange('this_month');
      this.state = {
        preset: 'this_month',
        rangeLabel: initial.label,
        sortKey: 'checkOut',
        sortDir: 'desc',
        filters: {
          from: initial.from,
          to: initial.to,
          guest: '',
          minAmount: '',
          maxAmount: '',
          roomType: 'all',
          payment: 'all',
          status: 'all'
        }
      };
      this.editingBooking = null;
    }

    async init() {
      this.cacheElements();
      this.bindEvents();
      this.syncInputs();
      await this.loadData();
    }

    cacheElements() {
      this.tbody = document.getElementById('revenue-tbody');
      this.countBadgeEl = document.getElementById('rev-filter-count');
      this.resetBtnEl = document.getElementById('btn-rev-reset-filters');
      this.fromEl = document.getElementById('rev-filter-from');
      this.toEl = document.getElementById('rev-filter-to');
      this.guestEl = document.getElementById('rev-filter-guest');
      this.minEl = document.getElementById('rev-filter-min');
      this.maxEl = document.getElementById('rev-filter-max');
      this.typeEl = document.getElementById('rev-filter-type');
      this.paymentEl = document.getElementById('rev-filter-payment');
      this.statusEl = document.getElementById('rev-filter-status');

      this.invModalEl = document.getElementById('rev-invoice-modal');
      this.invFormEl = document.getElementById('rev-invoice-form');
      this.rimTitleEl = document.getElementById('rim-title');
      this.rimSubEl = document.getElementById('rim-subtitle');
      this.rimStatusEl = document.getElementById('rim-status');
      this.rimNoteEl = document.getElementById('rim-admin-note');
    }

    async loadData() {
      if (this.tbody) {
        this.tbody.innerHTML =
          '<tr><td colspan="8" class="px-6 py-8 text-center text-body-md text-light-on-surface-variant">Đang tải lịch sử doanh thu từ Firebase...</td></tr>';
      }
      this.allBookings = await window.NatifBookingsStore.loadBookings('all');
      this.render();
    }

    syncInputs() {
      const f = this.state.filters;
      if (this.fromEl) this.fromEl.value = f.from;
      if (this.toEl) this.toEl.value = f.to;
      if (this.guestEl) this.guestEl.value = f.guest;
      if (this.minEl) this.minEl.value = f.minAmount;
      if (this.maxEl) this.maxEl.value = f.maxAmount;
      if (this.typeEl) this.typeEl.value = f.roomType;
      if (this.paymentEl) this.paymentEl.value = f.payment;
      if (this.statusEl) this.statusEl.value = f.status;

      const activeCls = 'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm';
      const idleCls =
        'px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary font-label text-label-sm';
      this.mainEl.querySelectorAll('[data-rev-preset]').forEach((btn) => {
        btn.className = btn.getAttribute('data-rev-preset') === this.state.preset ? activeCls : idleCls;
      });

      const hasExtra = Boolean(
        f.guest || f.minAmount || f.maxAmount || f.roomType !== 'all' || f.payment !== 'all' || f.status !== 'all' || this.state.preset !== 'all'
      );
      this.resetBtnEl?.classList.toggle('hidden', !hasExtra);

      this.mainEl.querySelectorAll('[data-rev-sort]').forEach((btn) => {
        const key = btn.getAttribute('data-rev-sort');
        const icon = btn.querySelector('[data-sort-icon]');
        if (!icon) return;
        if (this.state.sortKey === key) {
          icon.textContent = this.state.sortDir === 'asc' ? '↑' : '↓';
          icon.classList.remove('opacity-40');
          icon.classList.add('text-light-primary', 'opacity-100');
        } else {
          icon.textContent = '↕';
          icon.classList.add('opacity-40');
          icon.classList.remove('text-light-primary', 'opacity-100');
        }
      });
    }

    applyFiltersAndSort() {
      const Store = window.NatifBookingsStore;
      const f = this.state.filters;
      const guestQ = f.guest.trim().toLowerCase();
      const minVal = f.minAmount !== '' ? Store.parseVndNumber(f.minAmount) : null;
      const maxVal = f.maxAmount !== '' ? Store.parseVndNumber(f.maxAmount) : null;

      const rows = this.allBookings.filter((b) => {
        const refDate = b.checkOut || String(b.checkedOutAt || '').slice(0, 10);
        if (f.from && refDate && refDate < f.from) return false;
        if (f.to && refDate && refDate > f.to) return false;
        if (f.roomType !== 'all' && b.roomType !== f.roomType) return false;
        if (f.payment !== 'all' && (b.paymentMethod || '') !== f.payment) return false;
        const st = b.status === 'cancelled' ? 'cancelled' : 'paid';
        if (f.status !== 'all' && st !== f.status) return false;

        const amt = Store.parseVndNumber(b.totalAmount);
        if (minVal !== null && amt < minVal) return false;
        if (maxVal !== null && amt > maxVal) return false;

        if (guestQ) {
          const hay = [b.id, b.unitCode, b.guestName, b.guestPhone, b.note, b.extraNote, b.adminNote]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(guestQ)) return false;
        }
        return true;
      });

      const dir = this.state.sortDir === 'desc' ? -1 : 1;
      rows.sort((a, b) => {
        let cmp = 0;
        switch (this.state.sortKey) {
          case 'id':
            cmp = String(a.id || '').localeCompare(String(b.id || ''));
            break;
          case 'unitCode':
            cmp = String(a.unitCode || '').localeCompare(String(b.unitCode || ''), 'vi', { numeric: true });
            break;
          case 'guestName':
            cmp = String(a.guestName || '').localeCompare(String(b.guestName || ''), 'vi');
            break;
          case 'totalAmount':
            cmp = Store.parseVndNumber(a.totalAmount) - Store.parseVndNumber(b.totalAmount);
            break;
          case 'checkOut':
          default:
            cmp = String(a.checkOut || a.checkedOutAt || '').localeCompare(String(b.checkOut || b.checkedOutAt || ''));
            break;
        }
        return cmp * dir;
      });

      this.filteredBookings = rows;
      return rows;
    }

    render() {
      this.syncInputs();
      const rows = this.applyFiltersAndSort();
      const { RevenueAnalytics, BillPrinter } = window.NatifRevenueAdminModules;
      const Store = window.NatifBookingsStore;
      const { BookingSyncService } = window.NatifBookingService;
      const { escapeHtml, showToast } = window.NatifAdminUtils;

      const stats = RevenueAnalytics.compute(rows);
      RevenueAnalytics.renderKpis(stats, this.state.rangeLabel);

      if (this.countBadgeEl) this.countBadgeEl.textContent = `${rows.length} / ${this.allBookings.length} hóa đơn`;
      if (!this.tbody) return;

      if (rows.length === 0) {
        this.tbody.innerHTML =
          '<tr><td colspan="9" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Chưa có hóa đơn doanh thu nào trong khoảng lọc này. Hãy thực hiện Check-out từ tab <strong>Căn hộ (#rooms)</strong> để ghi nhận doanh thu.</td></tr>';
        return;
      }

      this.tbody.innerHTML = rows
        .map((b, idx) => {
          const isCancelled = b.status === 'cancelled';
          const spec = b.roomType === '2br' ? '2PN' : '1PN';
          const dates = `${BookingSyncService.formatDateShort(b.checkIn) || '—'} → ${BookingSyncService.formatDateShort(b.checkOut) || '—'}`;
          const extraPart = Store.parseVndNumber(b.extraFee) > 0 ? `+${Store.formatVnd(b.extraFee)} phụ phí` : '';
          const discPart = Store.parseVndNumber(b.discount) > 0 ? `-${Store.formatVnd(b.discount)} giảm` : '';
          const detailLine = [Store.formatVnd(b.roomTotal), extraPart, discPart].filter(Boolean).join(' • ');
          const rowCls = isCancelled
            ? 'bg-rose-50/80 hover:bg-rose-100/70 border-l-4 border-l-rose-500 transition-colors'
            : 'hover:bg-light-surface-container-low/40 transition-colors';
          const statusBadge = isCancelled
            ? '<span class="px-2 py-0.5 rounded-full bg-rose-600 text-white font-label text-[11px]">Đã hủy</span>'
            : '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-label text-[11px]">Hợp lệ</span>';
          const totalCls = isCancelled
            ? 'font-mono text-mono-md font-bold text-rose-700 line-through tabular-nums'
            : 'font-mono text-mono-md font-bold text-emerald-700 tabular-nums';

          return `
          <tr class="${rowCls}">
            <td class="px-4 py-3 font-mono text-[12px] text-light-on-surface-variant">${escapeHtml(b.id)}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <span class="font-mono text-mono-md text-light-primary font-semibold">${escapeHtml(b.unitCode)}</span>
                <span class="px-1.5 py-0.5 rounded bg-light-surface-container-low font-label text-[11px] text-light-on-surface-variant">${spec}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-col">
                <span class="font-title text-label-lg text-light-on-surface">${escapeHtml(b.guestName || 'Khách lẻ')}</span>
                ${b.guestPhone ? `<a href="tel:${escapeHtml(b.guestPhone.replace(/\s+/g, ''))}" class="font-mono text-[11px] text-light-primary hover:underline">${escapeHtml(b.guestPhone)}</a>` : ''}
              </div>
            </td>
            <td class="px-4 py-3 font-mono text-[12px] text-light-on-surface tabular-nums">
              <div>${dates}</div>
              <div class="text-[11px] text-light-on-surface-variant">${escapeHtml(String(b.quantity || 1))} ${b.rentType === 'month' ? 'tháng' : 'đêm'}</div>
            </td>
            <td class="px-4 py-3 font-mono text-[12px] text-light-on-surface-variant tabular-nums">${detailLine}</td>
            <td class="px-4 py-3 ${totalCls}">${Store.formatVnd(b.totalAmount)}</td>
            <td class="px-4 py-3">
              <div class="flex flex-col gap-1 items-start">
                ${statusBadge}
                <span class="font-label text-[11px] text-light-on-surface-variant">${escapeHtml(b.paymentMethod || 'Chuyển khoản')}</span>
              </div>
            </td>
            <td class="px-4 py-3 whitespace-normal min-w-[160px] max-w-[240px] font-body text-[12px] text-light-on-surface-variant break-words">
              ${b.adminNote ? escapeHtml(b.adminNote) : '<span class="opacity-50">—</span>'}
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <button type="button" data-rev-print="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-[12px] transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">print</span>
                  <span>In Bill</span>
                </button>
                <button type="button" data-rev-note="${idx}" title="Ghi chú bổ sung / Đổi trạng thái hủy" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/90 border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary font-label text-[12px] transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit_note</span>
                  <span>${isCancelled ? 'Sửa / Mở lại' : 'Ghi chú / Hủy'}</span>
                </button>
              </div>
            </td>
          </tr>`;
        })
        .join('');

      this.tbody.querySelectorAll('[data-rev-print]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const b = rows[Number(btn.getAttribute('data-rev-print'))];
          if (b) BillPrinter.print(b, this.siteData.info);
        });
      });

      this.tbody.querySelectorAll('[data-rev-note]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const b = rows[Number(btn.getAttribute('data-rev-note'))];
          if (b) this.openInvoiceModal(b);
        });
      });
    }

    openInvoiceModal(booking) {
      if (!this.invModalEl) return;
      this.editingBooking = booking;
      const Store = window.NatifBookingsStore;
      if (this.rimTitleEl) this.rimTitleEl.textContent = `Hóa đơn ${booking.id} — ${booking.unitCode}`;
      if (this.rimSubEl) {
        this.rimSubEl.textContent = `Khách: ${booking.guestName || 'Khách lẻ'} • ${Store.formatVnd(booking.totalAmount)} (Dữ liệu luôn được lưu trữ)`;
      }
      if (this.rimStatusEl) this.rimStatusEl.value = booking.status === 'cancelled' ? 'cancelled' : 'paid';
      if (this.rimNoteEl) this.rimNoteEl.value = booking.adminNote || '';
      this.invModalEl.classList.remove('hidden');
      this.rimNoteEl?.focus();
    }

    closeInvoiceModal() {
      this.editingBooking = null;
      this.invModalEl?.classList.add('hidden');
    }

    exportCsv() {
      const rows = this.filteredBookings;
      const { showToast } = window.NatifAdminUtils;
      if (!rows.length) {
        showToast('Không có dữ liệu để xuất CSV.', 'err');
        return;
      }

      const headers = [
        'Ma HD',
        'Phong',
        'Loai',
        'Khach hang',
        'SDT',
        'Check-in',
        'Check-out',
        'Hinh thuc',
        'So luong',
        'Tien phong',
        'Phu phi',
        'Giam gia',
        'Tong doanh thu',
        'Thanh toan',
        'Trang thai',
        'Ghi chu',
        'Ghi chu bo sung'
      ];
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csvLines = [
        headers.map(esc).join(','),
        ...rows.map((b) =>
          [
            b.id,
            b.unitCode,
            b.roomType,
            b.guestName,
            b.guestPhone,
            b.checkIn,
            b.checkOut,
            b.rentType === 'month' ? 'Thang' : 'Dem',
            b.quantity,
            b.roomTotal,
            b.extraFee,
            b.discount,
            b.totalAmount,
            b.paymentMethod,
            b.status === 'cancelled' ? 'Da huy' : 'Hop le',
            b.note,
            b.adminNote || ''
          ]
            .map(esc)
            .join(',')
        )
      ];

      const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `natif-doanh-thu-${isoDate(new Date())}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Đã xuất ${rows.length} hóa đơn ra file CSV!`, 'ok');
    }

    bindEvents() {
      this.mainEl.querySelectorAll('[data-rev-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const preset = btn.getAttribute('data-rev-preset') || 'all';
          const range = getPresetRange(preset);
          this.state.preset = preset;
          this.state.rangeLabel = range.label;
          this.state.filters.from = range.from;
          this.state.filters.to = range.to;
          this.render();
        });
      });

      this.fromEl?.addEventListener('change', () => {
        this.state.preset = 'custom';
        this.state.rangeLabel = 'Khoảng ngày tùy chọn';
        this.state.filters.from = this.fromEl.value;
        this.render();
      });
      this.toEl?.addEventListener('change', () => {
        this.state.preset = 'custom';
        this.state.rangeLabel = 'Khoảng ngày tùy chọn';
        this.state.filters.to = this.toEl.value;
        this.render();
      });
      this.guestEl?.addEventListener('input', () => {
        this.state.filters.guest = this.guestEl.value;
        this.render();
      });
      this.minEl?.addEventListener('input', () => {
        this.state.filters.minAmount = this.minEl.value;
        this.render();
      });
      this.maxEl?.addEventListener('input', () => {
        this.state.filters.maxAmount = this.maxEl.value;
        this.render();
      });
      this.typeEl?.addEventListener('change', () => {
        this.state.filters.roomType = this.typeEl.value;
        this.render();
      });
      this.paymentEl?.addEventListener('change', () => {
        this.state.filters.payment = this.paymentEl.value;
        this.render();
      });
      this.statusEl?.addEventListener('change', () => {
        this.state.filters.status = this.statusEl.value;
        this.render();
      });

      this.mainEl.querySelectorAll('[data-rev-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-rev-sort');
          if (this.state.sortKey === key) {
            this.state.sortDir = this.state.sortDir === 'asc' ? 'desc' : 'asc';
          } else {
            this.state.sortKey = key;
            this.state.sortDir = 'desc';
          }
          this.render();
        });
      });

      this.resetBtnEl?.addEventListener('click', () => {
        this.state.preset = 'all';
        this.state.rangeLabel = 'Toàn bộ lịch sử';
        this.state.filters = { from: '', to: '', guest: '', minAmount: '', maxAmount: '', roomType: 'all', payment: 'all', status: 'all' };
        this.render();
      });

      document.getElementById('btn-rev-refresh')?.addEventListener('click', () => this.loadData());
      document.getElementById('btn-rev-export-csv')?.addEventListener('click', () => this.exportCsv());

      document.getElementById('rim-close')?.addEventListener('click', () => this.closeInvoiceModal());
      document.getElementById('rim-cancel')?.addEventListener('click', () => this.closeInvoiceModal());
      this.invModalEl?.addEventListener('click', (e) => {
        if (e.target === this.invModalEl) this.closeInvoiceModal();
      });

      this.invFormEl?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!this.editingBooking) return;
        const { showToast } = window.NatifAdminUtils;
        const Store = window.NatifBookingsStore;

        const nextStatus = this.rimStatusEl?.value === 'cancelled' ? 'cancelled' : 'paid';
        const adminNote = (this.rimNoteEl?.value || '').trim();
        if (nextStatus === 'cancelled' && !adminNote) {
          showToast('Vui lòng nhập lý do hủy hóa đơn vào ô Ghi chú bổ sung.', 'err');
          this.rimNoteEl?.focus();
          return;
        }

        this.editingBooking.status = nextStatus;
        this.editingBooking.adminNote = adminNote;
        this.editingBooking.updatedAt = new Date().toISOString();

        await Store.saveBooking(this.editingBooking);
        const label = nextStatus === 'cancelled' ? 'đã chuyển sang ĐÃ HỦY' : 'đã lưu ghi chú';
        const id = this.editingBooking.id;
        this.closeInvoiceModal();
        this.render();
        showToast(`Hóa đơn ${id} ${label} (vẫn lưu trữ đầy đủ trên máy & Firebase).`, 'ok');
      });
    }
  }

  window.NatifRevenueAdminModules = window.NatifRevenueAdminModules || {};
  window.NatifRevenueAdminModules.RevenuePanelManager = RevenuePanelManager;
})();
