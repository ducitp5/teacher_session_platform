/**
 * Admin Dashboard Orchestrator (js/admin.js)
 *
 * Mirrors Hibiki's admin.js architecture + snapshot-based Cancel/Revert support:
 *  - Loads HTML components (`components/admin/header.html`, `components/admin/dashboard.html`)
 *  - Instant render from IndexedDB cache + background sync from Firebase / Cloudflare KV / `./api/site.json`
 *  - Keeps `savedSnapshot` so clicking Cancel restores the last saved state immediately
 */
(function () {
  'use strict';

  const VALID_TABS = new Set(['hero', 'rooms', 'cafe', 'inquiries', 'revenue', 'info', 'gallery', 'layout', 'guide', 'analytics', 'database']);
  const SUPERADMIN_TABS = new Set(['analytics', 'inquiries', 'revenue', 'database']);

  function isTabAllowed(tab) {
    if (!VALID_TABS.has(tab)) return false;
    if (SUPERADMIN_TABS.has(tab) && !window.NatifAdminAuth?.isSuperAdmin?.()) return false;
    return true;
  }

  function readTabFromUrl() {
    const hashTab = String(window.location.hash || '')
      .replace(/^#/, '')
      .trim()
      .toLowerCase();
    if (isTabAllowed(hashTab)) return hashTab;
    try {
      const paramTab = String(new URLSearchParams(window.location.search).get('tab') || '')
        .trim()
        .toLowerCase();
      if (isTabAllowed(paramTab)) return paramTab;
    } catch (_) {}
    return 'hero';
  }

  function syncTabToUrl(tab, push = false) {
    const nextHash = `#${tab}`;
    if (window.location.hash === nextHash) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tab');
      url.hash = nextHash;
      if (push) window.history.pushState({ tab }, '', url.toString());
      else window.history.replaceState({ tab }, '', url.toString());
    } catch (_) {
      window.location.hash = nextHash;
    }
  }

  let siteData = null;
  let savedSnapshot = null;
  let activeTab = readTabFromUrl();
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

  async function revertChanges() {
    if (!savedSnapshot) return;
    siteData = cloneData(savedSnapshot);
    await render();
    const msg =
      window.NatifI18n.getLang() === 'en'
        ? 'Changes discarded — restored previous saved data.'
        : 'Đã hủy thay đổi — khôi phục về dữ liệu cũ.';
    window.NatifAdminUtils.showToast(msg, 'ok');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader?.loadAllComponents) {
      await window.ComponentLoader.loadAllComponents();
    }

    if (window.NatifAdminAuth?.requireAuth) {
      await window.NatifAdminAuth.requireAuth();
    }
    window.NatifAdminAuth?.applyRoleUI?.();
    activeTab = readTabFromUrl();

    window.NatifAdminUtils.setOnPersist((saved) => {
      savedSnapshot = cloneData(saved);
    });

    window.NatifI18n.onChange(() => {
      if (siteData) {
        window.NatifAdminHeader.updateKPIs(siteData);
      }
    });

    const panelRoot = document.getElementById('admin-panel-root');
    if (panelRoot && !panelRoot.innerHTML.trim()) {
      panelRoot.innerHTML =
        '<div class="bg-light-surface-container-lowest rounded-lg p-8 shadow-sm flex items-center justify-center gap-3 text-body-md text-light-on-surface-variant"><span class="material-symbols-outlined animate-spin text-light-primary" aria-hidden="true">progress_activity</span><span>Đang tải dữ liệu mới nhất từ Firebase...</span></div>';
    }

    await window.SiteStorage.bindCachedData(async (data) => {
      if (!headerInitialized && window.NatifAdminHeader) {
        syncTabToUrl(activeTab, false);
        window.NatifAdminHeader.initHeader({
          getSiteData: () => siteData,
          setSiteData: (next) => {
            siteData = next;
          },
          getActiveTab: () => activeTab,
          setActiveTab: (tab) => {
            if (!isTabAllowed(tab)) return;
            activeTab = tab;
            syncTabToUrl(tab, true);
          },
          onRevert: revertChanges,
          onRender: render
        });
        window.NatifAdminAuth?.initChangePasswordModal?.(() => siteData);
        headerInitialized = true;

        const onUrlTabChange = () => {
          const urlTab = readTabFromUrl();
          if (urlTab !== activeTab) {
            activeTab = urlTab;
            render();
          }
        };
        window.addEventListener('hashchange', onUrlTabChange);
        window.addEventListener('popstate', onUrlTabChange);
      }

      siteData = data;
      savedSnapshot = cloneData(data);
      await render();
    });
  });
})();
