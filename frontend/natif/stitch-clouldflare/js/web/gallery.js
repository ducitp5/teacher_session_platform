/**
 * Web Section Controller: Dynamic Real Photo Gallery (js/web/gallery.js)
 * Component: components/web/gallery.html
 *
 * Dynamically renders album filter tabs from `data.mediaAlbums` (1BR, 2BR, Café Space,
 * Café Menu, plus any custom albums with photos) and opens the Lightbox on click.
 */
(function () {
  'use strict';

  const INITIAL_VISIBLE = 10;
  let activeCategory = 'all';
  let expanded = false;
  let latestData = null;
  let bound = false;

  function readGalleryCatFromHash() {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const prefix = raw.startsWith('gallery/') ? 'gallery/' : raw.startsWith('thu-vien/') ? 'thu-vien/' : '';
    if (!prefix) return null;
    try {
      return decodeURIComponent(raw.slice(prefix.length)).trim() || 'all';
    } catch (_) {
      return raw.slice(prefix.length).trim() || 'all';
    }
  }

  function syncGalleryHash(cat) {
    const nextHash = cat && cat !== 'all' ? `#gallery/${encodeURIComponent(cat)}` : '#gallery';
    try {
      const url = new URL(window.location.href);
      url.hash = nextHash;
      window.history.replaceState(null, '', url.toString());
    } catch (_) {
      window.location.hash = nextHash;
    }
  }

  function getPublicAlbums(data) {
    const { getMediaAlbums, getGalleryPhotos } = window.NatifWebUtils;
    return getMediaAlbums(data).filter((a) => {
      if (a.id === 'general') return false;
      // Show system albums + any custom album that has at least 1 photo
      return a.system || getGalleryPhotos(data, a.id).length > 0;
    });
  }

  function getStreetAddress(info, lang) {
    const raw = lang === 'en' ? info?.shortAddressEn || info?.addressEn : info?.shortAddressVi || info?.addressVi;
    if (!raw) return lang === 'en' ? 'No. 3 Ngo Hang Bun' : 'Số 3 Ngõ Hàng Bún';
    return String(raw).split(/[•,]/)[0].trim();
  }

  function getCategoryTitle(cat, lang) {
    if (cat === 'all') {
      const street = getStreetAddress(latestData?.info, lang);
      return lang === 'en' ? `NATIF Photo Gallery — ${street}` : `Thư viện ảnh NATIF — ${street}`;
    }
    const albums = window.NatifWebUtils.getMediaAlbums(latestData);
    const found = albums.find((a) => a.id === cat);
    if (found) return lang === 'en' ? found.nameEn || found.nameVi : found.nameVi;
    return 'NATIF Gallery';
  }

  function renderFilterTabs() {
    const tabsEl = document.getElementById('gallery-filter-tabs');
    if (!tabsEl || !latestData) return;

    const { escapeHtml, getGalleryPhotos } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const albums = getPublicAlbums(latestData);

    const activeCls =
      'px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
    const inactiveCls =
      'px-3.5 py-2 rounded-md text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

    const allCount = getGalleryPhotos(latestData, 'all').length;
    const allLabel = lang === 'en' ? 'All' : 'Tất cả';

    const tabsHtml = [
      `<button type="button" data-gallery-tab="all" role="tab" aria-selected="${activeCategory === 'all'}" class="${activeCategory === 'all' ? activeCls : inactiveCls}">${allLabel} (${allCount})</button>`
    ];

    albums.forEach((a) => {
      const cnt = getGalleryPhotos(latestData, a.id).length;
      const label = lang === 'en' ? a.nameEn || a.nameVi : a.nameVi;
      const isCur = activeCategory === a.id;
      tabsHtml.push(
        `<button type="button" data-gallery-tab="${escapeHtml(a.id)}" role="tab" aria-selected="${isCur}" class="${isCur ? activeCls : inactiveCls}">${escapeHtml(label)} (${cnt})</button>`
      );
    });

    tabsEl.innerHTML = tabsHtml.join('');

    tabsEl.querySelectorAll('[data-gallery-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-gallery-tab') || 'all';
        expanded = false;
        syncGalleryHash(activeCategory);
        drawGrid();
      });
    });
  }

  function drawGrid() {
    const grid = document.getElementById('natif-gallery-grid');
    if (!grid || !latestData) return;

    renderFilterTabs();

    const { getGalleryPhotos, escapeHtml } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const list = getGalleryPhotos(latestData, activeCategory);
    const visibleList = expanded ? list : list.slice(0, INITIAL_VISIBLE);
    const title = getCategoryTitle(activeCategory, lang);

    grid.innerHTML = visibleList
      .map(
        (src, idx) => `
      <button
        type="button"
        data-gal-open="${idx}"
        class="group relative aspect-[4/3] rounded-lg overflow-hidden bg-light-surface-container-low shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
      >
        <img src="${src}" alt="${escapeHtml(title)} #${idx + 1}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105">
        <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
          <span class="material-symbols-outlined text-white text-headline-md opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" aria-hidden="true">zoom_in</span>
        </div>
      </button>`
      )
      .join('');

    grid.querySelectorAll('[data-gal-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-gal-open'));
        window.NatifLightbox?.open({ images: list, index: idx, title });
      });
    });

    const moreWrap = document.getElementById('gallery-more-wrap');
    const toggleText = document.getElementById('btn-gallery-toggle-text');
    if (moreWrap && toggleText) {
      if (list.length > INITIAL_VISIBLE) {
        moreWrap.classList.remove('hidden');
        const remaining = list.length - INITIAL_VISIBLE;
        if (expanded) {
          toggleText.textContent = lang === 'en' ? 'Show fewer photos' : 'Thu gọn thư viện';
        } else {
          toggleText.textContent =
            lang === 'en' ? `View all ${list.length} photos (+${remaining})` : `Xem tất cả ${list.length} ảnh (+${remaining})`;
        }
      } else {
        moreWrap.classList.add('hidden');
      }
    }
  }

  function renderGallery(data) {
    latestData = data;

    const eyebrowEl = document.getElementById('gallery-eyebrow');
    if (eyebrowEl && data?.info) {
      const lang = window.NatifI18n.getLang();
      const street = getStreetAddress(data.info, lang);
      eyebrowEl.textContent = lang === 'en' ? `Real Photos at ${street}` : `Hình ảnh thực tế tại ${street}`;
    }

    if (!bound) {
      document.getElementById('btn-gallery-toggle')?.addEventListener('click', () => {
        expanded = !expanded;
        drawGrid();
      });
      window.addEventListener('hashchange', () => {
        const hashCat = readGalleryCatFromHash();
        if (hashCat && hashCat !== activeCategory) {
          activeCategory = hashCat;
          expanded = false;
          drawGrid();
        }
      });
      bound = true;
    }

    const initialHashCat = readGalleryCatFromHash();
    if (initialHashCat) {
      const validIds = new Set(['all', ...getPublicAlbums(data).map((a) => a.id)]);
      if (validIds.has(initialHashCat)) activeCategory = initialHashCat;
    }

    drawGrid();
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderGallery = renderGallery;
})();
