/**
 * Admin Panel: Gallery Photos (js/admin/gallery.js)
 */
(function () {
  'use strict';

  function renderGalleryPanel(mainEl, siteData) {
    const { escapeHtml, readFileAsDataUrl, persist } = window.HibikiAdminUtils;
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
      await persist(siteData, 'Photo added to gallery.');
      renderGalleryPanel(mainEl, siteData);
    };

    mainEl.querySelectorAll('[data-photo-caption]').forEach((inp) => {
      inp.onblur = async () => {
        const id = Number(inp.getAttribute('data-photo-caption'));
        const photo = siteData.photos.find((p) => p.id === id);
        if (photo && photo.caption !== inp.value) {
          photo.caption = inp.value;
          await persist(siteData, 'Caption saved.');
        }
      };
    });

    mainEl.querySelectorAll('[data-del-photo]').forEach((btn) => {
      btn.onclick = async () => {
        const id = Number(btn.getAttribute('data-del-photo'));
        siteData.photos = siteData.photos.filter((p) => p.id !== id);
        await persist(siteData, 'Photo deleted.');
        renderGalleryPanel(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.gallery = renderGalleryPanel;
})();

