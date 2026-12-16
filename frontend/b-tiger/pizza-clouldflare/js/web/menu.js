/**
 * Web Section Controller: Interactive Split Buffet Menu (js/web/menu.js)
 * Component: components/web/menu.html
 *
 * Supports:
 *  - Individual dish browsing with category filter tabs
 *  - Per-dish multi-photo slider (`item.photos[]`, fallback `item.photo`) with arrows,
 *    thumbnail strip, counter badge, and `← / →` keyboard slide navigation
 *  - `↑ / ↓` keyboard navigation across dishes + full-screen zoom/pan Lightbox
 */
(function () {
  'use strict';

  const FALLBACK_IMG = './img/food/pizza_sau_rieng.jpg';

  let activeCategory = 'ALL';
  let selectedId = null;
  let activePhotoIdx = 0;
  let visibleItems = [];
  let keyBound = false;

  function getDishPhotos(item) {
    if (!item) return [FALLBACK_IMG];
    const arr = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
    if (arr.length > 0) return arr;
    if (item.photo) return [item.photo];
    return [FALLBACK_IMG];
  }

  function getSelectedItem() {
    return visibleItems.find((i) => i.id === selectedId) || visibleItems[0] || null;
  }

  function getVisibleItems(data) {
    const raw = Array.isArray(data?.menu) ? data.menu : [];
    const activeOnly = raw.filter((item) => item && item.status !== 'deleted');
    if (activeCategory === 'ALL') return activeOnly;
    return activeOnly.filter((item) => item.category === activeCategory);
  }

  function renderDishSlide(item) {
    if (!item) return;
    const lang = window.BTigerI18n.getLang();
    const esc = window.BTigerWebUtils.escapeHtml;
    const photos = getDishPhotos(item);
    if (activePhotoIdx >= photos.length) activePhotoIdx = 0;
    if (activePhotoIdx < 0) activePhotoIdx = photos.length - 1;

    const imgEl = document.getElementById('menu-preview-img');
    const prevBtn = document.getElementById('menu-slide-prev');
    const nextBtn = document.getElementById('menu-slide-next');
    const counterEl = document.getElementById('menu-slide-counter');
    const thumbsEl = document.getElementById('menu-slide-thumbs');

    const title = lang === 'en' ? item.nameEn || item.name : item.name;
    if (imgEl) {
      imgEl.src = photos[activePhotoIdx];
      imgEl.alt = `${title} (${activePhotoIdx + 1}/${photos.length})`;
    }

    const multi = photos.length > 1;
    if (prevBtn) {
      prevBtn.classList.toggle('hidden', !multi);
      prevBtn.classList.toggle('flex', multi);
    }
    if (nextBtn) {
      nextBtn.classList.toggle('hidden', !multi);
      nextBtn.classList.toggle('flex', multi);
    }
    if (counterEl) {
      counterEl.classList.toggle('hidden', !multi);
      counterEl.textContent = `${activePhotoIdx + 1} / ${photos.length}`;
    }
    if (thumbsEl) {
      if (multi) {
        thumbsEl.classList.remove('hidden');
        thumbsEl.innerHTML = photos
          .map(
            (src, idx) => `
              <button
                type="button"
                data-dish-thumb="${idx}"
                aria-label="Photo ${idx + 1}"
                class="w-14 h-11 rounded-md overflow-hidden shrink-0 border-2 transition-all ${
                  idx === activePhotoIdx
                    ? 'border-light-primary ring-2 ring-light-primary/25 opacity-100'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }"
              >
                <img src="${esc(src)}" alt="" class="w-full h-full object-cover" />
              </button>
            `
          )
          .join('');
        thumbsEl.querySelectorAll('[data-dish-thumb]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activePhotoIdx = Number(btn.dataset.dishThumb);
            renderDishSlide(item);
          });
        });
      } else {
        thumbsEl.classList.add('hidden');
        thumbsEl.innerHTML = '';
      }
    }
  }

  function renderPreview(item, resetSlide = false) {
    if (!item) return;
    if (resetSlide) activePhotoIdx = 0;

    const lang = window.BTigerI18n.getLang();
    const catEl = document.getElementById('menu-preview-cat');
    const badgeEl = document.getElementById('menu-preview-badge');
    const nameEl = document.getElementById('menu-preview-name');
    const descEl = document.getElementById('menu-preview-desc');

    renderDishSlide(item);

    if (catEl) catEl.textContent = item.category || '';
    if (badgeEl) {
      if (item.status === 'pending') {
        badgeEl.textContent = window.BTigerI18n.t('menu_soldout', lang);
        badgeEl.className = 'px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container text-label-sm font-label';
      } else if (item.price && item.price !== 'Buffet') {
        badgeEl.textContent = window.BTigerWebUtils.formatVnd(item.price, lang);
        badgeEl.className = 'px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono';
      } else {
        badgeEl.textContent = window.BTigerI18n.t('menu_included', lang);
        badgeEl.className = 'px-2.5 py-0.5 rounded-full bg-success/15 text-success text-label-sm font-label';
      }
    }
    if (nameEl) nameEl.textContent = lang === 'en' ? item.nameEn || item.name : item.name;
    if (descEl) descEl.textContent = lang === 'en' ? item.descEn || item.descVi || '' : item.descVi || '';
  }

  function stepDishSlide(delta) {
    const item = getSelectedItem();
    if (!item) return;
    const photos = getDishPhotos(item);
    if (photos.length <= 1) return;
    activePhotoIdx = (activePhotoIdx + delta + photos.length) % photos.length;
    renderDishSlide(item);
  }

  function highlightSelectedRow() {
    const listEl = document.getElementById('menu-item-list');
    if (!listEl) return;
    listEl.querySelectorAll('[data-menu-id]').forEach((btn) => {
      const isSelected = btn.dataset.menuId === selectedId;
      btn.classList.toggle('bg-light-secondary-container/45', isSelected);
      btn.classList.toggle('border-l-4', isSelected);
      btn.classList.toggle('border-l-light-primary', isSelected);
      if (isSelected) btn.scrollIntoView({ block: 'nearest' });
    });
  }

  function openMenuLightbox() {
    const item = getSelectedItem();
    if (!item) return;
    const lang = window.BTigerI18n.getLang();
    const title = lang === 'en' ? item.nameEn || item.name : item.name;
    const dishPhotos = getDishPhotos(item);

    // If the selected dish has multiple photos, open a slide lightbox for this dish's gallery
    if (dishPhotos.length > 1) {
      const slides = dishPhotos.map((src, idx) => ({
        src,
        caption: `${title} (${idx + 1}/${dishPhotos.length})`
      }));
      window.BTigerLightbox?.open(slides, activePhotoIdx, {
        showSidebar: true,
        onChange: (nextIdx) => {
          activePhotoIdx = nextIdx;
          renderDishSlide(item);
        }
      });
      return;
    }

    // Single-photo dish: browse across visible dishes in the Lightbox
    const startIdx = Math.max(0, visibleItems.findIndex((i) => i.id === selectedId));
    const photos = visibleItems.map((i) => ({
      src: getDishPhotos(i)[0],
      caption: `${lang === 'en' ? i.nameEn || i.name : i.name} · ${i.category}`
    }));

    window.BTigerLightbox?.open(photos, startIdx, {
      showSidebar: true,
      onChange: (nextIdx) => {
        const nextItem = visibleItems[nextIdx];
        if (nextItem) {
          selectedId = nextItem.id;
          renderPreview(nextItem, true);
          highlightSelectedRow();
        }
      }
    });
  }

  function bindGlobalMenuEvents() {
    if (keyBound) return;
    keyBound = true;

    document.getElementById('menu-preview-img')?.addEventListener('click', openMenuLightbox);
    document.getElementById('menu-preview-zoom')?.addEventListener('click', openMenuLightbox);
    document.getElementById('menu-slide-prev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepDishSlide(-1);
    });
    document.getElementById('menu-slide-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepDishSlide(1);
    });

    document.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const lb = document.getElementById('btiger-lightbox');
      if (lb && !lb.classList.contains('hidden')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const section = document.getElementById('thuc-don');
      if (!section || visibleItems.length === 0) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const item = getSelectedItem();
        if (item && getDishPhotos(item).length > 1) {
          e.preventDefault();
          stepDishSlide(e.key === 'ArrowRight' ? 1 : -1);
        }
        return;
      }

      e.preventDefault();
      const curIdx = Math.max(0, visibleItems.findIndex((i) => i.id === selectedId));
      const nextIdx = (curIdx + (e.key === 'ArrowDown' ? 1 : -1) + visibleItems.length) % visibleItems.length;
      selectedId = visibleItems[nextIdx].id;
      renderPreview(visibleItems[nextIdx], true);
      highlightSelectedRow();
    });
  }

  function renderMenu(data) {
    const tabsEl = document.getElementById('menu-category-tabs');
    const listEl = document.getElementById('menu-item-list');
    if (!tabsEl || !listEl) return;

    const lang = window.BTigerI18n.getLang();
    const esc = window.BTigerWebUtils.escapeHtml;
    const allActive = (Array.isArray(data?.menu) ? data.menu : []).filter((i) => i && i.status !== 'deleted');
    const categories = ['ALL', ...Array.from(new Set(allActive.map((i) => i.category).filter(Boolean)))];

    if (!categories.includes(activeCategory)) activeCategory = 'ALL';

    tabsEl.innerHTML = categories
      .map((cat) => {
        const isActive = cat === activeCategory;
        const count = cat === 'ALL' ? allActive.length : allActive.filter((i) => i.category === cat).length;
        const label = cat === 'ALL' ? `${window.BTigerI18n.t('menu_all', lang)} (${count})` : `${cat} (${count})`;
        return `
          <button
            type="button"
            data-menu-cat="${esc(cat)}"
            class="px-4 py-2 rounded-full font-label text-label-sm transition-colors ${
              isActive
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
            }"
          >${esc(label)}</button>
        `;
      })
      .join('');

    tabsEl.querySelectorAll('[data-menu-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.menuCat;
        renderMenu(data);
      });
    });

    visibleItems = getVisibleItems(data);
    if (visibleItems.length === 0) {
      listEl.innerHTML = '<div class="p-6 text-center text-light-on-surface-variant">Chưa có món ăn trong danh mục này.</div>';
      return;
    }

    const selectionChanged = !visibleItems.some((i) => i.id === selectedId);
    if (selectionChanged) {
      selectedId = visibleItems[0].id;
      activePhotoIdx = 0;
    }

    listEl.innerHTML = visibleItems
      .map((item) => {
        const title = lang === 'en' ? item.nameEn || item.name : item.name;
        const desc = lang === 'en' ? item.descEn || item.descVi || '' : item.descVi || '';
        const photos = getDishPhotos(item);
        const isSoldout = item.status === 'pending';
        const priceBadge = isSoldout
          ? `<span class="text-label-sm font-label text-light-error">${esc(window.BTigerI18n.t('menu_soldout', lang))}</span>`
          : item.price && item.price !== 'Buffet'
          ? `<span class="font-mono text-label-sm font-semibold text-light-secondary">${esc(window.BTigerWebUtils.formatVnd(item.price, lang))}</span>`
          : `<span class="text-label-sm font-label text-success">Buffet</span>`;

        const photoCountBadge =
          photos.length > 1
            ? `<span class="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-black/75 text-white font-mono text-[0.65rem] leading-none">${photos.length}</span>`
            : '';

        return `
          <button
            type="button"
            data-menu-id="${esc(item.id)}"
            class="w-full text-left px-4 py-3 flex items-center gap-3.5 hover:bg-light-surface-container-low transition-colors ${
              isSoldout ? 'opacity-65' : ''
            }"
          >
            <div class="relative w-14 h-14 shrink-0">
              <img src="${esc(photos[0])}" alt="${esc(title)}" class="w-full h-full rounded-lg object-cover border border-light-outline-variant/50" />
              ${photoCountBadge}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label font-semibold text-body-md text-light-on-surface truncate">${esc(title)}</span>
                ${priceBadge}
              </div>
              <p class="text-label-sm text-light-on-surface-variant line-clamp-1 mt-0.5">${esc(desc)}</p>
            </div>
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-menu-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.menuId;
        const found = visibleItems.find((i) => i.id === selectedId);
        if (found) {
          renderPreview(found, true);
          highlightSelectedRow();
        }
      });
    });

    const cur = getSelectedItem();
    renderPreview(cur, selectionChanged);
    highlightSelectedRow();
    bindGlobalMenuEvents();
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderMenu = renderMenu;
})();
