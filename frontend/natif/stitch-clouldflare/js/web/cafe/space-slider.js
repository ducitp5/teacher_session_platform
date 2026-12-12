/**
 * Web Café Sub-Controller: Space Slider & Story Card
 * (js/web/cafe/space-slider.js)
 *
 * Manages Row 1 of components/web/cafe.html:
 * Café space photo slider, thumbnail strip, hours/discount/story copy, and menu-photos lightbox button.
 */
(function () {
  'use strict';

  class CafeSpaceSlider {
    constructor() {
      this.cafePhotos = [];
      this.menuPhotos = [];
      this.slideIdx = 0;
      this.bound = false;
    }

    render(data) {
      const { getGalleryPhotos, resolveSlidePhotos } = window.NatifWebUtils;
      const lang = window.NatifI18n.getLang();
      const cafe = data?.cafe || {};

      this.menuPhotos = getGalleryPhotos(data, 'coffeeMenu');
      this.cafePhotos = resolveSlidePhotos(data, cafe.slidePhotoIds, cafe.photo, 'coffeeSpace');
      if (this.slideIdx >= this.cafePhotos.length) this.slideIdx = 0;

      this.renderThumbs();
      this.updateSlide();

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
          lang === 'en' ? `View Menu Photos (${this.menuPhotos.length})` : `Xem ảnh Menu (${this.menuPhotos.length})`;
      }

      this.bindOnce();
    }

    updateSlide() {
      const photoEl = document.getElementById('cafe-photo');
      const counterEl = document.getElementById('cafe-slide-counter');
      const thumbsEl = document.getElementById('cafe-thumbs');
      if (!photoEl || this.cafePhotos.length === 0) return;

      photoEl.src = this.cafePhotos[this.slideIdx];
      if (counterEl) counterEl.textContent = `${this.slideIdx + 1} / ${this.cafePhotos.length}`;

      if (thumbsEl) {
        thumbsEl.querySelectorAll('[data-cafe-thumb]').forEach((btn) => {
          const idx = Number(btn.getAttribute('data-cafe-thumb'));
          if (idx === this.slideIdx) {
            btn.classList.add('ring-2', 'ring-light-primary', 'opacity-100');
            btn.classList.remove('opacity-65');
          } else {
            btn.classList.remove('ring-2', 'ring-light-primary', 'opacity-100');
            btn.classList.add('opacity-65');
          }
        });
      }
    }

    renderThumbs() {
      const thumbsEl = document.getElementById('cafe-thumbs');
      if (!thumbsEl) return;
      thumbsEl.innerHTML = this.cafePhotos
        .map(
          (src, idx) => `
        <button type="button" data-cafe-thumb="${idx}" class="shrink-0 w-16 h-12 rounded-md overflow-hidden bg-light-surface-container-low opacity-65 hover:opacity-100 transition-opacity focus:outline-none">
          <img src="${src}" alt="NATIF Café #${idx + 1}" loading="lazy" class="w-full h-full object-cover">
        </button>`
        )
        .join('');

      thumbsEl.querySelectorAll('[data-cafe-thumb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.slideIdx = Number(btn.getAttribute('data-cafe-thumb'));
          this.updateSlide();
        });
      });
    }

    openSpaceLightbox() {
      if (this.cafePhotos.length === 0) return;
      const lang = window.NatifI18n.getLang();
      window.NatifLightbox?.open({
        images: this.cafePhotos,
        index: this.slideIdx,
        title: lang === 'en' ? 'NATIF Café Space (Ground & Mezzanine)' : 'Không gian NATIF Café (Tầng 1 & Tầng lửng)'
      });
    }

    bindOnce() {
      if (this.bound) return;
      this.bound = true;

      document.getElementById('cafe-slide-prev')?.addEventListener('click', () => {
        if (this.cafePhotos.length === 0) return;
        this.slideIdx = (this.slideIdx - 1 + this.cafePhotos.length) % this.cafePhotos.length;
        this.updateSlide();
      });

      document.getElementById('cafe-slide-next')?.addEventListener('click', () => {
        if (this.cafePhotos.length === 0) return;
        this.slideIdx = (this.slideIdx + 1) % this.cafePhotos.length;
        this.updateSlide();
      });

      document.getElementById('cafe-photo')?.addEventListener('click', () => this.openSpaceLightbox());
      document.getElementById('btn-cafe-lightbox')?.addEventListener('click', () => this.openSpaceLightbox());

      document.getElementById('btn-open-menu-photos')?.addEventListener('click', () => {
        if (this.menuPhotos.length === 0) return;
        const curLang = window.NatifI18n.getLang();
        window.NatifLightbox?.open({
          images: this.menuPhotos,
          index: 0,
          title: curLang === 'en' ? 'NATIF Café — Menu & Signature Drinks' : 'Thực đơn & Đồ uống NATIF Café'
        });
      });
    }
  }

  window.NatifCafeWebModules = window.NatifCafeWebModules || {};
  window.NatifCafeWebModules.CafeSpaceSlider = CafeSpaceSlider;
})();
