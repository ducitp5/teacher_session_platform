/**
 * Main Public Website Orchestrator (js/main.js)
 *
 * Uses the shared `window.SiteStorage.bindCachedData(renderSite)` so the page renders
 * instantaneously from IndexedDB cache and smoothly updates when Firebase responds.
 */
(function () {
  'use strict';

  function renderSite(data) {
    if (!data || !data.info) return;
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

  let initialHashHandled = false;

  function scrollToInitialHash() {
    if (initialHashHandled || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    initialHashHandled = true;
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await window.SiteStorage.bindCachedData((data) => {
      renderSite(data);
      scrollToInitialHash();
    });
    scrollToInitialHash();
  });
})();
