/**
 * Web Section Controller: Unified Header (js/web/header.js)
 * Component: components/web/header.html
 *
 * Normalizes anchor links for Cloudflare clean URLs so same-page clicks scroll smoothly
 * without triggering an `/index.html` -> `/` reload.
 */
(function () {
  'use strict';

  function bindSmoothAnchors() {
    document.querySelectorAll('[data-section-link]').forEach((a) => {
      if (a.dataset.smoothBound === '1') return;
      a.dataset.smoothBound = '1';
      a.addEventListener('click', (e) => {
        const hash = a.getAttribute('data-section-link');
        if (!hash || !hash.startsWith('#')) return;
        const target = document.getElementById(hash.slice(1));
        if (target) {
          e.preventDefault();
          history.replaceState(null, '', hash);
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function renderHeader(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('nav-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('nav-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;

    const isHome = Boolean(document.getElementById('quay-buffet'));
    const brandLink = document.getElementById('nav-brand-link');
    if (brandLink) brandLink.setAttribute('href', isHome ? '#top' : './index.html');

    document.querySelectorAll('[data-section-link]').forEach((a) => {
      const hash = a.getAttribute('data-section-link');
      a.setAttribute('href', isHome ? hash : `./index.html${hash}`);
    });

    if (isHome) bindSmoothAnchors();
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderHeader = renderHeader;
})();
