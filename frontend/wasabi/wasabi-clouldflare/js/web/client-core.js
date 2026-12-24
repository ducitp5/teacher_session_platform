/**
 * Shared Client Bootstrap & Lifecycle Orchestrator (js/web/client-core.js)
 *
 * Loads core.js, utils.js, header.js, footer.js, and provides `window.WasabiClientApp.boot(renderPage)`
 * with Cloudflare clean-URL hash scrolling, shrinking sticky header, and #pagetop visibility.
 */
(function () {
  'use strict';

  const SHARED_CLIENT_SCRIPTS = [
    './js/core/core.js',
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
    ],
    event: [
      './js/web/event-page.js',
      './js/event.js'
    ]
  };

  const pageName = document.currentScript?.dataset?.page || '';
  const allScripts = SHARED_CLIENT_SCRIPTS.concat(PAGE_SCRIPTS[pageName] || []);

  allScripts.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  function syncHeaderHeightVar() {
    const header = document.getElementById('site-header');
    if (!header) return;
    if (window.innerWidth <= 900) {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--wasabi-header-h', `${h}px`);
    } else {
      document.documentElement.style.removeProperty('--wasabi-header-h');
    }
  }

  function updateStickyTabsState() {
    document.querySelectorAll('[data-sticky-tabs]').forEach((el) => {
      const stickyTop = parseFloat(getComputedStyle(el).top) || 0;
      const rect = el.getBoundingClientRect();
      el.classList.toggle('is-stuck', rect.top <= stickyTop + 2);
    });
  }

  function initScrollEffects() {
    syncHeaderHeightVar();
    updateStickyTabsState();
    if (window.__wasabiScrollBound) return;
    window.__wasabiScrollBound = true;

    const header = document.getElementById('site-header');
    if (header && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        syncHeaderHeightVar();
        updateStickyTabsState();
      });
      ro.observe(header);
    }

    let rafId = 0;
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const hdr = document.getElementById('site-header');
      const shrunk = y > 50;
      if (hdr) hdr.classList.toggle('is-shrunk', shrunk);
      document.body.classList.toggle('is-header-shrunk', shrunk);

      const pagetop = document.getElementById('pagetop');
      if (pagetop) pagetop.classList.toggle('is-shown', y > 220);

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          updateStickyTabsState();
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      syncHeaderHeightVar();
      updateStickyTabsState();
    }, { passive: true });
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
