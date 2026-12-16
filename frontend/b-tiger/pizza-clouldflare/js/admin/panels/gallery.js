/**
 * Admin Panel 4: Gallery Media Store & Theme Background (js/admin/panels/gallery.js)
 */
(function () {
  'use strict';

  function renderGalleryPanel(container, siteData, onUpdate) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    if (!Array.isArray(siteData.mediaStore)) siteData.mediaStore = [];
    if (!siteData.theme) siteData.theme = { bgMode: 'color', bgColor: '#FFFBF7', bgImage: '' };

    let uploadCategory = 'pizza';

    const draw = () => {
      const albums = Array.isArray(siteData.mediaAlbums) ? siteData.mediaAlbums : [];
      container.innerHTML = `
        <div class="space-y-5">
          <!-- Theme Customizer -->
          <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="font-display font-bold text-title-md text-light-on-surface">Màu nền giao diện công khai</h2>
              <p class="text-label-sm text-light-on-surface-variant">Chọn màu nền nhẹ cho toàn bộ trang web khách hàng.</p>
            </div>
            <div class="flex items-center gap-3">
              <input id="theme-bg-color" type="color" value="${esc(siteData.theme.bgColor || '#FFFBF7')}" class="w-10 h-10 rounded cursor-pointer border border-light-outline-variant" />
              <span class="font-mono text-label-sm">${esc(siteData.theme.bgColor || '#FFFBF7')}</span>
            </div>
          </div>

          <!-- Media Store Upload & Grid -->
          <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 shadow-sm space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="font-display font-bold text-title-lg text-light-on-surface">Kho Ảnh (${siteData.mediaStore.length} ảnh)</h2>
                <p class="text-label-sm text-light-on-surface-variant">Tải ảnh trực tiếp từ máy (tự nén WebP &amp; tải lên Cloudinary nếu đã cấu hình).</p>
              </div>
              <div class="flex items-center gap-2">
                <select id="upload-album-select" class="rounded-lg border-light-outline-variant text-label-sm">
                  ${albums.map((a) => `<option value="${esc(a.id)}" ${uploadCategory === a.id ? 'selected' : ''}>${esc(a.nameVi)}</option>`).join('')}
                </select>
                <label class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container cursor-pointer">
                  <span class="material-symbols-outlined text-[1rem]">add_photo_alternate</span>
                  Tải ảnh lên
                  <input id="input-upload-media" type="file" accept="image/*" multiple class="hidden" />
                </label>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              ${siteData.mediaStore
                .map(
                  (m, idx) => `
                <div class="rounded-xl border border-light-outline-variant/60 overflow-hidden bg-light-surface-container-low flex flex-col">
                  <div class="aspect-square bg-light-surface-container overflow-hidden">
                    <img src="${esc(m.dataUrl)}" alt="${esc(m.name)}" class="w-full h-full object-cover" />
                  </div>
                  <div class="p-2.5 space-y-1.5">
                    <div class="text-label-sm font-label truncate" title="${esc(m.name)}">${esc(m.name || m.id)}</div>
                    <div class="flex items-center justify-between text-[0.75rem]">
                      <span class="text-light-on-surface-variant">${esc(m.category)}</span>
                      <div class="flex items-center gap-2">
                        <button type="button" data-set-hero="${idx}" class="text-light-primary hover:underline">Đặt bìa</button>
                        <button type="button" data-del-media="${idx}" class="text-light-error hover:underline">Xóa</button>
                      </div>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      document.getElementById('theme-bg-color')?.addEventListener('input', (e) => {
        siteData.theme.bgMode = 'color';
        siteData.theme.bgColor = e.target.value;
      });

      document.getElementById('upload-album-select')?.addEventListener('change', (e) => {
        uploadCategory = e.target.value;
      });

      document.getElementById('input-upload-media')?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        for (const file of files) {
          try {
            const compressed = await window.BTigerAdminUtils.compressImageFile(file);
            const url = await window.BTigerAdminUtils.uploadImageToCloud(compressed, file.name);
            siteData.mediaStore.unshift({
              id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name.replace(/\.[^.]+$/, ''),
              category: uploadCategory,
              dataUrl: url,
              createdAt: new Date().toISOString()
            });
          } catch (err) {
            window.BTigerAdminUtils.showToast(err.message || 'Lỗi tải ảnh.', 'err');
          }
        }
        onUpdate?.();
        window.BTigerAdminUtils.showToast(`Đã thêm ${files.length} ảnh vào kho!`, 'ok');
        draw();
      });

      container.querySelectorAll('[data-set-hero]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = siteData.mediaStore[Number(btn.dataset.setHero)];
          if (!item) return;
          siteData.info.heroPhoto = item.dataUrl;
          window.BTigerAdminUtils.showToast('Đã đặt làm ảnh bìa Hero!', 'ok');
        });
      });

      container.querySelectorAll('[data-del-media]').forEach((btn) => {
        btn.addEventListener('click', () => {
          siteData.mediaStore.splice(Number(btn.dataset.delMedia), 1);
          onUpdate?.();
          draw();
        });
      });
    };

    draw();
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.gallery = renderGalleryPanel;
})();
