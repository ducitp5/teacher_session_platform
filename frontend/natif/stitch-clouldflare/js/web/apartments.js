/**
 * Web Section Controller: Apartments Collection (js/web/apartments.js)
 * Component: components/web/apartments.html
 */
(function () {
  'use strict';

  let bound = false;
  let latestData = null;

  function renderApartments(data) {
    latestData = data;
    const { formatVnd, countAvailableUnits, getGalleryPhotos } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const counts = countAvailableUnits(data);
    const aptPhotos = getGalleryPhotos(data, 'apartment');

    const aptSubEl = document.getElementById('apt-section-sub');
    const customAptSub = lang === 'en' ? data?.info?.aptSubEn : data?.info?.aptSubVi;
    if (aptSubEl && customAptSub) aptSubEl.textContent = customAptSub;

    document.querySelectorAll('.apt-gallery-btn-label').forEach((el) => {
      el.textContent =
        lang === 'en' ? `${aptPhotos.length} real photos` : `${aptPhotos.length} ảnh thực tế`;
    });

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

      document.querySelectorAll('[data-open-apt-gallery]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const list = window.NatifWebUtils.getGalleryPhotos(latestData, 'apartment');
          if (list.length === 0) return;
          const startIdx = Number(btn.getAttribute('data-open-apt-gallery')) || 0;
          const curLang = window.NatifI18n.getLang();
          window.NatifLightbox?.open({
            images: list,
            index: Math.min(startIdx, list.length - 1),
            title: curLang === 'en' ? 'NATIF Serviced Apartments — Real Photos' : 'Hình ảnh thực tế Căn hộ NATIF'
          });
        });
      });

      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderApartments = renderApartments;
})();
