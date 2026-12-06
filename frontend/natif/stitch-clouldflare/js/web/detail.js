/**
 * Web Section Controller: Apartment Detail + Photo Slider (js/web/detail.js)
 * Component: components/web/detail/content.html
 */
(function () {
  'use strict';

  let currentUnit = '1br';
  let latestData = null;
  let slidePhotos = [];
  let slideIdx = 0;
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

  function updateDetailSlide() {
    const mainPhoto = document.getElementById('main-photo');
    const counterEl = document.getElementById('detail-slide-counter');
    const thumbsEl = document.getElementById('detail-thumbs');
    if (!mainPhoto || slidePhotos.length === 0) return;

    mainPhoto.src = slidePhotos[slideIdx];
    if (counterEl) counterEl.textContent = `${slideIdx + 1} / ${slidePhotos.length}`;

    if (thumbsEl) {
      thumbsEl.querySelectorAll('[data-detail-thumb]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-detail-thumb'));
        if (idx === slideIdx) {
          btn.classList.add('ring-2', 'ring-light-primary', 'opacity-100');
          btn.classList.remove('opacity-65');
        } else {
          btn.classList.remove('ring-2', 'ring-light-primary', 'opacity-100');
          btn.classList.add('opacity-65');
        }
      });
    }
  }

  function renderDetailThumbs() {
    const thumbsEl = document.getElementById('detail-thumbs');
    if (!thumbsEl) return;
    thumbsEl.innerHTML = slidePhotos
      .map(
        (src, idx) => `
      <button type="button" data-detail-thumb="${idx}" class="shrink-0 w-20 h-14 rounded-md overflow-hidden bg-light-surface-container-low opacity-65 hover:opacity-100 transition-opacity focus:outline-none">
        <img src="${src}" alt="NATIF Apartment #${idx + 1}" loading="lazy" class="w-full h-full object-cover">
      </button>`
      )
      .join('');

    thumbsEl.querySelectorAll('[data-detail-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        slideIdx = Number(btn.getAttribute('data-detail-thumb'));
        updateDetailSlide();
      });
    });
  }

  function openMainLightbox() {
    if (slidePhotos.length === 0) return;
    const lang = window.NatifI18n.getLang();
    const apt = latestData?.apartments?.[currentUnit];
    const title = apt?.[lang]?.title || 'NATIF Residence';
    window.NatifLightbox?.open({ images: slidePhotos, index: slideIdx, title });
  }

  function renderDetail(data) {
    if (!data) return;
    latestData = data;
    const { formatVnd, countAvailableUnits, getGalleryPhotos } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const apt = data?.apartments?.[currentUnit] || data?.apartments?.['1br'];
    if (!apt) return;

    const copy = apt[lang] || apt.vi;
    const counts = countAvailableUnits(data);
    const avail = currentUnit === '1br' ? counts.avail1br : counts.avail2br;

    const aptRealPhotos = getGalleryPhotos(data, 'apartment');
    const cafeSpacePhotos = getGalleryPhotos(data, 'coffeeSpace');
    const cafeMenuPhotos = getGalleryPhotos(data, 'coffeeMenu');

    // Lead with the selected unit's cover photo followed by all 18 real apartment photos
    slidePhotos = apt.photo ? [apt.photo, ...aptRealPhotos] : [...aptRealPhotos];
    if (slideIdx >= slidePhotos.length) slideIdx = 0;

    renderDetailThumbs();
    updateDetailSlide();

    const cafePhoto = document.getElementById('sub-photo-cafe');
    if (cafePhoto) cafePhoto.src = cafeSpacePhotos[0] || data.cafe?.photo || './img/natif_cafe_mezzanine.jpg';

    const facadePhoto = document.getElementById('sub-photo-facade');
    if (facadePhoto) facadePhoto.src = cafeMenuPhotos[0] || data.info?.heroPhoto || './img/hero_hang_bun.jpg';

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText(
      'detail-cafe-pill',
      lang === 'en' ? `NATIF Café (${cafeSpacePhotos.length} photos)` : `NATIF Café (${cafeSpacePhotos.length} ảnh)`
    );
    setText(
      'detail-menu-pill',
      lang === 'en' ? `Café Menu (${cafeMenuPhotos.length} photos)` : `Thực đơn Café (${cafeMenuPhotos.length} ảnh)`
    );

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

    const detailPhoneText = document.getElementById('detail-phone-text');
    if (detailPhoneText && data.info?.phone) detailPhoneText.textContent = data.info.phone;
    const detailPhoneLink = document.getElementById('detail-phone-link');
    if (detailPhoneLink && data.info?.phone) {
      detailPhoneLink.href = 'tel:' + String(data.info.phone).replace(/\s+/g, '');
    }

    const zaloEl = document.getElementById('detail-zalo-link');
    if (zaloEl && data.info?.zaloUrl) zaloEl.href = data.info.zaloUrl;
    const waEl = document.getElementById('detail-wa-link');
    if (waEl && data.info?.whatsappUrl) waEl.href = data.info.whatsappUrl;

    updateTabStyles();

    if (!bound) {
      document.getElementById('unit-tab-1br')?.addEventListener('click', () => {
        currentUnit = '1br';
        slideIdx = 0;
        renderDetail(latestData);
      });
      document.getElementById('unit-tab-2br')?.addEventListener('click', () => {
        currentUnit = '2br';
        slideIdx = 0;
        renderDetail(latestData);
      });

      document.getElementById('detail-slide-prev')?.addEventListener('click', () => {
        if (slidePhotos.length === 0) return;
        slideIdx = (slideIdx - 1 + slidePhotos.length) % slidePhotos.length;
        updateDetailSlide();
      });
      document.getElementById('detail-slide-next')?.addEventListener('click', () => {
        if (slidePhotos.length === 0) return;
        slideIdx = (slideIdx + 1) % slidePhotos.length;
        updateDetailSlide();
      });
      document.getElementById('main-photo')?.addEventListener('click', openMainLightbox);
      document.getElementById('btn-detail-lightbox')?.addEventListener('click', openMainLightbox);

      document.getElementById('btn-detail-cafe-photos')?.addEventListener('click', () => {
        const list = window.NatifWebUtils.getGalleryPhotos(latestData, 'coffeeSpace');
        if (list.length === 0) return;
        const curLang = window.NatifI18n.getLang();
        window.NatifLightbox?.open({
          images: list,
          index: 0,
          title: curLang === 'en' ? 'NATIF Café Space (Ground & Mezzanine)' : 'Không gian NATIF Café (Tầng 1 & Tầng lửng)'
        });
      });

      document.getElementById('btn-detail-menu-photos')?.addEventListener('click', () => {
        const list = window.NatifWebUtils.getGalleryPhotos(latestData, 'coffeeMenu');
        if (list.length === 0) return;
        const curLang = window.NatifI18n.getLang();
        window.NatifLightbox?.open({
          images: list,
          index: 0,
          title: curLang === 'en' ? 'NATIF Café — Menu & Drinks' : 'Thực đơn & Đồ uống NATIF Café'
        });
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
