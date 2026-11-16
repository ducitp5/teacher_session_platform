/**
 * Admin Panel Controller: Hours & Contact (js/admin/panels/visit.js)
 * Template: components/admin/panels/visit.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { escapeHtml, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/visit.html');

    const info = siteData.info;
    const hoursContainer = document.getElementById('visit-hours-rows');

    hoursContainer.innerHTML = (info.hours || [])
      .map(
        (h, i) => `
      <div class="hours-row ${h.closed ? 'is-closed' : ''}" data-index="${i}">
        <strong>${escapeHtml(h.day)}</strong>
        <input type="time" name="open_${i}" value="${escapeHtml(h.open)}" ${h.closed ? 'disabled' : ''} />
        <span>to</span>
        <input type="time" name="close_${i}" value="${escapeHtml(h.close)}" ${h.closed ? 'disabled' : ''} />
        <label class="check">
          <input type="checkbox" data-closed-toggle="${i}" name="closed_${i}" ${h.closed ? 'checked' : ''} />
          Closed
        </label>
      </div>`
      )
      .join('');

    document.getElementById('visit-address-input').value = info.address || '';
    document.getElementById('visit-city-input').value = info.city || '';
    document.getElementById('visit-phone-input').value = info.phone || '';
    document.getElementById('visit-email-input').value = info.email || '';
    document.getElementById('visit-map-input').value = info.mapUrl || '';
    document.getElementById('visit-note-input').value = info.reservationNote || '';
    document.getElementById('visit-instagram-input').value = info.instagram || '';
    document.getElementById('visit-facebook-input').value = info.facebook || '';

    mainEl.querySelectorAll('input[data-closed-toggle]').forEach((checkbox) => {
      checkbox.onchange = (e) => {
        const idx = Number(e.target.getAttribute('data-closed-toggle'));
        const row = mainEl.querySelector(`.hours-row[data-index="${idx}"]`);
        const isClosed = e.target.checked;
        row.classList.toggle('is-closed', isClosed);
        row.querySelectorAll('input[type="time"]').forEach((inp) => (inp.disabled = isClosed));
      };
    });

    document.getElementById('form-visit').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      siteData.info.hours = siteData.info.hours.map((h, i) => {
        const closed = fd.get(`closed_${i}`) === 'on';
        return {
          day: h.day,
          open: closed ? h.open : fd.get(`open_${i}`) || '',
          close: closed ? h.close : fd.get(`close_${i}`) || '',
          closed
        };
      });
      siteData.info.address = fd.get('address');
      siteData.info.city = fd.get('city');
      siteData.info.phone = fd.get('phone');
      siteData.info.email = fd.get('email');
      siteData.info.mapUrl = fd.get('mapUrl');
      siteData.info.reservationNote = fd.get('reservationNote');
      siteData.info.instagram = fd.get('instagram');
      siteData.info.facebook = fd.get('facebook');
      await persist(siteData);
    };
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.visit = panelRenderer;
})();
