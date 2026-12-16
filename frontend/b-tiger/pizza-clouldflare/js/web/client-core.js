/**
 * Shared Client Bootstrap & Lifecycle Orchestrator (js/web/client-core.js)
 *
 * Loads core.js, utils.js, lightbox.js, header.js, footer.js, and provides
 * `window.BTigerClientApp.boot(renderPage)` with Cloudflare-safe async hash scrolling.
 */
(function () {
  'use strict';

  const SHARED_CLIENT_SCRIPTS = [
    './js/config/core.js',
    './js/web/utils.js',
    './js/web/lightbox.js',
    './js/web/header.js',
    './js/web/footer.js'
  ];

  SHARED_CLIENT_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  function scrollToHashIfPresent() {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  function boot(renderPage) {
    let currentData = null;
    let didInitialHashScroll = false;

    function renderAll(data) {
      if (!data || !data.info) return;
      currentData = data;
      window.BTigerWebUtils.applySiteTheme(data);
      window.BTigerI18n.applyTranslations();

      const s = window.BTigerSections || {};
      if (s.renderHeader) s.renderHeader(data);
      if (typeof renderPage === 'function') renderPage(data, s);
      if (s.renderFooter) s.renderFooter(data);

      if (!didInitialHashScroll) {
        didInitialHashScroll = true;
        scrollToHashIfPresent();
      }
    }

    document.addEventListener('DOMContentLoaded', async () => {
      window.BTigerI18n.onChange(() => {
        if (currentData) renderAll(currentData);
      });

      await window.SiteStorage.bindCachedData((data) => {
        renderAll(data);
      });
    });
  }

  window.BTigerClientApp = { boot };
})();
