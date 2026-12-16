/**
 * Admin Panel 1: Buffet Tickets & Stations (js/admin/panels/tickets.js)
 */
(function () {
  'use strict';

  function renderTicketsPanel(container, siteData, onUpdate) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    if (!Array.isArray(siteData.tickets)) siteData.tickets = [];

    const draw = () => {
      container.innerHTML = `
        <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 sm:p-6 shadow-sm space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-display font-bold text-title-lg text-light-on-surface">Quản lý Bảng giá Vé Buffet</h2>
              <p class="text-label-sm text-light-on-surface-variant">Chỉnh sửa giá vé trưa, tối/cuối tuần, trẻ em và gói nước uống.</p>
            </div>
            <button id="btn-add-ticket" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container">
              <span class="material-symbols-outlined text-[1rem]">add</span>
              Thêm gói vé
            </button>
          </div>

          <div class="space-y-3" id="admin-tickets-list">
            ${siteData.tickets
              .map(
                (t, idx) => `
              <div class="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 items-end">
                <div class="md:col-span-3">
                  <label class="block text-[0.75rem] font-label text-light-on-surface-variant mb-1">Tên gói (VI)</label>
                  <input type="text" data-t-idx="${idx}" data-t-field="nameVi" value="${esc(t.nameVi)}" class="w-full rounded-lg border-light-outline-variant text-label-sm" />
                </div>
                <div class="md:col-span-3">
                  <label class="block text-[0.75rem] font-label text-light-on-surface-variant mb-1">Tên gói (EN)</label>
                  <input type="text" data-t-idx="${idx}" data-t-field="nameEn" value="${esc(t.nameEn)}" class="w-full rounded-lg border-light-outline-variant text-label-sm" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-[0.75rem] font-label text-light-on-surface-variant mb-1">Khung giờ (VI)</label>
                  <input type="text" data-t-idx="${idx}" data-t-field="timeVi" value="${esc(t.timeVi)}" class="w-full rounded-lg border-light-outline-variant text-label-sm" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-[0.75rem] font-label text-light-on-surface-variant mb-1">Giá vé (VNĐ)</label>
                  <input type="text" data-t-idx="${idx}" data-t-field="price" value="${esc(t.price)}" class="w-full rounded-lg border-light-outline-variant font-mono text-label-sm" />
                </div>
                <div class="md:col-span-2 flex items-center justify-end gap-2">
                  <button type="button" data-t-del="${idx}" class="px-3 py-2 rounded-lg text-label-sm text-light-error hover:bg-light-error-container/50">
                    Xóa
                  </button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

      container.querySelectorAll('[data-t-idx]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const i = Number(inp.dataset.tIdx);
          const f = inp.dataset.tField;
          if (siteData.tickets[i]) {
            siteData.tickets[i][f] = inp.value;
            if (f === 'timeVi') siteData.tickets[i].timeEn = inp.value;
          }
        });
      });

      container.querySelectorAll('[data-t-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          siteData.tickets.splice(Number(btn.dataset.tDel), 1);
          onUpdate?.();
          draw();
        });
      });

      document.getElementById('btn-add-ticket')?.addEventListener('click', () => {
        siteData.tickets.push({
          id: `t-${Date.now()}`,
          nameVi: 'Gói vé mới',
          nameEn: 'New Buffet Ticket',
          timeVi: '11:30 – 22:00',
          timeEn: '11:30 – 22:00',
          price: '199.000',
          noteVi: '',
          noteEn: '',
          badge: '',
          status: 'active'
        });
        onUpdate?.();
        draw();
      });
    };

    draw();
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.tickets = renderTicketsPanel;
})();
