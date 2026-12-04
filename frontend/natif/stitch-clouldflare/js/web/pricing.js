/**
 * Web Section Controller: Pricing & Building Overview (js/web/pricing.js)
 * Component: components/web/pricing.html
 */
(function () {
  'use strict';

  function renderPricing(data) {
    const { formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const apts = data?.apartments || {};
    const cafe = data?.cafe || {};

    const t1Night = document.getElementById('table-1br-night');
    const t1Month = document.getElementById('table-1br-month');
    const t2Night = document.getElementById('table-2br-night');
    const t2Month = document.getElementById('table-2br-month');
    const tCafeHours = document.getElementById('table-cafe-hours');
    const tCafeDisc = document.getElementById('table-cafe-discount');

    if (t1Night && apts['1br']) t1Night.textContent = formatVnd(apts['1br'].priceNight, lang);
    if (t1Month && apts['1br']) t1Month.textContent = formatVnd(apts['1br'].priceMonth, lang);
    if (t2Night && apts['2br']) t2Night.textContent = formatVnd(apts['2br'].priceNight, lang);
    if (t2Month && apts['2br']) t2Month.textContent = formatVnd(apts['2br'].priceMonth, lang);
    if (tCafeHours) tCafeHours.textContent = lang === 'en' ? cafe.hoursTextEn || cafe.hoursTextVi : cafe.hoursTextVi;
    if (tCafeDisc) tCafeDisc.textContent = lang === 'en' ? cafe.discountEn || cafe.discountVi : cafe.discountVi;
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderPricing = renderPricing;
})();
