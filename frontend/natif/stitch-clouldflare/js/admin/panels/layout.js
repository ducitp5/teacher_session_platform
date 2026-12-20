/**
 * Admin Panel Orchestrator: Visitor Layout Switcher (js/admin/panels/layout.js)
 * Template: components/admin/panels/layout.html
 *
 * Composes 3 OOP sub-modules under `js/admin/panels/layout/`:
 *  1. layout-presets.js (LAYOUT_PRESETS catalog & helpers)
 *  2. layout-preview.js (LayoutPreviewRenderer)
 *  3. layout-grid.js    (LayoutGridManager)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/layout.html');

    siteData.theme = siteData.theme || {};

    const {
      LAYOUT_PRESETS,
      escapeHtml,
      isValidLayout,
      getPresetById,
      LayoutPreviewRenderer,
      LayoutGridManager
    } = window.NatifLayoutAdminModules;

    const previewRenderer = new LayoutPreviewRenderer(escapeHtml);
    const gridManager = new LayoutGridManager(mainEl, siteData, {
      onUpdate,
      previewRenderer,
      presets: LAYOUT_PRESETS,
      escapeHtml,
      isValidLayout,
      getPresetById
    });

    gridManager.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.layout = panelRenderer;
})();
