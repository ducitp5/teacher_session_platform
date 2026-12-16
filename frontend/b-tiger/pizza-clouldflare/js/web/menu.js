/**
 * Web Section Controller: Interactive Split Buffet Menu (js/web/menu.js)
 * Component: components/web/menu.html
 *
 * Mirrors NATIF Café's 2-column split menu with category tabs, Up/Down keyboard nav,
 * sticky live photo preview, and synchronized Lightbox sidebar.
 */
(function () {
  'use strict';

  let activeCategory = 'ALL';
  let selectedId = null;
  let visibleItems = [];
  let keyBound = false;

  function getVisibleItems(data) {
    const raw = Array.isArray(data?.menu) ? data.menu : [];
    const activeOnly = raw.filter((item) => item && item.status !== 'deleted');
    if (activeCategory === 'ALL') return activeOnly;
    return activeOnly.filter((item) => item.category === activeCategory);
  }

  function renderPreview(item) {
    if (!item) return;
    const lang = window.BTigerI18n.getLang();
    const imgEl = document.getElementById('menu-preview-img');
    const catEl = document.getElementById('menu-preview-cat');
    const badgeEl = document.getElementById('menu-preview-badge');
    const nameEl = document.getElementById('menu-preview-name');
    const descEl = document.getElementById('menu-preview-desc');

    if (imgEl) {
      imgEl.src = item.photo || './img/hero_pizza_buffet.jpg';
      imgEl.alt = lang === 'en' ? item.nameEn || item.name : item.name;
    }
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
    if (visibleItems.length === 0) return;
    const lang = window.BTigerI18n.getLang();
    const startIdx = Math.max(0, visibleItems.findIndex((i) => i.id === selectedId));
    const photos = visibleItems.map((i) => ({
      src: i.photo || './img/hero_pizza_buffet.jpg',
      caption: `${lang === 'en' ? i.nameEn || i.name : i.name} · ${i.category}`
    }));

    window.BTigerLightbox?.open(photos, startIdx, {
      showSidebar: true,
      onChange: (nextIdx) => {
        const nextItem = visibleItems[nextIdx];
        if (nextItem) {
          selectedId = nextItem.id;
          renderPreview(nextItem);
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

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const lb = document.getElementById('btiger-lightbox');
      if (lb && !lb.classList.contains('hidden')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const section = document.getElementById('thuc-don');
      if (!section || visibleItems.length === 0) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      e.preventDefault();
      const curIdx = Math.max(0, visibleItems.findIndex((i) => i.id === selectedId));
      const nextIdx = (curIdx + (e.key === 'ArrowDown' ? 1 : -1) + visibleItems.length) % visibleItems.length;
      selectedId = visibleItems[nextIdx].id;
      renderPreview(visibleItems[nextIdx]);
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
        const label = cat === 'ALL' ? window.BTigerI18n.t('menu_all', lang) : cat;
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

    if (!visibleItems.some((i) => i.id === selectedId)) {
      selectedId = visibleItems[0].id;
    }

    listEl.innerHTML = visibleItems
      .map((item) => {
        const title = lang === 'en' ? item.nameEn || item.name : item.name;
        const desc = lang === 'en' ? item.descEn || item.descVi || '' : item.descVi || '';
        const isSoldout = item.status === 'pending';
        const priceBadge = isSoldout
          ? `<span class="text-label-sm font-label text-light-error">${esc(window.BTigerI18n.t('menu_soldout', lang))}</span>`
          : item.price && item.price !== 'Buffet'
          ? `<span class="font-mono text-label-sm font-semibold text-light-secondary">${esc(window.BTigerWebUtils.formatVnd(item.price, lang))}</span>`
          : `<span class="text-label-sm font-label text-success">Buffet</span>`;

        return `
          <button
            type="button"
            data-menu-id="${esc(item.id)}"
            class="w-full text-left px-4 py-3.5 flex items-center gap-3.5 hover:bg-light-surface-container-low transition-colors ${
              isSoldout ? 'opacity-65' : ''
            }"
          >
            <img src="${esc(item.photo || './img/hero_pizza_buffet.jpg')}" alt="${esc(title)}" class="w-14 h-14 rounded-lg object-cover shrink-0 border border-light-outline-variant/50" />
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
          renderPreview(found);
          highlightSelectedRow();
        }
      });
    });

    const cur = visibleItems.find((i) => i.id === selectedId) || visibleItems[0];
    renderPreview(cur);
    highlightSelectedRow();
    bindGlobalMenuEvents();
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderMenu = renderMenu;
})();
