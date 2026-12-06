/**
 * Web Section Controller: Pricing & Building Overview (js/web/pricing.js)
 * Component: components/web/pricing.html
 * Uses OOP models: `ApartmentFactory`.
 */
(function () {
  'use strict';

  function renderPricing(data) {
    const { ApartmentFactory } = window.NatifModels;
    const lang = window.NatifI18n.getLang();
    const cafe = data?.cafe || {};

    ApartmentFactory.createList(data).forEach((apt) => {
      const nightEl = document.getElementById(`table-${apt.id}-night`);
      const monthEl = document.getElementById(`table-${apt.id}-month`);
      if (nightEl) nightEl.textContent = apt.getFormattedNightRate(lang);
      if (monthEl) monthEl.textContent = apt.getFormattedMonthRate(lang);
    });

    const tCafeHours = document.getElementById('table-cafe-hours');
    const tCafeDisc = document.getElementById('table-cafe-discount');
    if (tCafeHours) tCafeHours.textContent = lang === 'en' ? cafe.hoursTextEn || cafe.hoursTextVi : cafe.hoursTextVi;
    if (tCafeDisc) tCafeDisc.textContent = lang === 'en' ? cafe.discountEn || cafe.discountVi : cafe.discountVi;
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderPricing = renderPricing;
})();
