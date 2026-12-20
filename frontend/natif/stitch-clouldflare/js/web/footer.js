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

    const footerAddrEl = document.getElementById('footer-addr');
    const lang = window.NatifI18n?.getLang() || 'vi';
    const fullAddr = lang === 'en' ? info.addressEn : info.addressVi;
    if (footerAddrEl && fullAddr) {
      const area = info.buildingArea || '145m²';
      footerAddrEl.textContent =
        lang === 'en'
          ? `${fullAddr} • ${area} • Floor 1+Mezzanine Café • Floors 3–6 Residences`
          : `${fullAddr} • ${area} • Tầng 1+Lửng Café • Tầng 3–6 Căn hộ cao cấp`;
    }

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderFooter = renderFooter;
})();
