/**
 * Web Section Controller: Footer (js/web/footer.js)
 * Component: components/web/footer.html
 */
(function () {
  'use strict';

  function renderFooter(data) {
    const info = data?.info || {};
    const brandEl = document.getElementById('footer-brand');
    if (brandEl && info.fullName) brandEl.textContent = info.fullName;

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderFooter = renderFooter;
})();
