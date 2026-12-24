/**
 * Dedicated Events Page Orchestrator (js/event.js)
 */
(function () {
  'use strict';

  let latestData = null;

  window.WasabiClientApp.boot((data, sections) => {
    latestData = data;
    if (sections.renderEventPage) sections.renderEventPage(data, { fromUrl: true });
  });

  window.addEventListener('hashchange', () => {
    if (latestData && window.WasabiSections?.renderEventPage) {
      window.WasabiSections.renderEventPage(latestData, { fromUrl: true });
    }
  });
})();
