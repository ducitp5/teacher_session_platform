/**
 * Admin Panel 2: Restaurant Info & Social Links (js/admin/panels/info.js)
 */
(function () {
  'use strict';

  function renderInfoPanel(container, siteData) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    const info = siteData.info || {};

    container.innerHTML = `
      <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 sm:p-6 shadow-sm space-y-5">
        <h2 class="font-display font-bold text-title-lg text-light-on-surface">Thông tin Nhà hàng &amp; Liên hệ</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Tên thương hiệu</label>
            <input data-info-field="brandName" type="text" value="${esc(info.brandName)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Hotline</label>
            <input data-info-field="phone" type="text" value="${esc(info.phone)}" class="w-full rounded-lg border-light-outline-variant font-mono text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Zalo URL</label>
            <input data-info-field="zaloUrl" type="url" value="${esc(info.zaloUrl)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Facebook URL</label>
            <input data-info-field="facebookUrl" type="url" value="${esc(info.facebookUrl)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Instagram URL</label>
            <input data-info-field="instagramUrl" type="url" value="${esc(info.instagramUrl)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Google Maps URL</label>
            <input data-info-field="mapsUrl" type="url" value="${esc(info.mapsUrl)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Giờ mở cửa Ca Trưa</label>
            <input data-info-field="hoursLunch" type="text" value="${esc(info.hoursLunch)}" class="w-full rounded-lg border-light-outline-variant font-mono text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Giờ mở cửa Ca Tối</label>
            <input data-info-field="hoursDinner" type="text" value="${esc(info.hoursDinner)}" class="w-full rounded-lg border-light-outline-variant font-mono text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Địa chỉ (Tiếng Việt)</label>
            <input data-info-field="addressVi" type="text" value="${esc(info.addressVi)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Address (English)</label>
            <input data-info-field="addressEn" type="text" value="${esc(info.addressEn)}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Mô tả Hero (VI)</label>
            <textarea data-info-field="heroDescVi" rows="3" class="w-full rounded-lg border-light-outline-variant text-body-md">${esc(info.heroDescVi)}</textarea>
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Hero Description (EN)</label>
            <textarea data-info-field="heroDescEn" rows="3" class="w-full rounded-lg border-light-outline-variant text-body-md">${esc(info.heroDescEn)}</textarea>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-info-field]').forEach((el) => {
      el.addEventListener('input', () => {
        siteData.info[el.dataset.infoField] = el.value;
      });
    });
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.info = renderInfoPanel;
})();
