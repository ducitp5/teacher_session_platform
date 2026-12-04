/**
 * Web Section Controller: Apartment Detail (js/web/detail.js)
 * Component: components/web/detail/content.html
 */
(function () {
  'use strict';

  let currentUnit = '1br';
  let latestData = null;
  let bound = false;

  function updateTabStyles() {
    const t1 = document.getElementById('unit-tab-1br');
    const t2 = document.getElementById('unit-tab-2br');
    if (!t1 || !t2) return;

    const activeCls =
      'px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change';
    const inactiveCls =
      'px-4 py-2 rounded-md text-light-on-surface-variant font-label text-label-lg hover:text-light-on-surface transition-colors duration-state-change';

    t1.className = currentUnit === '1br' ? activeCls : inactiveCls;
    t2.className = currentUnit === '2br' ? activeCls : inactiveCls;
    t1.setAttribute('aria-selected', String(currentUnit === '1br'));
    t2.setAttribute('aria-selected', String(currentUnit === '2br'));
  }

  function renderDetail(data) {
    if (!data) return;
    latestData = data;
    const { formatVnd, countAvailableUnits } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const apt = data?.apartments?.[currentUnit] || data?.apartments?.['1br'];
    if (!apt) return;

    const copy = apt[lang] || apt.vi;
    const counts = countAvailableUnits(data);
    const avail = currentUnit === '1br' ? counts.avail1br : counts.avail2br;

    const mainPhoto = document.getElementById('main-photo');
    if (mainPhoto && apt.photo) mainPhoto.src = apt.photo;

    const facadePhoto = document.getElementById('sub-photo-facade');
    if (facadePhoto && data.info?.heroPhoto) facadePhoto.src = data.info.heroPhoto;

    const cafePhoto = document.getElementById('sub-photo-cafe');
    if (cafePhoto && data.cafe?.photo) cafePhoto.src = data.cafe.photo;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('apt-title', copy.title);
    setText('spec-area', apt.area);
    setText('spec-count', copy.count);
    setText('spec-floors', lang === 'en' ? apt.floorsEn || apt.floors : apt.floors);
    setText('spec-guests', copy.guests);
    setText('apt-desc', copy.detailDesc || copy.desc);
    setText('price-night', formatVnd(apt.priceNight, lang));
    setText('price-month', formatVnd(apt.priceMonth, lang));
    setText(
      'detail-avail-badge',
      lang === 'en'
        ? avail > 0
          ? `${avail} available`
          : 'Fully booked'
        : avail > 0
          ? `Còn ${avail} căn trống`
          : 'Tạm hết phòng'
    );

    const zaloEl = document.getElementById('detail-zalo-link');
    if (zaloEl && data.info?.zaloUrl) zaloEl.href = data.info.zaloUrl;
    const waEl = document.getElementById('detail-wa-link');
    if (waEl && data.info?.whatsappUrl) waEl.href = data.info.whatsappUrl;

    updateTabStyles();

    if (!bound) {
      document.getElementById('unit-tab-1br')?.addEventListener('click', () => {
        currentUnit = '1br';
        renderDetail(latestData);
      });
      document.getElementById('unit-tab-2br')?.addEventListener('click', () => {
        currentUnit = '2br';
        renderDetail(latestData);
      });

      const form = document.getElementById('detail-reserve-form');
      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = document.getElementById('reserve-name')?.value.trim();
          const phone = document.getElementById('reserve-phone')?.value.trim();
          const checkin = document.getElementById('reserve-date')?.value || '';

          if (latestData) {
            latestData.inquiries = Array.isArray(latestData.inquiries) ? latestData.inquiries : [];
            latestData.inquiries.unshift({
              id: 'inq-' + Date.now(),
              name,
              phone,
              roomType: currentUnit,
              checkin,
              note: 'Đặt từ trang chi tiết căn hộ',
              status: 'new',
              channel: 'Web'
            });
            try {
              await window.SiteStorage.saveSiteDataToHost(latestData);
            } catch (err) {
              console.warn('Could not persist reservation remotely:', err);
            }
          }

          const fb = document.getElementById('reserve-feedback');
          if (fb) {
            fb.classList.remove('hidden');
            fb.textContent =
              window.NatifI18n.getLang() === 'en'
                ? 'Reservation request received! Our host at 3 Hang Bun will contact you within 15 minutes.'
                : 'Đã ghi nhận yêu cầu giữ căn! Quản lý tại Số 3 Hàng Bún sẽ liên hệ bạn trong 15 phút.';
          }
          form.reset();
        });
      }
      bound = true;
    }
  }

  function initUnitFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('unit');
    if (u === '2br' || u === '1br') currentUnit = u;
  }

  initUnitFromUrl();

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderDetail = renderDetail;
})();
