/**
 * Web Section Controller: Pricing & Building Overview (js/web/pricing.js)
 * Component: components/web/pricing.html
 * Uses OOP models: `ApartmentFactory`.
 */
(function () {
  'use strict';

  let latestData = null;
  let bound = false;

  function openProductModal(productKey) {
    if (!latestData || !window.NatifLightbox) return;
    const { ApartmentFactory } = window.NatifModels;
    const { resolveSlidePhotos } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();

    if (productKey === '1br' || productKey === '2br') {
      const apt = ApartmentFactory.createMap(latestData)[productKey];
      if (!apt) return;
      const copy = apt.getCopy(lang);
      const photos = apt.getAlbumPhotos(latestData);
      if (photos.length === 0) return;

      const nightStr = `${apt.getFormattedNightRate(lang)}${lang === 'en' ? ' / night' : ' / đêm'}`;
      const monthStr = `${apt.getFormattedMonthRate(lang)}${lang === 'en' ? ' / month' : ' / tháng'}`;
      const title = apt.getLightboxTitle(lang);
      const category = `${apt.getFloors(lang)} • ${apt.area}`;
      const subtitle = apt.getAvailabilityLabel(latestData.units, lang);
      const description = copy.desc || copy.shortDesc || '';
      const actionUrl = apt.getDetailUrl();
      const actionLabel = lang === 'en' ? 'View Full Details' : 'Xem trang chi tiết';

      const slides = photos.map((src) => ({
        src,
        caption: `${title} • ${nightStr}`,
        title,
        subtitle,
        category,
        price: nightStr,
        residentPrice: monthStr,
        description,
        actionUrl,
        actionLabel
      }));

      window.NatifLightbox.open({ images: slides, index: 0, title });
      return;
    }

    if (productKey === 'cafe') {
      const cafe = latestData.cafe || {};
      const photos = resolveSlidePhotos(latestData, cafe.slidePhotoIds, cafe.photo, 'coffeeSpace');
      if (photos.length === 0) return;

      const title = 'NATIF Café';
      const category = lang === 'en' ? 'Floor 1 + Mezzanine • 145m²' : 'Tầng 1 + Tầng lửng • 145m²';
      const hoursText = lang === 'en' ? cafe.hoursTextEn || cafe.hoursTextVi || '07:00 – 22:30' : cafe.hoursTextVi || '07:00 – 22:30 hàng ngày';
      const discountText = lang === 'en' ? cafe.discountEn || cafe.discountVi || '' : cafe.discountVi || '';
      const description = lang === 'en' ? cafe.descEn || cafe.descVi || '' : cafe.descVi || '';
      const actionUrl = '#cafe';
      const actionLabel = lang === 'en' ? 'Explore Drink Menu' : 'Xem thực đơn đồ uống';

      const slides = photos.map((src) => ({
        src,
        caption: `${title} • ${hoursText}`,
        title,
        subtitle: hoursText,
        category,
        price: lang === 'en' ? 'Open Daily' : 'Mở cửa hàng ngày',
        residentPrice: discountText,
        description,
        actionUrl,
        actionLabel
      }));

      window.NatifLightbox.open({ images: slides, index: 0, title });
    }
  }

  function bindRowsOnce() {
    if (bound) return;
    const rows = document.querySelectorAll('[data-pricing-product]');
    if (rows.length === 0) return;
    bound = true;

    rows.forEach((row) => {
      const key = row.getAttribute('data-pricing-product');
      row.addEventListener('click', () => openProductModal(key));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProductModal(key);
        }
      });
    });
  }

  function renderPricing(data) {
    latestData = data;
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

    bindRowsOnce();
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderPricing = renderPricing;
})();
