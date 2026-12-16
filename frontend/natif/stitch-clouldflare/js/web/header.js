/**
 * Web Section Controller: Unified Header (js/web/header.js)
 * Component: components/web/header.html
 *
 * Automatically adapts anchor links for both index.html (smooth in-page anchors)
 * and detail.html (links back to ./index.html#section, Book CTA to #reserve-card).
 */
(function () {
  'use strict';

  function renderHeader(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('nav-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('nav-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;

    const lang = window.NatifI18n?.getLang() || 'vi';
    const brandSubEl = document.getElementById('nav-brand-sub');
    const shortAddr = lang === 'en' ? info.shortAddressEn || info.addressEn : info.shortAddressVi || info.addressVi;
    if (brandSubEl && shortAddr) brandSubEl.textContent = shortAddr;

    const isHome = Boolean(document.getElementById('can-ho'));
    const brandLink = document.getElementById('nav-brand-link');
    if (brandLink) brandLink.setAttribute('href', isHome ? '#top' : './index.html');

    document.querySelectorAll('#primary-nav [data-section-link]').forEach((a) => {
      const hash = a.getAttribute('data-section-link');
      a.setAttribute('href', isHome ? hash : `./index.html${hash}`);
    });

    const bookCta = document.getElementById('nav-book-cta');
    if (bookCta) {
      bookCta.setAttribute('href', document.getElementById('reserve-card') ? '#reserve-card' : '#lien-he');
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHeader = renderHeader;
})();
