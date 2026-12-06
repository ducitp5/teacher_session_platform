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
    './js/web/footer.js'
  ];

  SHARED_CLIENT_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  function boot(renderPage) {
    let currentData = null;

    function renderAll(data) {
      if (!data || !data.info) return;
      currentData = data;
      window.NatifWebUtils.applySiteTheme(data);
      window.NatifI18n.applyTranslations();

      const s = window.NatifSections || {};
      if (s.renderHeader) s.renderHeader(data);
      if (typeof renderPage === 'function') renderPage(data, s);
      if (s.renderFooter) s.renderFooter(data);
    }

    document.addEventListener('DOMContentLoaded', async () => {
      window.NatifI18n.onChange(() => {
        if (currentData) renderAll(currentData);
      });

      await window.SiteStorage.bindCachedData((data) => {
        renderAll(data);
      });
    });
  }

  window.NatifClientApp = { boot };
})();
