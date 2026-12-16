/**
 * Web Section Controller: Buffet Stations (js/web/buffet.js)
 * Component: components/web/buffet.html
 */
(function () {
  'use strict';

  function renderBuffet(data) {
    const grid = document.getElementById('buffet-stations-grid');
    if (!grid) return;

    const lang = window.BTigerI18n.getLang();
    const esc = window.BTigerWebUtils.escapeHtml;
    const stations = Array.isArray(data?.stations) ? data.stations : [];
    const viewLabel = window.BTigerI18n.t('buffet_view_photos', lang);

    grid.innerHTML = stations
      .map((st, idx) => {
        const title = lang === 'en' ? st.nameEn || st.nameVi : st.nameVi;
        const tag = lang === 'en' ? st.tagEn || st.tagVi : st.tagVi;
        const desc = lang === 'en' ? st.descEn || st.descVi : st.descVi;
        return `
          <article class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col group">
            <div class="relative aspect-[4/3] overflow-hidden bg-light-surface-container">
              <img src="${esc(st.photo || './img/space/buffet_wide.jpg')}" alt="${esc(title)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label shadow-sm">
                ${esc(tag || '')}
              </span>
            </div>
            <div class="p-5 flex-1 flex flex-col gap-2.5">
              <h3 class="font-display font-bold text-title-lg text-light-on-surface">${esc(title)}</h3>
              <p class="text-body-md text-light-on-surface-variant leading-relaxed flex-1">${esc(desc)}</p>
              <div class="pt-2">
                <button
                  type="button"
                  data-station-idx="${idx}"
                  class="inline-flex items-center gap-1.5 text-label-sm font-label text-light-primary hover:underline"
                >
                  <span class="material-symbols-outlined text-[1.1rem]" aria-hidden="true">photo_library</span>
                  <span>${esc(viewLabel)}</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-station-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = stations[Number(btn.dataset.stationIdx)];
        if (!st) return;
        const albumPhotos = window.BTigerWebUtils.getGalleryPhotos(data, st.albumId || 'all');
        const list =
          albumPhotos.length > 0
            ? albumPhotos.map((p) => ({ src: p.dataUrl, caption: p.name || st.nameVi }))
            : [{ src: st.photo || './img/space/buffet_wide.jpg', caption: st.nameVi }];
        window.BTigerLightbox?.open(list, 0);
      });
    });
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderBuffet = renderBuffet;
})();
