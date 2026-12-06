/**
 * Apartment Detail Page Orchestrator (js/detail.js)
 * Extends shared client lifecycle via `window.NatifClientApp.boot()`.
 */
(function () {
  'use strict';

  window.NatifClientApp.boot((data, s) => {
    if (s.renderDetail) s.renderDetail(data);
  });
})();
