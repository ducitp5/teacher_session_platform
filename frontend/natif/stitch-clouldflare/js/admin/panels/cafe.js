/**
 * Admin Panel Orchestrator: NATIF Café & Menu (js/admin/panels/cafe.js)
 * Template: components/admin/panels/cafe.html
 *
 * Composes 2 OOP sub-controllers under `js/admin/panels/cafe/`:
 *  1. CafeInfoForm  (cafe-info-form.js)
 *  2. CafeMenuTable (cafe-menu-table.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/cafe.html');

    siteData.cafe = siteData.cafe || { menu: [] };
    siteData.cafe.menu = Array.isArray(siteData.cafe.menu) ? siteData.cafe.menu : [];

    const { CafeInfoForm, CafeMenuTable } = window.NatifCafeAdminModules;

    const cafeInfoForm = new CafeInfoForm(siteData.cafe, onUpdate);
    const cafeMenuTable = new CafeMenuTable(mainEl, siteData.cafe.menu);

    cafeInfoForm.init();
    cafeMenuTable.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.cafe = panelRenderer;
})();
