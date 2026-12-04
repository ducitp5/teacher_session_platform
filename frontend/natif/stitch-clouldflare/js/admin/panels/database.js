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
    const { persist, loadPanelTemplate } = window.NatifAdminUtils;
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
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.database = panelRenderer;
})();
