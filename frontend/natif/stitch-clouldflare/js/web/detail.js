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
    const apt = window.NatifModels.ApartmentFactory.create(currentUnit, latestData?.apartments?.[currentUnit]);
    window.NatifLightbox?.open({ images: slidePhotos, index: slideIdx, title: apt.getLightboxTitle(lang) });
  }

  function renderDetail(data) {
    if (!data) return;
    latestData = data;
    const { ApartmentFactory } = window.NatifModels;
    const lang = window.NatifI18n.getLang();
    const apt = ApartmentFactory.create(currentUnit, data?.apartments?.[currentUnit] || data?.apartments?.['1br']);
    const copy = apt.getCopy(lang);

    slidePhotos = apt.getSlidePhotos(data);
    if (slideIdx >= slidePhotos.length) slideIdx = 0;

    renderDetailThumbs();
    updateDetailSlide();

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('apt-title', copy.title);
    const detailEyebrow = document.getElementById('detail-eyebrow');
    if (detailEyebrow && data.info) {
      const rawAddr =
        lang === 'en'
          ? data.info.shortAddressEn || data.info.addressEn
          : data.info.shortAddressVi || data.info.addressVi;
      if (rawAddr) {
        const street = String(rawAddr).split(/[•,]/)[0].trim();
        detailEyebrow.textContent = lang === 'en' ? `Floors 3, 4, 5, 6 • ${street}` : `Tầng 3, 4, 5, 6 • ${street}`;
      }
    }
    setText('spec-area', apt.area);
    setText('spec-count', copy.count);
    setText('spec-floors', apt.getFloors(lang));
    setText('spec-guests', copy.guests);
    setText('apt-desc', copy.detailDesc || copy.desc);
    setText('price-night', apt.getFormattedNightRate(lang));
    setText('price-month', apt.getFormattedMonthRate(lang));
    setText('detail-avail-badge', apt.getAvailabilityLabel(data?.units, lang));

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
        syncUnitToUrl('1br', true);
        renderDetail(latestData);
      });
      document.getElementById('unit-tab-2br')?.addEventListener('click', () => {
        currentUnit = '2br';
        slideIdx = 0;
        syncUnitToUrl('2br', true);
        renderDetail(latestData);
      });

      const onUrlUnitChange = () => {
        const nextUnit = readUnitFromUrl();
        if (nextUnit !== currentUnit) {
          currentUnit = nextUnit;
          slideIdx = 0;
          if (latestData) renderDetail(latestData);
        }
      };
      window.addEventListener('hashchange', onUrlUnitChange);
      window.addEventListener('popstate', onUrlUnitChange);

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
                ? 'Reservation request received! Our host at 3 Ngo Hang Bun will contact you within 15 minutes.'
                : 'Đã ghi nhận yêu cầu giữ căn! Quản lý tại Số 3 Ngõ Hàng Bún sẽ liên hệ bạn trong 15 phút.';
          }
          form.reset();
        });
      }
      bound = true;
    }
  }

  function readUnitFromUrl() {
    const hashUnit = String(window.location.hash || '')
      .replace(/^#/, '')
      .trim()
      .toLowerCase();
    if (hashUnit === '1br' || hashUnit === '2br') return hashUnit;
    try {
      const paramUnit = String(new URLSearchParams(window.location.search).get('unit') || '')
        .trim()
        .toLowerCase();
      if (paramUnit === '1br' || paramUnit === '2br') return paramUnit;
    } catch (_) {}
    return '1br';
  }

  function syncUnitToUrl(unit, push = false) {
    const nextHash = `#${unit}`;
    if (window.location.hash === nextHash && !window.location.search.includes('unit=')) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('unit');
      url.hash = nextHash;
      if (push) window.history.pushState({ unit }, '', url.toString());
      else window.history.replaceState({ unit }, '', url.toString());
    } catch (_) {
      window.location.hash = nextHash;
    }
  }

  function initUnitFromUrl() {
    currentUnit = readUnitFromUrl();
    syncUnitToUrl(currentUnit, false);
  }

  initUnitFromUrl();

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderDetail = renderDetail;
})();
