/**
 * Admin Dashboard Orchestrator (js/admin.js)
 * Snapshot-based Cancel/Revert + 6-tab visual CMS.
 */
(function () {
  'use strict';

  let siteData = null;
  let savedSnapshot = null;
  let activeTab = 'tickets';
  let headerInitialized = false;

  function cloneData(obj) {
    if (!obj) return null;
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(obj);
      } catch (_) {}
    }
    return JSON.parse(JSON.stringify(obj));
  }

  async function render() {
    if (!siteData) return;
    const mainEl = document.getElementById('admin-panel-root');
    if (!mainEl) return;

    window.BTigerI18n.applyTranslations();
    window.BTigerAdminHeader.updateKPIs(siteData);
    window.BTigerAdminHeader.updateTabUI(activeTab);

    const panelRenderer = window.BTigerAdminPanels?.[activeTab];
    if (typeof panelRenderer === 'function') {
      await panelRenderer(mainEl, siteData, () => {
        window.BTigerAdminHeader.updateKPIs(siteData);
      });
    }
  }

  async function revertChanges() {
    if (!savedSnapshot) return;
    siteData = cloneData(savedSnapshot);
    await render();
    window.BTigerAdminUtils.showToast('Đã hủy thay đổi — khôi phục về dữ liệu cũ.', 'ok');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader?.loadAllComponents) {
      await window.ComponentLoader.loadAllComponents();
    }

    if (window.BTigerAdminAuth?.requireAuth) {
      await window.BTigerAdminAuth.requireAuth();
    }

    window.BTigerAdminUtils.setOnPersist((saved) => {
      savedSnapshot = cloneData(saved);
    });

    window.BTigerI18n.onChange(() => {
      if (siteData) window.BTigerAdminHeader.updateKPIs(siteData);
    });

    await window.SiteStorage.bindCachedData(async (data) => {
      if (!headerInitialized && window.BTigerAdminHeader) {
        window.BTigerAdminHeader.initHeader({
          getSiteData: () => siteData,
          setSiteData: (next) => {
            siteData = next;
          },
          getActiveTab: () => activeTab,
          setActiveTab: (tab) => {
            activeTab = tab;
          },
          onRevert: revertChanges,
          onRender: render
        });
        headerInitialized = true;
      }

      siteData = data;
      savedSnapshot = cloneData(data);
      await render();
    });
  });
})();
