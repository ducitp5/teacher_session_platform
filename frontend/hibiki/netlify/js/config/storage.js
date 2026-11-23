/**
 * Storage Module Entry Point (js/config/storage.js)
 *
 * Uses namespace ES Module imports (`import * as ...`) so every sub-module is imported once
 * and re-exported in one clean `window.SiteStorage` object via spread (`...`).
 */
import * as cache from './storage/cache.js';
import * as settings from './storage/settings.js';
import * as providers from './storage/providers.js';
import * as fileIO from './storage/file-io.js';

async function loadSiteData(forceSource = null, existingCachedData = null) {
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

  // 2. Firebase Realtime Database (checks lightweight `updatedAt` first)
  if (cfg.firebaseDatabaseUrl) {
    const result = await providers.fetchFromFirebase(cfg.firebaseDatabaseUrl, cached);
    if (result?.data) {
      if (!result.fromCache) await cache.setCachedSiteData(result.data);
      return result.data;
    }
  }

  // 3. Cloudflare Workers KV API
  if (cfg.cloudflareWorkerApiUrl) {
    const kvData = await providers.fetchFromCloudflare(cfg.cloudflareWorkerApiUrl);
    if (kvData) {
      await cache.setCachedSiteData(kvData);
      return kvData;
    }
  }

  // 4. Fallback to `./api/site.json`
  const fallbackData = await providers.fetchFromLocalJson(false);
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

  throw new Error('No Database URL configured.');
}

/**
 * Shared common loader for Client (`index.html`, `guide.html`) and Admin (`admin.html`):
 *  1. Loads HTML components & IndexedDB cache in parallel (0ms instant render)
 *  2. Checks Firebase `updatedAt` in the background and re-binds only if changed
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

    const freshData = await loadSiteData(null, cachedData);
    if (freshData && typeof onBind === 'function') {
      const sameVersion = Boolean(cachedData?.updatedAt && freshData.updatedAt === cachedData.updatedAt);
      if (!sameVersion && (!cachedData || JSON.stringify(freshData) !== JSON.stringify(cachedData))) {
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
