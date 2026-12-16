/**
 * Admin Panel 5: Table Reservations (js/admin/panels/reservations.js)
 */
(function () {
  'use strict';

  function renderReservationsPanel(container, siteData, onUpdate) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    if (!Array.isArray(siteData.reservations)) siteData.reservations = [];

    const draw = () => {
      container.innerHTML = `
        <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 sm:p-6 shadow-sm space-y-4">
          <h2 class="font-display font-bold text-title-lg text-light-on-surface">Danh sách Yêu cầu Đặt bàn (${siteData.reservations.length})</h2>
          ${
            siteData.reservations.length === 0
              ? '<p class="text-body-md text-light-on-surface-variant">Chưa có yêu cầu đặt bàn nào.</p>'
              : `<div class="space-y-3">
                  ${siteData.reservations
                    .map(
                      (r, idx) => `
                    <div class="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-4">
                      <div class="space-y-1">
                        <div class="flex items-center gap-2">
                          <span class="font-semibold text-body-md">${esc(r.name)}</span>
                          <span class="font-mono text-label-sm text-light-primary">${esc(r.phone)}</span>
                          <span class="px-2 py-0.5 rounded-full text-[0.75rem] font-label ${
                            r.status === 'confirmed'
                              ? 'bg-success/15 text-success'
                              : 'bg-light-secondary-container text-light-on-secondary-container'
                          }">${r.status === 'confirmed' ? 'Đã xác nhận' : 'Mới'}</span>
                        </div>
                        <div class="text-label-sm text-light-on-surface-variant">
                          Ngày: <strong>${esc(r.date)}</strong> · Khung giờ: <strong>${esc(r.slot)}</strong> · Số khách: <strong>${esc(r.guests)}</strong>
                        </div>
                        ${r.note ? `<div class="text-label-sm text-light-on-surface-variant">Ghi chú: ${esc(r.note)}</div>` : ''}
                      </div>
                      <div class="flex items-center gap-2">
                        ${
                          r.status !== 'confirmed'
                            ? `<button type="button" data-res-confirm="${idx}" class="px-3.5 py-1.5 rounded-full bg-success text-white text-label-sm font-label">Xác nhận</button>`
                            : ''
                        }
                        <button type="button" data-res-del="${idx}" class="px-3.5 py-1.5 rounded-full text-light-error hover:bg-light-error-container/50 text-label-sm font-label">Xóa</button>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
          }
        </div>
      `;

      container.querySelectorAll('[data-res-confirm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = siteData.reservations[Number(btn.dataset.resConfirm)];
          if (item) item.status = 'confirmed';
          onUpdate?.();
          draw();
        });
      });

      container.querySelectorAll('[data-res-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          siteData.reservations.splice(Number(btn.dataset.resDel), 1);
          onUpdate?.();
          draw();
        });
      });
    };

    draw();
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.reservations = renderReservationsPanel;
})();
