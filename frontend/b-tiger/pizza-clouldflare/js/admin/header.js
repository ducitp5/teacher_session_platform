/**
 * Admin Header, KPIs & Tab Switcher (js/admin/header.js)
 */
(function () {
  'use strict';

  function updateKPIs(siteData) {
    const tickets = (Array.isArray(siteData?.tickets) ? siteData.tickets : []).filter((t) => t.status !== 'deleted');
    const menu = (Array.isArray(siteData?.menu) ? siteData.menu : []).filter((m) => m.status === 'active');
    const media = Array.isArray(siteData?.mediaStore) ? siteData.mediaStore : [];
    const reservations = (Array.isArray(siteData?.reservations) ? siteData.reservations : []).filter((r) => r.status === 'new');

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    set('kpi-tickets', tickets.length);
    set('kpi-menu', menu.length);
    set('kpi-media', media.length);
    set('kpi-reservations', reservations.length);
  }

  function updateTabUI(activeTab) {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      const active = btn.dataset.adminTab === activeTab;
      btn.className = active
        ? 'px-3.5 py-2 rounded-lg text-label-sm font-label bg-light-primary text-light-on-primary shadow-sm transition-colors'
        : 'px-3.5 py-2 rounded-lg text-label-sm font-label text-light-on-surface-variant hover:bg-light-surface-container transition-colors';
    });
  }

  function initHeader(ctx) {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.setActiveTab(btn.dataset.adminTab);
        ctx.onRender();
      });
    });

    document.getElementById('btn-admin-revert')?.addEventListener('click', () => {
      ctx.onRevert();
    });

    document.getElementById('btn-admin-publish')?.addEventListener('click', async () => {
      const data = ctx.getSiteData();
      if (data) await window.BTigerAdminUtils.persist(data);
    });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const data = ctx.getSiteData();
      if (data) window.SiteStorage.downloadFile(data, 'b-tiger-site.json');
    });

    document.getElementById('input-import-json')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const imported = await window.SiteStorage.importDataFromFile(file);
        if (!imported || !imported.info) throw new Error('Invalid site.json');
        ctx.setSiteData(imported);
        await ctx.onRender();
        window.BTigerAdminUtils.showToast('Đã nhập file JSON! Nhấn "Lưu & Cập nhật web" để áp dụng.', 'ok');
      } catch (err) {
        window.BTigerAdminUtils.showToast(err.message || 'Lỗi nhập file JSON.', 'err');
      } finally {
        e.target.value = '';
      }
    });
  }

  window.BTigerAdminHeader = {
    updateKPIs,
    updateTabUI,
    initHeader
  };
})();
