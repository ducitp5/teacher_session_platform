/**
 * Admin Panel: Events Management (js/admin/events.js)
 */
(function () {
  'use strict';

  let editingEventItem = null;

  function renderEventsPanel(mainEl, siteData) {
    const { escapeHtml, persist } = window.HibikiAdminUtils;
    const events = [...siteData.events].sort((a, b) => a.date.localeCompare(b.date));

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Events</h1>
          <p>Live music, quiz nights, tastings.</p>
        </header>

        <div class="panel-actions">
          <button type="button" class="btn btn-brass" id="btn-add-event">+ Add event</button>
        </div>

        ${
          editingEventItem
            ? `
          <form id="form-event-item" class="card editor">
            <h2>${editingEventItem.id ? 'Edit event' : 'New event'}</h2>
            <div class="stack">
              <label class="field">
                <span class="field-label">Title</span>
                <input name="title" value="${escapeHtml(editingEventItem.title)}" placeholder="Jazz on the terrace" required />
              </label>
              <div class="grid-2">
                <label class="field">
                  <span class="field-label">Date</span>
                  <input type="date" name="date" value="${escapeHtml(editingEventItem.date)}" required />
                </label>
                <label class="field">
                  <span class="field-label">Time</span>
                  <input name="time" value="${escapeHtml(editingEventItem.time)}" placeholder="From 21:00" />
                </label>
              </div>
              <label class="field">
                <span class="field-label">Image path / URL</span>
                <input name="imageKey" value="${escapeHtml(editingEventItem.imageKey || '')}" placeholder="./img/crowd.png" />
              </label>
              <label class="field">
                <span class="field-label">Description</span>
                <textarea name="description" rows="3">${escapeHtml(editingEventItem.description)}</textarea>
              </label>
            </div>
            <div class="editor-actions">
              <button type="button" class="btn btn-ghost" id="btn-cancel-event">Cancel</button>
              <button type="submit" class="btn btn-brass">Save event</button>
            </div>
          </form>`
            : ''
        }

        ${
          events.length === 0 && !editingEventItem
            ? `<div class="empty">No events yet. Add one and it shows up in the "What's on" section of your site.</div>`
            : `
          <div class="card list-card">
            <h2>All Events</h2>
            <ul class="rows">
              ${events
                .map(
                  (ev) => `
                <li>
                  ${
                    ev.imageKey
                      ? `<img class="row-thumb" src="${escapeHtml(ev.imageKey)}" alt="" />`
                      : `<span class="row-thumb empty"></span>`
                  }
                  <div>
                    <strong>${escapeHtml(ev.title)}</strong>
                    <small>${escapeHtml(ev.date)}${ev.time ? ` · ${escapeHtml(ev.time)}` : ''}</small>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="link" data-edit-event="${ev.id}">Edit</button>
                    <button type="button" class="link danger" data-del-event="${ev.id}">Delete</button>
                  </div>
                </li>`
                )
                .join('')}
            </ul>
          </div>`
        }
      </section>
    `;

    document.getElementById('btn-add-event').onclick = () => {
      editingEventItem = {
        title: '',
        date: new Date().toISOString().slice(0, 10),
        time: '',
        description: '',
        imageKey: './img/crowd.png'
      };
      renderEventsPanel(mainEl, siteData);
    };

    const cancelBtn = document.getElementById('btn-cancel-event');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        editingEventItem = null;
        renderEventsPanel(mainEl, siteData);
      };
    }

    const formEl = document.getElementById('form-event-item');
    if (formEl) {
      formEl.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(formEl);
        const updated = {
          id: editingEventItem.id || Date.now(),
          title: fd.get('title'),
          date: fd.get('date'),
          time: fd.get('time'),
          imageKey: fd.get('imageKey') || null,
          description: fd.get('description')
        };
        if (editingEventItem.id) {
          siteData.events = siteData.events.map((ev) => (ev.id === updated.id ? updated : ev));
        } else {
          siteData.events.push(updated);
        }
        editingEventItem = null;
        await persist(siteData, 'Event saved.');
        renderEventsPanel(mainEl, siteData);
      };
    }

    mainEl.querySelectorAll('[data-edit-event]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-event'));
        editingEventItem = { ...siteData.events.find((ev) => ev.id === id) };
        renderEventsPanel(mainEl, siteData);
      };
    });

    mainEl.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.onclick = async () => {
        const id = Number(btn.getAttribute('data-del-event'));
        siteData.events = siteData.events.filter((ev) => ev.id !== id);
        await persist(siteData, 'Event deleted.');
        renderEventsPanel(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.events = renderEventsPanel;
})();

