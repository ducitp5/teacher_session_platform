/**
 * Layout Preset Component: Cinematic Full-Screen (js/admin/panels/layout/presets/cinematic.js)
 */
(function () {
  'use strict';

  const CINEMATIC_LAYOUT_PRESET = {
    id: 'cinematic',
    nameVi: 'Điện ảnh Toàn màn hình (Cinematic)',
    nameEn: 'Cinematic Full-Screen',
    badgeVi: 'Full màn hình',
    badgeEn: 'Full-Screen',
    descVi:
      'Ảnh Hero tràn viền 100% màn hình với chuyển động Ken Burns chậm rãi, lớp phủ ngọc bích – vàng ấm và thanh thống kê kính mờ nổi bật.',
    descEn: 'Edge-to-edge 100svh hero with slow Ken Burns motion, emerald-gold cinema scrim, and frosted stats bar.',
    tags: ['Full 100vh', 'Ken Burns Zoom', 'Scroll Reveal', 'Nút ánh kim'],
    renderPreview(safeImg) {
      return `
        <div class="relative h-44 rounded-lg overflow-hidden border border-light-outline-variant/60 bg-[#051816]">
          <img src="${safeImg}" alt="" class="absolute inset-0 w-full h-full object-cover scale-105 opacity-85">
          <div class="absolute inset-0" style="background: radial-gradient(circle at 20% 30%, rgba(198,125,48,0.28), transparent 50%), linear-gradient(105deg, rgba(4,24,22,0.88) 0%, rgba(4,24,22,0.52) 55%, rgba(4,24,22,0.18) 100%);"></div>
          <div class="relative z-10 h-full p-4 flex flex-col justify-between">
            <span class="self-start px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-[10px] text-white backdrop-blur-sm">Full-Screen Cinema</span>
            <div class="flex flex-col gap-1.5 max-w-[70%]">
              <span class="w-4/5 h-3.5 rounded bg-white shadow"></span>
              <span class="w-3/5 h-2 rounded bg-white/70"></span>
              <div class="flex gap-1.5 mt-1">
                <span class="w-16 h-4.5 rounded-full bg-gradient-to-r from-[#0b5d56] to-[#158075]"></span>
                <span class="w-16 h-4.5 rounded-full bg-gradient-to-r from-[#c67d30] to-[#e6a149]"></span>
              </div>
            </div>
            <div class="h-6 rounded-md bg-black/40 border border-white/20 backdrop-blur-sm flex items-center justify-around px-2">
              <span class="w-10 h-2 rounded bg-amber-300/90"></span>
              <span class="w-10 h-2 rounded bg-amber-300/90"></span>
              <span class="w-10 h-2 rounded bg-amber-300/90"></span>
            </div>
          </div>
        </div>
      `;
    }
  };

  window.NatifLayoutPresets = window.NatifLayoutPresets || {};
  window.NatifLayoutPresets.cinematic = CINEMATIC_LAYOUT_PRESET;
})();
