/**
 * Admin Dashboard Controller (admin.html)
 * Full CRUD for Cover, About, Hours & Contact, Menu, Events, and Gallery.
 * Persists changes to localStorage so index.html reflects updates immediately.
 */
(function () {
  'use strict';

  let siteData = null;
  let activeTab = 'cover';
  let editingMenuItem = null;
  let editingEventItem = null;
  let toastTimer = null;

  const mainEl = document.getElementById('admin-main');
  const navEl = document.getElementById('admin-nav');
  const sidebarNameEl = document.getElementById('sidebar-bar-name');
  const toastEl = document.getElementById('admin-toast');

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function showToast(message, tone = 'ok') {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `toast ${tone}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3500);
  }

  async function persist(message = 'Saved to host file.') {
    try {
      const result = await window.SiteStorage.saveSiteDataToHost(siteData);
      if (sidebarNameEl) sidebarNameEl.textContent = siteData.info.name || 'Your bar';
      showToast(`${message} (${result.path})`, 'ok');
    } catch (err) {
      showToast(err.message || 'Could not save file.', 'err');
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  function render() {
    if (sidebarNameEl) sidebarNameEl.textContent = siteData.info.name || 'Your bar';

    // Update active nav state
    navEl.querySelectorAll('button[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === activeTab);
    });

    if (activeTab === 'cover') renderCoverPanel();
    else if (activeTab === 'about') renderAboutPanel();
    else if (activeTab === 'visit') renderVisitPanel();
    else if (activeTab === 'menu') renderMenuPanel();
    else if (activeTab === 'events') renderEventsPanel();
    else if (activeTab === 'gallery') renderGalleryPanel();
    else if (activeTab === 'database') renderDatabasePanel();
  }

  /* ==========================================
     1. Cover & Basics Panel
     ========================================== */
  function renderCoverPanel() {
    const info = siteData.info;
    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Cover &amp; basics</h1>
          <p>The first thing visitors see. Use a wide, atmospheric photo of your bar.</p>
        </header>

        <div class="card">
          <h2>Cover photo</h2>
          <div class="picker picker-wide">
            ${
              info.coverImage
                ? `<img src="${escapeHtml(info.coverImage)}" alt="Cover" />`
                : `<div class="picker-empty">No image yet</div>`
            }
            <div class="picker-actions">
              <button type="button" class="btn btn-brass" id="btn-upload-cover">
                ${info.coverImage ? 'Replace image' : 'Upload image'}
              </button>
            </div>
            <input type="file" id="input-upload-cover" accept="image/*" hidden />
          </div>
        </div>

        <form id="form-cover" class="card grid-2">
          <label class="field">
            <span class="field-label">Bar name</span>
            <input name="name" value="${escapeHtml(info.name)}" required />
          </label>
          <label class="field">
            <span class="field-label">Tagline</span>
            <input name="tagline" value="${escapeHtml(info.tagline)}" />
            <span class="field-hint">A short line under the name</span>
          </label>
          <label class="field">
            <span class="field-label">Intro</span>
            <textarea name="intro" rows="3">${escapeHtml(info.intro)}</textarea>
            <span class="field-hint">One or two sentences on the cover</span>
          </label>
          <label class="field">
            <span class="field-label">Announcement banner</span>
            <textarea name="announcement" rows="3">${escapeHtml(info.announcement)}</textarea>
            <span class="field-hint">Optional — e.g. "Closed for a private party on Friday". Leave empty to hide.</span>
          </label>
          <div class="editor-actions" style="grid-column: 1 / -1;">
            <button type="submit" class="btn btn-brass">Publish changes</button>
          </div>
        </form>
      </section>
    `;

    const fileInput = document.getElementById('input-upload-cover');
    document.getElementById('btn-upload-cover').onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      siteData.info.coverImage = await readFileAsDataUrl(file);
      persist('Cover photo updated.');
      renderCoverPanel();
    };

    document.getElementById('form-cover').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      siteData.info.name = fd.get('name');
      siteData.info.tagline = fd.get('tagline');
      siteData.info.intro = fd.get('intro');
      siteData.info.announcement = fd.get('announcement');
      persist();
    };
  }

  /* ==========================================
     2. About Panel
     ========================================== */
  function renderAboutPanel() {
    const info = siteData.info;
    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>About</h1>
          <p>Tell visitors what makes your bar special.</p>
        </header>

        <form id="form-about" class="card about-edit">
          <div class="picker picker-tall">
            ${
              info.aboutImage
                ? `<img src="${escapeHtml(info.aboutImage)}" alt="About" />`
                : `<div class="picker-empty">No image yet</div>`
            }
            <div class="picker-actions">
              <button type="button" class="btn btn-brass" id="btn-upload-about">
                ${info.aboutImage ? 'Replace image' : 'Upload image'}
              </button>
            </div>
            <input type="file" id="input-upload-about" accept="image/*" hidden />
          </div>

          <div class="stack">
            <label class="field">
              <span class="field-label">Heading</span>
              <input name="aboutTitle" value="${escapeHtml(info.aboutTitle)}" />
            </label>
            <label class="field">
              <span class="field-label">Story</span>
              <textarea name="about" rows="10">${escapeHtml(info.about)}</textarea>
              <span class="field-hint">Leave an empty line between paragraphs</span>
            </label>
            <div class="editor-actions">
              <button type="submit" class="btn btn-brass">Publish changes</button>
            </div>
          </div>
        </form>
      </section>
    `;

    const fileInput = document.getElementById('input-upload-about');
    document.getElementById('btn-upload-about').onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      siteData.info.aboutImage = await readFileAsDataUrl(file);
      persist('About image updated.');
      renderAboutPanel();
    };

    document.getElementById('form-about').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      siteData.info.aboutTitle = fd.get('aboutTitle');
      siteData.info.about = fd.get('about');
      persist();
    };
  }

  /* ==========================================
     3. Hours & Contact Panel
     ========================================== */
  function renderVisitPanel() {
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

    document.getElementById('form-visit').onsubmit = (e) => {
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
      persist();
    };
  }

  /* ==========================================
     4. Menu Panel
     ========================================== */
  function renderMenuPanel() {
    const items = [...siteData.menu].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
    const categories = Array.from(new Set(items.map((i) => i.category)));

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Menu</h1>
          <p>Group drinks and food into categories — each becomes a tab on your site.</p>
        </header>

        <div class="panel-actions">
          <button type="button" class="btn btn-brass" id="btn-add-menu">+ Add item</button>
        </div>

        ${
          editingMenuItem
            ? `
          <form id="form-menu-item" class="card editor">
            <h2>${editingMenuItem.id ? 'Edit item' : 'New menu item'}</h2>
            <div class="grid-2">
              <label class="field">
                <span class="field-label">Name</span>
                <input name="name" value="${escapeHtml(editingMenuItem.name)}" placeholder="Smoked Old Fashioned" required />
              </label>
              <label class="field">
                <span class="field-label">Category</span>
                <input name="category" list="menu-categories" value="${escapeHtml(editingMenuItem.category)}" required />
                <datalist id="menu-categories">
                  ${Array.from(new Set([...categories, 'Cocktails', 'Beer', 'Wine', 'Spirits', 'Alcohol-free', 'Bites']))
                    .map((c) => `<option value="${escapeHtml(c)}"></option>`)
                    .join('')}
                </datalist>
                <span class="field-hint">Type a new one or reuse an existing one</span>
              </label>
              <label class="field">
                <span class="field-label">Price</span>
                <input name="price" value="${escapeHtml(editingMenuItem.price)}" placeholder="$14" required />
              </label>
              <label class="field">
                <span class="field-label">Position</span>
                <input type="number" name="sortOrder" value="${Number(editingMenuItem.sortOrder || 0)}" />
                <span class="field-hint">Lower numbers appear first</span>
              </label>
            </div>
            <label class="field">
              <span class="field-label">Description</span>
              <textarea name="description" rows="2" placeholder="Bourbon, demerara, orange bitters">${escapeHtml(
                editingMenuItem.description
              )}</textarea>
            </label>
            <label class="check">
              <input type="checkbox" name="featured" ${editingMenuItem.featured ? 'checked' : ''} />
              Mark as house favourite
            </label>
            <div class="editor-actions">
              <button type="button" class="btn btn-ghost" id="btn-cancel-menu">Cancel</button>
              <button type="submit" class="btn btn-brass">Save item</button>
            </div>
          </form>`
            : ''
        }

        ${
          items.length === 0 && !editingMenuItem
            ? `<div class="empty">Your menu is empty. Add your first drink — the menu section appears on the website as soon as it has items.</div>`
            : ''
        }

        ${categories
          .map(
            (cat) => `
          <div class="card list-card">
            <h2>${escapeHtml(cat)}</h2>
            <ul class="rows">
              ${items
                .filter((i) => i.category === cat)
                .map(
                  (item) => `
                <li>
                  <div>
                    <strong>
                      ${escapeHtml(item.name)}
                      ${item.featured ? '<span class="pill">Favourite</span>' : ''}
                    </strong>
                    ${item.description ? `<small>${escapeHtml(item.description)}</small>` : ''}
                  </div>
                  <span class="row-price">${escapeHtml(item.price)}</span>
                  <div class="row-actions">
                    <button type="button" class="link" data-edit-menu="${item.id}">Edit</button>
                    <button type="button" class="link danger" data-del-menu="${item.id}">Delete</button>
                  </div>
                </li>`
                )
                .join('')}
            </ul>
          </div>`
          )
          .join('')}
      </section>
    `;

    document.getElementById('btn-add-menu').onclick = () => {
      editingMenuItem = {
        category: categories[0] || 'Cocktails',
        name: '',
        description: '',
        price: '',
        featured: false,
        sortOrder: 0
      };
      renderMenuPanel();
    };

    const cancelBtn = document.getElementById('btn-cancel-menu');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        editingMenuItem = null;
        renderMenuPanel();
      };
    }

    const formEl = document.getElementById('form-menu-item');
    if (formEl) {
      formEl.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(formEl);
        const updated = {
          id: editingMenuItem.id || Date.now(),
          name: fd.get('name'),
          category: fd.get('category'),
          price: fd.get('price'),
          sortOrder: Number(fd.get('sortOrder') || 0),
          description: fd.get('description'),
          featured: fd.get('featured') === 'on'
        };
        if (editingMenuItem.id) {
          siteData.menu = siteData.menu.map((m) => (m.id === updated.id ? updated : m));
        } else {
          siteData.menu.push(updated);
        }
        editingMenuItem = null;
        persist('Menu updated.');
        renderMenuPanel();
      };
    }

    mainEl.querySelectorAll('[data-edit-menu]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-menu'));
        editingMenuItem = { ...siteData.menu.find((m) => m.id === id) };
        renderMenuPanel();
      };
    });

    mainEl.querySelectorAll('[data-del-menu]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-del-menu'));
        siteData.menu = siteData.menu.filter((m) => m.id !== id);
        persist('Menu item removed.');
        renderMenuPanel();
      };
    });
  }

  /* ==========================================
     5. Events Panel
     ========================================== */
  function renderEventsPanel() {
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
      renderEventsPanel();
    };

    const cancelBtn = document.getElementById('btn-cancel-event');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        editingEventItem = null;
        renderEventsPanel();
      };
    }

    const formEl = document.getElementById('form-event-item');
    if (formEl) {
      formEl.onsubmit = (e) => {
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
        persist('Event saved.');
        renderEventsPanel();
      };
    }

    mainEl.querySelectorAll('[data-edit-event]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-event'));
        editingEventItem = { ...siteData.events.find((ev) => ev.id === id) };
        renderEventsPanel();
      };
    });

    mainEl.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-del-event'));
        siteData.events = siteData.events.filter((ev) => ev.id !== id);
        persist('Event deleted.');
        renderEventsPanel();
      };
    });
  }

  /* ==========================================
     6. Gallery Panel
     ========================================== */
  function renderGalleryPanel() {
    const photos = siteData.photos;

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Gallery</h1>
          <p>Show off the room, the drinks and the crowd.</p>
        </header>

        <div class="panel-actions">
          <button type="button" class="btn btn-brass" id="btn-upload-photo">+ Upload photo</button>
          <input type="file" id="input-upload-photo" accept="image/*" hidden />
        </div>

        ${
          photos.length === 0
            ? `<div class="empty">No photos uploaded yet.</div>`
            : `
          <div class="photo-grid">
            ${photos
              .map(
                (p) => `
              <div class="photo-tile">
                <img src="${escapeHtml(p.imageKey)}" alt="${escapeHtml(p.caption)}" />
                <input
                  value="${escapeHtml(p.caption)}"
                  placeholder="Add a caption..."
                  data-photo-caption="${p.id}"
                />
                <button type="button" class="photo-del" data-del-photo="${p.id}" aria-label="Delete photo">&times;</button>
              </div>`
              )
              .join('')}
          </div>`
        }
      </section>
    `;

    const fileInput = document.getElementById('input-upload-photo');
    document.getElementById('btn-upload-photo').onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      siteData.photos.push({
        id: Date.now(),
        imageKey: dataUrl,
        caption: '',
        sortOrder: siteData.photos.length
      });
      persist('Photo added to gallery.');
      renderGalleryPanel();
    };

    mainEl.querySelectorAll('[data-photo-caption]').forEach((inp) => {
      inp.onblur = () => {
        const id = Number(inp.getAttribute('data-photo-caption'));
        const photo = siteData.photos.find((p) => p.id === id);
        if (photo && photo.caption !== inp.value) {
          photo.caption = inp.value;
          persist('Caption saved.');
        }
      };
    });

    mainEl.querySelectorAll('[data-del-photo]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-del-photo'));
        siteData.photos = siteData.photos.filter((p) => p.id !== id);
        persist('Photo deleted.');
        renderGalleryPanel();
      };
    });
  }

  /* ==========================================
     7. Database Connection Panel (Firebase / Cloudflare KV)
     ========================================== */
  function renderDatabasePanel() {
    const cfg = window.SiteStorage.getCloudConfig();
    const kvWorkerSnippet = `export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (request.method === "GET") {
      const data = await env.HIBIKI_KV.get("site.json");
      return new Response(data || "{}", { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (request.method === "PUT" || request.method === "POST") {
      const body = await request.text();
      await env.HIBIKI_KV.put("site.json", body);
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    return new Response("Not Found", { status: 404, headers: cors });
  }
};`;

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Database (Workers KV / Firebase)</h1>
          <p>Connect either Firebase Realtime Database or Cloudflare Workers KV so "Publish changes" saves live in the cloud.</p>
        </header>

        <form id="form-db-config" class="card stack">
          <h2>Connection URLs</h2>
          <p style="color: var(--cream-dim); margin: 0; font-size: 0.9rem;">
            You can also hardcode these permanently in <code>js/config.js</code> so visitors on <code>index.html</code> load from the same database automatically.
          </p>

          <label class="field">
            <span class="field-label">Option 1: Firebase Realtime Database URL</span>
            <input
              name="firebaseDatabaseUrl"
              value="${escapeHtml(cfg.firebaseDatabaseUrl)}"
              placeholder="https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app"
            />
            <span class="field-hint">
              Create a Realtime Database at console.firebase.google.com (in Test mode or public read/write rules) and paste its URL here.
            </span>
          </label>

          <label class="field">
            <span class="field-label">Option 2: Cloudflare Workers KV API URL</span>
            <input
              name="cloudflareWorkerApiUrl"
              value="${escapeHtml(cfg.cloudflareWorkerApiUrl)}"
              placeholder="https://hibiki-kv-api.vn-jp.workers.dev"
            />
            <span class="field-hint">
              URL of your Cloudflare API Worker bound to your Workers KV namespace (<code>HIBIKI_KV</code>).
            </span>
          </label>

          <label class="field">
            <span class="field-label">Optional API Secret / Firebase Auth Token</span>
            <input
              type="password"
              name="apiSecret"
              value="${escapeHtml(cfg.apiSecret)}"
              placeholder="Optional secret token"
            />
          </label>

          <div class="editor-actions">
            <button type="submit" class="btn btn-brass">Save &amp; Push Current Data to DB</button>
          </div>
        </form>

        <div class="card stack">
          <h2>How to set up Cloudflare Workers KV (2 minutes in Dashboard)</h2>
          <ol style="color: var(--cream-dim); margin: 0; padding-left: 1.25rem; display: grid; gap: 0.5rem;">
            <li>In Cloudflare Dashboard, go to <strong>Storage &amp; databases &rarr; Workers KV</strong> and click <strong>Create a namespace</strong> (e.g. <code>hibiki-kv</code>).</li>
            <li>Go to <strong>Compute &rarr; Workers &amp; Pages &rarr; Create application &rarr; Start with Hello World!</strong> (name it e.g. <code>hibiki-api</code>).</li>
            <li>In <code>hibiki-api</code>, go to <strong>Settings &rarr; Bindings &rarr; Add &rarr; KV namespace</strong>: set Variable name to <code>HIBIKI_KV</code> and select your namespace.</li>
            <li>Click <strong>Edit code</strong> on <code>hibiki-api</code>, paste the 20-line Worker code below, click <strong>Deploy</strong>, and put its URL (e.g. <code>https://hibiki-api.vn-jp.workers.dev</code>) in <code>js/config.js</code> (or in the box above).</li>
          </ol>
          <textarea rows="12" readonly style="font-family: monospace; font-size: 0.82rem;">${escapeHtml(kvWorkerSnippet)}</textarea>
        </div>
      </section>
    `;

    document.getElementById('form-db-config').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newCfg = {
        firebaseDatabaseUrl: (fd.get('firebaseDatabaseUrl') || '').trim(),
        cloudflareWorkerApiUrl: (fd.get('cloudflareWorkerApiUrl') || '').trim(),
        apiSecret: (fd.get('apiSecret') || '').trim()
      };
      window.SiteStorage.saveCloudConfigOverride(newCfg);
      await persist('Connected & pushed data to database!');
    };
  }

  /* ==========================================
     Initialize Navigation, Download & Host File Save
     ========================================== */
  navEl.onclick = (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    activeTab = btn.getAttribute('data-tab');
    editingMenuItem = null;
    editingEventItem = null;
    render();
  };

  const selectSourceEl = document.getElementById('select-data-source');
  if (selectSourceEl) {
    selectSourceEl.value = window.SiteStorage.getDataSource();
    selectSourceEl.onchange = async (e) => {
      const next = e.target.value;
      window.SiteStorage.setDataSource(next);
      siteData = await window.SiteStorage.loadSiteData(next);
      render();
      showToast(
        next === 'local'
          ? 'Loaded data from local api/site.json'
          : 'Loaded data from Firebase Realtime Database',
        'ok'
      );
    };
  }

  document.getElementById('btn-download-json').onclick = () => {
    window.SiteStorage.downloadFile(siteData, 'site.json');
    showToast('Downloaded site.json', 'ok');
  };

  document.getElementById('btn-save-disk').onclick = async () => {
    await persist('Saved to host file.');
  };

  const importInput = document.getElementById('input-import-file');
  document.getElementById('btn-import-file').onclick = () => importInput.click();
  importInput.onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      siteData = await window.SiteStorage.importDataFromFile(file);
      showToast(`Loaded ${file.name}`, 'ok');
      render();
    } catch (err) {
      showToast(err.message, 'err');
    } finally {
      importInput.value = '';
    }
  };

  (async function init() {
    siteData = await window.SiteStorage.loadSiteData();
    render();
  })();
})();

