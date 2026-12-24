/**
 * Venue Detail Page Orchestrator (js/venue.js)
 */
(function () {
  'use strict';

  let latestData = null;

  window.WasabiClientApp.boot((data, sections) => {
    latestData = data;
    if (sections.renderVenueDetail) sections.renderVenueDetail(data);
  });

  window.addEventListener('hashchange', () => {
    if (latestData && window.WasabiSections?.renderVenueDetail) {
      window.WasabiSections.renderVenueDetail(latestData);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
})();
