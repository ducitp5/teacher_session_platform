/**
 * Cloud & File Storage Service (js/config/storage.js)
 *
 * All site content is stored in an editable JSON structure (`api/site.json` & Firebase `/site.json`).
 * Uses IndexedDB (`hibiki_cache_idb`) for instant 0ms client/admin caching because IndexedDB supports
 * hundreds of MBs (including large Base64 images) without hitting localStorage's 5MB QuotaExceededError!
 */
(function () {
  'use strict';

  const CONFIG_OVERRIDE_KEY = 'hibiki_cloud_config_override';
  const DATA_SOURCE_KEY = 'hibiki_data_source'; // 'firebase' | 'local'
  const INDEXED_DB_NAME = 'hibiki_cache_idb';           // IndexedDB Name
  const INDEXED_DB_TABLE = 'site_cache';                // IndexedDB Key
  const INDEXED_DB_TABLE_KEY = 'hibiki_site_cache_v1';  // localStorage

  function openIndexedDB() {
    return new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open(INDEXED_DB_NAME, 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains(INDEXED_DB_TABLE)) {
            req.result.createObjectStore(INDEXED_DB_TABLE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }
      catch (error) {
        reject(error);
      }
    });
  }

  async function getCachedSiteData() {
    try {
      const db = await openIndexedDB();
      console.log("storage.js db :", db)

      const cached = await new Promise((resolve, reject) => {

        const tx = db.transaction(INDEXED_DB_TABLE, 'readonly');
        const req = tx.objectStore(INDEXED_DB_TABLE).get(INDEXED_DB_TABLE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      console.log("storage.js cached :", cached)

      return cached && cached.info ? cached : null;
    }
    catch (error) {
      console.error('getCachedSiteData error:', error);
      return null;
    }
  }

  async function setCachedSiteData(data) {
    try {
      if (data && data.info) {
        const db = await openIndexedDB();
        await new Promise((resolve, reject) => {
          const IDBTransaction = db.transaction(INDEXED_DB_TABLE, 'readwrite');

          const req = IDBTransaction.objectStore(INDEXED_DB_TABLE).put(data, INDEXED_DB_TABLE_KEY);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        });
        console.log('setCachedSiteData (IndexedDB)', data);
      }
    }
    catch (error) {
      console.error('setCachedSiteData error:', data, error);
    }
  }

  /**
   * Shared common function for both Client (`index.html`, `guide.html`) and Admin (`admin.html`):
   *  1. Loads HTML components (`[data-component]`) and starts fetching fresh data in parallel
   *  2. Immediately invokes `onBind(cachedData, { isCached: true })` from IndexedDB cache (0ms lag)
   *  3. When fresh data arrives from Firebase / `api/site.json`, invokes `onBind(freshData, { isCached: false })`
   */
  async function bindCachedData(onBind) {
    try {
      const componentsPromise = window.ComponentLoader
        ? await window.ComponentLoader.loadAllComponents()
        : await Promise.resolve();

      const cachedSiteData = getCachedSiteData();
      const freshDataPromise = loadSiteData();

      await componentsPromise;

      const cachedData = await cachedSiteData;
      if (cachedData && typeof onBind === 'function') {
        await onBind(cachedData, { isCached: true });
      }

      const freshData = await freshDataPromise;
      if (freshData && typeof onBind === 'function') {
        if (!cachedData || JSON.stringify(freshData) !== JSON.stringify(cachedData)) {
          await onBind(freshData, { isCached: false });
        }
      }
      return freshData || cachedData;
    }
    catch (error) {
      console.error('bindCachedData error:', error);
      return null;
    }
  }

  function getDataSource() {
    try {
      const saved = localStorage.getItem(DATA_SOURCE_KEY);
      if (saved === 'local' || saved === 'firebase') return saved;
    } catch (error) {
      console.error('getDataSource error:', error);
    }
    return 'firebase';
  }

  function setDataSource(source) {
    const next = source === 'local' ? 'local' : 'firebase';
    try {
      localStorage.setItem(DATA_SOURCE_KEY, next);
    } catch (error) {
      console.error('setDataSource error:', error);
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

        return cloudConfig;
      }
    } catch (error) {
      console.error('getCloudConfig error:', error);
    }

    cloudConfig = {
      firebaseDatabaseUrl: (base.firebaseDatabaseUrl || '').trim(),
      cloudflareWorkerApiUrl: (base.cloudflareWorkerApiUrl || '').trim(),
      apiSecret: (base.apiSecret || '').trim()
    };
    return cloudConfig;
  }

  function saveCloudConfigOverride(cfg) {
    try {
      localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(cfg));
    } catch (error) {
      console.error('saveCloudConfigOverride error:', error);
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
      try {
        const res = await fetch(`./api/site.json?t=${Date.now()}`, { cache: 'no-store' });
        const localData = await res.json();
        await setCachedSiteData(localData);

        return localData;
      }
      catch (error) {
        console.error('loadSiteData local error:', error);
      }
    }

    const cfg = getCloudConfig();
    console.log('storage.js cloud config', cfg);

    // 1. Firebase Realtime Database (works on BOTH http:// and file://!)
    if (cfg.firebaseDatabaseUrl) {
      try {
        const endpoint = buildFirebaseEndpoint(cfg.firebaseDatabaseUrl);
        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          console.log('data storage', data);
          if (data && data.info) {
            await setCachedSiteData(data);
            return data;
          }
        }
      } catch (error) {
        console.error('Firebase fetch failed, trying ./api/site.json:', error);
      }
    }

    // 2. Cloudflare Workers KV API
    if (cfg.cloudflareWorkerApiUrl) {
      try {
        const endpoint = buildCloudflareEndpoint(cfg.cloudflareWorkerApiUrl);
        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          if (data && data.info) {
            await setCachedSiteData(data);
            return data;
          }
        }
      }
      catch (error) {
        console.error('Cloudflare Worker API fetch failed, trying ./api/site.json:', error);
      }
    }

    // 3. Default editable JSON file ./api/site.json (over HTTP/HTTPS)
    try {
      const res = await fetch('./api/site.json');
      const localData = await res.json();
      await setCachedSiteData(localData);

      return localData;
    }
    catch (error) {
      console.error('loadSiteData fallback ./api/site.json error:', error);
      return null;
    }
  }

  /**
   * Save site data to:
   *  1. Firebase Realtime Database (`PUT https://hibiki-firebase-default-rtdb.firebaseio.com/site.json`)
   *  2. Cloudflare Workers KV API (if configured)
   *  3. Local `/api/site` (if running local server)
   */
  async function saveSiteDataToHost(data) {
    await setCachedSiteData(data);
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
      } catch (error) {
        console.error('saveSiteDataToHost /api/site error:', error);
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
        } catch (error) {
          console.error('importDataFromFile parse error:', error);
          reject(new Error('Invalid JSON file format.'));
        }
      };
      reader.onerror = (error) => {
        console.error('importDataFromFile read error:', error);
        reject(new Error('Could not read file.'));
      };
      reader.readAsText(file);
    });
  }

  window.SiteStorage = {
    getDataSource,
    setDataSource,
    getCachedSiteData,
    setCachedSiteData,
    bindCachedData,
    getCloudConfig,
    saveCloudConfigOverride,
    loadSiteData,
    saveSiteDataToHost,
    downloadFile,
    importDataFromFile
  };
})();
