/**
 * Web Section Controller: NATIF Café Spotlight, Slider & Menu (js/web/cafe.js)
 * Component: components/web/cafe.html
 */
(function () {
  'use strict';

  let cafePhotos = [];
  let menuPhotos = [];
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

  function renderCafe(data) {
    const { escapeHtml, formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const cafe = data?.cafe || {};
    const spaceList = Array.isArray(data?.galleries?.coffeeSpace) ? data.galleries.coffeeSpace : [];
    menuPhotos = Array.isArray(data?.galleries?.coffeeMenu) ? data.galleries.coffeeMenu : [];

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

    const menuList = document.getElementById('cafe-menu-list');
    if (menuList && Array.isArray(cafe.menu)) {
      const availableItems = cafe.menu.filter((item) => item.status !== 'soldout');
      menuList.innerHTML = availableItems
        .map(
          (item) => `
          <li class="py-2.5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-2.5">
              <span class="font-body text-body-md text-light-on-surface">${escapeHtml(item.name)}</span>
              <span class="px-2 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">${escapeHtml(item.category)}</span>
            </div>
            <span class="font-mono text-mono-md text-light-primary tabular-nums">${escapeHtml(formatVnd(item.price, lang))}</span>
          </li>`
        )
        .join('');
    }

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
      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderCafe = renderCafe;
})();
