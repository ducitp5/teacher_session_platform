/**
 * WASABI Admin CMS Orchestrator (js/admin.js)
 */
(function () {
  'use strict';

  let siteData = null;

  function activeTab() {
    const h = String(window.location.hash || '').replace(/^#/, '').trim();
    return ['venues', 'news', 'info', 'database'].includes(h) ? h : 'venues';
  }

  function highlightTab(tab) {
    document.querySelectorAll('.admin-tab').forEach((a) => {
      const isAct = a.getAttribute('data-tab') === tab;
      a.className = `admin-tab px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
        isAct ? 'bg-wasabi-primary text-white' : 'text-slate-600 dark:text-wasabi-dark-muted hover:bg-wasabi-cream dark:hover:bg-wasabi-dark-surface'
      }`;
    });
  }

  function renderVenuesPanel(root) {
    const { escapeHtml, persist } = window.WasabiAdminUtils;
    const venues = siteData.venues || [];
    root.innerHTML = `
      <div class="space-y-6">
        <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Quản lý 3 điểm đến (Sushi · Echo · Hibiki)</h2>
        ${venues
          .map(
            (v, idx) => `
          <form data-venue-idx="${idx}" class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-extrabold text-wasabi-primary">${escapeHtml(v.nameVi)} (${escapeHtml(v.id)})</h3>
              <button type="submit" class="px-4 py-1.5 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu cơ sở</button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label class="text-xs font-bold">Tên (VN)<input name="nameVi" value="${escapeHtml(v.nameVi)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Name (EN)<input name="nameEn" value="${escapeHtml(v.nameEn)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">店舗名 (JP)<input name="nameJa" value="${escapeHtml(v.nameJa)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label class="text-xs font-bold">Địa chỉ (VN)<input name="addressVi" value="${escapeHtml(v.addressVi)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Giờ mở cửa<input name="hours" value="${escapeHtml(v.hours)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Ảnh (URL / ./img/...)<input name="photo" value="${escapeHtml(v.photo)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>
            <label class="block text-xs font-bold">Mô tả ngắn (VN)<textarea name="shortDescVi" rows="2" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(v.shortDescVi)}</textarea></label>
            <label class="block text-xs font-bold">Câu chuyện chi tiết (VN)<textarea name="storyVi" rows="3" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(v.storyVi)}</textarea></label>
          </form>
        `
          )
          .join('')}
      </div>
    `;

    root.querySelectorAll('form[data-venue-idx]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const idx = Number(form.getAttribute('data-venue-idx'));
        const fd = new FormData(form);
        Object.assign(siteData.venues[idx], {
          nameVi: fd.get('nameVi'),
          nameEn: fd.get('nameEn'),
          nameJa: fd.get('nameJa'),
          addressVi: fd.get('addressVi'),
          hours: fd.get('hours'),
          photo: fd.get('photo'),
          shortDescVi: fd.get('shortDescVi'),
          storyVi: fd.get('storyVi')
        });
        await persist(siteData);
      });
    });
  }

  function renderNewsPanel(root) {
    const { escapeHtml, persist } = window.WasabiAdminUtils;
    const news = siteData.news || [];
    root.innerHTML = `
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Thông báo &amp; Sự kiện</h2>
          <button id="add-news-btn" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">+ Thêm thông báo</button>
        </div>
        <div class="space-y-4">
          ${news
            .map(
              (n, idx) => `
            <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-5 shadow-soft border border-black/5 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span class="text-xs font-mono font-bold text-wasabi-primary">${escapeHtml(n.date)}</span>
                <h3 class="text-sm font-bold text-wasabi-navy dark:text-white mt-0.5">${escapeHtml(n.titleVi)}</h3>
              </div>
              <button type="button" data-del-news="${idx}" class="shrink-0 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold">Xóa</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    const addBtn = document.getElementById('add-news-btn');
    if (addBtn) {
      addBtn.onclick = async () => {
        const titleVi = prompt('Tiêu đề thông báo (VN):');
        if (!titleVi) return;
        const bodyVi = prompt('Nội dung chi tiết (VN):') || titleVi;
        const now = new Date();
        const date = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
        siteData.news.unshift({
          id: `news-${Date.now()}`,
          date,
          venueId: 'all',
          titleVi,
          titleEn: titleVi,
          titleJa: titleVi,
          bodyVi,
          bodyEn: bodyVi,
          bodyJa: bodyVi
        });
        await persist(siteData);
        renderCurrentTab();
      };
    }

    root.querySelectorAll('[data-del-news]').forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-del-news'));
        siteData.news.splice(idx, 1);
        await persist(siteData);
        renderCurrentTab();
      };
    });
  }

  function renderInfoPanel(root) {
    const { escapeHtml, persist } = window.WasabiAdminUtils;
    const info = siteData.info || {};
    root.innerHTML = `
      <form id="info-form" class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Thông tin chung &amp; Hero</h2>
          <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">Lưu thay đổi</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label class="text-xs font-bold">Hotline<input name="phone" value="${escapeHtml(info.phone)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <label class="text-xs font-bold">Zalo URL<input name="zaloUrl" value="${escapeHtml(info.zaloUrl)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <label class="text-xs font-bold">Khu vực (VN)<input name="areaAddressVi" value="${escapeHtml(info.areaAddressVi)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <label class="text-xs font-bold">Ảnh Hero<input name="heroPhoto" value="${escapeHtml(info.heroPhoto)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
        </div>
        <label class="block text-xs font-bold">Tiêu đề Hero (VN, xuống dòng bằng Enter)<textarea name="heroHeadlineVi" rows="3" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(info.heroHeadlineVi)}</textarea></label>
        <label class="block text-xs font-bold">Thanh thông báo trên cùng (VN)<input name="noticeVi" value="${escapeHtml(info.noticeVi)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
      </form>
    `;

    document.getElementById('info-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Object.assign(siteData.info, {
        phone: fd.get('phone'),
        zaloUrl: fd.get('zaloUrl'),
        areaAddressVi: fd.get('areaAddressVi'),
        heroPhoto: fd.get('heroPhoto'),
        heroHeadlineVi: fd.get('heroHeadlineVi'),
        noticeVi: fd.get('noticeVi')
      });
      await persist(siteData);
    };
  }

  function renderDatabasePanel(root) {
    const { escapeHtml, showToast } = window.WasabiAdminUtils;
    const cfg = window.SiteStorage.getCloudConfig();
    root.innerHTML = `
      <div class="space-y-6">
        <form id="db-form" class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Cấu hình Firebase / Cloudflare KV</h2>
          <label class="block text-xs font-bold">Firebase Realtime Database URL<input name="firebaseDatabaseUrl" value="${escapeHtml(cfg.firebaseDatabaseUrl)}" placeholder="https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <label class="block text-xs font-bold">Cloudflare KV Worker API URL<input name="cloudflareWorkerApiUrl" value="${escapeHtml(cfg.cloudflareWorkerApiUrl)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">Lưu cấu hình Cloud</button>
        </form>

        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 flex flex-wrap items-center gap-3">
          <button id="export-json-btn" type="button" class="px-4 py-2 rounded-xl bg-wasabi-navy text-white text-xs font-bold">Tải xuống site.json</button>
          <label class="px-4 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs font-bold text-wasabi-primary cursor-pointer">
            Nhập file site.json
            <input id="import-json-input" type="file" accept="application/json" class="hidden" />
          </label>
        </div>
      </div>
    `;

    document.getElementById('db-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.SiteStorage.saveCloudConfigOverride({
        firebaseDatabaseUrl: fd.get('firebaseDatabaseUrl'),
        cloudflareWorkerApiUrl: fd.get('cloudflareWorkerApiUrl')
      });
      showToast('Đã lưu cấu hình Cloud DB');
    };

    document.getElementById('export-json-btn').onclick = () => {
      window.SiteStorage.downloadFile(siteData, 'site.json');
    };

    document.getElementById('import-json-input').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const imported = await window.SiteStorage.importDataFromFile(file);
        if (imported && imported.info) {
          siteData = imported;
          await window.WasabiAdminUtils.persist(siteData);
          renderCurrentTab();
        }
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  function renderCurrentTab() {
    const root = document.getElementById('admin-panel-root');
    if (!root || !siteData) return;
    const tab = activeTab();
    highlightTab(tab);
    if (tab === 'news') renderNewsPanel(root);
    else if (tab === 'info') renderInfoPanel(root);
    else if (tab === 'database') renderDatabasePanel(root);
    else renderVenuesPanel(root);
  }

  async function bootDashboard() {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    window.WasabiTheme.syncButtons();
    siteData = await window.SiteStorage.loadSiteData();
    renderCurrentTab();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('admin-login-form');
    const errEl = document.getElementById('admin-login-err');

    if (window.WasabiAdminAuth.isAuthenticated()) {
      bootDashboard();
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pw = document.getElementById('admin-password')?.value || '';
        const ok = await window.WasabiAdminAuth.login(pw);
        if (ok) {
          errEl?.classList.add('hidden');
          bootDashboard();
        } else if (errEl) {
          errEl.textContent = 'Sai mật khẩu (mặc định: admin123)';
          errEl.classList.remove('hidden');
        }
      });
    }

    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
      window.WasabiAdminAuth.logout();
      window.location.reload();
    });

    window.addEventListener('hashchange', renderCurrentTab);
  });
})();
