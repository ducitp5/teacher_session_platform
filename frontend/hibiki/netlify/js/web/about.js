/**
 * About Section Component Controller (js/sections/about.js)
 * Corresponds to: components/about.html
 */
(function () {
  'use strict';

  function renderAbout(data) {
    const { info } = data;
    const { escapeHtml } = window.HibikiUtils;

    const aboutImg = document.getElementById('about-img');
    if (aboutImg && info.aboutImage) aboutImg.src = info.aboutImage;

    const aboutTitle = document.getElementById('about-title');
    if (aboutTitle) aboutTitle.textContent = info.aboutTitle;

    const aboutCopy = document.getElementById('about-story');
    if (aboutCopy && info.about) {
      const paragraphs = info.about.split(/\n{2,}/).filter(Boolean);
      aboutCopy.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    }
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderAbout = renderAbout;
})();

