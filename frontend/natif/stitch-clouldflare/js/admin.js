/**
 * Admin Dashboard Orchestrator (js/admin.js)
 *
 * Mirrors Hibiki's admin.js architecture:
 *  - Loads HTML components (`components/admin/header.html`, `components/admin/kpis.html`)
 *  - Instant render from IndexedDB cache + background sync from Firebase / Cloudflare KV / `./api/site.json`
 *  - Renders active tab panel dynamically from `window.NatifAdminPanels[activeTab]`
 */
(function () {
  'use strict';

  let siteData = null;
  let activeTab = 'rooms';
  let headerInitialized = false;

  async function render() {
    if (!siteData) return;
    const mainEl = document.getElementById('admin-panel-root');
    if (!mainEl) return;

    window.NatifI18n.applyTranslations();
    window.NatifAdminHeader.updateKPIs(siteData);
    window.NatifAdminHeader.updateTabUI(activeTab);

    const panelRenderer = window.NatifAdminPanels?.[activeTab];
    if (typeof panelRenderer === 'function') {
      await panelRenderer(mainEl, siteData, () => {
        window.NatifAdminHeader.updateKPIs(siteData);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    window.NatifI18n.onChange(() => {
      if (siteData) {
        window.NatifAdminHeader.updateKPIs(siteData);
      }
    });

    await window.SiteStorage.bindCachedData(async (data) => {
      if (!headerInitialized && window.NatifAdminHeader) {
        window.NatifAdminHeader.initHeader({
          getSiteData: () => siteData,
          setSiteData: (next) => {
            siteData = next;
          },
          getActiveTab: () => activeTab,
          setActiveTab: (tab) => {
            activeTab = tab;
          },
          onRender: render
        });
        headerInitialized = true;
      }

      siteData = data;
      await render();
    });
  });
})();
