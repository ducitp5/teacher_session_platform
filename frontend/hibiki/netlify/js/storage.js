/**
 * Cloud & File Storage Service (js/storage.js)
 *
 * All site content is stored in an editable JSON structure (`api/site.json` & Firebase `/site.json`)
 * instead of a hardcoded `window.SITE_DATA` JavaScript file.
 */
(function () {
  'use strict';

  const CONFIG_OVERRIDE_KEY = 'hibiki_cloud_config_override';
  const DATA_SOURCE_KEY = 'hibiki_data_source'; // 'firebase' | 'local'

  function getDataSource() {
    try {
      const saved = localStorage.getItem(DATA_SOURCE_KEY);
      if (saved === 'local' || saved === 'firebase') return saved;
    } catch {
      // Ignore
    }
    return 'firebase';
  }

  function setDataSource(source) {
    const next = source === 'local' ? 'local' : 'firebase';
    try {
      localStorage.setItem(DATA_SOURCE_KEY, next);
    } catch {
      // Ignore
    }
    return next;
  }

  function getCloudConfig() {

    let cloudConfig;

    const base = window.CLOUD_CONFIG || {
      firebaseDatabaseUrl: '',
      cloudflareWorkerApiUrl: '',
      apiSecret: ''
    };

    try {
      const saved = localStorage.getItem(CONFIG_OVERRIDE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);

        cloudConfig = {
          firebaseDatabaseUrl: (parsed.firebaseDatabaseUrl ?? base.firebaseDatabaseUrl ?? '').trim(),
          cloudflareWorkerApiUrl: (parsed.cloudflareWorkerApiUrl ?? base.cloudflareWorkerApiUrl ?? '').trim(),
          apiSecret: (parsed.apiSecret ?? base.apiSecret ?? '').trim()
        };

        return cloudConfig
      }
    } catch {
      // Ignore
    }

    cloudConfig =  {
      firebaseDatabaseUrl: (base.firebaseDatabaseUrl || '').trim(),
      cloudflareWorkerApiUrl: (base.cloudflareWorkerApiUrl || '').trim(),
      apiSecret: (base.apiSecret || '').trim()
    };
    return cloudConfig
  }

  function saveCloudConfigOverride(cfg) {
    try {
      localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(cfg));
    } catch {
      // Ignore
    }
  }

  function buildFirebaseEndpoint(dbUrl) {
    const clean = dbUrl.replace(/\/+$/, '').replace(/\/site\.json$/i, '');
    return `${clean}/site.json`;
  }

  function buildCloudflareEndpoint(workerUrl) {
    const clean = workerUrl.replace(/\/+$/, '');
    return clean.endsWith('/api/site') ? clean : `${clean}/api/site`;
  }

  /**
   * Load site data from:
   *  - If source === 'local': directly from `./api/site.json`
   *  - If source === 'firebase': Firebase Realtime Database (or Cloudflare KV), falling back to `./api/site.json`
   */
  async function loadSiteData(forceSource) {
    const source = forceSource || getDataSource();
    const isHttp = window.location.protocol.startsWith('http');

    // Note: on file:// protocol, Chrome blocks fetch('./api/site.json'), so only fetch local JSON over HTTP/HTTPS
    if (source === 'local' && isHttp) {
      const res = await fetch(`./api/site.json?t=${Date.now()}`, { cache: 'no-store' });
      return await res.json();
    }

    const cfg = getCloudConfig();

    console.log("cloud config", cfg)
    // 1. Firebase Realtime Database (works on BOTH http:// and file://!)
    if (cfg.firebaseDatabaseUrl) {
      try {
        const endpoint = buildFirebaseEndpoint(cfg.firebaseDatabaseUrl);
        const res = await fetch(`${endpoint}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.info) {
            return data;
          }
        }
      } catch (err) {
        console.warn('Firebase fetch failed, trying ./api/site.json:', err);
      }
    }

    // 2. Cloudflare Workers KV API
    if (cfg.cloudflareWorkerApiUrl) {
      try {
        const endpoint = buildCloudflareEndpoint(cfg.cloudflareWorkerApiUrl);
        const res = await fetch(`${endpoint}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.info) {
            return data;
          }
        }
      } catch (err) {
        console.warn('Cloudflare Worker API fetch failed, trying ./api/site.json:', err);
      }
    }

    // 3. Default editable JSON file ./api/site.json (over HTTP/HTTPS)
    const res = await fetch(`./api/site.json?t=${Date.now()}`, { cache: 'no-store' });
    return await res.json();
  }

  /**
   * Save site data to:
   *  1. Firebase Realtime Database (`PUT https://hibiki-firebase-default-rtdb.firebaseio.com/site.json`)
   *  2. Cloudflare Workers KV API (if configured)
   *  3. Local `/api/site` (if running local server)
   */
  async function saveSiteDataToHost(data) {
    const body = JSON.stringify(data, null, 2);
    const cfg = getCloudConfig();

    // 1. Save to Firebase Realtime Database
    if (cfg.firebaseDatabaseUrl) {
      const endpoint = buildFirebaseEndpoint(cfg.firebaseDatabaseUrl);
      const url = cfg.apiSecret ? `${endpoint}?auth=${encodeURIComponent(cfg.apiSecret)}` : endpoint;
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new Error(`Firebase save failed (${res.status}): ${errText}`);
      }
      return { mode: 'firebase', path: 'Firebase (/site.json)' };
    }

    // 2. Save to Cloudflare KV Worker API
    if (cfg.cloudflareWorkerApiUrl) {
      const endpoint = buildCloudflareEndpoint(cfg.cloudflareWorkerApiUrl);
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiSecret) {
        headers['Authorization'] = `Bearer ${cfg.apiSecret}`;
      }
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers,
        body
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new Error(`Cloudflare KV Worker save failed (${res.status}): ${errText}`);
      }
      return { mode: 'cloudflare-kv', path: 'Cloudflare Workers KV' };
    }

    // 3. Try same-origin /api/site
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/site', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body
        });
        if (res.ok) {
          return { mode: 'server', path: 'api/site.json' };
        }
      } catch {
        // Ignore
      }
    }

    throw new Error('No Database URL configured.');
  }

  /**
   * Triggers a clean browser download of `site.json`
   */
  function downloadFile(data, filename = 'site.json') {
    const content = JSON.stringify(data, null, 2) + '\n';
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /**
   * Import a JSON file from disk into the Admin editor
   */
  function importDataFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = String(reader.result || '').trim();
          const parsed = JSON.parse(text);
          resolve(parsed);
        } catch {
          reject(new Error('Invalid JSON file format.'));
        }
      };
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsText(file);
    });
  }

  window.SiteStorage = {
    getDataSource,
    setDataSource,
    getCloudConfig,
    saveCloudConfigOverride,
    loadSiteData,
    saveSiteDataToHost,
    downloadFile,
    importDataFromFile
  };
})();
