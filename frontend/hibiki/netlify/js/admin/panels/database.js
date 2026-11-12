/**
 * Admin Panel: Database Connection (Firebase / Cloudflare KV) (js/admin/database.js)
 */
(function () {
  'use strict';

  function renderDatabasePanel(mainEl, siteData) {
    const { escapeHtml, persist } = window.HibikiAdminUtils;
    const cfg = window.SiteStorage.getCloudConfig();

    const kvWorkerSnippet = `export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (request.method === "GET") {
      const data = await env.HIBIKI_KV.get("site.json");
      return new Response(data || "{}", { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (request.method === "PUT" || request.method === "POST") {
      const body = await request.text();
      await env.HIBIKI_KV.put("site.json", body);
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    return new Response("Not Found", { status: 404, headers: cors });
  }
};`;

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Database (Workers KV / Firebase)</h1>
          <p>Connect either Firebase Realtime Database or Cloudflare Workers KV so "Publish changes" saves live in the cloud.</p>
        </header>

        <form id="form-db-config" class="card stack">
          <h2>Connection URLs</h2>
          <p style="color: var(--cream-dim); margin: 0; font-size: 0.9rem;">
            You can also hardcode these permanently in <code>js/config.js</code> so visitors on <code>index.html</code> load from the same database automatically.
          </p>

          <label class="field">
            <span class="field-label">Option 1: Firebase Realtime Database URL</span>
            <input
              name="firebaseDatabaseUrl"
              value="${escapeHtml(cfg.firebaseDatabaseUrl)}"
              placeholder="https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app"
            />
            <span class="field-hint">
              Create a Realtime Database at console.firebase.google.com (in Test mode or public read/write rules) and paste its URL here.
            </span>
          </label>

          <label class="field">
            <span class="field-label">Option 2: Cloudflare Workers KV API URL</span>
            <input
              name="cloudflareWorkerApiUrl"
              value="${escapeHtml(cfg.cloudflareWorkerApiUrl)}"
              placeholder="https://hibiki-kv-api.vn-jp.workers.dev"
            />
            <span class="field-hint">
              URL of your Cloudflare API Worker bound to your Workers KV namespace (<code>HIBIKI_KV</code>).
            </span>
          </label>

          <label class="field">
            <span class="field-label">Optional API Secret / Firebase Auth Token</span>
            <input
              type="password"
              name="apiSecret"
              value="${escapeHtml(cfg.apiSecret)}"
              placeholder="Optional secret token"
            />
          </label>

          <div class="editor-actions">
            <button type="submit" class="btn btn-brass">Save &amp; Push Current Data to DB</button>
          </div>
        </form>

        <div class="card stack">
          <h2>How to set up Cloudflare Workers KV (2 minutes in Dashboard)</h2>
          <ol style="color: var(--cream-dim); margin: 0; padding-left: 1.25rem; display: grid; gap: 0.5rem;">
            <li>In Cloudflare Dashboard, go to <strong>Storage &amp; databases &rarr; Workers KV</strong> and click <strong>Create a namespace</strong> (e.g. <code>hibiki-kv</code>).</li>
            <li>Go to <strong>Compute &rarr; Workers &amp; Pages &rarr; Create application &rarr; Start with Hello World!</strong> (name it e.g. <code>hibiki-api</code>).</li>
            <li>In <code>hibiki-api</code>, go to <strong>Settings &rarr; Bindings &rarr; Add &rarr; KV namespace</strong>: set Variable name to <code>HIBIKI_KV</code> and select your namespace.</li>
            <li>Click <strong>Edit code</strong> on <code>hibiki-api</code>, paste the 20-line Worker code below, click <strong>Deploy</strong>, and put its URL (e.g. <code>https://hibiki-api.vn-jp.workers.dev</code>) in <code>js/config.js</code> (or in the box above).</li>
          </ol>
          <textarea rows="12" readonly style="font-family: monospace; font-size: 0.82rem;">${escapeHtml(kvWorkerSnippet)}</textarea>
        </div>
      </section>
    `;

    document.getElementById('form-db-config').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newCfg = {
        firebaseDatabaseUrl: (fd.get('firebaseDatabaseUrl') || '').trim(),
        cloudflareWorkerApiUrl: (fd.get('cloudflareWorkerApiUrl') || '').trim(),
        apiSecret: (fd.get('apiSecret') || '').trim()
      };
      window.SiteStorage.saveCloudConfigOverride(newCfg);
      await persist(siteData, 'Connected & pushed data to database!');
    };
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.database = renderDatabasePanel;
})();

