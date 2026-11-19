/**
 * Cloud & File Storage Service (js/config/storage.js)
 *
 * All site content is stored in an editable JSON structure (`api/site.json` & Firebase `/site.json`).
 * Uses IndexedDB (`hibiki_cache_idb`) for instant 0ms client/admin caching because IndexedDB supports
 * hundreds of MBs (including large Base64 images) without hitting localStorage's 5MB QuotaExceededError!
 */
(function () {
  'use strict';

  const CONFIG_OVERRIDE_KEY = 'hibiki_cloud_config_override';   // cloudflare
  const DATA_SOURCE_KEY = 'hibiki_data_source'; // 'firebase' | 'local'
  const INDEXED_DB_NAME = 'hibiki_cache_idb';           // IndexedDB Name
  const INDEXED_DB_TABLE = 'site_cache';                // IndexedDB Object Store
  const INDEXED_DB_TABLE_KEY = 'hibiki_site_cache_v1';  // IndexedDB Record Key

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
   *  1. Loads HTML components (`[data-component]`) and IndexedDB cache in parallel.
   *  2. Immediately invokes `onBind(cachedData, { isCached: true })` from IndexedDB cache (0ms lag).
   *  3. Checks Firebase's lightweight `updatedAt` timestamp (~15 bytes) against `cachedData.updatedAt`:
   *     - If timestamps match -> skips downloading the full `site.json`, skips writing IndexedDB, skips re-rendering!
   *     - If timestamps differ -> downloads full `site.json`, updates IndexedDB, and calls `onBind(freshData)`.
   */
  async function bindCachedData(onBind) {
    try {
      const componentsPromise = window.ComponentLoader
          ? window.ComponentLoader.loadAllComponents()
          : Promise.resolve();

      const cachedDataPromise = getCachedSiteData();

      await componentsPromise;

      const cachedData = await cachedDataPromise;
      if (cachedData && typeof onBind === 'function') {
        await onBind(cachedData, { isCached: true });
      }

      // Pass `cachedData` so `loadSiteData` can compare `updatedAt` before downloading the full JSON!
      const freshData = await loadSiteData(null, cachedData);

      if (freshData && typeof onBind === 'function') {
        const isSameVersion =
            cachedData &&
            freshData.updatedAt &&
            cachedData.updatedAt &&
            freshData.updatedAt === cachedData.updatedAt;

        if (!isSameVersion && (!cachedData || JSON.stringify(freshData) !== JSON.stringify(cachedData))) {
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

  function buildFirebaseUpdatedAtEndpoint(dbUrl) {
    const clean = dbUrl.replace(/\/+$/, '').replace(/\/site\.json$/i, '');
    return `${clean}/site/updatedAt.json`;
  }

  function buildCloudflareEndpoint(workerUrl) {
    const clean = workerUrl.replace(/\/+$/, '');
    return clean.endsWith('/api/site') ? clean : `${clean}/api/site`;
  }

  /**
   * Load site data from:
   *  - If source === 'local': directly from `./api/site.json`
   *  - If source === 'firebase': checks lightweight `/site/updatedAt.json` first!
   *    If Firebase `updatedAt` matches `cachedData.updatedAt`, returns `cachedData` immediately
   *    without downloading the full JSON or rewriting IndexedDB.
   */
  async function loadSiteData(forceSource, existingCachedData) {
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
        const cached = existingCachedData || (await getCachedSiteData());

        // Step 1a: Check only the ~15-byte `updatedAt` timestamp in Firebase first
        if (cached && cached.updatedAt) {
          const tsRes = await fetch(`${buildFirebaseUpdatedAtEndpoint(cfg.firebaseDatabaseUrl)}?t=${Date.now()}`, {
            cache: 'no-store'
          });
          if (tsRes.ok) {
            const remoteUpdatedAt = await tsRes.json();
            if (remoteUpdatedAt && remoteUpdatedAt === cached.updatedAt) {
              console.log('Firebase data unchanged (updatedAt match) -> using IndexedDB cache:', remoteUpdatedAt);
              return cached;
            }
          }
        }

        // Step 1b: Timestamp changed (or no cache yet) -> download full site.json and update IndexedDB
        const endpoint = buildFirebaseEndpoint(cfg.firebaseDatabaseUrl);
        const res = await fetch(`${endpoint}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          console.log('Firebase fresh data downloaded:', data);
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
    // Stamp new `updatedAt` ISO datetime string (e.g. "2026-11-20T00:36:28.123+07:00") so it is human-readable in Firebase
    data.updatedAt = new Date().toISOString();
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
