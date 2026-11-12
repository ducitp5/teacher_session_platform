/**
 * Owner Guide Page Orchestrator (js/guide.js)
 *
 * Loads modular guide HTML components (`components/web/guide/*.html`)
 * and binds the bar name & copyright year in the common header/footer.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader) {
      await window.ComponentLoader.loadAllComponents();
    }

    if (window.SiteStorage) {
      const siteData = await window.SiteStorage.loadSiteData();
      const s = window.HibikiSections || {};
      if (s.renderHeader) s.renderHeader(siteData);
      if (s.renderFooter) s.renderFooter(siteData);
    }
  });
})();
