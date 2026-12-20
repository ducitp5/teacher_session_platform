/**
 * Admin Layout Module: Preset Registry & Helpers (js/admin/panels/layout/layout-presets.js)
 * Composes child preset components from `js/admin/panels/layout/presets/*.js`:
 *  - classic   (presets/classic.js)
 *  - cinematic (presets/cinematic.js)
 *  - luminous  (presets/luminous.js)
 *  - vivid     (presets/vivid.js)
 */
(function () {
  'use strict';

  const registry = window.NatifLayoutPresets || {};

  const classicPreset = registry.classic;
  const cinematicPreset = registry.cinematic;
  const luminousPreset = registry.luminous;
  const vividPreset = registry.vivid;

  const LAYOUT_PRESETS = [
    classicPreset,
    cinematicPreset
    // luminousPreset,
    // vividPreset
  ].filter(Boolean);

  const VALID_IDS = new Set(LAYOUT_PRESETS.map((p) => p.id));

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function isValidLayout(id) {
    return VALID_IDS.has(String(id || '').toLowerCase());
  }

  function getPresetById(id) {
    const clean = String(id || 'classic').toLowerCase();
    return LAYOUT_PRESETS.find((p) => p.id === clean) || LAYOUT_PRESETS[0];
  }

  window.NatifLayoutAdminModules = window.NatifLayoutAdminModules || {};
  window.NatifLayoutAdminModules.LAYOUT_PRESETS = LAYOUT_PRESETS;
  window.NatifLayoutAdminModules.escapeHtml = escapeHtml;
  window.NatifLayoutAdminModules.isValidLayout = isValidLayout;
  window.NatifLayoutAdminModules.getPresetById = getPresetById;
})();
