/**
 * Admin Panel Controller: Rooms, Pricing & Booking Management (js/admin/panels/rooms.js)
 * Template: components/admin/panels/rooms.html
 *
 * Features:
 *  - Nightly & Monthly rate editor (1BR 30m² & 2BR 50m²)
 *  - 4-state room booking lifecycle: avail | booked | occupied | maintenance
 *  - Guest name, phone/Zalo, check-in/check-out dates, rent type & notes
 *  - In-header column sort & filter (List) + synchronized toolbar (Grid)
 *  - Persistent List / Grid layout switcher (`localStorage: natif_rooms_view_mode`)
 *  - Booking detail modal & 1-click Checkout / Reset to Available
 */
(function () {
  'use strict';

  const VIEW_MODE_KEY = 'natif_rooms_view_mode';

  const STATUS_META = {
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

  function normalizeStatus(raw) {
    const s = String(raw || '').toLowerCase();
    if (s === 'available' || s === 'avail') return 'avail';
    if (s === 'booked' || s === 'reserved') return 'booked';
    if (s === 'maintenance' || s === 'cleaning') return 'maintenance';
    return 'occupied';
  }

  function formatDateShort(iso) {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
  }

  function getSavedViewMode() {
    try {
      const v = localStorage.getItem(VIEW_MODE_KEY);
      if (v === 'grid' || v === 'list') return v;
    } catch (_) {}
    return 'list';
  }

  function saveViewMode(mode) {
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch (_) {}
  }

  let modalKeyHandler = null;

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { escapeHtml, loadPanelTemplate, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/rooms.html');

    if (modalKeyHandler) {
      document.removeEventListener('keydown', modalKeyHandler);
      modalKeyHandler = null;
    }

    // 1. Bind Nightly / Monthly Rates
    const apts = siteData.apartments || {};
    const bindRate = (id, key, field) => {
      const el = document.getElementById(id);
      if (!el || !apts[key]) return;
      el.value = apts[key][field] || '';
      el.addEventListener('input', () => {
        apts[key][field] = el.value.trim();
      });
    };

    bindRate('rate-1br-night', '1br', 'priceNight');
    bindRate('rate-1br-month', '1br', 'priceMonth');
    bindRate('rate-2br-night', '2br', 'priceNight');
    bindRate('rate-2br-month', '2br', 'priceMonth');

    const units = Array.isArray(siteData.units) ? siteData.units : [];
    units.forEach((u) => {
      u.status = normalizeStatus(u.status);
    });

    // 2. Panel State
    const state = {
      viewMode: getSavedViewMode(),
      sortKey: '',
      sortDir: 'asc',
      filters: {
        code: '',
        floor: 'all',
        type: 'all',
        guest: '',
        rent: 'all',
        status: 'all'
      },
      editingIdx: -1
    };

    // DOM References
    const tbody = document.getElementById('units-tbody');
    const gridEl = document.getElementById('units-grid');
    const listViewEl = document.getElementById('rooms-list-view');
    const gridViewEl = document.getElementById('rooms-grid-view');
    const gridToolbarEl = document.getElementById('rooms-grid-toolbar');
    const pillsEl = document.getElementById('rooms-status-pills');
    const countBadgeEl = document.getElementById('rooms-filter-count');
    const resetBtnEl = document.getElementById('btn-rooms-reset-filters');
    const btnListEl = document.getElementById('btn-rooms-view-list');
    const btnGridEl = document.getElementById('btn-rooms-view-grid');

    // List filters
    const filterCodeEl = document.getElementById('room-filter-code');
    const filterFloorEl = document.getElementById('room-filter-floor');
    const filterTypeEl = document.getElementById('room-filter-type');
    const filterGuestEl = document.getElementById('room-filter-guest');
    const filterRentEl = document.getElementById('room-filter-rent');
    const filterStatusEl = document.getElementById('room-filter-status');

    // Grid toolbar controls
    const gridSearchEl = document.getElementById('rooms-grid-search');
    const gridFloorEl = document.getElementById('rooms-grid-floor');
    const gridTypeEl = document.getElementById('rooms-grid-type');
    const gridSortEl = document.getElementById('rooms-grid-sort');

    // Modal controls
    const modalEl = document.getElementById('room-booking-modal');
    const modalFormEl = document.getElementById('room-booking-form');
    const rbmTitleEl = document.getElementById('rbm-title');
    const rbmSubEl = document.getElementById('rbm-subtitle');
    const rbmStatusEl = document.getElementById('rbm-status');
    const rbmRentEl = document.getElementById('rbm-rent-type');
    const rbmGuestEl = document.getElementById('rbm-guest-name');
    const rbmPhoneEl = document.getElementById('rbm-guest-phone');
    const rbmCheckInEl = document.getElementById('rbm-checkin');
    const rbmCheckOutEl = document.getElementById('rbm-checkout');
    const rbmNoteEl = document.getElementById('rbm-note');

    function hasActiveFilters() {
      const f = state.filters;
      return Boolean(
        f.code || f.floor !== 'all' || f.type !== 'all' || f.guest || f.rent !== 'all' || f.status !== 'all' || state.sortKey
      );
    }

    function syncControlValues() {
      const f = state.filters;
      if (filterCodeEl && filterCodeEl.value !== f.code) filterCodeEl.value = f.code;
      if (filterFloorEl) filterFloorEl.value = f.floor;
      if (filterTypeEl) filterTypeEl.value = f.type;
      if (filterGuestEl && filterGuestEl.value !== f.guest) filterGuestEl.value = f.guest;
      if (filterRentEl) filterRentEl.value = f.rent;
      if (filterStatusEl) filterStatusEl.value = f.status;

      if (gridFloorEl) gridFloorEl.value = f.floor;
      if (gridTypeEl) gridTypeEl.value = f.type;
      if (gridSortEl) {
        const sortVal = state.sortKey ? `${state.sortKey}:${state.sortDir}` : 'default';
        gridSortEl.value = Array.from(gridSortEl.options).some((o) => o.value === sortVal) ? sortVal : 'default';
      }

      resetBtnEl?.classList.toggle('hidden', !hasActiveFilters());

      // Update sort icons in table header
      mainEl.querySelectorAll('[data-room-sort]').forEach((btn) => {
        const key = btn.getAttribute('data-room-sort');
        const icon = btn.querySelector('[data-sort-icon]');
        if (!icon) return;
        if (state.sortKey === key) {
          icon.textContent = state.sortDir === 'asc' ? '↑' : '↓';
          icon.classList.remove('opacity-40');
          icon.classList.add('text-light-primary', 'opacity-100');
        } else {
          icon.textContent = '↕';
          icon.classList.add('opacity-40');
          icon.classList.remove('text-light-primary', 'opacity-100');
        }
      });
    }

    function getFilteredAndSorted() {
      const f = state.filters;
      const codeQ = f.code.trim().toLowerCase();
      const guestQ = f.guest.trim().toLowerCase();
      const gridQ = state.viewMode === 'grid' ? (gridSearchEl?.value || '').trim().toLowerCase() : '';

      const list = units
        .map((unit, idx) => ({ unit, idx }))
        .filter(({ unit }) => {
          if (codeQ && !String(unit.code || '').toLowerCase().includes(codeQ)) return false;
          if (f.floor !== 'all' && String(unit.floor) !== f.floor) return false;
          if (f.type !== 'all' && unit.type !== f.type) return false;
          if (f.rent !== 'all' && (unit.rentType || '') !== f.rent) return false;
          if (f.status !== 'all' && normalizeStatus(unit.status) !== f.status) return false;

          const haystack = [unit.code, unit.guestName, unit.guestPhone, unit.note]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (guestQ && !haystack.includes(guestQ)) return false;
          if (gridQ && !haystack.includes(gridQ)) return false;
          return true;
        });

      if (state.sortKey) {
        const dir = state.sortDir === 'desc' ? -1 : 1;
        list.sort((a, b) => {
          const ua = a.unit;
          const ub = b.unit;
          let cmp = 0;
          switch (state.sortKey) {
            case 'code':
              cmp = String(ua.code || '').localeCompare(String(ub.code || ''), 'vi', { numeric: true });
              break;
            case 'floor':
              cmp = Number(ua.floor || 0) - Number(ub.floor || 0);
              break;
            case 'type':
              cmp = String(ua.type || '').localeCompare(String(ub.type || ''));
              break;
            case 'guest': {
              const ga = (ua.guestName || ua.note || '').toLowerCase();
              const gb = (ub.guestName || ub.note || '').toLowerCase();
              cmp = ga.localeCompare(gb, 'vi');
              break;
            }
            case 'checkOut': {
              const da = ua.checkOut || ua.checkIn || '9999-12-31';
              const db = ub.checkOut || ub.checkIn || '9999-12-31';
              cmp = da.localeCompare(db);
              break;
            }
            case 'status': {
              const oa = STATUS_META[normalizeStatus(ua.status)]?.order || 99;
              const ob = STATUS_META[normalizeStatus(ub.status)]?.order || 99;
              cmp = oa - ob;
              break;
            }
            default:
              cmp = a.idx - b.idx;
          }
          return cmp !== 0 ? cmp * dir : a.idx - b.idx;
        });
      }

      return list;
    }

    function renderStatusPills() {
      if (!pillsEl) return;
      const counts = { all: units.length, avail: 0, booked: 0, occupied: 0, maintenance: 0 };
      units.forEach((u) => {
        const st = normalizeStatus(u.status);
        counts[st] = (counts[st] || 0) + 1;
      });

      const items = [
        { id: 'all', label: `Tất cả (${counts.all})` },
        { id: 'avail', label: `Còn trống (${counts.avail})` },
        { id: 'booked', label: `Đã đặt cọc (${counts.booked})` },
        { id: 'occupied', label: `Đang ở (${counts.occupied})` },
        { id: 'maintenance', label: `Bảo trì (${counts.maintenance})` }
      ];

      pillsEl.innerHTML = items
        .map((it) => {
          const active = state.filters.status === it.id;
          const meta = STATUS_META[it.id];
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

      pillsEl.querySelectorAll('[data-pill-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.filters.status = btn.getAttribute('data-pill-status') || 'all';
          renderUnits();
        });
      });
    }

    function syncUnitToInquiry(u, isCheckout = false) {
      if (!u || !u.inquiryId || !Array.isArray(siteData.inquiries)) return;
      const linked = siteData.inquiries.find((inq) => inq && inq.id === u.inquiryId);
      if (!linked) return;
      if (isCheckout) {
        linked.status = 'completed';
        linked.updatedAt = new Date().toISOString();
        return;
      }
      if (u.guestName) linked.name = u.guestName;
      if (u.guestPhone) linked.phone = u.guestPhone;
      if (u.checkIn !== undefined) linked.checkin = u.checkIn;
      if (u.checkOut !== undefined) linked.checkout = u.checkOut;
      if (u.rentType !== undefined) linked.rentType = u.rentType;
      if (u.status === 'booked') linked.status = 'confirmed';
      else if (u.status === 'occupied') linked.status = 'checked_in';
      else if (u.status === 'avail') linked.status = 'completed';
      linked.updatedAt = new Date().toISOString();
    }

    function checkoutUnit(idx) {
      const u = units[idx];
      if (!u) return;
      syncUnitToInquiry(u, true);
      u.status = 'avail';
      u.guestName = '';
      u.guestPhone = '';
      u.checkIn = '';
      u.checkOut = '';
      u.rentType = '';
      u.inquiryId = '';
      u.note = 'Sẵn sàng nhận khách';
      if (typeof onUpdate === 'function') onUpdate();
      renderUnits();
      showToast(`Đã trả phòng ${u.code} (Còn trống) — bấm Lưu & Cập nhật web để đồng bộ.`, 'ok');
    }

    function openBookingModal(idx) {
      const u = units[idx];
      if (!u || !modalEl) return;
      state.editingIdx = idx;
      const specLabel = u.type === '2br' ? '2 Phòng ngủ • 50m²' : '1 Phòng ngủ • 30m²';
      if (rbmTitleEl) rbmTitleEl.textContent = `Quản lý đặt phòng ${u.code}`;
      if (rbmSubEl) rbmSubEl.textContent = `Tầng ${u.floor} • ${specLabel}`;
      if (rbmStatusEl) rbmStatusEl.value = normalizeStatus(u.status);
      if (rbmRentEl) rbmRentEl.value = u.rentType || '';
      if (rbmGuestEl) rbmGuestEl.value = u.guestName || '';
      if (rbmPhoneEl) rbmPhoneEl.value = u.guestPhone || '';
      if (rbmCheckInEl) rbmCheckInEl.value = u.checkIn || '';
      if (rbmCheckOutEl) rbmCheckOutEl.value = u.checkOut || '';
      if (rbmNoteEl) rbmNoteEl.value = u.note || '';

      modalEl.classList.remove('hidden');
      rbmGuestEl?.focus();
    }

    function closeBookingModal() {
      state.editingIdx = -1;
      modalEl?.classList.add('hidden');
    }

    function statusSelectHtml(idx, status) {
      const meta = STATUS_META[status] || STATUS_META.occupied;
      return `
        <select data-unit-status="${idx}" class="px-2.5 py-1.5 rounded-md border font-label text-label-sm ${meta.selectCls} focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
          <option value="avail" ${status === 'avail' ? 'selected' : ''}>Còn trống</option>
          <option value="booked" ${status === 'booked' ? 'selected' : ''}>Đã đặt cọc</option>
          <option value="occupied" ${status === 'occupied' ? 'selected' : ''}>Đang ở</option>
          <option value="maintenance" ${status === 'maintenance' ? 'selected' : ''}>Bảo trì</option>
        </select>`;
    }

    function rentBadgeHtml(rentType) {
      if (rentType === 'night') {
        return '<span class="px-2 py-0.5 rounded bg-light-surface-variant text-light-primary font-label text-[11px]">Theo đêm</span>';
      }
      if (rentType === 'month') {
        return '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-label text-[11px]">Theo tháng</span>';
      }
      return '';
    }

    function renderListView(rows) {
      if (!tbody) return;
      if (rows.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="7" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Không tìm thấy phòng phù hợp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = rows
        .map(({ unit: u, idx }) => {
          const st = normalizeStatus(u.status);
          const meta = STATUS_META[st] || STATUS_META.occupied;
          const specLabel = u.type === '2br' ? '2PN • 50m²' : '1PN • 30m²';
          const datesStr =
            u.checkIn || u.checkOut
              ? `${formatDateShort(u.checkIn) || '—'} → ${formatDateShort(u.checkOut) || '—'}`
              : '<span class="text-light-on-surface-variant/60">Chưa đặt lịch</span>';

          const guestHeader = u.guestName || u.guestPhone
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
                <div>${rentBadgeHtml(u.rentType)}</div>
              </div>
            </td>
            <td class="px-4 py-3">${statusSelectHtml(idx, st)}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <button type="button" data-unit-edit="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-sm transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit_calendar</span>
                  <span>${st === 'avail' ? 'Đặt phòng' : 'Chi tiết'}</span>
                </button>
                ${
                  st !== 'avail'
                    ? `<button type="button" data-unit-checkout="${idx}" title="Trả phòng (Reset về Còn trống)" class="inline-flex items-center justify-center p-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
                      </button>`
                    : ''
                }
              </div>
            </td>
          </tr>`;
        })
        .join('');

      bindRowEvents(tbody);
    }

    function renderGridView(rows) {
      if (!gridEl) return;
      if (rows.length === 0) {
        gridEl.innerHTML =
          '<div class="col-span-full py-10 text-center font-body text-body-md text-light-on-surface-variant">Không tìm thấy phòng phù hợp bộ lọc.</div>';
        return;
      }

      gridEl.innerHTML = rows
        .map(({ unit: u, idx }) => {
          const st = normalizeStatus(u.status);
          const meta = STATUS_META[st] || STATUS_META.occupied;
          const specLabel = u.type === '2br' ? '2PN • 50m²' : '1PN • 30m²';
          const hasDates = Boolean(u.checkIn || u.checkOut);
          const datesStr = `${formatDateShort(u.checkIn) || '—'} → ${formatDateShort(u.checkOut) || '—'}`;

          return `
          <article class="rounded-lg border ${meta.cardCls} p-4 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md transition-shadow">
            <div class="flex flex-col gap-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-title-lg text-light-primary font-bold tabular-nums">${escapeHtml(u.code)}</span>
                    ${rentBadgeHtml(u.rentType)}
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

            <div class="pt-2 border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
              ${statusSelectHtml(idx, st)}
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-unit-edit="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[12px] transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit_calendar</span>
                  <span>${st === 'avail' ? 'Đặt' : 'Sửa'}</span>
                </button>
                ${
                  st !== 'avail'
                    ? `<button type="button" data-unit-checkout="${idx}" title="Trả phòng (Reset trống)" class="inline-flex items-center justify-center p-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors">
                        <span class="material-symbols-outlined text-[15px]" aria-hidden="true">logout</span>
                      </button>`
                    : ''
                }
              </div>
            </div>
          </article>`;
        })
        .join('');

      bindRowEvents(gridEl);
    }

    function bindRowEvents(container) {
      container.querySelectorAll('[data-unit-note]').forEach((input) => {
        input.addEventListener('input', () => {
          const i = Number(input.getAttribute('data-unit-note'));
          if (units[i]) units[i].note = input.value;
        });
      });

      container.querySelectorAll('[data-unit-status]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const i = Number(sel.getAttribute('data-unit-status'));
          if (units[i]) {
            units[i].status = sel.value;
            syncUnitToInquiry(units[i], sel.value === 'avail');
            if (typeof onUpdate === 'function') onUpdate();
            renderUnits();
          }
        });
      });

      container.querySelectorAll('[data-unit-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openBookingModal(Number(btn.getAttribute('data-unit-edit')));
        });
      });

      container.querySelectorAll('[data-unit-checkout]').forEach((btn) => {
        btn.addEventListener('click', () => {
          checkoutUnit(Number(btn.getAttribute('data-unit-checkout')));
        });
      });
    }

    function syncViewModeUI() {
      const isGrid = state.viewMode === 'grid';
      listViewEl?.classList.toggle('hidden', isGrid);
      gridViewEl?.classList.toggle('hidden', !isGrid);
      gridToolbarEl?.classList.toggle('hidden', !isGrid);

      const activeBtnCls =
        'inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm transition-colors';
      const inactiveBtnCls =
        'inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm transition-colors';
      if (btnListEl) btnListEl.className = isGrid ? inactiveBtnCls : activeBtnCls;
      if (btnGridEl) btnGridEl.className = isGrid ? activeBtnCls : inactiveBtnCls;
    }

    function renderUnits() {
      syncViewModeUI();
      syncControlValues();
      renderStatusPills();

      const rows = getFilteredAndSorted();
      if (countBadgeEl) countBadgeEl.textContent = `${rows.length} / ${units.length} phòng`;

      if (state.viewMode === 'grid') renderGridView(rows);
      else renderListView(rows);
    }

    // 3. Bind Toolbar, Header Sort/Filter & View Switcher Events
    btnListEl?.addEventListener('click', () => {
      state.viewMode = 'list';
      saveViewMode('list');
      renderUnits();
    });
    btnGridEl?.addEventListener('click', () => {
      state.viewMode = 'grid';
      saveViewMode('grid');
      renderUnits();
    });

    mainEl.querySelectorAll('[data-room-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-room-sort');
        if (state.sortKey === key) {
          if (state.sortDir === 'asc') state.sortDir = 'desc';
          else {
            state.sortKey = '';
            state.sortDir = 'asc';
          }
        } else {
          state.sortKey = key;
          state.sortDir = 'asc';
        }
        renderUnits();
      });
    });

    filterCodeEl?.addEventListener('input', () => {
      state.filters.code = filterCodeEl.value;
      renderUnits();
    });
    filterFloorEl?.addEventListener('change', () => {
      state.filters.floor = filterFloorEl.value;
      renderUnits();
    });
    filterTypeEl?.addEventListener('change', () => {
      state.filters.type = filterTypeEl.value;
      renderUnits();
    });
    filterGuestEl?.addEventListener('input', () => {
      state.filters.guest = filterGuestEl.value;
      renderUnits();
    });
    filterRentEl?.addEventListener('change', () => {
      state.filters.rent = filterRentEl.value;
      renderUnits();
    });
    filterStatusEl?.addEventListener('change', () => {
      state.filters.status = filterStatusEl.value;
      renderUnits();
    });

    gridSearchEl?.addEventListener('input', () => renderUnits());
    gridFloorEl?.addEventListener('change', () => {
      state.filters.floor = gridFloorEl.value;
      renderUnits();
    });
    gridTypeEl?.addEventListener('change', () => {
      state.filters.type = gridTypeEl.value;
      renderUnits();
    });
    gridSortEl?.addEventListener('change', () => {
      const val = gridSortEl.value;
      if (val === 'default') {
        state.sortKey = '';
        state.sortDir = 'asc';
      } else {
        const [k, d] = val.split(':');
        state.sortKey = k || '';
        state.sortDir = d === 'desc' ? 'desc' : 'asc';
      }
      renderUnits();
    });

    resetBtnEl?.addEventListener('click', () => {
      state.sortKey = '';
      state.sortDir = 'asc';
      state.filters = { code: '', floor: 'all', type: 'all', guest: '', rent: 'all', status: 'all' };
      if (gridSearchEl) gridSearchEl.value = '';
      renderUnits();
    });

    // 4. Bind Booking Detail Modal Events
    document.getElementById('rbm-close')?.addEventListener('click', closeBookingModal);
    document.getElementById('rbm-cancel')?.addEventListener('click', closeBookingModal);
    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) closeBookingModal();
    });
    modalKeyHandler = (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('hidden')) {
        closeBookingModal();
      }
    };
    document.addEventListener('keydown', modalKeyHandler);

    document.getElementById('rbm-checkout-reset')?.addEventListener('click', () => {
      if (state.editingIdx >= 0) {
        const idx = state.editingIdx;
        closeBookingModal();
        checkoutUnit(idx);
      }
    });

    modalFormEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = units[state.editingIdx];
      if (!u) return;
      u.status = normalizeStatus(rbmStatusEl?.value);
      u.rentType = rbmRentEl?.value || '';
      u.guestName = (rbmGuestEl?.value || '').trim();
      u.guestPhone = (rbmPhoneEl?.value || '').trim();
      u.checkIn = rbmCheckInEl?.value || '';
      u.checkOut = rbmCheckOutEl?.value || '';
      u.note = (rbmNoteEl?.value || '').trim();
      syncUnitToInquiry(u, u.status === 'avail');

      if (typeof onUpdate === 'function') onUpdate();
      closeBookingModal();
      renderUnits();
      showToast(`Đã cập nhật thông tin phòng ${u.code} — bấm Lưu & Cập nhật web để đồng bộ.`, 'ok');
    });

    // Initial render
    renderUnits();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.rooms = panelRenderer;
})();
