/**
 * Admin Panel Orchestrator: Revenue & Booking History (js/admin/panels/revenue.js)
 * Template: components/admin/panels/revenue.html
 *
 * Composes OOP sub-controllers under `js/admin/panels/revenue/`:
 *  1. BillPrinter         (bill-printer.js)
 *  2. RevenueAnalytics    (revenue-analytics.js)
 *  3. RevenuePanelManager (revenue-panel.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/revenue.html');

    const { RevenuePanelManager } = window.NatifRevenueAdminModules;
    const manager = new RevenuePanelManager(mainEl, siteData);
    await manager.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.revenue = panelRenderer;
})();
