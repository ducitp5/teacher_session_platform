/**
 * Main Public Homepage Orchestrator (js/main.js)
 *
 * Uses `window.SiteStorage.bindCachedData()` for instant 0ms render from IndexedDB
 * and automatic background sync from Firebase / Cloudflare KV / `./api/site.json`.
 */
(function () {
  'use strict';

  let currentData = null;

  function renderSite(data) {
    if (!data || !data.info) return;
    currentData = data;
    window.NatifWebUtils.applySiteTheme(data);
    window.NatifI18n.applyTranslations();

    const s = window.NatifSections || {};
    if (s.renderHeader) s.renderHeader(data);
    if (s.renderHero) s.renderHero(data);
    if (s.renderApartments) s.renderApartments(data);
    if (s.renderCafe) s.renderCafe(data);
    if (s.renderGallery) s.renderGallery(data);
    if (s.renderPricing) s.renderPricing(data);
    if (s.renderContact) s.renderContact(data);
    if (s.renderFooter) s.renderFooter(data);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    window.NatifI18n.onChange(() => {
      if (currentData) renderSite(currentData);
    });

    await window.SiteStorage.bindCachedData((data) => {
      renderSite(data);
    });
  });
})();
