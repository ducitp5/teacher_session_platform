/**
 * Visit & Hours Section Component Controller (js/sections/visit.js)
 * Corresponds to: components/visit.html
 */
(function () {
  'use strict';

  function renderVisit(data) {
    const { info } = data;
    const { DAYS, escapeHtml } = window.HibikiUtils;

    const visitAddress = document.getElementById('visit-address');
    if (visitAddress) {
      visitAddress.innerHTML = `${escapeHtml(info.address)}${
        info.city ? `<br />${escapeHtml(info.city)}` : ''
      }`;
    }

    const mapLink = document.getElementById('visit-map-link');
    if (mapLink) {
      mapLink.href =
        info.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${info.name} ${info.address} ${info.city}`
        )}`;
    }

    const phoneLink = document.getElementById('visit-phone-link');
    if (phoneLink) {
      if (info.phone) {
        phoneLink.href = `tel:${info.phone.replace(/\s/g, '')}`;
        phoneLink.textContent = info.phone;
        phoneLink.classList.remove('hidden');
      } else {
        phoneLink.classList.add('hidden');
      }
    }

    const reservationNote = document.getElementById('visit-reservation-note');
    if (reservationNote) {
      reservationNote.textContent = info.reservationNote || '';
      reservationNote.classList.toggle('hidden', !info.reservationNote);
    }

    const socialsEl = document.getElementById('visit-socials');
    if (socialsEl) {
      const links = [];
      if (info.email) links.push(`<a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a>`);
      if (info.instagram)
        links.push(`<a href="${escapeHtml(info.instagram)}" target="_blank" rel="noreferrer">Instagram</a>`);
      if (info.facebook)
        links.push(`<a href="${escapeHtml(info.facebook)}" target="_blank" rel="noreferrer">Facebook</a>`);
      socialsEl.innerHTML = links.join('');
    }

    const hoursBody = document.getElementById('hours-tbody');
    if (hoursBody && Array.isArray(info.hours)) {
      const todayName = DAYS[new Date().getDay()];
      hoursBody.innerHTML = info.hours
        .map(
          (h) => `
          <tr class="${h.day === todayName ? 'today' : ''}">
            <th>${escapeHtml(h.day)}</th>
            <td>${h.closed ? 'Closed' : `${escapeHtml(h.open)} – ${escapeHtml(h.close)}`}</td>
          </tr>`
        )
        .join('');
    }
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderVisit = renderVisit;
})();

