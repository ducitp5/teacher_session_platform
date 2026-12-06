/**
 * Web Section Controller: NATIF Café Spotlight, Slider & Split-Pane Menu
 * (js/web/cafe.js)
 * Component: components/web/cafe.html
 */
(function () {
  'use strict';

  let cafePhotos = [];
  let menuPhotos = [];
  let allMenuItems = [];
  let filteredMenuItems = [];
  let activeMenuCat = 'all';
  let selectedIdx = 0;
  let slideIdx = 0;
  let bound = false;

  function updateCafeSlide() {
    const photoEl = document.getElementById('cafe-photo');
    const counterEl = document.getElementById('cafe-slide-counter');
    const thumbsEl = document.getElementById('cafe-thumbs');
    if (!photoEl || cafePhotos.length === 0) return;

    photoEl.src = cafePhotos[slideIdx];
    if (counterEl) counterEl.textContent = `${slideIdx + 1} / ${cafePhotos.length}`;

    if (thumbsEl) {
      thumbsEl.querySelectorAll('[data-cafe-thumb]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-cafe-thumb'));
        if (idx === slideIdx) {
          btn.classList.add('ring-2', 'ring-light-primary', 'opacity-100');
          btn.classList.remove('opacity-65');
        } else {
          btn.classList.remove('ring-2', 'ring-light-primary', 'opacity-100');
          btn.classList.add('opacity-65');
        }
      });
    }
  }

  function renderCafeThumbs() {
    const thumbsEl = document.getElementById('cafe-thumbs');
    if (!thumbsEl) return;
    thumbsEl.innerHTML = cafePhotos
      .map(
        (src, idx) => `
      <button type="button" data-cafe-thumb="${idx}" class="shrink-0 w-16 h-12 rounded-md overflow-hidden bg-light-surface-container-low opacity-65 hover:opacity-100 transition-opacity focus:outline-none">
        <img src="${src}" alt="NATIF Café #${idx + 1}" loading="lazy" class="w-full h-full object-cover">
      </button>`
      )
      .join('');

    thumbsEl.querySelectorAll('[data-cafe-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        slideIdx = Number(btn.getAttribute('data-cafe-thumb'));
        updateCafeSlide();
      });
    });
  }

  function openCafeSpaceModal() {
    if (cafePhotos.length === 0) return;
    const lang = window.NatifI18n.getLang();
    window.NatifLightbox?.open({
      images: cafePhotos,
      index: slideIdx,
      title: lang === 'en' ? 'NATIF Café Space (Ground & Mezzanine)' : 'Không gian NATIF Café (Tầng 1 & Tầng lửng)'
    });
  }

  function calcResidentPrice(rawPrice, lang) {
    const digits = Number(String(rawPrice || '').replace(/\D+/g, ''));
    if (!digits) return '';
    const discounted = Math.round((digits * 0.85) / 1000) * 1000;
    const formatted = discounted.toLocaleString('vi-VN');
    return window.NatifWebUtils.formatVnd(formatted, lang);
  }

  function getDrinkPhoto(item, idx) {
    if (item?.photo) return item.photo;
    if (menuPhotos.length > 0) return menuPhotos[idx % menuPhotos.length];
    if (cafePhotos.length > 0) return cafePhotos[0];
    return './img/natif_cafe_mezzanine.jpg';
  }

  function renderSelectedDrinkPreview(shouldScroll = false) {
    const item = filteredMenuItems[selectedIdx];
    if (!item) return;

    const { formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();

    const imgEl = document.getElementById('drink-preview-img');
    if (imgEl) {
      imgEl.src = getDrinkPhoto(item, selectedIdx);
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

    const discStr = calcResidentPrice(item.price, lang);
    setTxt(
      'drink-preview-resident',
      discStr ? (lang === 'en' ? `Resident -15%: ${discStr}` : `Cư dân -15%: ${discStr}`) : ''
    );

    const desc =
      lang === 'en'
        ? item.descEn || item.descVi || 'Handcrafted daily at NATIF Café, No. 3 Hang Bun.'
        : item.descVi || 'Pha chế tươi mỗi ngày tại NATIF Café, Số 3 Hàng Bún.';
    setTxt('drink-preview-desc', desc);
    setTxt('drink-preview-counter', `${selectedIdx + 1} / ${filteredMenuItems.length}`);

    // Highlight active row in list & scroll smoothly when stepping
    document.querySelectorAll('#cafe-menu-list [data-select-drink]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-select-drink'));
      if (idx === selectedIdx) {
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

  function stepSelectedDrink(delta, shouldFocus = false) {
    if (filteredMenuItems.length === 0) return;
    selectedIdx = (selectedIdx + delta + filteredMenuItems.length) % filteredMenuItems.length;
    renderSelectedDrinkPreview(true);
    if (shouldFocus) {
      document.querySelector(`#cafe-menu-list [data-select-drink="${selectedIdx}"]`)?.focus({ preventScroll: true });
    }
  }

  function openSelectedDrinkZoom() {
    if (filteredMenuItems.length === 0) return;
    const { formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const slides = filteredMenuItems.map((m, idx) => {
      const priceText = formatVnd(m.price, lang);
      return {
        src: getDrinkPhoto(m, idx),
        caption: `${m.name}${m.nameEn ? ' — ' + m.nameEn : ''} • ${priceText}`,
        title: m.name || '',
        subtitle: m.nameEn || m.category || '',
        price: priceText
      };
    });
    window.NatifLightbox?.open({
      images: slides,
      index: selectedIdx,
      title: lang === 'en' ? 'NATIF Café Menu' : 'Thực đơn NATIF Café',
      sidebar: true,
      sidebarTitle: lang === 'en' ? `Menu (${slides.length})` : `Thực đơn (${slides.length})`,
      onChange: (idx) => {
        selectedIdx = idx;
        renderSelectedDrinkPreview(true);
      }
    });
  }

  function renderMenuTabsAndList() {
    const { escapeHtml, formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const tabsEl = document.getElementById('cafe-menu-tabs');
    const listEl = document.getElementById('cafe-menu-list');
    if (!listEl) return;

    const categories = [];
    allMenuItems.forEach((item) => {
      if (item.category && !categories.includes(item.category)) {
        categories.push(item.category);
      }
    });

    if (activeMenuCat !== 'all' && !categories.includes(activeMenuCat)) {
      activeMenuCat = 'all';
    }

    if (tabsEl) {
      const activeCls =
        'px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant transition-colors';

      const allLabel = lang === 'en' ? `All (${allMenuItems.length})` : `Tất cả (${allMenuItems.length})`;
      const pills = [
        `<button type="button" data-menu-cat="all" class="${activeMenuCat === 'all' ? activeCls : inactiveCls}">${allLabel}</button>`
      ];

      categories.forEach((cat) => {
        const cnt = allMenuItems.filter((i) => i.category === cat).length;
        pills.push(
          `<button type="button" data-menu-cat="${escapeHtml(cat)}" class="${activeMenuCat === cat ? activeCls : inactiveCls}">${escapeHtml(cat)} (${cnt})</button>`
        );
      });

      tabsEl.innerHTML = pills.join('');
      tabsEl.querySelectorAll('[data-menu-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeMenuCat = btn.getAttribute('data-menu-cat') || 'all';
          selectedIdx = 0;
          renderMenuTabsAndList();
        });
      });
    }

    filteredMenuItems =
      activeMenuCat === 'all'
        ? allMenuItems
        : allMenuItems.filter((item) => item.category === activeMenuCat);

    if (selectedIdx >= filteredMenuItems.length) selectedIdx = 0;

    listEl.innerHTML = filteredMenuItems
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
        selectedIdx = Number(btn.getAttribute('data-select-drink')) || 0;
        renderSelectedDrinkPreview();
      });
    });

    renderSelectedDrinkPreview();
  }

  function renderCafe(data) {
    const { getGalleryPhotos } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const cafe = data?.cafe || {};
    const spaceList = getGalleryPhotos(data, 'coffeeSpace');
    menuPhotos = getGalleryPhotos(data, 'coffeeMenu');

    cafePhotos = spaceList.length > 0 ? spaceList : cafe.photo ? [cafe.photo] : [];
    if (slideIdx >= cafePhotos.length) slideIdx = 0;

    renderCafeThumbs();
    updateCafeSlide();

    const eyebrowEl = document.getElementById('cafe-eyebrow');
    if (eyebrowEl) {
      eyebrowEl.textContent =
        lang === 'en'
          ? `Ground & Mezzanine • Open ${cafe.hours || '07:00 – 22:30'}`
          : `Tầng 1 & Tầng lửng • Mở cửa ${cafe.hours || '07:00 – 22:30'}`;
    }

    const descEl = document.getElementById('cafe-desc');
    if (descEl) {
      descEl.textContent = lang === 'en' ? cafe.descEn || cafe.descVi || '' : cafe.descVi || '';
    }

    const discountEl = document.getElementById('cafe-discount-pill');
    if (discountEl) {
      discountEl.textContent = lang === 'en' ? cafe.discountEn || cafe.discountVi || '' : cafe.discountVi || '';
    }

    const menuBtnLabel = document.getElementById('btn-open-menu-photos-label');
    if (menuBtnLabel) {
      menuBtnLabel.textContent =
        lang === 'en' ? `View Menu Photos (${menuPhotos.length})` : `Xem ảnh Menu (${menuPhotos.length})`;
    }

    allMenuItems = Array.isArray(cafe.menu) ? cafe.menu.filter((item) => item.status !== 'soldout') : [];
    renderMenuTabsAndList();

    if (!bound) {
      document.getElementById('cafe-slide-prev')?.addEventListener('click', () => {
        if (cafePhotos.length === 0) return;
        slideIdx = (slideIdx - 1 + cafePhotos.length) % cafePhotos.length;
        updateCafeSlide();
      });
      document.getElementById('cafe-slide-next')?.addEventListener('click', () => {
        if (cafePhotos.length === 0) return;
        slideIdx = (slideIdx + 1) % cafePhotos.length;
        updateCafeSlide();
      });
      document.getElementById('cafe-photo')?.addEventListener('click', openCafeSpaceModal);
      document.getElementById('btn-cafe-lightbox')?.addEventListener('click', openCafeSpaceModal);

      document.getElementById('btn-open-menu-photos')?.addEventListener('click', () => {
        if (menuPhotos.length === 0) return;
        const curLang = window.NatifI18n.getLang();
        window.NatifLightbox?.open({
          images: menuPhotos,
          index: 0,
          title: curLang === 'en' ? 'NATIF Café — Menu & Signature Drinks' : 'Thực đơn & Đồ uống NATIF Café'
        });
      });

      document.getElementById('drink-preview-prev')?.addEventListener('click', () => stepSelectedDrink(-1));
      document.getElementById('drink-preview-next')?.addEventListener('click', () => stepSelectedDrink(1));
      document.getElementById('drink-preview-img')?.addEventListener('click', openSelectedDrinkZoom);
      document.getElementById('btn-drink-zoom')?.addEventListener('click', openSelectedDrinkZoom);

      document.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        const lb = document.getElementById('natif-lightbox');
        if (lb && !lb.classList.contains('hidden')) return; // Lightbox handles Up/Down when open
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        const menuRoot = document.getElementById('cafe-menu-list')?.closest('.rounded-xl');
        const focusedInsideMenu = menuRoot && menuRoot.contains(document.activeElement);
        if (!focusedInsideMenu) return;

        e.preventDefault();
        stepSelectedDrink(e.key === 'ArrowDown' ? 1 : -1, true);
      });

      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderCafe = renderCafe;
})();
