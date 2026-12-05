/**
 * Web Section Controller: Real Photo Gallery (js/web/gallery.js)
 * Component: components/web/gallery.html
 *
 * Displays photos from `data.galleries` (apartment, coffeeSpace, coffeeMenu)
 * with category tabs, expand/collapse, and full-screen Lightbox modal on click.
 */
(function () {
  'use strict';

  const INITIAL_VISIBLE = 8;
  let activeCategory = 'all';
  let expanded = false;
  let latestData = null;
  let bound = false;

  function getCategoryPhotos(data, cat) {
    const g = data?.galleries || {};
    const apt = Array.isArray(g.apartment) ? g.apartment : [];
    const space = Array.isArray(g.coffeeSpace) ? g.coffeeSpace : [];
    const menu = Array.isArray(g.coffeeMenu) ? g.coffeeMenu : [];

    if (cat === 'apartment') return apt;
    if (cat === 'coffeeSpace') return space;
    if (cat === 'coffeeMenu') return menu;
    return [...apt, ...space, ...menu];
  }

  function getCategoryTitle(cat, lang) {
    const map = {
      vi: {
        all: 'Thư viện ảnh NATIF — Số 3 Hàng Bún',
        apartment: 'Hình ảnh thực tế Căn hộ NATIF',
        coffeeSpace: 'Không gian NATIF Café (Tầng 1 & Tầng lửng)',
        coffeeMenu: 'Thực đơn & Đồ uống NATIF Café'
      },
      en: {
        all: 'NATIF Photo Gallery — 3 Hang Bun',
        apartment: 'NATIF Serviced Apartments Gallery',
        coffeeSpace: 'NATIF Café Space (Ground & Mezzanine)',
        coffeeMenu: 'NATIF Café Menu & Drinks'
      }
    };
    return (map[lang] || map.vi)[cat] || map.vi.all;
  }

  function updateTabStyles() {
    const activeCls =
      'px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
    const inactiveCls =
      'px-3.5 py-2 rounded-md text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

    document.querySelectorAll('#gallery-filter-tabs [data-gallery-tab]').forEach((btn) => {
      const isCurrent = btn.getAttribute('data-gallery-tab') === activeCategory;
      btn.className = isCurrent ? activeCls : inactiveCls;
      btn.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function drawGrid() {
    const grid = document.getElementById('natif-gallery-grid');
    if (!grid || !latestData) return;

    const lang = window.NatifI18n.getLang();
    const list = getCategoryPhotos(latestData, activeCategory);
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
        <img src="${src}" alt="${title} #${idx + 1}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105">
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

    updateTabStyles();
  }

  function renderGallery(data) {
    latestData = data;
    const g = data?.galleries || {};
    const aptCount = Array.isArray(g.apartment) ? g.apartment.length : 0;
    const cafeCount = Array.isArray(g.coffeeSpace) ? g.coffeeSpace.length : 0;
    const menuCount = Array.isArray(g.coffeeMenu) ? g.coffeeMenu.length : 0;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('gal-count-all', aptCount + cafeCount + menuCount);
    setTxt('gal-count-apt', aptCount);
    setTxt('gal-count-cafe', cafeCount);
    setTxt('gal-count-menu', menuCount);

    if (!bound) {
      document.querySelectorAll('#gallery-filter-tabs [data-gallery-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.getAttribute('data-gallery-tab') || 'all';
          expanded = false;
          drawGrid();
        });
      });

      document.getElementById('btn-gallery-toggle')?.addEventListener('click', () => {
        expanded = !expanded;
        drawGrid();
      });

      bound = true;
    }

    drawGrid();
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderGallery = renderGallery;
})();
