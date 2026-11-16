/**
 * Admin Panel Controller: About Section (js/admin/panels/about.js)
 * Template: components/admin/panels/about.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { readFileAsDataUrl, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/about.html');

    const info = siteData.info;
    const previewImg = document.getElementById('about-preview-img');
    const emptyEl = document.getElementById('about-picker-empty');
    const uploadBtn = document.getElementById('btn-upload-about');
    const fileInput = document.getElementById('input-upload-about');

    if (info.aboutImage) {
      previewImg.src = info.aboutImage;
      previewImg.classList.remove('hidden');
      emptyEl.classList.add('hidden');
      uploadBtn.textContent = 'Replace image';
    } else {
      previewImg.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      uploadBtn.textContent = 'Upload image';
    }

    document.getElementById('about-heading').value = info.aboutTitle || '';
    document.getElementById('about-story-input').value = info.about || '';

    uploadBtn.onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      siteData.info.aboutImage = await readFileAsDataUrl(file);
      await persist(siteData, 'About image updated.');
      await panelRenderer(mainEl, siteData);
    };

    document.getElementById('form-about').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      siteData.info.aboutTitle = fd.get('aboutTitle');
      siteData.info.about = fd.get('about');
      await persist(siteData);
    };
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.about = panelRenderer;
})();
