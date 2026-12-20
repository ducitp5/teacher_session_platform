/**
 * Layout Preset Component: Luminous Aurora Glass (js/admin/panels/layout/presets/luminous.js)
 */
(function () {
  'use strict';

  const LUMINOUS_LAYOUT_PRESET = {
    id: 'luminous',
    nameVi: 'Lung linh Pha lê & Ánh sáng (Luminous)',
    nameEn: 'Luminous Aurora Glass',
    badgeVi: 'Lung linh',
    badgeEn: 'Luminous',
    descVi:
      'Hiệu ứng cực quang Aurora chuyển sắc êm dịu, quầng sáng trôi nổi toàn trang và các thẻ kính mờ Glassmorphism phát sáng sang trọng.',
    descEn: 'Animated jade-gold aurora gradients, floating ambient light orbs, and luminous frosted glass cards.',
    tags: ['Full 100vh', 'Aurora Glow', 'Glassmorphism', 'Ánh sáng nổi'],
    renderPreview(safeImg) {
      return `
        <div class="relative h-44 rounded-lg overflow-hidden border border-light-outline-variant/60 bg-[#061b1b]">
          <img src="${safeImg}" alt="" class="absolute inset-0 w-full h-full object-cover scale-105 opacity-75">
          <div class="absolute inset-0" style="background: radial-gradient(circle at 22% 24%, rgba(28,184,166,0.45), transparent 52%), radial-gradient(circle at 82% 76%, rgba(240,173,78,0.42), transparent 50%), linear-gradient(125deg, rgba(6,26,26,0.78), rgba(10,38,36,0.48));"></div>
          <div class="relative z-10 h-full p-4 flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-300/20 border border-teal-200/40 text-[10px] text-teal-100 backdrop-blur-md">Aurora Glass</span>
              <span class="w-5 h-5 rounded-full bg-amber-300/50 blur-[2px]"></span>
            </div>
            <div class="p-3 rounded-xl bg-white/12 border border-white/30 backdrop-blur-md flex flex-col gap-1.5 shadow-lg">
              <span class="w-3/4 h-3 rounded bg-white"></span>
              <span class="w-1/2 h-2 rounded bg-white/75"></span>
              <div class="flex gap-1.5 mt-1">
                <span class="w-16 h-4 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 shadow"></span>
                <span class="w-14 h-4 rounded-full bg-white/20 border border-white/40"></span>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  };

  window.NatifLayoutPresets = window.NatifLayoutPresets || {};
  window.NatifLayoutPresets.luminous = LUMINOUS_LAYOUT_PRESET;
})();
