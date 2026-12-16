/**
 * Web Café Sub-Controller: Interactive 2-Column Split Drink Menu
 * (js/web/cafe/drink-menu.js)
 *
 * Manages Row 2 of components/web/cafe.html:
 * Category pills, scrollable drink list, right-hand live preview card (-15% resident price),
 * Up/Down keyboard stepping, and Lightbox with synchronized #lb-sidebar.
 */
(function () {
  'use strict';

  const CAFE_CATEGORY_SLUGS = {
    Signature: 'signature',
    'Cà phê phin': 'phin-coffee',
    'Cold Brew': 'cold-brew',
    'Cà phê máy': 'espresso',
    'Đồ nóng': 'hot-drinks',
    'Trà hoa quả': 'fruit-tea',
    Matcha: 'matcha',
    'Nước ép': 'juice',
    'Trà sữa': 'milk-tea',
    Topping: 'topping'
  };

  function toCategorySlug(cat) {
    if (!cat || cat === 'all') return 'all';
    if (CAFE_CATEGORY_SLUGS[cat]) return CAFE_CATEGORY_SLUGS[cat];
    return String(cat)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  class CafeDrinkMenu {
    constructor(getFallbackPhotos) {
      this.getFallbackPhotos = getFallbackPhotos;
      this.allMenuItems = [];
      this.filteredMenuItems = [];
      this.activeMenuCat = 'all';
      this.selectedIdx = 0;
      this.bound = false;
    }

    readCafeCatFromHash(categories = []) {
      const raw = String(window.location.hash || '').replace(/^#/, '');
      if (!raw.startsWith('cafe/')) return null;
      let token = '';
      try {
        token = decodeURIComponent(raw.slice('cafe/'.length)).trim();
      } catch (_) {
        token = raw.slice('cafe/'.length).trim();
      }
      if (!token || token === 'all') return 'all';
      const lower = token.toLowerCase();
      const matched = categories.find((cat) => cat.toLowerCase() === lower || toCategorySlug(cat) === lower);
      return matched || null;
    }

    syncCafeHash(cat) {
      const slug = toCategorySlug(cat);
      const nextHash = slug && slug !== 'all' ? `#cafe/${slug}` : '#cafe';
      try {
        const url = new URL(window.location.href);
        url.hash = nextHash;
        window.history.replaceState(null, '', url.toString());
      } catch (_) {
        window.location.hash = nextHash;
      }
    }

    render(data) {
      const cafe = data?.cafe || {};
      this.allMenuItems = Array.isArray(cafe.menu)
        ? cafe.menu.filter(
            (item) => item && item.status !== 'soldout' && item.status !== 'pending' && item.status !== 'deleted'
          )
        : [];

      const categories = [];
      this.allMenuItems.forEach((item) => {
        if (item.category && !categories.includes(item.category)) categories.push(item.category);
      });
      const hashCat = this.readCafeCatFromHash(categories);
      if (hashCat) this.activeMenuCat = hashCat;

      this.renderTabsAndList();
      this.bindOnce();
    }

    calcResidentPrice(rawPrice, lang) {
      const digits = Number(String(rawPrice || '').replace(/\D+/g, ''));
      if (!digits) return '';
      const discounted = Math.round((digits * 0.85) / 1000) * 1000;
      const formatted = discounted.toLocaleString('vi-VN');
      return window.NatifWebUtils.formatVnd(formatted, lang);
    }

    getDrinkPhoto(item, idx) {
      if (item?.photo) return item.photo;
      const { menuPhotos = [], cafePhotos = [] } = this.getFallbackPhotos?.() || {};
      if (menuPhotos.length > 0) return menuPhotos[idx % menuPhotos.length];
      if (cafePhotos.length > 0) return cafePhotos[0];
      return './img/natif_cafe_mezzanine.jpg';
    }

    renderSelectedPreview(shouldScroll = false) {
      const item = this.filteredMenuItems[this.selectedIdx];
      if (!item) return;

      const { formatVnd } = window.NatifWebUtils;
      const lang = window.NatifI18n.getLang();

      const imgEl = document.getElementById('drink-preview-img');
      if (imgEl) {
        imgEl.src = this.getDrinkPhoto(item, this.selectedIdx);
        imgEl.alt = item.name || 'NATIF Drink';
      }

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setTxt('drink-preview-cat', item.category || 'NATIF Café');
      setTxt('drink-preview-name', item.name || '');
      setTxt('drink-preview-sub', item.nameEn || '');
      setTxt('drink-preview-price', formatVnd(item.price, lang));

      const discStr = this.calcResidentPrice(item.price, lang);
      setTxt(
        'drink-preview-resident',
        discStr ? (lang === 'en' ? `Resident -15%: ${discStr}` : `Cư dân -15%: ${discStr}`) : ''
      );

      const desc =
        lang === 'en'
          ? item.descEn || item.descVi || 'Handcrafted daily at NATIF Café, No. 3 Ngo Hang Bun.'
          : item.descVi || 'Pha chế tươi mỗi ngày tại NATIF Café, Số 3 Ngõ Hàng Bún.';
      setTxt('drink-preview-desc', desc);
      setTxt('drink-preview-counter', `${this.selectedIdx + 1} / ${this.filteredMenuItems.length}`);

      document.querySelectorAll('#cafe-menu-list [data-select-drink]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-select-drink'));
        if (idx === this.selectedIdx) {
          btn.classList.add('bg-light-surface-variant/75', 'border-light-primary', 'ring-1', 'ring-light-primary/20');
          btn.classList.remove('bg-light-surface-container-low/55', 'border-light-outline-variant/40');
          if (shouldScroll) {
            btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          btn.classList.remove('bg-light-surface-variant/75', 'border-light-primary', 'ring-1', 'ring-light-primary/20');
          btn.classList.add('bg-light-surface-container-low/55', 'border-light-outline-variant/40');
        }
      });
    }

    stepSelectedDrink(delta, shouldFocus = false) {
      if (this.filteredMenuItems.length === 0) return;
      this.selectedIdx = (this.selectedIdx + delta + this.filteredMenuItems.length) % this.filteredMenuItems.length;
      this.renderSelectedPreview(true);
      if (shouldFocus) {
        document.querySelector(`#cafe-menu-list [data-select-drink="${this.selectedIdx}"]`)?.focus({ preventScroll: true });
      }
    }

    openSelectedZoom() {
      if (this.filteredMenuItems.length === 0) return;
      const { formatVnd } = window.NatifWebUtils;
      const lang = window.NatifI18n.getLang();
      const slides = this.filteredMenuItems.map((m, idx) => {
        const priceText = formatVnd(m.price, lang);
        const discStr = this.calcResidentPrice(m.price, lang);
        const residentPrice = discStr
          ? lang === 'en'
            ? `Resident -15%: ${discStr}`
            : `Cư dân -15%: ${discStr}`
          : '';
        const description =
          lang === 'en'
            ? m.descEn || m.descVi || 'Handcrafted daily at NATIF Café, No. 3 Ngo Hang Bun.'
            : m.descVi || 'Pha chế tươi mỗi ngày tại NATIF Café, Số 3 Ngõ Hàng Bún.';
        return {
          src: this.getDrinkPhoto(m, idx),
          caption: `${m.name}${m.nameEn ? ' — ' + m.nameEn : ''} • ${priceText}`,
          title: m.name || '',
          subtitle: m.nameEn || '',
          category: m.category || 'NATIF Café',
          price: priceText,
          residentPrice,
          description
        };
      });
      window.NatifLightbox?.open({
        images: slides,
        index: this.selectedIdx,
        title: lang === 'en' ? 'NATIF Café Menu' : 'Thực đơn NATIF Café',
        sidebar: true,
        sidebarTitle: lang === 'en' ? `Menu (${slides.length})` : `Thực đơn (${slides.length})`,
        onChange: (idx) => {
          this.selectedIdx = idx;
          this.renderSelectedPreview(true);
        }
      });
    }

    renderTabsAndList() {
      const { escapeHtml, formatVnd } = window.NatifWebUtils;
      const lang = window.NatifI18n.getLang();
      const tabsEl = document.getElementById('cafe-menu-tabs');
      const listEl = document.getElementById('cafe-menu-list');
      if (!listEl) return;

      const categories = [];
      this.allMenuItems.forEach((item) => {
        if (item.category && !categories.includes(item.category)) {
          categories.push(item.category);
        }
      });

      if (this.activeMenuCat !== 'all' && !categories.includes(this.activeMenuCat)) {
        this.activeMenuCat = 'all';
      }

      if (tabsEl) {
        const activeCls =
          'px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors';
        const inactiveCls =
          'px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant transition-colors';

        const allLabel = lang === 'en' ? `All (${this.allMenuItems.length})` : `Tất cả (${this.allMenuItems.length})`;
        const pills = [
          `<button type="button" data-menu-cat="all" class="${this.activeMenuCat === 'all' ? activeCls : inactiveCls}">${allLabel}</button>`
        ];

        categories.forEach((cat) => {
          const cnt = this.allMenuItems.filter((i) => i.category === cat).length;
          pills.push(
            `<button type="button" data-menu-cat="${escapeHtml(cat)}" class="${this.activeMenuCat === cat ? activeCls : inactiveCls}">${escapeHtml(cat)} (${cnt})</button>`
          );
        });

        tabsEl.innerHTML = pills.join('');
        tabsEl.querySelectorAll('[data-menu-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.activeMenuCat = btn.getAttribute('data-menu-cat') || 'all';
            this.selectedIdx = 0;
            this.syncCafeHash(this.activeMenuCat);
            this.renderTabsAndList();
          });
        });
      }

      this.filteredMenuItems =
        this.activeMenuCat === 'all'
          ? this.allMenuItems
          : this.allMenuItems.filter((item) => item.category === this.activeMenuCat);

      if (this.selectedIdx >= this.filteredMenuItems.length) this.selectedIdx = 0;

      listEl.innerHTML = this.filteredMenuItems
        .map((item, idx) => {
          const desc = lang === 'en' ? item.descEn || item.descVi || '' : item.descVi || '';
          const thumb = item.photo
            ? `<img src="${escapeHtml(item.photo)}" alt="" loading="lazy" class="w-12 h-12 rounded-lg object-cover shrink-0 bg-light-surface-container">`
            : `<span class="w-11 h-11 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 text-light-secondary inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-title-md" aria-hidden="true">local_cafe</span></span>`;

          return `
          <li>
            <button
              type="button"
              data-select-drink="${idx}"
              class="w-full p-3.5 rounded-lg bg-light-surface-container-low/55 border border-light-outline-variant/40 hover:border-light-primary/60 hover:bg-light-surface-variant/40 flex items-start justify-between gap-3 text-left transition-all group"
            >
              <div class="flex items-start gap-3 min-w-0">
                ${thumb}
                <div class="flex flex-col gap-0.5 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-title text-body-md text-light-on-surface group-hover:text-light-primary">${escapeHtml(item.name)}</span>
                    ${item.nameEn ? `<span class="font-label text-label-sm text-light-on-surface-variant">• ${escapeHtml(item.nameEn)}</span>` : ''}
                  </div>
                  ${desc ? `<p class="font-body text-label-sm text-light-on-surface-variant line-clamp-2">${escapeHtml(desc)}</p>` : ''}
                </div>
              </div>
              <span class="font-mono text-mono-md text-light-primary font-semibold tabular-nums shrink-0 pt-0.5">${escapeHtml(formatVnd(item.price, lang))}</span>
            </button>
          </li>`;
        })
        .join('');

      listEl.querySelectorAll('[data-select-drink]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedIdx = Number(btn.getAttribute('data-select-drink')) || 0;
          this.renderSelectedPreview();
        });
      });

      this.renderSelectedPreview();
    }

    bindOnce() {
      if (this.bound) return;
      this.bound = true;

      document.getElementById('drink-preview-prev')?.addEventListener('click', () => this.stepSelectedDrink(-1));
      document.getElementById('drink-preview-next')?.addEventListener('click', () => this.stepSelectedDrink(1));
      document.getElementById('drink-preview-img')?.addEventListener('click', () => this.openSelectedZoom());
      document.getElementById('btn-drink-zoom')?.addEventListener('click', () => this.openSelectedZoom());

      document.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        const lb = document.getElementById('natif-lightbox');
        if (lb && !lb.classList.contains('hidden')) return;
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        const menuRoot = document.getElementById('cafe-menu-list')?.closest('.rounded-xl');
        const focusedInsideMenu = menuRoot && menuRoot.contains(document.activeElement);
        if (!focusedInsideMenu) return;

        e.preventDefault();
        this.stepSelectedDrink(e.key === 'ArrowDown' ? 1 : -1, true);
      });
    }
  }

  window.NatifCafeWebModules = window.NatifCafeWebModules || {};
  window.NatifCafeWebModules.CafeDrinkMenu = CafeDrinkMenu;
})();
