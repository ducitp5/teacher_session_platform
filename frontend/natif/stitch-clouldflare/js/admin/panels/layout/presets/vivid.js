/**
 * Layout Preset Component: Vivid Boutique Resort (js/admin/panels/layout/presets/vivid.js)
 */
(function () {
  'use strict';

  const VIVID_LAYOUT_PRESET = {
    id: 'vivid',
    nameVi: 'Sống động Boutique Resort (Vivid)',
    nameEn: 'Vivid Boutique Resort',
    badgeVi: 'Sống động',
    badgeEn: 'Vivid',
    descVi:
      'Phong cách khách sạn 5 sao: tiêu đề căn giữa ấn tượng trên ảnh toàn màn hình, nút gọi phát sáng nhịp điệu và bo góc mềm mại giàu sức sống.',
    descEn: 'Grand 5-star hotel showcase with centered hero typography, pulsing golden CTAs, and lively floating motion.',
    tags: ['Full 100vh', 'Căn giữa 5★', 'CTA phát sáng', 'Chuyển động mượt'],
    renderPreview(safeImg) {
      return `
        <div class="relative h-44 rounded-lg overflow-hidden border border-light-outline-variant/60 bg-[#061514]">
          <img src="${safeImg}" alt="" class="absolute inset-0 w-full h-full object-cover scale-105 opacity-85">
          <div class="absolute inset-0" style="background: radial-gradient(circle at 50% 40%, rgba(230,168,72,0.32), transparent 55%), linear-gradient(180deg, rgba(6,20,19,0.48) 0%, rgba(6,20,19,0.85) 100%);"></div>
          <div class="relative z-10 h-full p-4 flex flex-col items-center justify-center text-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-200/45 text-[10px] text-amber-100 backdrop-blur-sm">5★ Boutique Resort</span>
            <span class="w-3/4 h-3.5 rounded bg-white shadow"></span>
            <span class="w-1/2 h-2 rounded bg-white/75"></span>
            <div class="flex gap-2 mt-1">
              <span class="w-16 h-4.5 rounded-full bg-gradient-to-r from-[#d98c32] to-[#f0b354]"></span>
              <span class="w-16 h-4.5 rounded-full bg-gradient-to-r from-[#004e49] to-[#147a72] border border-teal-200/40"></span>
            </div>
          </div>
        </div>
      `;
    }
  };

  window.NatifLayoutPresets = window.NatifLayoutPresets || {};
  window.NatifLayoutPresets.vivid = VIVID_LAYOUT_PRESET;
})();
