/**
 * Admin Panel Controller: NATIF Café & Menu (js/admin/panels/cafe.js)
 * Template: components/admin/panels/cafe.html
 */
(function () {
  'use strict';

  function renderMenuRows(tbody, menu, onReRender) {
    const { escapeHtml } = window.NatifAdminUtils;
    tbody.innerHTML = menu
      .map(
        (item, idx) => `
      <tr>
        <td class="px-6 py-3">
          <input type="text" data-menu-field="name" data-idx="${idx}" value="${escapeHtml(item.name)}" placeholder="Tên món mới..." class="w-full px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none">
        </td>
        <td class="px-6 py-3">
          <select data-menu-field="category" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:outline-none">
            <option value="Cà phê" ${item.category === 'Cà phê' ? 'selected' : ''}>Cà phê</option>
            <option value="Trà & Thảo mộc" ${item.category === 'Trà & Thảo mộc' ? 'selected' : ''}>Trà &amp; Thảo mộc</option>
            <option value="Bánh ngọt" ${item.category === 'Bánh ngọt' ? 'selected' : ''}>Bánh ngọt</option>
          </select>
        </td>
        <td class="px-6 py-3">
          <input type="text" data-menu-field="price" data-idx="${idx}" value="${escapeHtml(item.price)}" class="w-32 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-primary tabular-nums focus:border-light-primary focus:outline-none">
        </td>
        <td class="px-6 py-3">
          <select data-menu-field="status" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary focus:outline-none">
            <option value="available" ${item.status !== 'soldout' ? 'selected' : ''}>Đang bán</option>
            <option value="soldout" ${item.status === 'soldout' ? 'selected' : ''}>Tạm hết</option>
          </select>
        </td>
        <td class="px-6 py-3">
          <button type="button" data-delete-menu="${idx}" class="p-1.5 rounded-md text-light-error hover:bg-light-error-container/40" title="Xóa món">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
          </button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-menu-field]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const i = Number(el.getAttribute('data-idx'));
        const field = el.getAttribute('data-menu-field');
        if (menu[i]) menu[i][field] = el.value;
      });
    });

    tbody.querySelectorAll('[data-delete-menu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-delete-menu'));
        menu.splice(i, 1);
        onReRender();
      });
    });
  }

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/cafe.html');

    siteData.cafe = siteData.cafe || { menu: [] };
    siteData.cafe.menu = Array.isArray(siteData.cafe.menu) ? siteData.cafe.menu : [];
    const cafe = siteData.cafe;

    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = cafe[key] || '';
      el.addEventListener('input', () => {
        cafe[key] = el.value;
        if (key === 'hoursTextVi') {
          const match = el.value.match(/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/);
          if (match) cafe.hours = match[0];
          if (typeof onUpdate === 'function') onUpdate();
        }
      });
    };

    bindField('cafe-hours-vi', 'hoursTextVi');
    bindField('cafe-discount-vi', 'discountVi');
    bindField('cafe-desc-vi', 'descVi');
    bindField('cafe-desc-en', 'descEn');

    const tbody = document.getElementById('cafe-menu-tbody');
    const redraw = () => renderMenuRows(tbody, cafe.menu, redraw);
    redraw();

    document.getElementById('btn-add-drink')?.addEventListener('click', () => {
      cafe.menu.push({
        id: 'm-' + Date.now(),
        name: '',
        category: 'Cà phê',
        price: '50.000',
        status: 'available'
      });
      redraw();
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.cafe = panelRenderer;
})();
