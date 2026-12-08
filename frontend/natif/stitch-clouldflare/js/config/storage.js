/**
 * Storage Module Entry Point (js/config/storage.js)
 *
 * Re-exports cache, settings, fileIO, and unified load/save/bindCachedData
 * onto `window.SiteStorage` (same architecture as Hibiki).
 */
import * as cache from './storage/cache.js';
import * as settings from './storage/settings.js';
import * as providers from './storage/providers.js';
import * as fileIO from './storage/file-io.js';

function isPageReload() {
  try {
    const navEntry = performance.getEntriesByType?.('navigation')?.[0];
    if (navEntry && navEntry.type) return navEntry.type === 'reload';
    if (performance.navigation) return performance.navigation.type === 1;
  } catch (_) {}
  return false;
}

async function loadSiteData(forceSource = null, existingCachedData = null, forceRefresh = false) {
  const source = forceSource || settings.getDataSource();
  const isHttp = window.location.protocol.startsWith('http');

  // 1. Explicit local `./api/site.json` mode
  if (source === 'local' && isHttp) {
    const localData = await providers.fetchFromLocalJson(true);
    if (localData) await cache.setCachedSiteData(localData);
    return localData;
  }

  const cfg = settings.getCloudConfig();
  const cached = existingCachedData || (await cache.getCachedSiteData());

  // 2. Firebase Realtime Database (bypasses `updatedAt` cache check on reload/hard-reload)
  if (cfg.firebaseDatabaseUrl) {
    const result = await providers.fetchFromFirebase(cfg.firebaseDatabaseUrl, cached, forceRefresh);
    if (result?.data) {
      if (!result.fromCache) {
        // Persist to IndexedDB asynchronously so large media payloads never block UI render
        cache.setCachedSiteData(result.data).catch((err) => console.error('Cache write error:', err));
      }
      return result.data;
    }
  }

  // 3. Cloudflare Workers KV API
  if (cfg.cloudflareWorkerApiUrl) {
    const kvData = await providers.fetchFromCloudflare(cfg.cloudflareWorkerApiUrl, forceRefresh);
    if (kvData) {
      cache.setCachedSiteData(kvData).catch((err) => console.error('Cache write error:', err));
      return kvData;
    }
  }

  // 4. Always ensure newly added seed sections (like `galleries`) are merged from `./api/site.json`
  const fallbackData = await providers.fetchFromLocalJson(false);
  if (cached) {
    if (fallbackData && (!cached.galleries || !cached.galleries.apartment?.length)) {
      cached.galleries = fallbackData.galleries;
      await cache.setCachedSiteData(cached);
    }
    return cached;
  }

  // 5. Fallback to `./api/site.json`
  if (fallbackData) await cache.setCachedSiteData(fallbackData);
  return fallbackData;
}

async function saveSiteDataToHost(data) {
  data.updatedAt = new Date().toISOString();
  await cache.setCachedSiteData(data);

  const body = JSON.stringify(data, null, 2);
  const cfg = settings.getCloudConfig();

  if (cfg.firebaseDatabaseUrl) return await providers.saveToFirebase(cfg, body);
  if (cfg.cloudflareWorkerApiUrl) return await providers.saveToCloudflare(cfg, body);

  const localResult = await providers.saveToLocalServer(body);
  if (localResult) return localResult;

  // Still saved locally in IndexedDB for instant sync between Admin & Homepage in this browser
  return { mode: 'browser-cache', path: 'Local Browser Cache (configure Cloud DB in Database tab)' };
}

/**
 * Shared common loader for Public (`index.html`, `detail.html`) and Admin (`admin.html`):
 *  1. Loads HTML components & IndexedDB cache in parallel (0ms instant render)
 *  2. Loads fresh data from Firebase / Cloudflare KV / `./api/site.json` and re-binds if changed
 */
async function bindCachedData(onBind) {
  try {
    const componentsPromise = window.ComponentLoader
      ? window.ComponentLoader.loadAllComponents()
      : Promise.resolve();
    const cachedPromise = cache.getCachedSiteData();

    await componentsPromise;

    const cachedData = await cachedPromise;
    if (cachedData && typeof onBind === 'function') {
      await onBind(cachedData, { isCached: true });
    }

    const forceRefresh = isPageReload() || new URLSearchParams(window.location.search).has('refresh');
    const freshData = await loadSiteData(null, cachedData, forceRefresh);
    if (freshData && typeof onBind === 'function') {
      const sameVersion =
        !forceRefresh && Boolean(cachedData?.updatedAt && freshData.updatedAt === cachedData.updatedAt);
      if (!sameVersion && (forceRefresh || !cachedData || freshData !== cachedData)) {
        await onBind(freshData, { isCached: false });
      }
    }
    return freshData || cachedData;
  } catch (error) {
    console.error('bindCachedData error:', error);
    return null;
  }
}

window.SiteStorage = {
  ...cache,
  ...settings,
  ...fileIO,
  bindCachedData,
  loadSiteData,
  saveSiteDataToHost
};
