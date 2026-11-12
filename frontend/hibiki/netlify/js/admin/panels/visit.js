/**
 * Admin Panel: Hours & Contact (js/admin/visit.js)
 */
(function () {
  'use strict';

  function renderVisitPanel(mainEl, siteData) {
    const { escapeHtml, persist } = window.HibikiAdminUtils;
    const info = siteData.info;

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Hours &amp; contact</h1>
          <p>Keep these up to date — the site shows "Open now" automatically.</p>
        </header>

        <form id="form-visit" class="stack">
          <div class="card">
            <h2>Opening hours</h2>
            <div class="hours-edit">
              ${info.hours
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
                .join('')}
            </div>
          </div>

          <div class="card grid-2">
            <label class="field">
              <span class="field-label">Street address</span>
              <input name="address" value="${escapeHtml(info.address)}" />
            </label>
            <label class="field">
              <span class="field-label">City / area</span>
              <input name="city" value="${escapeHtml(info.city)}" />
            </label>
            <label class="field">
              <span class="field-label">Phone</span>
              <input name="phone" value="${escapeHtml(info.phone)}" />
            </label>
            <label class="field">
              <span class="field-label">Email</span>
              <input type="email" name="email" value="${escapeHtml(info.email)}" />
            </label>
            <label class="field">
              <span class="field-label">Map link</span>
              <input name="mapUrl" value="${escapeHtml(info.mapUrl)}" placeholder="https://maps.app.goo.gl/..." />
              <span class="field-hint">Optional — paste a Google Maps share link.</span>
            </label>
            <label class="field">
              <span class="field-label">Reservations note</span>
              <input name="reservationNote" value="${escapeHtml(info.reservationNote)}" />
            </label>
            <label class="field">
              <span class="field-label">Instagram URL</span>
              <input name="instagram" value="${escapeHtml(info.instagram)}" placeholder="https://instagram.com/..." />
            </label>
            <label class="field">
              <span class="field-label">Facebook URL</span>
              <input name="facebook" value="${escapeHtml(info.facebook)}" placeholder="https://facebook.com/..." />
            </label>
            <div class="editor-actions" style="grid-column: 1 / -1;">
              <button type="submit" class="btn btn-brass">Publish changes</button>
            </div>
          </div>
        </form>
      </section>
    `;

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
  window.HibikiAdminPanels.visit = renderVisitPanel;
})();

