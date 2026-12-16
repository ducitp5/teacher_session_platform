/**
 * Web Section Controller: Footer (js/web/footer.js)
 */
(function () {
  'use strict';

  function renderFooter(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('footer-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('footer-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;
    const fbEl = document.getElementById('footer-fb');
    if (fbEl && info.facebookUrl) fbEl.href = info.facebookUrl;
    const igEl = document.getElementById('footer-ig');
    if (igEl && info.instagramUrl) igEl.href = info.instagramUrl;
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderFooter = renderFooter;
})();
