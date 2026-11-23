/**
 * Admin Dashboard Orchestrator (js/admin.js)
 *
 * Uses the shared `window.SiteStorage.bindCachedData()` so Admin loads
 * `components/admin/sidebar.html`, renders immediately from IndexedDB cache,
 * and updates when fresh data arrives from Firebase.
 */
(function () {
  'use strict';

  let siteData = null;
  let activeTab = 'cover';
  let sidebarInitialized = false;

  async function render() {
    if (!siteData) return;
    const mainEl = document.getElementById('admin-main');
    if (!mainEl) return;

    if (window.HibikiAdminSidebar) {
      window.HibikiAdminSidebar.updateSidebarUI(siteData, activeTab);
    }

    const panelRenderer = window.HibikiAdminPanels?.[activeTab];
    if (typeof panelRenderer === 'function') {
      await panelRenderer(mainEl, siteData);
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await window.SiteStorage.bindCachedData(async (data) => {
      if (!sidebarInitialized && window.HibikiAdminSidebar) {
        window.HibikiAdminSidebar.initSidebar({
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
        sidebarInitialized = true;
      }

      siteData = data;
      await render();
    });
  });
})();
