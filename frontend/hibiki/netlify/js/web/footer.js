/**
 * Footer Section Component Controller (js/sections/footer.js)
 * Corresponds to: components/footer.html
 */
(function () {
  'use strict';

  function renderFooter(data) {
    const { info } = data;

    const footerYear = document.getElementById('footer-year');
    if (footerYear) footerYear.textContent = new Date().getFullYear();

    const footerBrand = document.getElementById('footer-brand');
    if (footerBrand) footerBrand.textContent = info.name;
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderFooter = renderFooter;
})();

