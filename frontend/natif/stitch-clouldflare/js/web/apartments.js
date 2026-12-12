/**
 * Web Section Controller: Apartments Collection (js/web/apartments.js)
 * Component: components/web/apartments.html
 * Uses OOP models: `OneBedroomApartment` & `TwoBedroomApartment` (extending `Apartment`).
 */
(function () {
  'use strict';

  let bound = false;
  let latestData = null;

  function renderApartments(data) {
    latestData = data;
    const { ApartmentFactory } = window.NatifModels;
    const lang = window.NatifI18n.getLang();

    const aptSubEl = document.getElementById('apt-section-sub');
    const customAptSub = lang === 'en' ? data?.info?.aptSubEn : data?.info?.aptSubVi;
    if (aptSubEl && customAptSub) aptSubEl.textContent = customAptSub;

    ApartmentFactory.createList(data).forEach((apt) => {
      const key = apt.id;
      const copy = apt.getCopy(lang);

      const photoEl = document.getElementById(`apt-${key}-photo`);
      if (photoEl && apt.photo) photoEl.src = apt.photo;

      const badgeEl = document.getElementById(`apt-${key}-avail-badge`);
      if (badgeEl) badgeEl.textContent = apt.getAvailabilityLabel(data?.units, lang);

      const galLabel = document.getElementById(`apt-${key}-gallery-label`);
      if (galLabel) galLabel.textContent = apt.getGalleryButtonLabel(data, lang);

      const titleEl = document.getElementById(`apt-${key}-title`);
      if (titleEl) titleEl.textContent = copy.title;

      const metaEl = document.getElementById(`apt-${key}-meta`);
      if (metaEl) metaEl.textContent = copy.meta;

      const descEl = document.getElementById(`apt-${key}-desc`);
      if (descEl) descEl.textContent = copy.desc;

      const nightEl = document.getElementById(`apt-${key}-price-night`);
      if (nightEl) nightEl.textContent = apt.getFormattedNightRate(lang);

      const monthEl = document.getElementById(`apt-${key}-price-month`);
      if (monthEl) monthEl.textContent = apt.getFormattedMonthRate(lang);
    });

    if (!bound) {
      document.querySelectorAll('[data-select-room]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const roomType = btn.getAttribute('data-select-room');
          const select = document.getElementById('booking-room-select');
          if (select && roomType) select.value = roomType;
          document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      document.querySelectorAll('[data-open-apt-album]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const albumId = btn.getAttribute('data-open-apt-album') || 'apt1br';
          const unitType = albumId === 'apt2br' ? '2br' : '1br';
          const apt = window.NatifModels.ApartmentFactory.create(unitType, latestData?.apartments?.[unitType]);
          const list = apt.getAlbumPhotos(latestData);
          if (list.length === 0) return;
          window.NatifLightbox?.open({
            images: list,
            index: 0,
            title: apt.getLightboxTitle(window.NatifI18n.getLang())
          });
        });
      });

      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderApartments = renderApartments;
})();
