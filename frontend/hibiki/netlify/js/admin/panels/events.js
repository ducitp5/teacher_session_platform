/**
 * Admin Panel Controller: Events Management (js/admin/panels/events.js)
 * Template: components/admin/panels/events.html
 *
 * Supports multiple photos per event (`event.images = [...]`, with `event.imageKey` synced to `images[0]`).
 */
(function () {
  'use strict';

  let editingEventItem = null;

  function normalizeEventImages(ev) {
    if (!ev) return [];
    const list = Array.isArray(ev.images) ? [...ev.images] : [];
    if (ev.imageKey && !list.includes(ev.imageKey)) {
      list.unshift(ev.imageKey);
    }
    return list.filter(Boolean);
  }

  function extractImagesFromData(data, sourcePrefix, options, seen) {
    if (!data) return;

    function addOption(value, label) {
      if (!value || seen.has(value)) return;
      seen.add(value);
      const shortVal = value.startsWith('data:') ? '[Uploaded image]' : value;
      options.push({ label: `[${sourcePrefix}] ${label} (${shortVal})`, value });
    }

    if (data.info?.coverImage) {
      addOption(data.info.coverImage, 'Cover');
    }
    if (data.info?.aboutImage) {
      addOption(data.info.aboutImage, 'About');
    }
    (data.photos || []).forEach((photo, idx) => {
      addOption(photo.imageKey, photo.caption || `Gallery #${idx + 1}`);
    });
    (data.events || []).forEach((ev, idx) => {
      normalizeEventImages(ev).forEach((img, pIdx) => {
        addOption(img, `${ev.title || `Event #${idx + 1}`} #${pIdx + 1}`);
      });
    });
  }

  /**
   * Fetches images from BOTH `./api/site.json` AND Firebase Realtime Database
   */
  async function loadServerImages(currentSiteData) {
    const options = [];
    const seen = new Set();

    const [localData, firebaseData] = await Promise.all([
      window.SiteStorage.loadSiteData('local').catch(() => null),
      window.SiteStorage.loadSiteData('firebase').catch(() => null)
    ]);

    extractImagesFromData(localData, 'site.json', options, seen);
    extractImagesFromData(firebaseData, 'Firebase', options, seen);
    extractImagesFromData(currentSiteData, 'Current', options, seen);

    return options;
  }

  async function panelRenderer(mainEl, siteData) {
    const { escapeHtml, readFileAsDataUrl, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/events.html');

    const events = [...siteData.events].sort((a, b) => a.date.localeCompare(b.date));
    const formEl = document.getElementById('form-event-item');
    const emptyEl = document.getElementById('events-empty-state');
    const listCardEl = document.getElementById('events-list-card');
    const rowsEl = document.getElementById('events-rows');

    if (editingEventItem) {
      editingEventItem.images = normalizeEventImages(editingEventItem);
      formEl.classList.remove('hidden');
      document.getElementById('event-editor-title').textContent = editingEventItem.id ? 'Edit event' : 'New event';
      document.getElementById('event-item-title').value = editingEventItem.title || '';
      document.getElementById('event-item-date').value = editingEventItem.date || '';
      document.getElementById('event-item-time').value = editingEventItem.time || '';
      document.getElementById('event-item-desc').value = editingEventItem.description || '';

      const imageInput = document.getElementById('event-item-image');
      const addUrlBtn = document.getElementById('btn-add-event-url');
      const serverSelect = document.getElementById('event-server-image-select');
      const uploadBtn = document.getElementById('btn-upload-event-img');
      const fileInput = document.getElementById('input-upload-event-img');
      const photosEmptyEl = document.getElementById('event-photos-empty');
      const photosGridEl = document.getElementById('event-photos-grid');

      const SERVER_IMAGES = await loadServerImages(siteData);
      serverSelect.innerHTML =
        `<option value="">+ Add existing image from site.json / Firebase...</option>` +
        SERVER_IMAGES
          .map((opt) => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`)
          .join('');

      function renderEventPhotosGrid() {
        const imgs = editingEventItem.images || [];
        editingEventItem.imageKey = imgs[0] || null;

        if (imgs.length === 0) {
          photosEmptyEl.classList.remove('hidden');
          photosGridEl.innerHTML = '';
          return;
        }

        photosEmptyEl.classList.add('hidden');
        photosGridEl.innerHTML = imgs
          .map(
            (src, idx) => `
          <div class="photo-tile event-photo-tile">
            <img src="${escapeHtml(src)}" alt="Event photo ${idx + 1}" />
            <div class="event-photo-meta">
              <span>${idx === 0 ? '★ Cover photo' : `Photo #${idx + 1}`}</span>
              ${
                idx > 0
                  ? `<button type="button" class="link" data-make-cover="${idx}">Set as cover</button>`
                  : ''
              }
            </div>
            <button type="button" class="photo-del" data-del-event-photo="${idx}" aria-label="Remove photo">&times;</button>
          </div>`
          )
          .join('');

        photosGridEl.querySelectorAll('[data-del-event-photo]').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-del-event-photo'));
            editingEventItem.images.splice(idx, 1);
            renderEventPhotosGrid();
          };
        });

        photosGridEl.querySelectorAll('[data-make-cover]').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-make-cover'));
            const [picked] = editingEventItem.images.splice(idx, 1);
            editingEventItem.images.unshift(picked);
            renderEventPhotosGrid();
          };
        });
      }

      function addPhotoToEvent(src) {
        if (!src) return;
        editingEventItem.images = editingEventItem.images || [];
        editingEventItem.images.push(src);
        renderEventPhotosGrid();
      }

      renderEventPhotosGrid();

      // 1. Upload one or multiple image files from computer
      uploadBtn.onclick = () => fileInput.click();
      fileInput.onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        for (const file of files) {
          const dataUrl = await readFileAsDataUrl(file);
          addPhotoToEvent(dataUrl);
        }
        fileInput.value = '';
      };

      // 2. Add existing image from site.json / Firebase dropdown
      serverSelect.onchange = (e) => {
        if (e.target.value) {
          addPhotoToEvent(e.target.value);
          serverSelect.value = '';
        }
      };

      // 3. Add custom URL / path
      addUrlBtn.onclick = () => {
        const val = imageInput.value.trim();
        if (val) {
          addPhotoToEvent(val);
          imageInput.value = '';
        }
      };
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
        .map((ev) => {
          const imgs = normalizeEventImages(ev);
          const cover = imgs[0] || '';
          return `
        <li>
          ${
            cover
              ? `<img class="row-thumb" src="${escapeHtml(cover)}" alt="" />`
              : `<span class="row-thumb empty"></span>`
          }
          <div>
            <strong>
              ${escapeHtml(ev.title)}
              ${imgs.length > 1 ? `<span class="pill">${imgs.length} photos</span>` : ''}
            </strong>
            <small>${escapeHtml(ev.date)}${ev.time ? ` · ${escapeHtml(ev.time)}` : ''}</small>
          </div>
          <div class="row-actions">
            <button type="button" class="link" data-edit-event="${ev.id}">Edit</button>
            <button type="button" class="link danger" data-del-event="${ev.id}">Delete</button>
          </div>
        </li>`;
        })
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
        imageKey: './img/crowd.png',
        images: ['./img/crowd.png']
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
      const imgs = normalizeEventImages(editingEventItem);

      const updated = {
        id: editingEventItem.id || Date.now(),
        title: fd.get('title'),
        date: fd.get('date'),
        time: fd.get('time'),
        imageKey: imgs[0] || null,
        images: imgs,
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
        const found = siteData.events.find((ev) => ev.id === id);
        editingEventItem = { ...found, images: normalizeEventImages(found) };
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
