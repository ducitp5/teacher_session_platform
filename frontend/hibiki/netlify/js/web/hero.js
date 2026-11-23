/**
 * Hero Section Component Controller (js/sections/hero.js)
 * Corresponds to: components/hero.html
 */
(function () {
  'use strict';

  function renderHero(data) {
    const { info } = data;
    const { getOpenStatus } = window.HibikiUtils;

    const heroImg = document.getElementById('hero-img');
    if (heroImg && info.coverImage) heroImg.src = info.coverImage;

    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) heroTitle.textContent = info.name;

    const heroTagline = document.getElementById('hero-tagline');
    if (heroTagline) heroTagline.textContent = info.tagline;

    const heroIntro = document.getElementById('hero-intro');
    if (heroIntro) heroIntro.textContent = info.intro;

    const statusBadge = document.getElementById('status-badge');
    const statusText = document.getElementById('status-text');
    if (statusBadge && statusText && Array.isArray(info.hours)) {
      const status = getOpenStatus(info.hours);
      statusBadge.classList.toggle('is-open', status.open);
      statusText.textContent = status.label;
    }
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderHero = renderHero;
})();

