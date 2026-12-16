/**
 * Admin Panel Orchestrator: NATIF Café & Menu (js/admin/panels/cafe.js)
 * Template: components/admin/panels/cafe.html
 *
 * Composes 3 OOP sub-controllers under `js/admin/panels/cafe/`:
 *  1. CafeInfoForm   (cafe-info-form.js)
 *  2. CafeDrinkModal (cafe-drink-modal.js)
 *  3. CafeMenuTable  (cafe-menu-table.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/cafe.html');

    siteData.cafe = siteData.cafe || { menu: [] };
    siteData.cafe.menu = Array.isArray(siteData.cafe.menu) ? siteData.cafe.menu : [];

    const { CafeInfoForm, CafeDrinkModal, CafeMenuTable } = window.NatifCafeAdminModules;

    let menuTable = null;

    const cafeInfoForm = new CafeInfoForm(siteData, onUpdate, mainEl);
    const drinkModal = new CafeDrinkModal(siteData, {
      onSaved: () => menuTable?.redraw()
    });
    menuTable = new CafeMenuTable(mainEl, siteData, {
      onOpenModal: (idx, defaultCat) => drinkModal.open(idx, defaultCat)
    });

    cafeInfoForm.init();
    drinkModal.init();
    menuTable.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.cafe = panelRenderer;
})();
