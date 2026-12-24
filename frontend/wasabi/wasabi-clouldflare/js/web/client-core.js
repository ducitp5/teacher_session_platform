/**
 * Shared Client Bootstrap & Lifecycle Orchestrator (js/web/client-core.js)
 *
 * Loads core.js, utils.js, header.js, footer.js, and provides `window.WasabiClientApp.boot(renderPage)`
 * with Cloudflare clean-URL hash scrolling, shrinking sticky header, and #pagetop visibility.
 */
(function () {
  'use strict';

  const SHARED_CLIENT_SCRIPTS = [
    './js/config/core.js',
    './js/web/utils.js',
    './js/web/header.js',
    './js/web/footer.js'
  ];

  const PAGE_SCRIPTS = {
    home: [
      './js/web/hero.js',
      './js/web/news.js',
      './js/web/venues.js',
      './js/web/experiences.js',
      './js/main.js'
    ],
    venue: [
      './js/web/venue-detail.js',
      './js/venue.js'
    ]
  };

  const pageName = document.currentScript?.dataset?.page || '';
  const allScripts = SHARED_CLIENT_SCRIPTS.concat(PAGE_SCRIPTS[pageName] || []);

  allScripts.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  function initScrollEffects() {
    if (window.__wasabiScrollBound) return;
    window.__wasabiScrollBound = true;

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const header = document.getElementById('site-header');
      if (header) header.classList.toggle('is-shrunk', y > 50);

      const pagetop = document.getElementById('pagetop');
      if (pagetop) pagetop.classList.toggle('is-shown', y > 220);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function boot(renderPage) {
    let currentData = null;
    let initialHashScrolled = false;

    function scrollToCurrentHash(behavior = 'smooth') {
      const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
      if (!rawHash) return;
      const sectionId = rawHash.split('/')[0];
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
      window.WasabiI18n.applyTranslations();
      window.WasabiTheme.syncButtons();

      const s = window.WasabiSections || {};
      if (s.renderHeader) s.renderHeader(data);
      if (typeof renderPage === 'function') renderPage(data, s);
      if (s.renderFooter) s.renderFooter(data);

      window.WasabiWebUtils.initRevealObserver();
      initScrollEffects();

      if (!initialHashScrolled && window.location.hash) {
        initialHashScrolled = true;
        scrollToCurrentHash('smooth');
      }
    }

    document.addEventListener('DOMContentLoaded', async () => {
      window.WasabiI18n.onChange(() => {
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

  window.WasabiClientApp = { boot };
})();
