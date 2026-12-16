/**
 * Admin Panel 3: Buffet Menu CRUD (js/admin/panels/menu.js)
 * Multi-photo slides per dish (`item.photos[]`, with `item.photo` synced to `photos[0]`)
 * + 3-state status (`active | pending | deleted`).
 */
(function () {
  'use strict';

  function getDishPhotos(item) {
    if (!item) return [];
    if (Array.isArray(item.photos) && item.photos.length > 0) {
      return item.photos.filter(Boolean);
    }
    return item.photo ? [item.photo] : [];
  }

  function syncDishPhotos(item, nextPhotos) {
    const clean = (Array.isArray(nextPhotos) ? nextPhotos : []).filter(Boolean);
    item.photos = clean;
    item.photo = clean[0] || '';
  }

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
              <p class="text-label-sm text-light-on-surface-variant">Mỗi món hỗ trợ nhiều ảnh trình diễn dạng slide (bấm ảnh để đặt làm ảnh bìa ★, bấm + để thêm nhiều ảnh).</p>
            </div>
            <button id="btn-add-dish" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container">
              <span class="material-symbols-outlined text-[1rem]">add</span>
              Thêm món mới
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input id="menu-filter-q" type="text" value="${esc(filterQ)}" placeholder="Tìm tên món..." class="rounded-lg border-light-outline-variant text-label-sm" />
            <select id="menu-filter-cat" class="rounded-lg border-light-outline-variant text-label-sm">
              <option value="ALL">Tất cả danh mục (${cats.length})</option>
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
                  <th class="py-2.5 px-2 min-w-[14rem]">Ảnh Slides (★ Bìa)</th>
                  <th class="py-2.5 px-2 min-w-[14rem]">Tên món (VI / EN)</th>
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
                    const photos = getDishPhotos(item);
                    const thumbsHtml = photos
                      .map(
                        (src, pIdx) => `
                          <div class="relative w-12 h-12 rounded-lg overflow-hidden border ${
                            pIdx === 0 ? 'border-light-primary ring-2 ring-light-primary/25' : 'border-light-outline-variant'
                          } shrink-0 group">
                            <img
                              src="${esc(src)}"
                              data-m-cover="${idx}:${pIdx}"
                              title="${pIdx === 0 ? 'Ảnh bìa chính' : 'Bấm để đặt làm ảnh bìa'}"
                              class="w-full h-full object-cover cursor-pointer"
                            />
                            ${
                              pIdx === 0
                                ? '<span class="absolute bottom-0 left-0 px-1 bg-light-primary text-white text-[0.6rem] leading-tight">★</span>'
                                : ''
                            }
                            <button
                              type="button"
                              data-m-rm-photo="${idx}:${pIdx}"
                              title="Xóa ảnh này"
                              class="absolute top-0 right-0 w-4 h-4 bg-black/70 text-white text-[0.65rem] leading-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-light-error"
                            >×</button>
                          </div>
                        `
                      )
                      .join('');

                    return `
                      <tr>
                        <td class="py-2.5 px-2">
                          <div class="flex items-center gap-1.5 flex-wrap">
                            ${thumbsHtml}
                            <label
                              class="w-12 h-12 rounded-lg border border-dashed border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container flex items-center justify-center cursor-pointer text-light-on-surface-variant shrink-0"
                              title="Thêm 1 hoặc nhiều ảnh cho món này"
                            >
                              <span class="material-symbols-outlined text-[1.2rem]">add_photo_alternate</span>
                              <input type="file" accept="image/*" multiple data-m-add-photos="${idx}" class="hidden" />
                            </label>
                          </div>
                        </td>
                        <td class="py-2.5 px-2 space-y-1">
                          <input type="text" data-m-idx="${idx}" data-m-field="name" value="${esc(item.name)}" class="w-full rounded border-light-outline-variant text-label-sm py-1" />
                          <input type="text" data-m-idx="${idx}" data-m-field="nameEn" value="${esc(item.nameEn)}" placeholder="English name" class="w-full rounded border-light-outline-variant text-[0.78rem] py-1 text-light-on-surface-variant" />
                        </td>
                        <td class="py-2.5 px-2">
                          <input type="text" data-m-idx="${idx}" data-m-field="category" value="${esc(item.category)}" class="w-40 rounded border-light-outline-variant text-label-sm py-1" />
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
          category: 'Pizza (9 vị)',
          price: 'Buffet',
          descVi: '',
          descEn: '',
          status: 'active',
          photo: './img/food/pizza_sau_rieng.jpg',
          photos: ['./img/food/pizza_sau_rieng.jpg']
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

      // Add 1 or multiple photos to dish slides
      container.querySelectorAll('[data-m-add-photos]').forEach((inp) => {
        inp.addEventListener('change', async () => {
          const files = Array.from(inp.files || []);
          const i = Number(inp.dataset.mAddPhotos);
          const item = siteData.menu[i];
          if (files.length === 0 || !item) return;

          const current = getDishPhotos(item);
          let added = 0;
          for (const file of files) {
            try {
              const compressed = await window.BTigerAdminUtils.compressImageFile(file);
              const url = await window.BTigerAdminUtils.uploadImageToCloud(compressed, file.name);
              current.push(url);
              added++;
            } catch (err) {
              window.BTigerAdminUtils.showToast(err.message || 'Lỗi tải ảnh.', 'err');
            }
          }
          if (added > 0) {
            syncDishPhotos(item, current);
            window.BTigerAdminUtils.showToast(`Đã thêm ${added} ảnh slide cho món "${item.name}"!`, 'ok');
            draw();
          }
        });
      });

      // Promote any photo to cover (index 0)
      container.querySelectorAll('[data-m-cover]').forEach((img) => {
        img.addEventListener('click', () => {
          const [iStr, pStr] = img.dataset.mCover.split(':');
          const item = siteData.menu[Number(iStr)];
          const pIdx = Number(pStr);
          if (!item || pIdx <= 0) return;
          const arr = getDishPhotos(item);
          const [chosen] = arr.splice(pIdx, 1);
          arr.unshift(chosen);
          syncDishPhotos(item, arr);
          window.BTigerAdminUtils.showToast('Đã đặt làm ảnh bìa chính của món!', 'ok');
          draw();
        });
      });

      // Remove a single photo from dish slides
      container.querySelectorAll('[data-m-rm-photo]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const [iStr, pStr] = btn.dataset.mRmPhoto.split(':');
          const item = siteData.menu[Number(iStr)];
          const pIdx = Number(pStr);
          if (!item) return;
          const arr = getDishPhotos(item);
          arr.splice(pIdx, 1);
          syncDishPhotos(item, arr);
          draw();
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
