/**
 * Admin Inquiries Sub-Module: Inquiries Table, Filter Pills & Room Sync Actions
 * (js/admin/panels/inquiries/inquiry-table.js)
 */
(function () {
  'use strict';

  class InquiryTableManager {
    constructor(siteData, callbacks = {}) {
      this.siteData = siteData;
      this.list = Array.isArray(siteData.inquiries) ? siteData.inquiries : [];
      this.units = Array.isArray(siteData.units) ? siteData.units : [];
      this.onUpdate = callbacks.onUpdate;
      this.onOpenModal = callbacks.onOpenModal;

      this.state = {
        statusFilter: 'all',
        search: ''
      };
    }

    init() {
      this.tbody = document.getElementById('inquiries-tbody');
      this.pillsEl = document.getElementById('inq-status-pills');
      this.countBadgeEl = document.getElementById('inq-count-badge');
      this.searchEl = document.getElementById('inq-search-input');

      document.getElementById('btn-add-inquiry')?.addEventListener('click', () => {
        if (typeof this.onOpenModal === 'function') this.onOpenModal(-1, null);
      });

      this.searchEl?.addEventListener('input', () => {
        this.state.search = this.searchEl.value;
        this.render();
      });

      this.render();
    }

    renderPills() {
      if (!this.pillsEl) return;
      const { INQUIRY_STATUS_META } = window.NatifBookingService;
      const counts = { all: this.list.length, new: 0, confirmed: 0, checked_in: 0, completed: 0, cancelled: 0 };

      this.list.forEach((inq) => {
        const st = INQUIRY_STATUS_META[inq.status] ? inq.status : 'new';
        counts[st] += 1;
      });

      const items = [
        { id: 'all', label: `Tất cả (${counts.all})` },
        { id: 'new', label: `Chờ xử lý (${counts.new})` },
        { id: 'confirmed', label: `Đã giữ phòng (${counts.confirmed})` },
        { id: 'checked_in', label: `Đã nhận phòng (${counts.checked_in})` },
        { id: 'completed', label: `Đã trả phòng (${counts.completed})` },
        { id: 'cancelled', label: `Đã hủy (${counts.cancelled})` }
      ];

      this.pillsEl.innerHTML = items
        .map((it) => {
          const active = this.state.statusFilter === it.id;
          const cls = active
            ? 'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors'
            : 'px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-sm transition-colors';
          return `<button type="button" data-inq-pill="${it.id}" class="${cls}">${it.label}</button>`;
        })
        .join('');

      this.pillsEl.querySelectorAll('[data-inq-pill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.statusFilter = btn.getAttribute('data-inq-pill') || 'all';
          this.render();
        });
      });
    }

    render() {
      this.renderPills();
      if (!this.tbody) return;

      const { escapeHtml } = window.NatifAdminUtils;
      const { INQUIRY_STATUS_META, BookingSyncService } = window.NatifBookingService;

      const q = this.state.search.trim().toLowerCase();
      const rows = this.list
        .map((inq, idx) => ({ inq, idx }))
        .filter(({ inq }) => {
          const st = INQUIRY_STATUS_META[inq.status] ? inq.status : 'new';
          if (this.state.statusFilter !== 'all' && st !== this.state.statusFilter) return false;
          if (q) {
            const hay = [inq.name, inq.phone, inq.unitCode, inq.channel, inq.note].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

      if (this.countBadgeEl) this.countBadgeEl.textContent = `${rows.length} / ${this.list.length} đơn`;

      if (rows.length === 0) {
        this.tbody.innerHTML =
          '<tr><td colspan="6" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Chưa có yêu cầu đặt phòng phù hợp.</td></tr>';
        return;
      }

      this.tbody.innerHTML = rows
        .map(({ inq, idx }) => {
          const st = INQUIRY_STATUS_META[inq.status] ? inq.status : 'new';
          const meta = BookingSyncService.getInquiryStatusMeta(st);
          const roomLabel = inq.roomType === '2br' ? '2PN (50m²)' : '1PN (30m²)';
          const channelLbl = inq.channel || 'Web';
          const rentLbl = inq.rentType === 'month' ? 'Theo tháng' : inq.rentType === 'night' ? 'Theo đêm' : '';
          const datesStr =
            inq.checkin || inq.checkout
              ? `${BookingSyncService.formatDateShort(inq.checkin) || '—'}${inq.checkout ? ' → ' + BookingSyncService.formatDateShort(inq.checkout) : ''}`
              : '—';

          const unitBadge = inq.unitCode
            ? `<a href="#rooms" title="Xem trên sơ đồ phòng" class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-surface-variant text-light-primary font-mono text-[12px] font-semibold hover:underline">${escapeHtml(inq.unitCode)}</a>`
            : '<span class="font-label text-[11px] text-light-on-surface-variant/70">Chưa gán phòng</span>';

          let primaryAction = '';
          if (st === 'new') {
            primaryAction = `<button type="button" data-confirm-inq="${idx}" class="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-[12px] hover:bg-light-primary-container whitespace-nowrap">Gán phòng &amp; Giữ</button>`;
          } else if (st === 'confirmed') {
            primaryAction = `<button type="button" data-checkin-inq="${idx}" class="px-3 py-1.5 rounded-md bg-emerald-700 text-white font-label text-[12px] hover:bg-emerald-800 whitespace-nowrap">Nhận phòng</button>`;
          }

          return `
          <tr class="hover:bg-light-surface-container-low/40 transition-colors align-top">
            <td class="px-4 py-3.5 whitespace-nowrap">
              <div class="flex flex-col gap-1">
                <span class="font-title text-title-md text-light-on-surface">${escapeHtml(inq.name || '—')}</span>
                <span class="self-start px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant/60 font-label text-[11px] text-light-on-surface-variant">${escapeHtml(channelLbl)}</span>
              </div>
            </td>
            <td class="px-4 py-3.5 whitespace-nowrap">
              <a href="tel:${escapeHtml(String(inq.phone || '').replace(/\s+/g, ''))}" class="font-mono text-mono-md text-light-primary hover:underline tabular-nums">${escapeHtml(inq.phone || '—')}</a>
            </td>
            <td class="px-4 py-3.5 whitespace-nowrap">
              <div class="flex flex-col gap-1">
                <div>${unitBadge}</div>
                <span class="font-body text-[12px] text-light-on-surface-variant">${roomLabel}${rentLbl ? ' • ' + rentLbl : ''}</span>
              </div>
            </td>
            <td class="px-4 py-3.5 whitespace-nowrap font-mono text-[12px] text-light-on-surface tabular-nums">${datesStr}</td>
            <td class="px-4 py-3.5 font-body text-[13px] text-light-on-surface-variant min-w-[180px] max-w-[260px] whitespace-normal break-words">${escapeHtml(inq.note || '—')}</td>
            <td class="px-4 py-3.5 whitespace-nowrap">
              <div class="flex flex-col gap-2">
                <span class="self-start inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-[11px] ${meta.badgeCls}">${meta.label}</span>
                <div class="flex items-center gap-1.5">
                  ${primaryAction}
                  <button type="button" data-edit-inq="${idx}" title="Sửa đơn / Gán phòng" class="p-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary">
                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                  </button>
                  <button type="button" data-delete-inq="${idx}" title="Xóa đơn" class="p-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-error hover:bg-light-error hover:text-white">
                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                  </button>
                </div>
              </div>
            </td>
          </tr>`;
        })
        .join('');

      this.bindRowEvents();
    }

    bindRowEvents() {
      const { persist } = window.NatifAdminUtils;
      const { BookingSyncService } = window.NatifBookingService;

      this.tbody.querySelectorAll('[data-confirm-inq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onOpenModal === 'function') {
            this.onOpenModal(Number(btn.getAttribute('data-confirm-inq')), 'confirmed');
          }
        });
      });

      this.tbody.querySelectorAll('[data-checkin-inq]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-checkin-inq'));
          const inq = this.list[i];
          if (!inq) return;
          if (!inq.unitCode) {
            if (typeof this.onOpenModal === 'function') this.onOpenModal(i, 'checked_in');
            return;
          }
          inq.status = 'checked_in';
          const syncedCode = BookingSyncService.syncInquiryToUnits(this.siteData, inq);
          this.render();
          if (typeof this.onUpdate === 'function') this.onUpdate();
          await persist(
            this.siteData,
            syncedCode ? `Đã check-in khách & đồng bộ phòng ${syncedCode} (Đang ở)!` : 'Đã cập nhật trạng thái Nhận phòng!'
          );
        });
      });

      this.tbody.querySelectorAll('[data-edit-inq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onOpenModal === 'function') {
            this.onOpenModal(Number(btn.getAttribute('data-edit-inq')), null);
          }
        });
      });

      this.tbody.querySelectorAll('[data-delete-inq]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-delete-inq'));
          const removed = this.list[i];
          if (!removed) return;
          if (removed.unitCode) {
            const linkedUnit = this.units.find((u) => u.code === removed.unitCode && u.inquiryId === removed.id);
            if (linkedUnit && BookingSyncService.normalizeRoomStatus(linkedUnit.status) === 'booked') {
              BookingSyncService.releaseUnit(linkedUnit);
            }
          }
          this.list.splice(i, 1);
          this.render();
          if (typeof this.onUpdate === 'function') this.onUpdate();
          await persist(this.siteData, 'Đã xóa yêu cầu đặt phòng.');
        });
      });
    }
  }

  window.NatifInquiriesAdminModules = window.NatifInquiriesAdminModules || {};
  window.NatifInquiriesAdminModules.InquiryTableManager = InquiryTableManager;
})();
