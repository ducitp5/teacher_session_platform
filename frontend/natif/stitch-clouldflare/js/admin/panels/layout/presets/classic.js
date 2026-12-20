/**
 * Layout Preset Component: Classic Editorial (js/admin/panels/layout/presets/classic.js)
 */
(function () {
  'use strict';

  const CLASSIC_LAYOUT_PRESET = {
    id: 'classic',
    nameVi: 'Cổ điển Tinh gọn (Classic)',
    nameEn: 'Classic Editorial',
    badgeVi: 'Mặc định',
    badgeEn: 'Default',
    descVi: 'Bố cục 2 cột truyền thống gọn gàng, khoảng thở rộng rãi, tập trung vào tốc độ đọc thông tin.',
    descEn: 'Clean 2-column editorial split with balanced whitespace and fast scannability.',
    tags: ['2 cột cân đối', 'Nhẹ & Tối giản', 'Chuẩn Editorial'],
    renderPreview(safeImg) {
      return `
        <div class="relative h-44 rounded-lg overflow-hidden border border-light-outline-variant/60 bg-[#F8FAF8] p-4 grid grid-cols-12 gap-3 items-center">
          <div class="col-span-6 flex flex-col gap-2">
            <span class="w-20 h-2.5 rounded-full bg-[#003633]/20"></span>
            <span class="w-full h-3.5 rounded bg-[#003633]/85"></span>
            <span class="w-4/5 h-3.5 rounded bg-[#003633]/75"></span>
            <span class="w-full h-2 rounded bg-[#191C1C]/20 mt-0.5"></span>
            <div class="flex gap-1.5 mt-1">
              <span class="w-16 h-5 rounded bg-[#003633]"></span>
              <span class="w-16 h-5 rounded bg-[#8C4F00]"></span>
            </div>
          </div>
          <div class="col-span-6 h-32 rounded-lg overflow-hidden shadow-sm">
            <img src="${safeImg}" alt="" class="w-full h-full object-cover">
          </div>
        </div>
      `;
    }
  };

  window.NatifLayoutPresets = window.NatifLayoutPresets || {};
  window.NatifLayoutPresets.classic = CLASSIC_LAYOUT_PRESET;
})();
