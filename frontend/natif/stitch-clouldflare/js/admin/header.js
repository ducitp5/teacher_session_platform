/**
 * Admin Header, KPIs & Tab Navigation Controller (js/admin/header.js)
 */
(function () {
  'use strict';

  function updateKPIs(siteData) {
    const units = Array.isArray(siteData?.units) ? siteData.units : [];
    const avail1br = units.filter((u) => u.type === '1br' && u.status === 'avail').length;
    const avail2br = units.filter((u) => u.type === '2br' && u.status === 'avail').length;
    const inqCount = Array.isArray(siteData?.inquiries) ? siteData.inquiries.length : 0;

    const totalEl = document.getElementById('kpi-total-count');
    if (totalEl) totalEl.textContent = String(units.length);

    const availEl = document.getElementById('avail-count');
    if (availEl) availEl.textContent = String(avail1br + avail2br);

    const breakdownEl = document.getElementById('avail-breakdown');
    if (breakdownEl) {
      const lang = window.NatifI18n.getLang();
      breakdownEl.textContent =
        lang === 'en' ? `${avail1br}×1BR • ${avail2br}×2BR` : `${avail1br} căn 1PN • ${avail2br} căn 2PN`;
    }

    const inqEl = document.getElementById('kpi-inq-count');
    if (inqEl) inqEl.textContent = String(inqCount);

    const tabInqBadge = document.getElementById('tab-inq-badge');
    if (tabInqBadge) tabInqBadge.textContent = String(inqCount);

    const cafeHoursEl = document.getElementById('kpi-cafe-hours');
    if (cafeHoursEl && siteData?.cafe?.hours) {
      cafeHoursEl.textContent = siteData.cafe.hours.replace(/\s+/g, '');
    }

    const headerAddrEl = document.getElementById('admin-header-address');
    if (headerAddrEl && siteData?.info) {
      const shortVi = (siteData.info.shortAddressVi || '').split('•')[0].trim();
      const fullVi = (siteData.info.addressVi || '').split(',')[0].trim();
      if (shortVi || fullVi) headerAddrEl.textContent = shortVi || fullVi;
    }

    window.NatifTheme?.syncButtons?.();
  }

  function updateTabUI(activeTab) {
    const activeCls =
      'px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change';
    const inactiveCls =
      'px-4 py-2 rounded-md bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-lg hover:bg-light-surface-variant transition-colors duration-state-change';
    const isSuper = Boolean(window.NatifAdminAuth?.isSuperAdmin?.());

    document.querySelectorAll('#admin-tabs [data-tab]').forEach((btn) => {
      const isSuperOnly = btn.hasAttribute('data-superadmin-only');
      const isCurrent = btn.getAttribute('data-tab') === activeTab;
      btn.className = `${isSuperOnly && !isSuper ? 'hidden ' : ''}${isCurrent ? activeCls : inactiveCls}`;
      btn.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function initHeader(ctx) {
    const { persist, showToast } = window.NatifAdminUtils;

    document.getElementById('btn-admin-cancel')?.addEventListener('click', () => {
      if (typeof ctx.onRevert === 'function') ctx.onRevert();
    });

    document.getElementById('btn-admin-publish')?.addEventListener('click', async () => {
      const data = ctx.getSiteData();
      if (data) await persist(data, 'Đã lưu & cập nhật website NATIF!');
    });

    document.querySelectorAll('#admin-tabs [data-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        ctx.setActiveTab(btn.getAttribute('data-tab'));
        ctx.onRender();
      });
    });

    document.getElementById('btn-copy-tab-link')?.addEventListener('click', async () => {
      const tab = ctx.getActiveTab?.() || 'rooms';
      const url = new URL(window.location.href);
      url.searchParams.delete('tab');
      url.hash = `#${tab}`;
      const shareUrl = url.toString();

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareUrl);
        } else {
          const ta = document.createElement('textarea');
          ta.value = shareUrl;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        const isEn = window.NatifI18n?.getLang() === 'en';
        showToast(isEn ? `Copied link: ${shareUrl}` : `Đã sao chép link tab: #${tab}`, 'ok');
      } catch (_) {
        showToast(shareUrl, 'ok');
      }
    });

    document.getElementById('btn-download-json')?.addEventListener('click', () => {
      const data = ctx.getSiteData();
      if (data) window.SiteStorage.downloadFile(data, 'site.json');
    });

    document.getElementById('input-import-json')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const imported = await window.SiteStorage.importDataFromFile(file);
        if (!imported || !imported.info) throw new Error('File site.json không hợp lệ.');
        ctx.setSiteData(imported);
        await persist(imported, 'Đã nhập dữ liệu từ file JSON!');
        ctx.onRender();
      } catch (err) {
        showToast(err.message || 'Lỗi khi nhập JSON.', 'err');
      } finally {
        e.target.value = '';
      }
    });
  }

  window.NatifAdminHeader = {
    initHeader,
    updateKPIs,
    updateTabUI
  };
})();
