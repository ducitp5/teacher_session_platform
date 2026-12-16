/**
 * Shared Client Bootstrap & Lifecycle Orchestrator (js/web/client-core.js)
 *
 * Included once in index.html, detail.html (and any future client page):
 *  1. Loads common core & layout scripts (core.js, utils.js, lightbox.js, header.js, footer.js)
 *  2. Provides `window.NatifClientApp.boot(renderPage)` to handle theme, i18n, header, footer,
 *     and IndexedDB + Firebase sync in one shared place.
 */
(function () {
  'use strict';

  const SHARED_CLIENT_SCRIPTS = [
    './js/config/core.js',
    './js/web/utils.js',
    './js/models/apartment.js',
    './js/web/lightbox.js',
    './js/web/header.js',
    './js/web/footer.js',
    './js/web/analytics.js'
  ];

  SHARED_CLIENT_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  const LEGACY_SECTION_ALIASES = {
    'can-ho': 'apartments',
    'thu-vien': 'gallery',
    'bang-gia': 'pricing',
    'lien-he': 'contact'
  };

  function boot(renderPage) {
    let currentData = null;
    let initialHashScrolled = false;

    function scrollToCurrentHash(behavior = 'smooth') {
      const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
      if (!rawHash) return;
      const baseId = rawHash.split('/')[0];
      const sectionId = LEGACY_SECTION_ALIASES[baseId] || baseId;
      if (!sectionId) return;
      const target = document.getElementById(sectionId);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior, block: 'start' });
        });
      }
    }

    function renderAll(data) {
      if (!data || !data.info) return;
      currentData = data;
      window.NatifWebUtils.applySiteTheme(data);
      window.NatifI18n.applyTranslations();

      const s = window.NatifSections || {};
      if (s.renderHeader) s.renderHeader(data);
      if (typeof renderPage === 'function') renderPage(data, s);
      if (s.renderFooter) s.renderFooter(data);

      if (!initialHashScrolled && window.location.hash) {
        initialHashScrolled = true;
        scrollToCurrentHash('smooth');
      }
    }

    document.addEventListener('DOMContentLoaded', async () => {
      window.NatifI18n.onChange(() => {
        if (currentData) renderAll(currentData);
      });

      window.addEventListener('hashchange', () => {
        scrollToCurrentHash('smooth');
      });

      await window.SiteStorage.bindCachedData((data) => {
        renderAll(data);
      });
    });
  }

  window.NatifClientApp = { boot };
})();
