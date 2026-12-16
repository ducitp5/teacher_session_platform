/**
 * Admin Panel Controller: Booking Inquiries & Phone/Zalo Reservations (js/admin/panels/inquiries.js)
 * Template: components/admin/panels/inquiries.html
 *
 * Allows staff to create/edit bookings received via Phone, Zalo, WhatsApp, Walk-in, or Web
 * and automatically syncs assigned room status & guest details with `siteData.units` (#rooms).
 */
(function () {
  'use strict';

  const INQ_STATUS_META = {
    new: { label: 'Chờ xử lý', badgeCls: 'bg-amber-100 text-amber-800' },
    confirmed: { label: 'Đã giữ phòng', badgeCls: 'bg-light-surface-variant text-light-primary' },
    checked_in: { label: 'Đã nhận phòng', badgeCls: 'bg-emerald-100 text-emerald-800' },
    completed: { label: 'Đã trả phòng', badgeCls: 'bg-light-surface-container-high text-light-on-surface-variant' },
    cancelled: { label: 'Đã hủy', badgeCls: 'bg-red-100 text-red-700' }
  };

  const UNIT_STATUS_LABEL = {
    avail: 'Còn trống',
    available: 'Còn trống',
    booked: 'Đã đặt cọc',
    occupied: 'Đang ở',
    maintenance: 'Bảo trì'
  };

  function formatDateShort(iso) {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
  }

  function releaseUnit(unit) {
    if (!unit) return;
    unit.status = 'avail';
    unit.guestName = '';
    unit.guestPhone = '';
    unit.checkIn = '';
    unit.checkOut = '';
    unit.rentType = '';
    unit.inquiryId = '';
    unit.note = 'Sẵn sàng nhận khách';
  }

  function syncInquiryToUnits(siteData, inq, prevUnitCode = '') {
    const units = Array.isArray(siteData.units) ? siteData.units : [];

    // Release previously assigned unit if room changed
    if (prevUnitCode && prevUnitCode !== inq.unitCode) {
      const oldUnit = units.find((u) => u.code === prevUnitCode);
      if (oldUnit && (!oldUnit.inquiryId || oldUnit.inquiryId === inq.id)) {
        releaseUnit(oldUnit);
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
        releaseUnit(target);
        return target.code;
      }
    }

    return null;
  }

  let modalKeyHandler = null;

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { escapeHtml, loadPanelTemplate, persist, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/inquiries.html');

    if (modalKeyHandler) {
      document.removeEventListener('keydown', modalKeyHandler);
      modalKeyHandler = null;
    }

    siteData.inquiries = Array.isArray(siteData.inquiries) ? siteData.inquiries : [];
    const list = siteData.inquiries;
    const units = Array.isArray(siteData.units) ? siteData.units : [];

    const state = {
      statusFilter: 'all',
      search: '',
      editingIdx: -1
    };

    // DOM refs
    const tbody = document.getElementById('inquiries-tbody');
    const pillsEl = document.getElementById('inq-status-pills');
    const countBadgeEl = document.getElementById('inq-count-badge');
    const searchEl = document.getElementById('inq-search-input');

    // Modal refs
    const modalEl = document.getElementById('inq-booking-modal');
    const formEl = document.getElementById('inq-booking-form');
    const titleEl = document.getElementById('ibm-title');
    const nameEl = document.getElementById('ibm-name');
    const phoneEl = document.getElementById('ibm-phone');
    const channelEl = document.getElementById('ibm-channel');
    const roomTypeEl = document.getElementById('ibm-room-type');
    const rentTypeEl = document.getElementById('ibm-rent-type');
    const unitCodeEl = document.getElementById('ibm-unit-code');
    const statusEl = document.getElementById('ibm-status');
    const checkInEl = document.getElementById('ibm-checkin');
    const checkOutEl = document.getElementById('ibm-checkout');
    const noteEl = document.getElementById('ibm-note');

    function populateUnitOptions(roomType, selectedCode = '') {
      if (!unitCodeEl) return;
      const sorted = [...units].sort((a, b) => {
        const aMatch = a.type === roomType ? 0 : 1;
        const bMatch = b.type === roomType ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        const aAvail = a.status === 'avail' ? 0 : 1;
        const bAvail = b.status === 'avail' ? 0 : 1;
        if (aAvail !== bAvail) return aAvail - bAvail;
        return String(a.code).localeCompare(String(b.code), 'vi', { numeric: true });
      });

      const opts = ['<option value="">-- Chưa chọn phòng --</option>'];
      sorted.forEach((u) => {
        const typeLbl = u.type === '2br' ? '2PN 50m²' : '1PN 30m²';
        const stLbl = UNIT_STATUS_LABEL[u.status] || 'Đang ở';
        const sel = u.code === selectedCode ? 'selected' : '';
        opts.push(`<option value="${escapeHtml(u.code)}" ${sel}>${escapeHtml(u.code)} (${typeLbl} • ${stLbl})</option>`);
      });
      unitCodeEl.innerHTML = opts.join('');
    }

    function openModal(idx = -1, presetStatus = null) {
      if (!modalEl) return;
      state.editingIdx = idx;
      const isEdit = idx >= 0 && list[idx];
      const inq = isEdit ? list[idx] : null;

      if (titleEl) titleEl.textContent = isEdit ? `Cập nhật đơn đặt phòng — ${inq.name}` : 'Tạo đơn đặt phòng mới (Điện thoại / Zalo)';
      if (nameEl) nameEl.value = inq?.name || '';
      if (phoneEl) phoneEl.value = inq?.phone || '';
      if (channelEl) channelEl.value = inq?.channel || 'Điện thoại';
      if (roomTypeEl) roomTypeEl.value = inq?.roomType || '1br';
      if (rentTypeEl) rentTypeEl.value = inq?.rentType || 'night';

      let suggestedUnit = inq?.unitCode || '';
      if (!suggestedUnit && presetStatus === 'confirmed') {
        const firstAvail = units.find((u) => u.type === (inq?.roomType || '1br') && u.status === 'avail');
        if (firstAvail) suggestedUnit = firstAvail.code;
      }
      populateUnitOptions(roomTypeEl?.value || '1br', suggestedUnit);

      if (statusEl) statusEl.value = presetStatus || inq?.status || (isEdit ? 'new' : 'confirmed');
      if (checkInEl) checkInEl.value = inq?.checkin || new Date().toISOString().slice(0, 10);
      if (checkOutEl) checkOutEl.value = inq?.checkout || '';
      if (noteEl) noteEl.value = inq?.note || '';

      modalEl.classList.remove('hidden');
      nameEl?.focus();
    }

    function closeModal() {
      state.editingIdx = -1;
      modalEl?.classList.add('hidden');
    }

    function renderPills() {
      if (!pillsEl) return;
      const counts = { all: list.length, new: 0, confirmed: 0, checked_in: 0, completed: 0, cancelled: 0 };
      list.forEach((inq) => {
        const st = INQ_STATUS_META[inq.status] ? inq.status : 'new';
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

      pillsEl.innerHTML = items
        .map((it) => {
          const active = state.statusFilter === it.id;
          const cls = active
            ? 'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors'
            : 'px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-sm transition-colors';
          return `<button type="button" data-inq-pill="${it.id}" class="${cls}">${it.label}</button>`;
        })
        .join('');

      pillsEl.querySelectorAll('[data-inq-pill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.statusFilter = btn.getAttribute('data-inq-pill') || 'all';
          renderTable();
        });
      });
    }

    function renderTable() {
      renderPills();
      if (!tbody) return;

      const q = state.search.trim().toLowerCase();
      const rows = list
        .map((inq, idx) => ({ inq, idx }))
        .filter(({ inq }) => {
          const st = INQ_STATUS_META[inq.status] ? inq.status : 'new';
          if (state.statusFilter !== 'all' && st !== state.statusFilter) return false;
          if (q) {
            const hay = [inq.name, inq.phone, inq.unitCode, inq.channel, inq.note]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

      if (countBadgeEl) countBadgeEl.textContent = `${rows.length} / ${list.length} đơn`;

      if (rows.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="6" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Chưa có yêu cầu đặt phòng phù hợp.</td></tr>';
        return;
      }

      tbody.innerHTML = rows
        .map(({ inq, idx }) => {
          const st = INQ_STATUS_META[inq.status] ? inq.status : 'new';
          const meta = INQ_STATUS_META[st];
          const roomLabel = inq.roomType === '2br' ? '2PN (50m²)' : '1PN (30m²)';
          const channelLbl = inq.channel || 'Web';
          const rentLbl = inq.rentType === 'month' ? 'Theo tháng' : inq.rentType === 'night' ? 'Theo đêm' : '';
          const datesStr =
            inq.checkin || inq.checkout
              ? `${formatDateShort(inq.checkin) || '—'}${inq.checkout ? ' → ' + formatDateShort(inq.checkout) : ''}`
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

      tbody.querySelectorAll('[data-confirm-inq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openModal(Number(btn.getAttribute('data-confirm-inq')), 'confirmed');
        });
      });

      tbody.querySelectorAll('[data-checkin-inq]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-checkin-inq'));
          const inq = list[i];
          if (!inq) return;
          if (!inq.unitCode) {
            openModal(i, 'checked_in');
            return;
          }
          inq.status = 'checked_in';
          const syncedCode = syncInquiryToUnits(siteData, inq);
          renderTable();
          if (typeof onUpdate === 'function') onUpdate();
          await persist(
            siteData,
            syncedCode ? `Đã check-in khách & đồng bộ phòng ${syncedCode} (Đang ở)!` : 'Đã cập nhật trạng thái Nhận phòng!'
          );
        });
      });

      tbody.querySelectorAll('[data-edit-inq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openModal(Number(btn.getAttribute('data-edit-inq')));
        });
      });

      tbody.querySelectorAll('[data-delete-inq]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-delete-inq'));
          const removed = list[i];
          if (!removed) return;
          if (removed.unitCode) {
            const linkedUnit = units.find((u) => u.code === removed.unitCode && u.inquiryId === removed.id);
            if (linkedUnit && linkedUnit.status === 'booked') releaseUnit(linkedUnit);
          }
          list.splice(i, 1);
          renderTable();
          if (typeof onUpdate === 'function') onUpdate();
          await persist(siteData, 'Đã xóa yêu cầu đặt phòng.');
        });
      });
    }

    // Bind Header & Search
    document.getElementById('btn-add-inquiry')?.addEventListener('click', () => openModal(-1));
    searchEl?.addEventListener('input', () => {
      state.search = searchEl.value;
      renderTable();
    });

    // Bind Modal Events
    roomTypeEl?.addEventListener('change', () => {
      populateUnitOptions(roomTypeEl.value, unitCodeEl?.value || '');
    });
    document.getElementById('ibm-close')?.addEventListener('click', closeModal);
    document.getElementById('ibm-cancel')?.addEventListener('click', closeModal);
    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
    modalKeyHandler = (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('hidden')) closeModal();
    };
    document.addEventListener('keydown', modalKeyHandler);

    formEl?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (nameEl?.value || '').trim();
      const phone = (phoneEl?.value || '').trim();
      if (!name || !phone) {
        showToast('Vui lòng nhập tên khách và số điện thoại.', 'err');
        return;
      }

      const isEdit = state.editingIdx >= 0 && list[state.editingIdx];
      const prevUnitCode = isEdit ? list[state.editingIdx].unitCode || '' : '';
      const record = {
        id: isEdit ? list[state.editingIdx].id || 'inq-' + Date.now() : 'inq-' + Date.now(),
        name,
        phone,
        channel: channelEl?.value || 'Điện thoại',
        roomType: roomTypeEl?.value || '1br',
        rentType: rentTypeEl?.value || 'night',
        unitCode: unitCodeEl?.value || '',
        status: statusEl?.value || 'confirmed',
        checkin: checkInEl?.value || '',
        checkout: checkOutEl?.value || '',
        note: (noteEl?.value || '').trim(),
        updatedAt: new Date().toISOString()
      };

      if (isEdit) list[state.editingIdx] = record;
      else list.unshift(record);

      const syncedCode = syncInquiryToUnits(siteData, record, prevUnitCode);
      closeModal();
      renderTable();
      if (typeof onUpdate === 'function') onUpdate();

      const msg = syncedCode
        ? `Đã lưu đơn & đồng bộ trực tiếp sang phòng ${syncedCode} (#rooms)!`
        : 'Đã lưu yêu cầu đặt phòng!';
      await persist(siteData, msg);
    });

    renderTable();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.inquiries = panelRenderer;
})();
