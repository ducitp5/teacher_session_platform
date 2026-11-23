/**
 * Admin Panel Controller: Cover & Basics (js/admin/panels/cover.js)
 * Template: components/admin/panels/cover.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { readFileAsDataUrl, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/cover.html');

    const info = siteData.info;
    const previewImg = document.getElementById('cover-preview-img');
    const emptyEl = document.getElementById('cover-picker-empty');
    const uploadBtn = document.getElementById('btn-upload-cover');
    const fileInput = document.getElementById('input-upload-cover');

    if (info.coverImage) {
      previewImg.src = info.coverImage;
      previewImg.classList.remove('hidden');
      emptyEl.classList.add('hidden');
      uploadBtn.textContent = 'Replace image';
    } else {
      previewImg.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      uploadBtn.textContent = 'Upload image';
    }

    document.getElementById('cover-name').value = info.name || '';
    document.getElementById('cover-tagline').value = info.tagline || '';
    document.getElementById('cover-intro').value = info.intro || '';
    document.getElementById('cover-announcement').value = info.announcement || '';

    uploadBtn.onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      siteData.info.coverImage = await readFileAsDataUrl(file);
      await persist(siteData, 'Cover photo updated.');
      await panelRenderer(mainEl, siteData);
    };

    document.getElementById('form-cover').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      siteData.info.name = fd.get('name');
      siteData.info.tagline = fd.get('tagline');
      siteData.info.intro = fd.get('intro');
      siteData.info.announcement = fd.get('announcement');
      await persist(siteData);
    };
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.cover = panelRenderer;
})();
