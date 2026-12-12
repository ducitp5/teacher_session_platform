/**
 * Admin Panel Controller: Cloud Database Connection (js/admin/panels/database.js)
 * Template: components/admin/panels/database.html
 */
(function () {
  'use strict';

  const KV_WORKER_SNIPPET = `export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (request.method === "GET") {
      const data = await env.NATIF_KV.get("site.json");
      return new Response(data || "{}", { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (request.method === "PUT" || request.method === "POST") {
      const body = await request.text();
      await env.NATIF_KV.put("site.json", body);
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    return new Response("Not Found", { status: 404, headers: cors });
  }
};`;

  async function panelRenderer(mainEl, siteData) {
    const { persist, loadPanelTemplate, showToast, isDataUrl, uploadImageToCloud, hasExternalImageHost } =
      window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/database.html');

    const cfg = window.SiteStorage.getCloudConfig();
    document.getElementById('db-firebase-url').value = cfg.firebaseDatabaseUrl || '';
    document.getElementById('db-cloudflare-url').value = cfg.cloudflareWorkerApiUrl || '';
    document.getElementById('db-api-secret').value = cfg.apiSecret || '';
    document.getElementById('db-data-source').value = window.SiteStorage.getDataSource();
    document.getElementById('db-kv-snippet').value = KV_WORKER_SNIPPET;

    document.getElementById('db-data-source').addEventListener('change', (e) => {
      window.SiteStorage.setDataSource(e.target.value);
    });

    document.getElementById('form-db-config').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newCfg = {
        firebaseDatabaseUrl: (fd.get('firebaseDatabaseUrl') || '').trim(),
        cloudflareWorkerApiUrl: (fd.get('cloudflareWorkerApiUrl') || '').trim(),
        apiSecret: (fd.get('apiSecret') || '').trim()
      };
      window.SiteStorage.saveCloudConfigOverride(newCfg);
      await persist(siteData, 'Đã kết nối & đẩy dữ liệu lên Cloud!');
    };

    // ─── External Image Host (Cloudinary / ImgBB) + 1-Click Migration ───────
    const providerSel = document.getElementById('img-host-provider');
    const cldBox = document.getElementById('fields-cloudinary');
    const imgbbBox = document.getElementById('fields-imgbb');
    const statusBadge = document.getElementById('img-host-status-badge');
    const migrateBtn = document.getElementById('btn-migrate-images');
    const migrateLbl = document.getElementById('btn-migrate-images-label');

    providerSel.value = cfg.imageHostProvider || '';
    document.getElementById('cld-cloud-name').value = cfg.cloudinaryCloudName || '';
    document.getElementById('cld-upload-preset').value = cfg.cloudinaryUploadPreset || '';
    document.getElementById('cld-folder').value = cfg.cloudinaryFolder || 'natif';
    document.getElementById('imgbb-api-key').value = cfg.imgbbApiKey || '';

    function collectBase64Targets() {
      const targets = [];
      const pushIfBase64 = (obj, key, name) => {
        if (obj && isDataUrl(obj[key])) {
          targets.push({ obj, key, name });
        }
      };

      (siteData.mediaStore || []).forEach((item, i) => {
        pushIfBase64(item, 'dataUrl', item.name || item.id || `media-${i + 1}`);
      });
      pushIfBase64(siteData.info, 'heroPhoto', 'hero-cover');
      pushIfBase64(siteData.apartments?.['1br'], 'photo', 'apt-1br');
      pushIfBase64(siteData.apartments?.['2br'], 'photo', 'apt-2br');
      pushIfBase64(siteData.cafe, 'photo', 'cafe-cover');
      pushIfBase64(siteData.theme, 'bgImage', 'site-bg');
      (siteData.cafe?.menu || []).forEach((m, i) => {
        pushIfBase64(m, 'photo', m.name || `drink-${i + 1}`);
      });
      return targets;
    }

    function syncImgHostUI() {
      const val = providerSel.value;
      cldBox?.classList.toggle('hidden', val !== 'cloudinary');
      imgbbBox?.classList.toggle('hidden', val !== 'imgbb');

      const targets = collectBase64Targets();
      const uniqueBase64 = new Set(targets.map((t) => t.obj[t.key]));
      const totalMb = (JSON.stringify(siteData).length / (1024 * 1024)).toFixed(2);
      if (statusBadge) {
        statusBadge.textContent =
          uniqueBase64.size > 0
            ? `${uniqueBase64.size} ảnh Base64 trên Firebase (tổng ${totalMb} MB)`
            : `Tất cả ảnh đã lên Cloud CDN (Firebase chỉ ${totalMb} MB)`;
      }
      if (migrateLbl) {
        migrateLbl.textContent =
          uniqueBase64.size > 0
            ? `Chuyển ${uniqueBase64.size} ảnh Base64 lên Cloud`
            : 'Không còn ảnh Base64 cần chuyển';
      }
      if (migrateBtn) {
        migrateBtn.disabled = uniqueBase64.size === 0;
      }
    }

    providerSel.addEventListener('change', syncImgHostUI);
    syncImgHostUI();

    function saveImgHostForm() {
      const next = {
        imageHostProvider: providerSel.value.trim(),
        cloudinaryCloudName: (document.getElementById('cld-cloud-name').value || '').trim(),
        cloudinaryUploadPreset: (document.getElementById('cld-upload-preset').value || '').trim(),
        cloudinaryFolder: (document.getElementById('cld-folder').value || 'natif').trim(),
        imgbbApiKey: (document.getElementById('imgbb-api-key').value || '').trim()
      };
      window.SiteStorage.saveCloudConfigOverride(next);
      return next;
    }

    document.getElementById('form-img-host').onsubmit = (e) => {
      e.preventDefault();
      saveImgHostForm();
      syncImgHostUI();
      showToast('Đã lưu cấu hình Host Ảnh! Từ giờ ảnh tải lên sẽ tự động lưu sang Cloud CDN.', 'ok');
    };

    migrateBtn?.addEventListener('click', async () => {
      saveImgHostForm();
      if (!hasExternalImageHost()) {
        showToast('Vui lòng chọn Cloudinary hoặc ImgBB và điền đầy đủ thông tin trước khi chuyển!', 'err');
        return;
      }

      const targets = collectBase64Targets();
      if (targets.length === 0) {
        showToast('Tất cả ảnh đã ở trên Cloud CDN rồi!', 'ok');
        return;
      }

      // Deduplicate identical base64 strings so shared photos upload only once
      const uniqueMap = new Map();
      targets.forEach((t) => {
        const raw = t.obj[t.key];
        if (!uniqueMap.has(raw)) uniqueMap.set(raw, { name: t.name, refs: [] });
        uniqueMap.get(raw).refs.push(t);
      });

      const entries = Array.from(uniqueMap.entries());
      if (
        !window.confirm(
          `Chuyển ${entries.length} ảnh Base64 lên ${providerSel.value.toUpperCase()} và tự động cập nhật Firebase?`
        )
      ) {
        return;
      }

      const wrap = document.getElementById('migrate-progress-wrap');
      const bar = document.getElementById('migrate-progress-bar');
      const txt = document.getElementById('migrate-progress-text');
      const pctEl = document.getElementById('migrate-progress-pct');

      wrap?.classList.remove('hidden');
      migrateBtn.disabled = true;

      let okCount = 0;
      let failCount = 0;

      for (let i = 0; i < entries.length; i++) {
        const [rawDataUrl, group] = entries[i];
        const pct = Math.round(((i + 1) / entries.length) * 100);
        if (txt) txt.textContent = `Đang đẩy ảnh ${i + 1} / ${entries.length}: ${group.name}...`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (bar) bar.style.width = `${pct}%`;

        try {
          const cdnUrl = await uploadImageToCloud(rawDataUrl, group.name);
          if (cdnUrl && !isDataUrl(cdnUrl)) {
            group.refs.forEach((r) => {
              r.obj[r.key] = cdnUrl;
            });
            okCount++;
          } else {
            failCount++;
          }
        } catch (err) {
          console.error('Migrate image error:', group.name, err);
          failCount++;
        }
      }

      if (okCount > 0) {
        if (txt) txt.textContent = `Đang lưu /site.json mới lên Firebase...`;
        await persist(
          siteData,
          `Đã chuyển ${okCount} ảnh lên Cloud CDN${failCount ? ` (${failCount} lỗi)` : ''}!`
        );
      } else {
        showToast('Không chuyển được ảnh nào — kiểm tra lại Cloud Name / Preset hoặc API Key.', 'err');
      }

      syncImgHostUI();
      if (txt) {
        const finalKb = Math.round(JSON.stringify(siteData).length / 1024);
        txt.textContent = `Hoàn tất! Đã chuyển ${okCount}/${entries.length} ảnh. Dung lượng Firebase hiện tại: ~${finalKb} KB.`;
      }
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.database = panelRenderer;
})();
