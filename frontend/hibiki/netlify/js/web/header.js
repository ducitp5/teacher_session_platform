/**
 * Header & Announcement Banner Component Controller (js/sections/header.js)
 * Corresponds to: components/header.html
 */
(function () {
  'use strict';

  function renderHeader(data) {
    const { info } = data;
    document.title = `${info.name} — ${info.tagline}`;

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

