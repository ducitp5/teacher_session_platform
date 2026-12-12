/**
 * Admin Panel Controller: Booking Inquiries (js/admin/panels/inquiries.js)
 * Template: components/admin/panels/inquiries.html
 */
(function () {
  'use strict';

  function renderRows(tbody, siteData, onUpdate) {
    const { escapeHtml, persist } = window.NatifAdminUtils;
    const list = Array.isArray(siteData.inquiries) ? siteData.inquiries : [];

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-body-md text-light-on-surface-variant">Chưa có yêu cầu đặt phòng nào.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((inq, idx) => {
        const roomLabel = inq.roomType === '2br' ? '2 Phòng ngủ (50m²)' : '1 Phòng ngủ (30m²)';
        const isConfirmed = inq.status === 'confirmed';
        const statusBtn = isConfirmed
          ? `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm">Đã xác nhận</span>`
          : `<button type="button" data-confirm-inq="${idx}" class="px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container">Xác nhận giữ phòng</button>`;
        return `
        <tr>
          <td class="px-6 py-4 font-title text-title-md text-light-on-surface">${escapeHtml(inq.name)}</td>
          <td class="px-6 py-4 font-mono text-mono-md text-light-primary tabular-nums">${escapeHtml(inq.phone)}</td>
          <td class="px-6 py-4 font-body text-body-md text-light-on-surface">${roomLabel}</td>
          <td class="px-6 py-4 font-mono text-mono-md text-light-on-surface-variant tabular-nums">${escapeHtml(inq.checkin || '—')}</td>
          <td class="px-6 py-4 font-body text-body-md text-light-on-surface-variant max-w-xs">${escapeHtml(inq.note || '—')}</td>
          <td class="px-6 py-4">
            <div class="flex items-center gap-2">
              ${statusBtn}
              <button type="button" data-delete-inq="${idx}" class="p-1.5 rounded-md text-light-error hover:bg-light-error-container/40" title="Xóa">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
              </button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('[data-confirm-inq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const i = Number(btn.getAttribute('data-confirm-inq'));
        if (list[i]) {
          list[i].status = 'confirmed';
          renderRows(tbody, siteData, onUpdate);
          if (typeof onUpdate === 'function') onUpdate();
          await persist(siteData, 'Đã xác nhận giữ phòng!');
        }
      });
    });

    tbody.querySelectorAll('[data-delete-inq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const i = Number(btn.getAttribute('data-delete-inq'));
        list.splice(i, 1);
        renderRows(tbody, siteData, onUpdate);
        if (typeof onUpdate === 'function') onUpdate();
        await persist(siteData, 'Đã xóa yêu cầu đặt phòng.');
      });
    });
  }

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/inquiries.html');
    const tbody = document.getElementById('inquiries-tbody');
    if (tbody) renderRows(tbody, siteData, onUpdate);
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.inquiries = panelRenderer;
})();
