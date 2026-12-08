/**
 * Remote & Local Data Providers (js/config/storage/providers.js)
 *
 * Single-responsibility fetch/save helpers for:
 *  - Firebase Realtime Database (with lightweight `updatedAt` check)
 *  - Cloudflare Workers KV API
 *  - Local `./api/site.json`
 */
function buildFirebaseBase(dbUrl) {
  return dbUrl.replace(/\/+$/, '').replace(/\/site\.json$/i, '');
}

function buildCloudflareUrl(workerUrl) {
  const clean = workerUrl.replace(/\/+$/, '');
  return clean.endsWith('/api/site') ? clean : `${clean}/api/site`;
}

export async function fetchFromLocalJson(bustCache = false) {
  try {
    const url = bustCache ? `./api/site.json?t=${Date.now()}` : './api/site.json';
    const res = await fetch(url, bustCache ? { cache: 'no-store' } : undefined);
    return res.ok ? await res.json() : null;
  } catch (error) {
    console.error('fetchFromLocalJson error:', error);
    return null;
  }
}

async function isFirebaseUnchanged(dbUrl, cachedUpdatedAt) {
  if (!cachedUpdatedAt) return false;
  try {
    const tsUrl = `${buildFirebaseBase(dbUrl)}/site/updatedAt.json?t=${Date.now()}`;
    const res = await fetch(tsUrl, { cache: 'no-store' });
    if (!res.ok) return false;
    const remoteUpdatedAt = await res.json();
    return Boolean(remoteUpdatedAt && remoteUpdatedAt === cachedUpdatedAt);
  } catch (error) {
    console.error('isFirebaseUnchanged error:', error);
    return false;
  }
}

export async function fetchFromFirebase(dbUrl, cachedData, forceRefresh = false) {
  try {
    if (!forceRefresh && cachedData && (await isFirebaseUnchanged(dbUrl, cachedData.updatedAt))) {
      return { data: cachedData, fromCache: true };
    }

    const res = await fetch(`${buildFirebaseBase(dbUrl)}/site.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.info ? { data, fromCache: false } : null;
  } catch (error) {
    console.error('fetchFromFirebase error:', error);
    return null;
  }
}

export async function fetchFromCloudflare(workerUrl, forceRefresh = false) {
  try {
    const base = buildCloudflareUrl(workerUrl);
    const url = forceRefresh ? `${base}?t=${Date.now()}` : base;
    const res = await fetch(url, forceRefresh ? { cache: 'no-store' } : undefined);
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.info ? data : null;
  } catch (error) {
    console.error('fetchFromCloudflare error:', error);
    return null;
  }
}

export async function saveToFirebase(cfg, body) {
  const endpoint = `${buildFirebaseBase(cfg.firebaseDatabaseUrl)}/site.json`;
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

export async function saveToCloudflare(cfg, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiSecret) headers['Authorization'] = `Bearer ${cfg.apiSecret}`;
  const res = await fetch(buildCloudflareUrl(cfg.cloudflareWorkerApiUrl), {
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

export async function saveToLocalServer(body) {
  if (!window.location.protocol.startsWith('http')) return null;
  try {
    const res = await fetch('/api/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body
    });
    return res.ok ? { mode: 'server', path: 'api/site.json' } : null;
  } catch (_) {
    return null;
  }
}
