/**
 * Web Section Controller: Header (js/web/header.js)
 * Component: components/web/header.html
 */
(function () {
  'use strict';

  function renderHeader(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('nav-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('nav-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHeader = renderHeader;
})();
