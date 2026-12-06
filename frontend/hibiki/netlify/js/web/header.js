/**
 * Header & Announcement Banner Component Controller (js/sections/header.js)
 * Corresponds to: components/header.html
 */
(function () {
  'use strict';

  function isHomePage() {
    return Boolean(document.querySelector('.site'));
  }

  function normalizeHeaderLinks() {
    if (!isHomePage()) return;
    document.querySelectorAll('header.nav a[href*="#"]').forEach((link) => {
      const hash = link.getAttribute('href').split('#')[1];
      if (hash) {
        link.setAttribute('href', `#${hash}`);
      }
    });
  }

  document.addEventListener('click', (event) => {
    if (!isHomePage()) return;
    const link = event.target.closest('header.nav a[href*="#"]');
    if (!link) return;
    const hash = link.getAttribute('href').split('#')[1];
    if (!hash) return;
    const target = document.getElementById(hash);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
    if (window.location.hash !== `#${hash}`) {
      history.pushState(null, '', `#${hash}`);
    }
  });

  function renderHeader(data) {
    const { info } = data;
    document.title = `${info.name} — ${info.tagline}`;
    normalizeHeaderLinks();

    const announcementEl = document.getElementById('announcement-banner');
    if (announcementEl) {
      if (info.announcement) {
        announcementEl.textContent = info.announcement;
        announcementEl.classList.remove('hidden');
      } else {
        announcementEl.classList.add('hidden');
      }
    }

    const brandEl = document.getElementById('nav-brand');
    if (brandEl) brandEl.textContent = info.name;
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderHeader = renderHeader;
})();

