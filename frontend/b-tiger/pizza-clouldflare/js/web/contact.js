/**
 * Web Section Controller: Contact & Table Reservation Form (js/web/contact.js)
 * Component: components/web/contact.html
 */
(function () {
  'use strict';

  let formBound = false;
  let latestDataRef = null;

  function renderContact(data) {
    latestDataRef = data;
    const info = data?.info || {};
    const lang = window.BTigerI18n.getLang();

    const phoneLink = document.getElementById('contact-phone-link');
    if (phoneLink && info.phone) {
      phoneLink.textContent = info.phone;
      phoneLink.href = `tel:${info.phone.replace(/\s+/g, '')}`;
    }

    const zaloBtn = document.getElementById('contact-zalo-btn');
    if (zaloBtn && info.zaloUrl) zaloBtn.href = info.zaloUrl;
    const fbBtn = document.getElementById('contact-fb-btn');
    if (fbBtn && info.facebookUrl) fbBtn.href = info.facebookUrl;
    const igBtn = document.getElementById('contact-ig-btn');
    if (igBtn && info.instagramUrl) igBtn.href = info.instagramUrl;
    const mapsBtn = document.getElementById('contact-maps-btn');
    if (mapsBtn && info.mapsUrl) mapsBtn.href = info.mapsUrl;

    const addrEl = document.getElementById('contact-address-text');
    if (addrEl) addrEl.textContent = lang === 'en' ? info.addressEn || info.addressVi || '' : info.addressVi || '';

    const dateInput = document.getElementById('res-date');
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    const form = document.getElementById('reservation-form');
    if (form && !formBound) {
      formBound = true;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('res-name')?.value.trim();
        const phone = document.getElementById('res-phone')?.value.trim();
        const date = document.getElementById('res-date')?.value;
        const slot = document.getElementById('res-slot')?.value;
        const guests = Number(document.getElementById('res-guests')?.value || 2);
        const note = document.getElementById('res-note')?.value.trim();
        if (!name || !phone) return;

        const record = {
          id: `res-${Date.now()}`,
          name,
          phone,
          date,
          slot,
          guests,
          note,
          status: 'new',
          createdAt: new Date().toISOString()
        };

        if (latestDataRef) {
          if (!Array.isArray(latestDataRef.reservations)) latestDataRef.reservations = [];
          latestDataRef.reservations.unshift(record);
          try {
            await window.SiteStorage.saveSiteDataToHost(latestDataRef);
          } catch (err) {
            console.warn('Reservation sync fallback:', err);
          }
        }

        form.reset();
        if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
        window.BTigerWebUtils.showWebToast(window.BTigerI18n.t('form_success', window.BTigerI18n.getLang()), 'ok');
      });
    }
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderContact = renderContact;
})();
