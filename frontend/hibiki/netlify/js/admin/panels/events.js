/**
 * Admin Panel Controller: Events Management (js/admin/panels/events.js)
 * Template: components/admin/panels/events.html
 */
(function () {
  'use strict';

  let editingEventItem = null;

  async function panelRenderer(mainEl, siteData) {
    const { escapeHtml, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/events.html');

    const events = [...siteData.events].sort((a, b) => a.date.localeCompare(b.date));
    const formEl = document.getElementById('form-event-item');
    const emptyEl = document.getElementById('events-empty-state');
    const listCardEl = document.getElementById('events-list-card');
    const rowsEl = document.getElementById('events-rows');

    if (editingEventItem) {
      formEl.classList.remove('hidden');
      document.getElementById('event-editor-title').textContent = editingEventItem.id ? 'Edit event' : 'New event';
      document.getElementById('event-item-title').value = editingEventItem.title || '';
      document.getElementById('event-item-date').value = editingEventItem.date || '';
      document.getElementById('event-item-time').value = editingEventItem.time || '';
      document.getElementById('event-item-image').value = editingEventItem.imageKey || '';
      document.getElementById('event-item-desc').value = editingEventItem.description || '';
    } else {
      formEl.classList.add('hidden');
    }

    if (events.length === 0 && !editingEventItem) {
      emptyEl.classList.remove('hidden');
      listCardEl.classList.add('hidden');
    } else if (events.length > 0) {
      emptyEl.classList.add('hidden');
      listCardEl.classList.remove('hidden');
      rowsEl.innerHTML = events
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
        .join('');
    } else {
      emptyEl.classList.add('hidden');
      listCardEl.classList.add('hidden');
    }

    document.getElementById('btn-add-event').onclick = () => {
      editingEventItem = {
        title: '',
        date: new Date().toISOString().slice(0, 10),
        time: '',
        description: '',
        imageKey: './img/crowd.png'
      };
      panelRenderer(mainEl, siteData);
    };

    document.getElementById('btn-cancel-event').onclick = () => {
      editingEventItem = null;
      panelRenderer(mainEl, siteData);
    };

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
      await panelRenderer(mainEl, siteData);
    };

    mainEl.querySelectorAll('[data-edit-event]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-event'));
        editingEventItem = { ...siteData.events.find((ev) => ev.id === id) };
        panelRenderer(mainEl, siteData);
      };
    });

    mainEl.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.onclick = async () => {
        const id = Number(btn.getAttribute('data-del-event'));
        siteData.events = siteData.events.filter((ev) => ev.id !== id);
        await persist(siteData, 'Event deleted.');
        await panelRenderer(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.events = panelRenderer;
})();
