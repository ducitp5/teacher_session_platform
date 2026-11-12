/**
 * Admin Panel: About Section (js/admin/about.js)
 */
(function () {
  'use strict';

  function renderAboutPanel(mainEl, siteData) {
    const { escapeHtml, readFileAsDataUrl, persist } = window.HibikiAdminUtils;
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
      await persist(siteData, 'About image updated.');
      renderAboutPanel(mainEl, siteData);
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
  window.HibikiAdminPanels.about = renderAboutPanel;
})();

