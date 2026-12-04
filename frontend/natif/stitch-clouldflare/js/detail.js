/**
 * Apartment Detail Page Orchestrator (js/detail.js)
 */
(function () {
  'use strict';

  let currentData = null;

  function renderPage(data) {
    if (!data || !data.info) return;
    currentData = data;
    window.NatifWebUtils.applySiteTheme(data);
    window.NatifI18n.applyTranslations();

    const s = window.NatifSections || {};
    if (s.renderHeader) s.renderHeader(data);
    if (s.renderDetail) s.renderDetail(data);
    if (s.renderFooter) s.renderFooter(data);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    window.NatifI18n.onChange(() => {
      if (currentData) renderPage(currentData);
    });

    await window.SiteStorage.bindCachedData((data) => {
      renderPage(data);
    });
  });
})();
