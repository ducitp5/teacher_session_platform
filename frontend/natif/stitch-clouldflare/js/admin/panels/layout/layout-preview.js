/**
 * Admin Layout Module: Visual Mini-Preview Renderer (js/admin/panels/layout/layout-preview.js)
 * Delegates preview markup to each child preset component's `renderPreview(safeImg)`.
 */
(function () {
  'use strict';

  class LayoutPreviewRenderer {
    constructor(escapeHtml) {
      this.escapeHtml = escapeHtml;
    }

    render(preset, heroPhoto) {
      const safeImg = this.escapeHtml(heroPhoto || './img/hero_hang_bun.jpg');
      if (preset && typeof preset.renderPreview === 'function') {
        return preset.renderPreview(safeImg);
      }
      return '';
    }
  }

  window.NatifLayoutAdminModules = window.NatifLayoutAdminModules || {};
  window.NatifLayoutAdminModules.LayoutPreviewRenderer = LayoutPreviewRenderer;
})();
