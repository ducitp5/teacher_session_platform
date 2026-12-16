/**
 * Web Section Controller: Booking Form, Contact Channels & Google Maps Modal (js/web/contact.js)
 * Component: components/web/contact.html
 */
(function () {
  'use strict';

  const DEFAULT_MAP_COORDS = '21.04190556050422, 105.84521633022892';
  const DEFAULT_MAP_QUERY = '21.04190556050422,105.84521633022892';

  let bound = false;
  let latestData = null;
  let currentMapQuery = DEFAULT_MAP_QUERY;

  function parseMapQuery(raw) {
    const str = String(raw || '').trim();
    if (!str) return { query: DEFAULT_MAP_QUERY, coordsText: DEFAULT_MAP_COORDS };

    // Match pasted Google Maps coordinates or URLs containing @lat,lng / q=lat,lng / !3dlat!4dlng
    const bangMatch = str.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (bangMatch) {
      const coords = `${bangMatch[1]}, ${bangMatch[2]}`;
      return { query: `${bangMatch[1]},${bangMatch[2]}`, coordsText: coords };
    }
    const pairMatch = str.match(/(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    if (pairMatch) {
      const coords = `${pairMatch[1]}, ${pairMatch[2]}`;
      return { query: `${pairMatch[1]},${pairMatch[2]}`, coordsText: coords };
    }
    return { query: str, coordsText: str };
  }

  function buildEmbedUrl(query, zoom = 17) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
  }

  function buildDirectionsUrl(query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function openMapModal() {
    const modal = document.getElementById('natif-map-modal');
    const modalIframe = document.getElementById('map-modal-iframe');
    if (!modal) return;
    if (modalIframe) {
      const targetSrc = buildEmbedUrl(currentMapQuery, 18);
      if (modalIframe.src !== targetSrc) modalIframe.src = targetSrc;
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeMapModal() {
    const modal = document.getElementById('natif-map-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function bindEventsOnce() {
    if (bound) return;
    bound = true;

    document.getElementById('btn-visit-map-zoom')?.addEventListener('click', openMapModal);
    document.getElementById('btn-close-map-modal')?.addEventListener('click', closeMapModal);

    const mapModal = document.getElementById('natif-map-modal');
    mapModal?.addEventListener('click', (e) => {
      if (e.target === mapModal) closeMapModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMapModal();
    });

    const form = document.getElementById('booking-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('booking-name')?.value.trim();
        const phone = document.getElementById('booking-phone')?.value.trim();
        const roomType = document.getElementById('booking-room-select')?.value || '1br';
        const checkin = document.getElementById('booking-date-input')?.value || '';
        const note = document.getElementById('booking-note')?.value.trim() || '';

        if (latestData) {
          latestData.inquiries = Array.isArray(latestData.inquiries) ? latestData.inquiries : [];
          latestData.inquiries.unshift({
            id: 'inq-' + Date.now(),
            name,
            phone,
            roomType,
            checkin,
            note,
            status: 'new',
            channel: 'Web'
          });
          try {
            await window.SiteStorage.saveSiteDataToHost(latestData);
          } catch (err) {
            console.warn('Could not persist inquiry remotely:', err);
          }
        }

        const fb = document.getElementById('booking-feedback');
        if (fb) {
          fb.classList.remove('hidden');
          fb.textContent =
            window.NatifI18n.getLang() === 'en'
              ? 'Request received! Our host at 3 Ngo Hang Bun will contact you shortly.'
              : 'Đã ghi nhận yêu cầu! Quản lý tại Số 3 Ngõ Hàng Bún sẽ liên hệ bạn ngay.';
        }
        form.reset();
      });
    }
  }

  function renderContact(data) {
    latestData = data;
    const info = data?.info || {};

    const zaloEl = document.getElementById('contact-zalo-link');
    if (zaloEl && info.zaloUrl) zaloEl.href = info.zaloUrl;

    const waEl = document.getElementById('contact-wa-link');
    if (waEl && info.whatsappUrl) waEl.href = info.whatsappUrl;

    const phoneEl = document.getElementById('contact-phone');
    if (phoneEl && info.phone) phoneEl.textContent = info.phone;

    const visitPhoneText = document.getElementById('visit-phone-text');
    if (visitPhoneText && info.phone) visitPhoneText.textContent = info.phone;

    const visitPhoneLink = document.getElementById('visit-phone-link');
    if (visitPhoneLink && info.phone) {
      visitPhoneLink.href = 'tel:' + String(info.phone).replace(/\s+/g, '');
    }

    const visitZaloInline = document.getElementById('visit-zalo-inline');
    if (visitZaloInline && info.zaloUrl) {
      visitZaloInline.href = info.zaloUrl;
      visitZaloInline.textContent = info.zaloUrl.replace(/^https?:\/\//i, '');
    }

    const lang = window.NatifI18n?.getLang() || 'vi';
    const fullAddr =
      lang === 'en'
        ? info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi'
        : info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội';

    const contactAddrEl = document.getElementById('contact-address-text');
    if (contactAddrEl && (info.addressVi || info.addressEn)) {
      contactAddrEl.textContent =
        lang === 'en'
          ? `${fullAddr}. A 3-minute walk to Truc Bach Lake with effortless access to the Old Quarter and central business districts.`
          : `${fullAddr}. Cách hồ Trúc Bạch 3 phút đi bộ, thuận tiện di chuyển ra phố cổ và khu vực trung tâm.`;
    }

    const modalTitleEl = document.getElementById('map-modal-title');
    if (modalTitleEl) {
      modalTitleEl.textContent = `${info.fullName || 'NATIF Café & Residences'} — ${fullAddr}`;
    }

    // Google Maps embed & directions from Admin-configured coordinates
    const { query, coordsText } = parseMapQuery(info.mapCoords);
    currentMapQuery = query;

    const previewIframe = document.getElementById('visit-map-iframe');
    const previewSrc = buildEmbedUrl(query, 17);
    if (previewIframe && previewIframe.getAttribute('src') !== previewSrc) {
      previewIframe.setAttribute('src', previewSrc);
    }

    const dirUrl = buildDirectionsUrl(query);
    const visitMapLink = document.getElementById('visit-map-link');
    if (visitMapLink) visitMapLink.href = dirUrl;

    const modalOpenLink = document.getElementById('map-modal-open-link');
    if (modalOpenLink) modalOpenLink.href = dirUrl;

    const coordsLabel = document.getElementById('visit-coords-label');
    if (coordsLabel) {
      coordsLabel.textContent = coordsText ? `${fullAddr} • ${coordsText}` : fullAddr;
    }

    const modalCoords = document.getElementById('map-modal-coords');
    if (modalCoords) {
      modalCoords.textContent = coordsText ? `Tọa độ: ${coordsText}` : fullAddr;
    }

    bindEventsOnce();
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderContact = renderContact;
})();
