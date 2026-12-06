/**
 * Web Section Controller: Hero & Quick Search (js/web/hero.js)
 * Component: components/web/hero.html
 */
(function () {
  'use strict';

  let bound = false;

  function renderHero(data) {
    const info = data?.info || {};
    const lang = window.NatifI18n.getLang();
    const photoEl = document.getElementById('hero-photo');
    if (photoEl && info.heroPhoto) photoEl.src = info.heroPhoto;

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
          document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
        });
        bound = true;
      }
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHero = renderHero;
})();
