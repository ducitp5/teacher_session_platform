/**
 * Main Public Homepage Orchestrator (js/main.js)
 * Extends shared client lifecycle via `window.BTigerClientApp.boot()`.
 */
(function () {
  'use strict';

  window.BTigerClientApp.boot((data, s) => {
    if (s.renderHero) s.renderHero(data);
    if (s.renderBuffet) s.renderBuffet(data);
    if (s.renderMenu) s.renderMenu(data);
    if (s.renderGallery) s.renderGallery(data);
    if (s.renderPricing) s.renderPricing(data);
    if (s.renderContact) s.renderContact(data);
  });
})();
