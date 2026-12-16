/**
 * Web Section Controller: Photo Gallery (js/web/gallery.js)
 * Component: components/web/gallery.html
 */
(function () {
  'use strict';

  const INITIAL_VISIBLE = 10;
  let activeAlbum = 'all';
  let expanded = false;

  function renderGallery(data) {
    const tabsEl = document.getElementById('gallery-album-tabs');
    const gridEl = document.getElementById('gallery-grid');
    const moreWrap = document.getElementById('gallery-more-wrap');
    const moreBtn = document.getElementById('gallery-more-btn');
    if (!tabsEl || !gridEl) return;

    const lang = window.BTigerI18n.getLang();
    const esc = window.BTigerWebUtils.escapeHtml;
    const albums = window.BTigerWebUtils.getMediaAlbums(data).filter((a) => a.id !== 'general');

    const tabItems = [{ id: 'all', label: window.BTigerI18n.t('gallery_all', lang) }].concat(
      albums.map((a) => ({ id: a.id, label: lang === 'en' ? a.nameEn || a.nameVi : a.nameVi }))
    );

    tabsEl.innerHTML = tabItems
      .map(
        (t) => `
          <button
            type="button"
            data-gal-album="${esc(t.id)}"
            class="px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${
              activeAlbum === t.id
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
            }"
          >${esc(t.label)}</button>
        `
      )
      .join('');

    tabsEl.querySelectorAll('[data-gal-album]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeAlbum = btn.dataset.galAlbum;
        expanded = false;
        renderGallery(data);
      });
    });

    const photos = window.BTigerWebUtils.getGalleryPhotos(data, activeAlbum);
    const visible = expanded ? photos : photos.slice(0, INITIAL_VISIBLE);

    gridEl.innerHTML = visible
      .map(
        (item, idx) => `
          <button
            type="button"
            data-gal-idx="${idx}"
            class="group relative aspect-square rounded-lg overflow-hidden bg-light-surface-container border border-light-outline-variant/50 cursor-zoom-in"
          >
            <img src="${esc(item.dataUrl)}" alt="${esc(item.name || '')}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2.5 opacity-0 group-hover:opacity-100 transition-opacity text-left">
              <span class="text-white text-label-sm font-label line-clamp-1">${esc(item.name || '')}</span>
            </div>
          </button>
        `
      )
      .join('');

    gridEl.querySelectorAll('[data-gal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.BTigerLightbox?.open(
          photos.map((p) => ({ src: p.dataUrl, caption: p.name || 'B-Tiger Buffet Pizza' })),
          Number(btn.dataset.galIdx)
        );
      });
    });

    if (moreWrap && moreBtn) {
      if (photos.length > INITIAL_VISIBLE) {
        moreWrap.classList.remove('hidden');
        moreBtn.querySelector('span')?.setAttribute('data-i18n', expanded ? 'gallery_less' : 'gallery_more');
        const txtSpan = moreBtn.querySelector('span');
        if (txtSpan) txtSpan.textContent = window.BTigerI18n.t(expanded ? 'gallery_less' : 'gallery_more', lang);
        moreBtn.onclick = () => {
          expanded = !expanded;
          renderGallery(data);
        };
      } else {
        moreWrap.classList.add('hidden');
      }
    }
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderGallery = renderGallery;
})();
