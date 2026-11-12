/**
 * Main Public Website Orchestrator (js/main.js)
 *
 * Coordinates loading the HTML components (`components/*.html`),
 * fetching site data (`Firebase` or `api/site.json`),
 * and invoking each section's controller in `js/sections/*.js`.
 */
(function () {
  'use strict';

  function renderSite(data) {
    const s = window.HibikiSections || {};
    if (s.renderHeader) s.renderHeader(data);
    if (s.renderHero) s.renderHero(data);
    if (s.renderAbout) s.renderAbout(data);
    if (s.renderMenu) s.renderMenu(data);
    if (s.renderEvents) s.renderEvents(data);
    if (s.renderGallery) s.renderGallery(data);
    if (s.renderVisit) s.renderVisit(data);
    if (s.renderFooter) s.renderFooter(data);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader) {
      await window.ComponentLoader.loadAllComponents();
    }
    if (window.SiteStorage) {
      const siteData = await window.SiteStorage.loadSiteData();
      renderSite(siteData);
    }
  });
})();
