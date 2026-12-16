/**
 * Admin Panel Controller: No-Code User Guide (js/admin/panels/guide.js)
 * Template: components/admin/panels/guide.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/guide.html');
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.guide = panelRenderer;
})();
