/**
 * Admin Rooms Sub-Module: Room Board Manager (List / Grid, Sort & Filter)
 * (js/admin/panels/rooms/room-board.js)
 */
(function () {
  'use strict';

  const VIEW_MODE_KEY = 'natif_rooms_view_mode';

  class RoomBoardManager {
    constructor(mainEl, siteData, callbacks = {}) {
      this.mainEl = mainEl;
      this.siteData = siteData;
      this.units = Array.isArray(siteData.units) ? siteData.units : [];
      this.onUpdate = callbacks.onUpdate;
      this.onEditUnit = callbacks.onEditUnit;
      this.onOpenCheckout = callbacks.onOpenCheckout;

      this.state = {
        viewMode: this.getSavedViewMode(),
        sortKey: '',
        sortDir: 'asc',
        filters: { code: '', floor: 'all', type: 'all', guest: '', rent: 'all', status: 'all' }
      };
    }

    getSavedViewMode() {
      try {
        const v = localStorage.getItem(VIEW_MODE_KEY);
        if (v === 'grid' || v === 'list') return v;
      } catch (_) {}
      return 'list';
    }

    saveViewMode(mode) {
      try {
        localStorage.setItem(VIEW_MODE_KEY, mode);
      } catch (_) {}
    }

    init() {
      const { BookingSyncService } = window.NatifBookingService;
      this.units.forEach((u) => {
        u.status = BookingSyncService.normalizeRoomStatus(u.status);
      });

      this.cacheElements();
      this.bindToolbarEvents();
      this.render();
    }

    cacheElements() {
      this.tbody = document.getElementById('units-tbody');
      this.gridEl = document.getElementById('units-grid');
      this.listViewEl = document.getElementById('rooms-list-view');
      this.gridViewEl = document.getElementById('rooms-grid-view');
      this.gridToolbarEl = document.getElementById('rooms-grid-toolbar');
      this.pillsEl = document.getElementById('rooms-status-pills');
      this.countBadgeEl = document.getElementById('rooms-filter-count');
      this.resetBtnEl = document.getElementById('btn-rooms-reset-filters');
      this.btnListEl = document.getElementById('btn-rooms-view-list');
      this.btnGridEl = document.getElementById('btn-rooms-view-grid');

      this.filterCodeEl = document.getElementById('room-filter-code');
      this.filterFloorEl = document.getElementById('room-filter-floor');
      this.filterTypeEl = document.getElementById('room-filter-type');
      this.filterGuestEl = document.getElementById('room-filter-guest');
      this.filterRentEl = document.getElementById('room-filter-rent');
      this.filterStatusEl = document.getElementById('room-filter-status');

      this.gridSearchEl = document.getElementById('rooms-grid-search');
      this.gridFloorEl = document.getElementById('rooms-grid-floor');
      this.gridTypeEl = document.getElementById('rooms-grid-type');
      this.gridSortEl = document.getElementById('rooms-grid-sort');
    }

    hasActiveFilters() {
      const f = this.state.filters;
      return Boolean(
        f.code || f.floor !== 'all' || f.type !== 'all' || f.guest || f.rent !== 'all' || f.status !== 'all' || this.state.sortKey
      );
    }

    checkoutUnit(idx) {
      const u = this.units[idx];
      if (!u) return;
      const { BookingSyncService } = window.NatifBookingService;
      const { showToast } = window.NatifAdminUtils;
      BookingSyncService.checkoutUnit(this.siteData, u);
      if (typeof this.onUpdate === 'function') this.onUpdate();
      this.render();
      showToast(`Đã trả phòng ${u.code} (Còn trống) — bấm Lưu & Cập nhật web để đồng bộ.`, 'ok');
    }

    syncControlValues() {
      const f = this.state.filters;
      if (this.filterCodeEl && this.filterCodeEl.value !== f.code) this.filterCodeEl.value = f.code;
      if (this.filterFloorEl) this.filterFloorEl.value = f.floor;
      if (this.filterTypeEl) this.filterTypeEl.value = f.type;
      if (this.filterGuestEl && this.filterGuestEl.value !== f.guest) this.filterGuestEl.value = f.guest;
      if (this.filterRentEl) this.filterRentEl.value = f.rent;
      if (this.filterStatusEl) this.filterStatusEl.value = f.status;

      if (this.gridFloorEl) this.gridFloorEl.value = f.floor;
      if (this.gridTypeEl) this.gridTypeEl.value = f.type;
      if (this.gridSortEl) {
        const sortVal = this.state.sortKey ? `${this.state.sortKey}:${this.state.sortDir}` : 'default';
        this.gridSortEl.value = Array.from(this.gridSortEl.options).some((o) => o.value === sortVal) ? sortVal : 'default';
      }

      this.resetBtnEl?.classList.toggle('hidden', !this.hasActiveFilters());

      this.mainEl.querySelectorAll('[data-room-sort]').forEach((btn) => {
        const key = btn.getAttribute('data-room-sort');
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

    syncViewModeUI() {
      const isGrid = this.state.viewMode === 'grid';
      this.listViewEl?.classList.toggle('hidden', isGrid);
      this.gridViewEl?.classList.toggle('hidden', !isGrid);
      this.gridToolbarEl?.classList.toggle('hidden', !isGrid);

      const activeCls =
        'inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm transition-colors';
      const inactiveCls =
        'inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm transition-colors';
      if (this.btnListEl) this.btnListEl.className = isGrid ? inactiveCls : activeCls;
      if (this.btnGridEl) this.btnGridEl.className = isGrid ? activeCls : inactiveCls;
    }

    getFilteredAndSorted() {
      const { BookingSyncService } = window.NatifBookingService;
      const f = this.state.filters;
      const codeQ = f.code.trim().toLowerCase();
      const guestQ = f.guest.trim().toLowerCase();
      const gridQ = this.state.viewMode === 'grid' ? (this.gridSearchEl?.value || '').trim().toLowerCase() : '';

      const list = this.units
        .map((unit, idx) => ({ unit, idx }))
        .filter(({ unit }) => {
          if (codeQ && !String(unit.code || '').toLowerCase().includes(codeQ)) return false;
          if (f.floor !== 'all' && String(unit.floor) !== f.floor) return false;
          if (f.type !== 'all' && unit.type !== f.type) return false;
          if (f.rent !== 'all' && (unit.rentType || '') !== f.rent) return false;
          if (f.status !== 'all' && BookingSyncService.normalizeRoomStatus(unit.status) !== f.status) return false;

          const hay = [unit.code, unit.guestName, unit.guestPhone, unit.note].filter(Boolean).join(' ').toLowerCase();
          if (guestQ && !hay.includes(guestQ)) return false;
          if (gridQ && !hay.includes(gridQ)) return false;
          return true;
        });

      if (this.state.sortKey) {
        const dir = this.state.sortDir === 'desc' ? -1 : 1;
        list.sort((a, b) => {
          const ua = a.unit;
          const ub = b.unit;
          let cmp = 0;
          switch (this.state.sortKey) {
            case 'code':
              cmp = String(ua.code || '').localeCompare(String(ub.code || ''), 'vi', { numeric: true });
              break;
            case 'floor':
              cmp = Number(ua.floor || 0) - Number(ub.floor || 0);
              break;
            case 'type':
              cmp = String(ua.type || '').localeCompare(String(ub.type || ''));
              break;
            case 'guest':
              cmp = (ua.guestName || ua.note || '').toLowerCase().localeCompare((ub.guestName || ub.note || '').toLowerCase(), 'vi');
              break;
            case 'checkOut':
              cmp = (ua.checkOut || ua.checkIn || '9999-12-31').localeCompare(ub.checkOut || ub.checkIn || '9999-12-31');
              break;
            case 'status':
              cmp =
                (BookingSyncService.getRoomStatusMeta(ua.status).order || 99) -
                (BookingSyncService.getRoomStatusMeta(ub.status).order || 99);
              break;
            default:
              cmp = a.idx - b.idx;
          }
          return cmp !== 0 ? cmp * dir : a.idx - b.idx;
        });
      }

      return list;
    }

    renderStatusPills() {
      if (!this.pillsEl) return;
      const { ROOM_STATUS_META, BookingSyncService } = window.NatifBookingService;
      const counts = { all: this.units.length, avail: 0, booked: 0, occupied: 0, maintenance: 0 };
      this.units.forEach((u) => {
        const st = BookingSyncService.normalizeRoomStatus(u.status);
        counts[st] = (counts[st] || 0) + 1;
      });

      const items = [
        { id: 'all', label: `Tất cả (${counts.all})` },
        { id: 'avail', label: `Còn trống (${counts.avail})` },
        { id: 'booked', label: `Đã đặt cọc (${counts.booked})` },
        { id: 'occupied', label: `Đang ở (${counts.occupied})` },
        { id: 'maintenance', label: `Bảo trì (${counts.maintenance})` }
      ];

      this.pillsEl.innerHTML = items
        .map((it) => {
          const active = this.state.filters.status === it.id;
          const meta = ROOM_STATUS_META[it.id];
          let cls = '';
          let dot = '';
          if (meta) {
            cls = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-label-sm transition-colors ${active ? meta.pillActiveCls : meta.pillIdleCls}`;
            dot = `<span class="w-2 h-2 rounded-full ${active ? 'bg-white' : meta.dotCls}" aria-hidden="true"></span>`;
          } else {
            cls = active
              ? 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-primary bg-light-primary text-light-on-primary font-label text-label-sm transition-colors'
              : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-sm transition-colors';
          }
          return `<button type="button" data-pill-status="${it.id}" class="${cls}">${dot}<span>${it.label}</span></button>`;
        })
        .join('');

      this.pillsEl.querySelectorAll('[data-pill-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.filters.status = btn.getAttribute('data-pill-status') || 'all';
          this.render();
        });
      });
    }

    statusSelectHtml(idx, status) {
      const { BookingSyncService } = window.NatifBookingService;
      const meta = BookingSyncService.getRoomStatusMeta(status);
      return `
        <select data-unit-status="${idx}" class="px-2.5 py-1.5 rounded-md border font-label text-label-sm ${meta.selectCls} focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
          <option value="avail" ${status === 'avail' ? 'selected' : ''}>Còn trống</option>
          <option value="booked" ${status === 'booked' ? 'selected' : ''}>Đã đặt cọc</option>
          <option value="occupied" ${status === 'occupied' ? 'selected' : ''}>Đang ở</option>
          <option value="maintenance" ${status === 'maintenance' ? 'selected' : ''}>Bảo trì</option>
        </select>`;
    }

    renderListView(rows) {
      if (!this.tbody) return;
      if (rows.length === 0) {
        this.tbody.innerHTML =
          '<tr><td colspan="7" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Không tìm thấy phòng phù hợp bộ lọc.</td></tr>';
        return;
      }

      const { escapeHtml } = window.NatifAdminUtils;
      const { BookingSyncService } = window.NatifBookingService;

      this.tbody.innerHTML = rows
        .map(({ unit: u, idx }) => {
          const st = BookingSyncService.normalizeRoomStatus(u.status);
          const meta = BookingSyncService.getRoomStatusMeta(st);
          const specLabel = u.type === '2br' ? '2PN • 50m²' : '1PN • 30m²';
          const datesStr =
            u.checkIn || u.checkOut
              ? `${BookingSyncService.formatDateShort(u.checkIn) || '—'} → ${BookingSyncService.formatDateShort(u.checkOut) || '—'}`
              : '<span class="text-light-on-surface-variant/60">Chưa đặt lịch</span>';

          const guestHeader =
            u.guestName || u.guestPhone
              ? `<div class="flex flex-wrap items-center gap-2 mb-1">
                   ${u.guestName ? `<span class="font-title text-label-lg text-light-on-surface">${escapeHtml(u.guestName)}</span>` : ''}
                   ${u.guestPhone ? `<a href="tel:${escapeHtml(u.guestPhone.replace(/\s+/g, ''))}" class="font-mono text-[12px] text-light-primary hover:underline">${escapeHtml(u.guestPhone)}</a>` : ''}
                 </div>`
              : '';

          return `
          <tr class="${meta.rowCls} transition-colors">
            <td class="px-4 py-3 font-mono text-mono-md text-light-primary font-semibold tabular-nums">${escapeHtml(u.code)}</td>
            <td class="px-4 py-3 font-body text-body-md text-light-on-surface-variant">Tầng ${escapeHtml(String(u.floor))}</td>
            <td class="px-4 py-3 font-body text-body-md text-light-on-surface">${specLabel}</td>
            <td class="px-4 py-3 whitespace-normal min-w-[220px]">
              ${guestHeader}
              <input type="text" data-unit-note="${idx}" value="${escapeHtml(u.note || '')}" placeholder="Ghi chú nhanh..." class="w-full px-2.5 py-1 rounded-md bg-white/85 border border-light-outline-variant/80 text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none">
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-col gap-1">
                <span class="font-mono text-[12px] text-light-on-surface tabular-nums">${datesStr}</span>
                <div>${BookingSyncService.rentBadgeHtml(u.rentType)}</div>
              </div>
            </td>
            <td class="px-4 py-3">${this.statusSelectHtml(idx, st)}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <button type="button" data-unit-edit="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-sm transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit_calendar</span>
                  <span>${st === 'avail' ? 'Đặt phòng' : 'Chi tiết'}</span>
                </button>
                ${
                  st !== 'avail'
                    ? `<button type="button" data-unit-checkout="${idx}" title="Trả phòng (Reset về Còn trống)" class="inline-flex items-center justify-center p-1.5 rounded-md bg-white/85 border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
                      </button>`
                    : ''
                }
              </div>
            </td>
          </tr>`;
        })
        .join('');

      this.bindRowEvents(this.tbody);
    }

    renderGridView(rows) {
      if (!this.gridEl) return;
      if (rows.length === 0) {
        this.gridEl.innerHTML =
          '<div class="col-span-full py-10 text-center font-body text-body-md text-light-on-surface-variant">Không tìm thấy phòng phù hợp bộ lọc.</div>';
        return;
      }

      const { escapeHtml } = window.NatifAdminUtils;
      const { BookingSyncService } = window.NatifBookingService;

      this.gridEl.innerHTML = rows
        .map(({ unit: u, idx }) => {
          const st = BookingSyncService.normalizeRoomStatus(u.status);
          const meta = BookingSyncService.getRoomStatusMeta(st);
          const specLabel = u.type === '2br' ? '2PN • 50m²' : '1PN • 30m²';
          const hasDates = Boolean(u.checkIn || u.checkOut);
          const datesStr = `${BookingSyncService.formatDateShort(u.checkIn) || '—'} → ${BookingSyncService.formatDateShort(u.checkOut) || '—'}`;

          return `
          <article class="rounded-lg border ${meta.cardCls} p-4 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md transition-shadow">
            <div class="flex flex-col gap-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-title-lg text-light-primary font-bold tabular-nums">${escapeHtml(u.code)}</span>
                    ${BookingSyncService.rentBadgeHtml(u.rentType)}
                  </div>
                  <span class="font-label text-label-sm text-light-on-surface-variant">Tầng ${escapeHtml(String(u.floor))} • ${specLabel}</span>
                </div>
                <span class="px-2.5 py-0.5 rounded-full font-label text-[11px] shrink-0 ${meta.badgeCls}">${meta.label}</span>
              </div>

              <div class="p-2.5 rounded-md bg-white/75 border border-white/80 flex flex-col gap-1 min-h-[72px]">
                ${
                  u.guestName || u.guestPhone
                    ? `<div class="flex items-center justify-between gap-2">
                        <span class="font-title text-label-lg text-light-on-surface truncate">${escapeHtml(u.guestName || 'Khách đặt phòng')}</span>
                        ${u.guestPhone ? `<a href="tel:${escapeHtml(u.guestPhone.replace(/\s+/g, ''))}" class="font-mono text-[11px] text-light-primary hover:underline shrink-0">${escapeHtml(u.guestPhone)}</a>` : ''}
                      </div>`
                    : ''
                }
                ${
                  hasDates
                    ? `<div class="flex items-center gap-1 font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">calendar_month</span>
                        <span>${datesStr}</span>
                      </div>`
                    : ''
                }
                <p class="font-body text-[12px] text-light-on-surface-variant line-clamp-2">${escapeHtml(u.note || 'Chưa có ghi chú')}</p>
              </div>
            </div>

            <div class="pt-2 border-t border-black/10 flex items-center justify-between gap-2">
              ${this.statusSelectHtml(idx, st)}
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-unit-edit="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[12px] transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit_calendar</span>
                  <span>${st === 'avail' ? 'Đặt' : 'Sửa'}</span>
                </button>
                ${
                  st !== 'avail'
                    ? `<button type="button" data-unit-checkout="${idx}" title="Trả phòng (Reset trống)" class="inline-flex items-center justify-center p-1.5 rounded-md bg-white/85 border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors">
                        <span class="material-symbols-outlined text-[15px]" aria-hidden="true">logout</span>
                      </button>`
                    : ''
                }
              </div>
            </div>
          </article>`;
        })
        .join('');

      this.bindRowEvents(this.gridEl);
    }

    bindRowEvents(container) {
      const { BookingSyncService } = window.NatifBookingService;

      container.querySelectorAll('[data-unit-note]').forEach((input) => {
        input.addEventListener('input', () => {
          const i = Number(input.getAttribute('data-unit-note'));
          if (this.units[i]) this.units[i].note = input.value;
        });
      });

      container.querySelectorAll('[data-unit-status]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const i = Number(sel.getAttribute('data-unit-status'));
          if (this.units[i]) {
            if (sel.value === 'avail') {
              BookingSyncService.checkoutUnit(this.siteData, this.units[i]);
            } else {
              this.units[i].status = sel.value;
              BookingSyncService.syncUnitToInquiry(this.siteData, this.units[i], false);
            }
            if (typeof this.onUpdate === 'function') this.onUpdate();
            this.render();
          }
        });
      });

      container.querySelectorAll('[data-unit-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onEditUnit === 'function') this.onEditUnit(Number(btn.getAttribute('data-unit-edit')));
        });
      });

      container.querySelectorAll('[data-unit-checkout]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-unit-checkout'));
          if (typeof this.onOpenCheckout === 'function') this.onOpenCheckout(idx);
          else this.checkoutUnit(idx);
        });
      });
    }

    bindToolbarEvents() {
      this.btnListEl?.addEventListener('click', () => {
        this.state.viewMode = 'list';
        this.saveViewMode('list');
        this.render();
      });
      this.btnGridEl?.addEventListener('click', () => {
        this.state.viewMode = 'grid';
        this.saveViewMode('grid');
        this.render();
      });

      this.mainEl.querySelectorAll('[data-room-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-room-sort');
          if (this.state.sortKey === key) {
            if (this.state.sortDir === 'asc') this.state.sortDir = 'desc';
            else {
              this.state.sortKey = '';
              this.state.sortDir = 'asc';
            }
          } else {
            this.state.sortKey = key;
            this.state.sortDir = 'asc';
          }
          this.render();
        });
      });

      this.filterCodeEl?.addEventListener('input', () => {
        this.state.filters.code = this.filterCodeEl.value;
        this.render();
      });
      this.filterFloorEl?.addEventListener('change', () => {
        this.state.filters.floor = this.filterFloorEl.value;
        this.render();
      });
      this.filterTypeEl?.addEventListener('change', () => {
        this.state.filters.type = this.filterTypeEl.value;
        this.render();
      });
      this.filterGuestEl?.addEventListener('input', () => {
        this.state.filters.guest = this.filterGuestEl.value;
        this.render();
      });
      this.filterRentEl?.addEventListener('change', () => {
        this.state.filters.rent = this.filterRentEl.value;
        this.render();
      });
      this.filterStatusEl?.addEventListener('change', () => {
        this.state.filters.status = this.filterStatusEl.value;
        this.render();
      });

      this.gridSearchEl?.addEventListener('input', () => this.render());
      this.gridFloorEl?.addEventListener('change', () => {
        this.state.filters.floor = this.gridFloorEl.value;
        this.render();
      });
      this.gridTypeEl?.addEventListener('change', () => {
        this.state.filters.type = this.gridTypeEl.value;
        this.render();
      });
      this.gridSortEl?.addEventListener('change', () => {
        const val = this.gridSortEl.value;
        if (val === 'default') {
          this.state.sortKey = '';
          this.state.sortDir = 'asc';
        } else {
          const [k, d] = val.split(':');
          this.state.sortKey = k || '';
          this.state.sortDir = d === 'desc' ? 'desc' : 'asc';
        }
        this.render();
      });

      this.resetBtnEl?.addEventListener('click', () => {
        this.state.sortKey = '';
        this.state.sortDir = 'asc';
        this.state.filters = { code: '', floor: 'all', type: 'all', guest: '', rent: 'all', status: 'all' };
        if (this.gridSearchEl) this.gridSearchEl.value = '';
        this.render();
      });
    }

    render() {
      this.syncViewModeUI();
      this.syncControlValues();
      this.renderStatusPills();

      const rows = this.getFilteredAndSorted();
      if (this.countBadgeEl) this.countBadgeEl.textContent = `${rows.length} / ${this.units.length} phòng`;

      if (this.state.viewMode === 'grid') this.renderGridView(rows);
      else this.renderListView(rows);
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomBoardManager = RoomBoardManager;
})();
