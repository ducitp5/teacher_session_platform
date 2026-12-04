/**
 * Web Section Controller: Apartments Collection (js/web/apartments.js)
 * Component: components/web/apartments.html
 */
(function () {
  'use strict';

  let bound = false;

  function renderApartments(data) {
    const { formatVnd, countAvailableUnits } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const counts = countAvailableUnits(data);

    ['1br', '2br'].forEach((key) => {
      const apt = data?.apartments?.[key];
      if (!apt) return;
      const copy = apt[lang] || apt.vi;
      const avail = key === '1br' ? counts.avail1br : counts.avail2br;

      const photoEl = document.getElementById(`apt-${key}-photo`);
      if (photoEl && apt.photo) photoEl.src = apt.photo;

      const badgeEl = document.getElementById(`apt-${key}-avail-badge`);
      if (badgeEl) {
        badgeEl.textContent =
          lang === 'en'
            ? avail > 0
              ? `${avail} available`
              : 'Fully booked'
            : avail > 0
              ? `Còn ${avail} căn trống`
              : 'Tạm hết phòng';
      }

      const titleEl = document.getElementById(`apt-${key}-title`);
      if (titleEl) titleEl.textContent = copy.title;

      const metaEl = document.getElementById(`apt-${key}-meta`);
      if (metaEl) metaEl.textContent = copy.meta;

      const descEl = document.getElementById(`apt-${key}-desc`);
      if (descEl) descEl.textContent = copy.desc;

      const nightEl = document.getElementById(`apt-${key}-price-night`);
      if (nightEl) nightEl.textContent = formatVnd(apt.priceNight, lang);

      const monthEl = document.getElementById(`apt-${key}-price-month`);
      if (monthEl) monthEl.textContent = formatVnd(apt.priceMonth, lang);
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
      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderApartments = renderApartments;
})();
