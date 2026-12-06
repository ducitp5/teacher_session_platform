/**
 * Web Section Controller: Booking Form & Contact Channels (js/web/contact.js)
 * Component: components/web/contact.html
 */
(function () {
  'use strict';

  let bound = false;
  let latestData = null;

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

    if (!bound) {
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
                ? 'Request received! Our host at 3 Hang Bun will contact you shortly.'
                : 'Đã ghi nhận yêu cầu! Quản lý tại Số 3 Hàng Bún sẽ liên hệ bạn ngay.';
          }
          form.reset();
        });
        bound = true;
      }
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderContact = renderContact;
})();
