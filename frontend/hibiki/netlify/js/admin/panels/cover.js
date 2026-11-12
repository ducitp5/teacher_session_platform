/**
 * Admin Panel: Cover & Basics (js/admin/cover.js)
 */
(function () {
  'use strict';

  function renderCoverPanel(mainEl, siteData) {
    const { escapeHtml, readFileAsDataUrl, persist } = window.HibikiAdminUtils;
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
      await persist(siteData, 'Cover photo updated.');
      renderCoverPanel(mainEl, siteData);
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
  window.HibikiAdminPanels.cover = renderCoverPanel;
})();

