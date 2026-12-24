/**
 * Hero Section Controller (js/web/hero.js)
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  window.WasabiSections.renderHero = function renderHero(data) {
    const info = data.info || {};
    const { pickLang, telHref } = window.WasabiWebUtils;

    const photoEl = document.getElementById('hero-photo');
    if (photoEl && info.heroPhoto) {
      photoEl.src = info.heroPhoto;
    }

    const headlineEl = document.getElementById('hero-headline');
    if (headlineEl) {
      headlineEl.textContent = pickLang(info, 'heroHeadline');
    }

    const phoneText = document.getElementById('hero-phone-text');
    const phoneLink = document.getElementById('hero-phone-link');
    if (phoneText) phoneText.textContent = info.phone || '';
    if (phoneLink) phoneLink.href = telHref(info.phone);
  };
})();
