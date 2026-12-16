/**
 * Web Section Controller: Hero, Cover Slider & Zoom Lightbox (js/web/hero.js)
 * Component: components/web/hero.html
 */
(function () {
  'use strict';

  let bound = false;
  let latestInfo = {};
  let coverPhotos = [];
  let slideIdx = 0;
  let autoTimer = null;

  function buildCoverPhotos(data) {
    const info = data?.info || {};
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];

    // 1. Custom cover photos explicitly selected in Admin (puts chosen cover photo first)
    if (Array.isArray(info.heroPhotoIds) && info.heroPhotoIds.length > 0) {
      const byId = new Map(store.filter((item) => item && item.id && item.dataUrl).map((item) => [item.id, item.dataUrl]));
      const chosen = info.heroPhotoIds.map((id) => byId.get(id)).filter(Boolean);
      if (chosen.length > 0) {
        if (info.heroPhoto && chosen.includes(info.heroPhoto)) {
          return [info.heroPhoto, ...chosen.filter((src) => src !== info.heroPhoto)];
        }
        return chosen;
      }
    }

    // 2. Fallback: featured heroPhoto + general album photos
    const generalPhotos = store
      .filter((item) => item && item.category === 'general' && item.id !== 'core-logo' && item.dataUrl)
      .map((item) => item.dataUrl);

    const result = [];
    if (info.heroPhoto) result.push(info.heroPhoto);
    generalPhotos.forEach((src) => {
      if (!result.includes(src)) result.push(src);
    });
    return result;
  }

  function updateHeroSlide() {
    const photoEl = document.getElementById('hero-photo');
    const prevBtn = document.getElementById('hero-slide-prev');
    const nextBtn = document.getElementById('hero-slide-next');
    const counterEl = document.getElementById('hero-slide-counter');
    if (!photoEl || coverPhotos.length === 0) return;

    photoEl.src = coverPhotos[slideIdx];
    const hasMultiple = coverPhotos.length > 1;
    prevBtn?.classList.toggle('hidden', !hasMultiple);
    nextBtn?.classList.toggle('hidden', !hasMultiple);
    counterEl?.classList.toggle('hidden', !hasMultiple);
    if (counterEl && hasMultiple) {
      counterEl.textContent = `${slideIdx + 1} / ${coverPhotos.length}`;
    }
  }

  function startAutoSlide() {
    clearInterval(autoTimer);
    if (coverPhotos.length <= 1) return;
    autoTimer = setInterval(() => {
      slideIdx = (slideIdx + 1) % coverPhotos.length;
      updateHeroSlide();
    }, 5000);
  }

  function openHeroLightbox() {
    if (coverPhotos.length === 0) return;
    const lang = window.NatifI18n.getLang();
    const addr =
      lang === 'en'
        ? latestInfo.addressEn || 'No. 3 Ngo Hang Bun, Hanoi'
        : latestInfo.addressVi || 'Số 3 Ngõ Hàng Bún, Hà Nội';
    window.NatifLightbox?.open({
      images: coverPhotos,
      index: slideIdx,
      title: lang === 'en' ? `NATIF Building — ${addr}` : `Tòa nhà NATIF — ${addr}`
    });
  }

  function renderHero(data) {
    const info = data?.info || {};
    latestInfo = info;
    const lang = window.NatifI18n.getLang();

    const heroBadgeEl = document.getElementById('hero-badge');
    const fullAddr = lang === 'en' ? info.addressEn : info.addressVi;
    if (heroBadgeEl && fullAddr) {
      const area = info.buildingArea || '145m²';
      heroBadgeEl.textContent = `${fullAddr} • ${area}`;
    }

    coverPhotos = buildCoverPhotos(data);
    if (slideIdx >= coverPhotos.length) slideIdx = 0;
    updateHeroSlide();
    startAutoSlide();

    const heroDescEl = document.getElementById('hero-desc');
    const customHeroDesc = lang === 'en' ? info.heroDescEn : info.heroDescVi;
    if (heroDescEl && customHeroDesc) heroDescEl.textContent = customHeroDesc;

    const heroPhoneText = document.getElementById('hero-phone-text');
    if (heroPhoneText && info.phone) heroPhoneText.textContent = info.phone;
    const heroPhoneLink = document.getElementById('hero-phone-link');
    if (heroPhoneLink && info.phone) heroPhoneLink.href = 'tel:' + String(info.phone).replace(/\s+/g, '');
    const heroZaloLink = document.getElementById('hero-zalo-link');
    if (heroZaloLink && info.zaloUrl) heroZaloLink.href = info.zaloUrl;

    const totalEl = document.getElementById('stat-total-units');
    if (totalEl && Array.isArray(data?.units)) {
      totalEl.textContent = String(data.units.length);
    }

    if (!bound) {
      document.getElementById('hero-slide-prev')?.addEventListener('click', () => {
        if (coverPhotos.length <= 1) return;
        slideIdx = (slideIdx - 1 + coverPhotos.length) % coverPhotos.length;
        updateHeroSlide();
        startAutoSlide();
      });

      document.getElementById('hero-slide-next')?.addEventListener('click', () => {
        if (coverPhotos.length <= 1) return;
        slideIdx = (slideIdx + 1) % coverPhotos.length;
        updateHeroSlide();
        startAutoSlide();
      });

      document.getElementById('hero-photo')?.addEventListener('click', openHeroLightbox);
      document.getElementById('btn-hero-lightbox')?.addEventListener('click', openHeroLightbox);

      const box = document.getElementById('hero-slider-box');
      box?.addEventListener('mouseenter', () => clearInterval(autoTimer));
      box?.addEventListener('mouseleave', startAutoSlide);

      const form = document.getElementById('quick-search-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const room = document.getElementById('quick-room')?.value || '1br';
          const date = document.getElementById('quick-checkin')?.value || '';
          const bookingSelect = document.getElementById('booking-room-select');
          const bookingDate = document.getElementById('booking-date-input');
          if (bookingSelect) bookingSelect.value = room;
          if (bookingDate && date) bookingDate.value = date;
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHero = renderHero;
})();
