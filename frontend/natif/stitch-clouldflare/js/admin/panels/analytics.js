/**
 * Admin Panel: Super Admin Visitor Analytics & Request Logs (js/admin/panels/analytics.js)
 * Template: components/admin/panels/analytics.html
 *
 * Reads visitor logs from Firebase `/analytics/{YYYY-MM}.json` (plus local fallback mirror).
 * Strictly gated to Super Admin role.
 */
(function () {
  'use strict';

  const LOCAL_CACHE_KEY = 'natif_analytics_local_cache';

  function currentMonthKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function getFirebaseBase() {
    try {
      const cfg = window.SiteStorage?.getCloudConfig?.();
      return String(cfg?.firebaseDatabaseUrl || '').replace(/\/+$/, '');
    } catch (_) {
      return '';
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function readLocalCacheForMonth(month) {
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter((e) => e && e.month === month) : [];
    } catch (_) {
      return [];
    }
  }

  async function fetchMonthLogs(month) {
    const byId = new Map();
    const base = getFirebaseBase();

    if (base) {
      try {
        const res = await fetch(`${base}/analytics/${encodeURIComponent(month)}.json`, { cache: 'no-store' });
        if (res.status === 401 || res.status === 403) {
          throw new Error('FIREBASE_RULES_401');
        }
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === 'object') {
            Object.values(data).forEach((item) => {
              if (item && item.id) byId.set(item.id, item);
            });
          }
        }
      } catch (err) {
        if (err && err.message === 'FIREBASE_RULES_401') throw err;
      }
    }

    // Merge local fallback events (useful on localhost/offline)
    readLocalCacheForMonth(month).forEach((item) => {
      if (item && item.id && !byId.has(item.id)) byId.set(item.id, item);
    });

    return Array.from(byId.values()).sort((a, b) =>
      String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
    );
  }

  async function clearMonthLogs(month) {
    const base = getFirebaseBase();
    if (base) {
      const res = await fetch(`${base}/analytics/${encodeURIComponent(month)}.json`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    }
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(list.filter((e) => e && e.month !== month)));
      }
    } catch (_) {}
  }

  function actionBadge(evt) {
    if (evt.type === 'page_view') {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-variant text-light-primary font-label text-[11px] font-semibold">Xem trang</span>';
    }
    const map = {
      hotline: ['Bấm Hotline', 'bg-emerald-100 text-emerald-900'],
      zalo: ['Bấm Zalo', 'bg-sky-100 text-sky-900'],
      whatsapp: ['Bấm WhatsApp', 'bg-green-100 text-green-900'],
      view_apartment: ['Xem căn hộ', 'bg-amber-100 text-amber-900'],
      open_maps: ['Mở Google Maps', 'bg-purple-100 text-purple-900']
    };
    const [text, cls] = map[evt.action] || [`CTA: ${evt.action || 'click'}`, 'bg-amber-100 text-amber-900'];
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-full ${cls} font-label text-[11px] font-semibold">${escapeHtml(text)}</span>`;
  }

  function renderBreakdown(container, entries, emptyText) {
    if (!container) return;
    if (!entries.length) {
      container.innerHTML = `<p class="text-label-sm text-light-on-surface-variant italic">${escapeHtml(emptyText)}</p>`;
      return;
    }
    const maxVal = entries[0][1] || 1;
    container.innerHTML = entries
      .slice(0, 6)
      .map(([label, count]) => {
        const pct = Math.max(8, Math.round((count / maxVal) * 100));
        return `
          <div class="flex flex-col gap-1">
            <div class="flex items-center justify-between gap-2 text-label-sm">
              <span class="truncate text-light-on-surface font-medium" title="${escapeHtml(label)}">${escapeHtml(label)}</span>
              <span class="font-mono text-light-primary font-semibold shrink-0">${count}</span>
            </div>
            <div class="h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div class="h-full rounded-full bg-light-primary/80" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join('');
  }

  function countBy(list, getter) {
    const map = new Map();
    list.forEach((item) => {
      const k = getter(item);
      if (!k) return;
      map.set(k, (map.get(k) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }

  function exportCsv(logs, month) {
    const headers = [
      'Timestamp',
      'Type',
      'Action',
      'Label',
      'Page',
      'Hash',
      'IP',
      'City',
      'Country',
      'ISP',
      'Device',
      'OS',
      'Browser',
      'Screen',
      'Lang',
      'Referrer',
      'UTM Source',
      'SessionId'
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = logs.map((e) =>
      [
        e.timestamp,
        e.type,
        e.action,
        e.label,
        e.page,
        e.hash,
        e.ip,
        e.city,
        e.country,
        e.isp,
        e.device,
        e.os,
        e.browser,
        e.screen,
        e.lang,
        e.referrer,
        e.utm?.source || '',
        e.sessionId
      ]
        .map(esc)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `natif-visitor-analytics-${month}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function renderAnalyticsPanel(root, siteData) {
    if (!window.NatifAdminAuth?.isSuperAdmin?.()) {
      root.innerHTML =
        '<div class="bg-light-surface-container-lowest rounded-lg p-6 shadow-sm text-body-md text-light-error">Bạn cần đăng nhập bằng tài khoản Super Admin để xem mục này.</div>';
      return;
    }

    const { loadPanelTemplate, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(root, './components/admin/panels/analytics.html');

    const monthInput = document.getElementById('analytics-month');
    const refreshBtn = document.getElementById('btn-analytics-refresh');
    const csvBtn = document.getElementById('btn-analytics-csv');
    const clearBtn = document.getElementById('btn-analytics-clear');
    const filterQ = document.getElementById('an-filter-q');
    const filterType = document.getElementById('an-filter-type');
    const filterDevice = document.getElementById('an-filter-device');
    const resetFilterBtn = document.getElementById('btn-an-reset-filter');

    if (monthInput) monthInput.value = currentMonthKey();

    let allLogs = [];

    function renderView() {
      const views = allLogs.filter((e) => e.type === 'page_view');
      const ctas = allLogs.filter((e) => e.type === 'cta_click');
      const sessions = new Set(allLogs.map((e) => e.sessionId).filter(Boolean));
      const ips = new Set(allLogs.map((e) => e.ip).filter(Boolean));
      const mobileCount = views.filter((e) => e.device === 'Mobile' || e.device === 'Tablet').length;
      const desktopCount = views.filter((e) => e.device === 'Desktop').length;
      const mobilePct = views.length ? Math.round((mobileCount / views.length) * 100) : 0;

      const setTxt = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };

      setTxt('an-kpi-views', views.length);
      setTxt('an-kpi-total-events', `${allLogs.length} tổng sự kiện`);
      setTxt('an-kpi-sessions', sessions.size);
      setTxt('an-kpi-ips', `${ips.size} địa chỉ IP`);
      setTxt('an-kpi-cta', ctas.length);
      const hotCnt = ctas.filter((e) => e.action === 'hotline').length;
      const zaloCnt = ctas.filter((e) => e.action === 'zalo').length;
      const waCnt = ctas.filter((e) => e.action === 'whatsapp').length;
      setTxt('an-kpi-cta-detail', `${hotCnt} Hotline • ${zaloCnt} Zalo • ${waCnt} WhatsApp`);
      setTxt('an-kpi-mobile', `${mobilePct}%`);
      setTxt('an-kpi-device-split', `${mobileCount} Mobile • ${desktopCount} Desktop`);

      renderBreakdown(
        document.getElementById('an-top-pages'),
        countBy(views, (e) => `${e.page || 'index.html'}${e.hash || ''}`),
        'Chưa có lượt xem trang trong tháng này.'
      );
      renderBreakdown(
        document.getElementById('an-top-refs'),
        countBy(views, (e) => (e.utm?.source ? `UTM: ${e.utm.source}` : e.referrer || 'Direct')),
        'Chưa có dữ liệu nguồn truy cập.'
      );
      renderBreakdown(
        document.getElementById('an-top-actions'),
        countBy(allLogs, (e) => {
          if (e.type === 'cta_click') return `CTA • ${e.action}`;
          if (e.city || e.country) return `Vị trí • ${[e.city, e.country].filter(Boolean).join(', ')}`;
          return '';
        }),
        'Chưa có dữ liệu tương tác / vị trí.'
      );

      // Apply table filters
      const q = String(filterQ?.value || '').trim().toLowerCase();
      const t = filterType?.value || 'all';
      const dev = filterDevice?.value || 'all';

      const filtered = allLogs.filter((e) => {
        if (t !== 'all' && e.type !== t) return false;
        if (dev !== 'all' && e.device !== dev) return false;
        if (q) {
          const hay = [
            e.ip,
            e.city,
            e.country,
            e.isp,
            e.page,
            e.hash,
            e.label,
            e.action,
            e.referrer,
            e.browser,
            e.os,
            e.device,
            e.utm?.source,
            e.utm?.campaign
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      setTxt('an-count-label', `${filtered.length} / ${allLogs.length} bản ghi`);

      const tbody = document.getElementById('an-table-body');
      if (!tbody) return;
      if (!filtered.length) {
        tbody.innerHTML =
          '<tr><td colspan="5" class="px-4 py-8 text-center text-label-sm text-light-on-surface-variant">Chưa có request nào khớp bộ lọc trong tháng này.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered
        .slice(0, 200)
        .map((e) => {
          const loc = [e.city, e.country].filter(Boolean).join(', ') || 'Chưa xác định';
          const refExtra = e.utm?.source ? ` (UTM: ${e.utm.source})` : '';
          return `
            <tr class="hover:bg-light-surface-container-low/60 transition-colors">
              <td class="px-3.5 py-2.5 font-mono text-[12px] text-light-on-surface-variant whitespace-nowrap align-top">
                ${escapeHtml(formatTime(e.timestamp))}
              </td>
              <td class="px-3.5 py-2.5 align-top">
                <div class="flex flex-col gap-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    ${actionBadge(e)}
                    <span class="font-mono text-[12px] text-light-on-surface font-medium">${escapeHtml(e.page || 'index.html')}${escapeHtml(e.hash || '')}</span>
                  </div>
                  ${e.label && e.type === 'cta_click' ? `<span class="text-[12px] text-light-on-surface-variant">${escapeHtml(e.label)}</span>` : ''}
                </div>
              </td>
              <td class="px-3.5 py-2.5 align-top">
                <div class="flex flex-col gap-0.5">
                  <span class="font-mono text-[12px] text-light-on-surface">${escapeHtml(e.ip || '—')}</span>
                  <span class="text-[12px] text-light-on-surface-variant">${escapeHtml(loc)}</span>
                  ${e.isp ? `<span class="text-[11px] text-light-on-surface-variant/80 truncate max-w-[180px]" title="${escapeHtml(e.isp)}">${escapeHtml(e.isp)}</span>` : ''}
                </div>
              </td>
              <td class="px-3.5 py-2.5 align-top">
                <div class="flex flex-col gap-0.5 text-[12px]">
                  <span class="text-light-on-surface font-medium">${escapeHtml(e.device || '—')} • ${escapeHtml(e.os || '—')} • ${escapeHtml(e.browser || '—')}</span>
                  <span class="text-light-on-surface-variant">${escapeHtml(e.screen || '')} • ${escapeHtml(e.lang || '')}</span>
                </div>
              </td>
              <td class="px-3.5 py-2.5 align-top text-[12px] text-light-on-surface-variant">
                <span class="text-light-on-surface font-medium">${escapeHtml((e.referrer || 'Direct') + refExtra)}</span>
              </td>
            </tr>`;
        })
        .join('');
    }

    async function loadSelectedMonth() {
      const m = monthInput?.value || currentMonthKey();
      const tbody = document.getElementById('an-table-body');
      if (tbody) {
        tbody.innerHTML =
          '<tr><td colspan="5" class="px-4 py-8 text-center text-label-sm text-light-on-surface-variant">Đang tải dữ liệu thống kê từ Firebase...</td></tr>';
      }
      try {
        allLogs = await fetchMonthLogs(m);
        renderView();
      } catch (err) {
        if (err && err.message === 'FIREBASE_RULES_401') {
          allLogs = readLocalCacheForMonth(m);
          renderView();
          showToast('Chưa mở quyền Firebase Rules cho nhánh /analytics (401). Đang hiển thị cache cục bộ.', 'err');
        }
      }
    }

    monthInput?.addEventListener('change', loadSelectedMonth);
    refreshBtn?.addEventListener('click', loadSelectedMonth);
    filterQ?.addEventListener('input', renderView);
    filterType?.addEventListener('change', renderView);
    filterDevice?.addEventListener('change', renderView);
    resetFilterBtn?.addEventListener('click', () => {
      if (filterQ) filterQ.value = '';
      if (filterType) filterType.value = 'all';
      if (filterDevice) filterDevice.value = 'all';
      renderView();
    });

    csvBtn?.addEventListener('click', () => {
      if (!allLogs.length) {
        showToast('Không có dữ liệu trong tháng này để xuất CSV.', 'err');
        return;
      }
      exportCsv(allLogs, monthInput?.value || currentMonthKey());
      showToast('Đã xuất file CSV thống kê visitor!', 'ok');
    });

    clearBtn?.addEventListener('click', async () => {
      const m = monthInput?.value || currentMonthKey();
      if (!window.confirm(`Xóa toàn bộ nhật ký truy cập Visitor của tháng ${m}?`)) return;
      try {
        await clearMonthLogs(m);
        allLogs = [];
        renderView();
        showToast(`Đã xóa log tháng ${m}.`, 'ok');
      } catch (err) {
        showToast(`Không xóa được log: ${err.message}`, 'err');
      }
    });

    await loadSelectedMonth();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.analytics = renderAnalyticsPanel;
})();
