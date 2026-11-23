/**
 * Admin Panel Controller: Owner Guide (js/admin/panels/guide.js)
 * Template: components/admin/panels/guide.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl) {
    const { loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/guide.html');
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.guide = panelRenderer;
})();
