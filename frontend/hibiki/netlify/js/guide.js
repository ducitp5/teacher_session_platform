/**
 * Owner Guide Page Orchestrator (js/guide.js)
 *
 * 1. Loads modular guide HTML components (`components/web/guide/*.html`)
 * 2. Automatically builds the Table of Contents (`#guide-toc`) based on the exact order
 *    of `<section class="guide-section">` inside `<main class="guide-wrap">`
 *    (CSS counters automatically number both the TOC links and `<h2>` headings!)
 * 3. Binds the bar name & copyright year in the common header/footer.
 */
(function () {
  'use strict';

  function buildGuideTableOfContents() {
    const tocEl = document.getElementById('guide-toc');
    const sections = Array.from(document.querySelectorAll('.guide-wrap .guide-section'));
    if (!tocEl || sections.length === 0) return;

    tocEl.innerHTML = sections
      .map((sec, idx) => {
        if (!sec.id) sec.id = `guide-sec-${idx + 1}`;
        const label = sec.getAttribute('data-toc') || sec.querySelector('h2')?.textContent || `Mục ${idx + 1}`;
        return `<a href="#${sec.id}">${label}</a>`;
      })
      .join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader) {
      await window.ComponentLoader.loadAllComponents();
    }

    buildGuideTableOfContents();

    if (window.SiteStorage) {
      const siteData = await window.SiteStorage.loadSiteData();
      const s = window.HibikiSections || {};
      if (s.renderHeader) s.renderHeader(siteData);
      if (s.renderFooter) s.renderFooter(siteData);
    }
  });
})();
