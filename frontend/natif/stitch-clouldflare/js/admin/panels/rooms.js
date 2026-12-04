/**
 * Admin Panel Controller: Rooms & Pricing (js/admin/panels/rooms.js)
 * Template: components/admin/panels/rooms.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { escapeHtml, loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/rooms.html');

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

    const tbody = document.getElementById('units-tbody');
    if (!tbody) return;

    const units = Array.isArray(siteData.units) ? siteData.units : [];
    tbody.innerHTML = units
      .map((u, idx) => {
        const specLabel = u.type === '2br' ? '2 Phòng ngủ • 50m²' : '1 Phòng ngủ • 30m²';
        const statusTone = u.status === 'avail' ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant';
        return `
        <tr>
          <td class="px-6 py-3.5 font-mono text-mono-md text-light-primary tabular-nums">${escapeHtml(u.code)}</td>
          <td class="px-6 py-3.5 font-body text-body-md text-light-on-surface-variant">Tầng ${escapeHtml(String(u.floor))}</td>
          <td class="px-6 py-3.5 font-body text-body-md text-light-on-surface">${specLabel}</td>
          <td class="px-6 py-3.5">
            <input type="text" data-unit-note="${idx}" value="${escapeHtml(u.note)}" class="w-full min-w-[200px] px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none">
          </td>
          <td class="px-6 py-3.5">
            <select data-unit-status="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm ${statusTone} focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
              <option value="avail" ${u.status === 'avail' ? 'selected' : ''}>Còn trống</option>
              <option value="occupied" ${u.status === 'occupied' ? 'selected' : ''}>Đã thuê</option>
            </select>
          </td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('[data-unit-note]').forEach((input) => {
      input.addEventListener('input', () => {
        const i = Number(input.getAttribute('data-unit-note'));
        if (units[i]) units[i].note = input.value;
      });
    });

    tbody.querySelectorAll('[data-unit-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.getAttribute('data-unit-status'));
        if (units[i]) {
          units[i].status = sel.value;
          sel.className =
            sel.value === 'avail'
              ? 'px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
              : 'px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
          if (typeof onUpdate === 'function') onUpdate();
        }
      });
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.rooms = panelRenderer;
})();
