/**
 * Admin Panel Controller: Gallery Photos (js/admin/panels/gallery.js)
 * Template: components/admin/panels/gallery.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { escapeHtml, readFileAsDataUrl, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/gallery.html');

    const photos = siteData.photos || [];
    const emptyEl = document.getElementById('gallery-empty-state');
    const gridEl = document.getElementById('gallery-photo-grid');

    if (photos.length === 0) {
      emptyEl.classList.remove('hidden');
      gridEl.innerHTML = '';
    } else {
      emptyEl.classList.add('hidden');
      gridEl.innerHTML = photos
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
        .join('');
    }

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
      await panelRenderer(mainEl, siteData);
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
        await panelRenderer(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.gallery = panelRenderer;
})();
