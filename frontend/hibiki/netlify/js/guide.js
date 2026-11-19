/**
 * Owner Guide Page Orchestrator (js/guide.js)
 *
 * Uses the shared `window.SiteStorage.bindCachedData()` for instant header/footer binding.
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

  function renderCachedData(cachedData) {
    if (!cachedData || !cachedData.info) return;
    const s = window.HibikiSections || {};
    if (s.renderHeader) s.renderHeader(cachedData);
    if (s.renderFooter) s.renderFooter(cachedData);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    let tocBuilt = false;
    await window.SiteStorage.bindCachedData((cachedData) => {
      if (!tocBuilt) {
        buildGuideTableOfContents();
        tocBuilt = true;
      }
      renderCachedData(cachedData);
    });
  });
})();
