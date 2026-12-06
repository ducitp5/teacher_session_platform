/**
 * Main Public Homepage Orchestrator (js/main.js)
 * Extends shared client lifecycle via `window.NatifClientApp.boot()`.
 */
(function () {
  'use strict';

  window.NatifClientApp.boot((data, s) => {
    if (s.renderHero) s.renderHero(data);
    if (s.renderApartments) s.renderApartments(data);
    if (s.renderCafe) s.renderCafe(data);
    if (s.renderGallery) s.renderGallery(data);
    if (s.renderPricing) s.renderPricing(data);
    if (s.renderContact) s.renderContact(data);
  });
})();
