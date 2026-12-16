/**
 * Admin Panel 6: Cloud Database & Image CDN Config (js/admin/panels/database.js)
 */
(function () {
  'use strict';

  function renderDatabasePanel(container) {
    const esc = window.BTigerAdminUtils.escapeHtml;
    const cfg = window.SiteStorage.getCloudConfig();
    const source = window.SiteStorage.getDataSource();

    container.innerHTML = `
      <div class="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 class="font-display font-bold text-title-lg text-light-on-surface">Cấu hình Cloud Database &amp; Image CDN</h2>
          <p class="text-label-sm text-light-on-surface-variant">Kết nối Firebase Realtime DB, Cloudflare Workers KV hoặc Cloudinary để đồng bộ dữ liệu thời gian thực.</p>
        </div>

        <form id="db-config-form" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Nguồn dữ liệu ưu tiên</label>
            <select id="db-source" class="w-full rounded-lg border-light-outline-variant text-body-md">
              <option value="firebase" ${source === 'firebase' ? 'selected' : ''}>Cloud (Firebase / KV -> fallback api/site.json)</option>
              <option value="local" ${source === 'local' ? 'selected' : ''}>Local JSON (./api/site.json)</option>
            </select>
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Firebase Realtime DB URL</label>
            <input id="db-firebase-url" type="url" value="${esc(cfg.firebaseDatabaseUrl)}" placeholder="https://your-project.firebasedatabase.app" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Cloudflare Worker KV API URL</label>
            <input id="db-cf-url" type="url" value="${esc(cfg.cloudflareWorkerApiUrl)}" placeholder="https://..." class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Cloudinary Cloud Name</label>
            <input id="db-cld-name" type="text" value="${esc(cfg.cloudinaryCloudName)}" placeholder="cloud_name" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Cloudinary Unsigned Upload Preset</label>
            <input id="db-cld-preset" type="text" value="${esc(cfg.cloudinaryUploadPreset)}" placeholder="upload_preset" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div>
            <label class="block text-label-sm font-label text-light-on-surface-variant mb-1">Cloudinary Folder</label>
            <input id="db-cld-folder" type="text" value="${esc(cfg.cloudinaryFolder || 'b-tiger')}" class="w-full rounded-lg border-light-outline-variant text-body-md" />
          </div>
          <div class="md:col-span-2 pt-2">
            <button type="submit" class="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container">
              Lưu cấu hình kết nối
            </button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('db-config-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      window.SiteStorage.setDataSource(document.getElementById('db-source').value);
      window.SiteStorage.saveCloudConfigOverride({
        firebaseDatabaseUrl: document.getElementById('db-firebase-url').value,
        cloudflareWorkerApiUrl: document.getElementById('db-cf-url').value,
        cloudinaryCloudName: document.getElementById('db-cld-name').value,
        cloudinaryUploadPreset: document.getElementById('db-cld-preset').value,
        cloudinaryFolder: document.getElementById('db-cld-folder').value
      });
      window.BTigerAdminUtils.showToast('Đã lưu cấu hình Cloud DB & Image CDN!', 'ok');
    });
  }

  window.BTigerAdminPanels = window.BTigerAdminPanels || {};
  window.BTigerAdminPanels.database = renderDatabasePanel;
})();
