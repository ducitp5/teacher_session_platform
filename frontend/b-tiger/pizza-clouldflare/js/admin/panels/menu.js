/**
 * Admin Panel 3: Buffet Menu CRUD (js/admin/panels/menu.js)
 * Strictly 1 photo per dish (`item.photo`) + 3-state status (`active | pending | deleted`).
 */
(function () {
  'use strict';

  function renderMenuPanel(container, siteData, onUpdate) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    if (!Array.isArray(siteData.menu)) siteData.menu = [];

    let filterQ = '';
    let filterCat = 'ALL';
    let filterStatus = 'ALL';

    const draw = () => {
      const cats = Array.from(new Set(siteData.menu.map((m) => m.category).filter(Boolean)));
      const filtered = siteData.menu.filter((m) => {
        if (filterCat !== 'ALL' && m.category !== filterCat) return false;
        if (filterStatus !== 'ALL' && m.status !== filterStatus) return false;
        if (filterQ && !`${m.name} ${m.nameEn}`.toLowerCase().includes(filterQ.toLowerCase())) return false;
        return true;
      });

      container.innerHTML = `
        <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 sm:p-6 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-display font-bold text-title-lg text-light-on-surface">Quản lý Thực đơn Buffet (${siteData.menu.length} món)</h2>
              <p class="text-label-sm text-light-on-surface-variant">Mỗi món có 1 ảnh đại diện; hỗ trợ trạng thái Đang phục vụ / Tạm hết / Đã xóa.</p>
            </div>
            <button id="btn-add-dish" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container">
              <span class="material-symbols-outlined text-[1rem]">add</span>
              Thêm món mới
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input id="menu-filter-q" type="text" value="${esc(filterQ)}" placeholder="Tìm tên món..." class="rounded-lg border-light-outline-variant text-label-sm" />
            <select id="menu-filter-cat" class="rounded-lg border-light-outline-variant text-label-sm">
              <option value="ALL">Tất cả danh mục</option>
              ${cats.map((c) => `<option value="${esc(c)}" ${filterCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <select id="menu-filter-status" class="rounded-lg border-light-outline-variant text-label-sm">
              <option value="ALL">Tất cả trạng thái</option>
              <option value="active" ${filterStatus === 'active' ? 'selected' : ''}>Đang phục vụ</option>
              <option value="pending" ${filterStatus === 'pending' ? 'selected' : ''}>Tạm hết</option>
              <option value="deleted" ${filterStatus === 'deleted' ? 'selected' : ''}>Đã xóa</option>
            </select>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-label-sm">
              <thead>
                <tr class="border-b border-light-outline-variant/60 text-light-on-surface-variant">
                  <th class="py-2.5 px-2">Ảnh</th>
                  <th class="py-2.5 px-2">Tên món (VI / EN)</th>
                  <th class="py-2.5 px-2">Danh mục</th>
                  <th class="py-2.5 px-2">Giá</th>
                  <th class="py-2.5 px-2">Trạng thái</th>
                  <th class="py-2.5 px-2 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-light-outline-variant/40">
                ${filtered
                  .map((item) => {
                    const idx = siteData.menu.indexOf(item);
                    return `
                      <tr>
                        <td class="py-2.5 px-2">
                          <label class="block w-12 h-12 rounded-lg overflow-hidden border border-light-outline-variant cursor-pointer relative group" title="Đổi ảnh món">
                            <img src="${esc(item.photo || './img/hero_pizza_buffet.jpg')}" class="w-full h-full object-cover" />
                            <input type="file" accept="image/*" data-m-photo="${idx}" class="hidden" />
                          </label>
                        </td>
                        <td class="py-2.5 px-2 space-y-1">
                          <input type="text" data-m-idx="${idx}" data-m-field="name" value="${esc(item.name)}" class="w-full rounded border-light-outline-variant text-label-sm py-1" />
                          <input type="text" data-m-idx="${idx}" data-m-field="nameEn" value="${esc(item.nameEn)}" placeholder="English name" class="w-full rounded border-light-outline-variant text-[0.78rem] py-1 text-light-on-surface-variant" />
                        </td>
                        <td class="py-2.5 px-2">
                          <input type="text" data-m-idx="${idx}" data-m-field="category" value="${esc(item.category)}" class="w-36 rounded border-light-outline-variant text-label-sm py-1" />
                        </td>
                        <td class="py-2.5 px-2">
                          <input type="text" data-m-idx="${idx}" data-m-field="price" value="${esc(item.price)}" class="w-24 rounded border-light-outline-variant font-mono text-label-sm py-1" />
                        </td>
                        <td class="py-2.5 px-2">
                          <select data-m-idx="${idx}" data-m-field="status" class="rounded border-light-outline-variant text-label-sm py-1">
                            <option value="active" ${item.status === 'active' ? 'selected' : ''}>Đang phục vụ</option>
                            <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Tạm hết</option>
                            <option value="deleted" ${item.status === 'deleted' ? 'selected' : ''}>Đã xóa</option>
                          </select>
                        </td>
                        <td class="py-2.5 px-2 text-right">
                          <button type="button" data-m-del="${idx}" class="text-light-error hover:underline">Xóa hẳn</button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('menu-filter-q')?.addEventListener('input', (e) => {
        filterQ = e.target.value;
        draw();
      });
      document.getElementById('menu-filter-cat')?.addEventListener('change', (e) => {
        filterCat = e.target.value;
        draw();
      });
      document.getElementById('menu-filter-status')?.addEventListener('change', (e) => {
        filterStatus = e.target.value;
        draw();
      });

      document.getElementById('btn-add-dish')?.addEventListener('click', () => {
        siteData.menu.unshift({
          id: `m-${Date.now()}`,
          name: 'Món Pizza mới',
          nameEn: 'New Pizza Dish',
          category: 'Pizza',
          price: 'Buffet',
          descVi: '',
          descEn: '',
          status: 'active',
          photo: './img/pizza_four_cheese.jpg'
        });
        onUpdate?.();
        draw();
      });

      container.querySelectorAll('[data-m-idx]').forEach((el) => {
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, () => {
          const i = Number(el.dataset.mIdx);
          if (siteData.menu[i]) {
            siteData.menu[i][el.dataset.mField] = el.value;
            if (el.dataset.mField === 'status') onUpdate?.();
          }
        });
      });

      container.querySelectorAll('[data-m-photo]').forEach((inp) => {
        inp.addEventListener('change', async () => {
          const file = inp.files?.[0];
          const i = Number(inp.dataset.mPhoto);
          if (!file || !siteData.menu[i]) return;
          try {
            const compressed = await window.BTigerAdminUtils.compressImageFile(file);
            const url = await window.BTigerAdminUtils.uploadImageToCloud(compressed, file.name);
            siteData.menu[i].photo = url;
            window.BTigerAdminUtils.showToast('Đã cập nhật ảnh món!', 'ok');
            draw();
          } catch (err) {
            window.BTigerAdminUtils.showToast(err.message || 'Lỗi tải ảnh.', 'err');
          }
        });
      });

      container.querySelectorAll('[data-m-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          siteData.menu.splice(Number(btn.dataset.mDel), 1);
          onUpdate?.();
          draw();
        });
      });
    };

    draw();
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.menu = renderMenuPanel;
})();
