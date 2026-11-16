/**
 * Admin Dashboard Orchestrator (js/admin.js)
 *
 * Coordinates loading `components/admin/sidebar.html`, fetching site data,
 * and delegating panel rendering to `js/admin/panels/*.js`.
 */
(function () {
  'use strict';

  let siteData = null;
  let activeTab = 'cover';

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
    if (window.ComponentLoader) {
      await window.ComponentLoader.loadAllComponents();
    }

    if (window.HibikiAdminSidebar) {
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
    }

    siteData = await window.SiteStorage.loadSiteData();
    await render();
  });
})();
