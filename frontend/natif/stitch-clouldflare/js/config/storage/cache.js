/**
 * IndexedDB Cache Service (js/config/storage/cache.js)
 *
 * Caches the NATIF `/site` JSON (~87 KB) in IndexedDB (`natif_cache_idb` -> `site_cache`)
 * under a single key (`site`) that mirrors Firebase's `/site` structure 1-to-1.
 *
 * Actual image binaries from Cloudinary are cached automatically by the browser's
 * native HTTP Disk Cache (`Cache-Control: public, max-age=31536000, immutable`).
 */
const INDEXED_DB_NAME = 'natif_cache_idb';
const INDEXED_DB_TABLE = 'site_cache';
const SITE_CACHE_KEY = 'site';
const IDB_OPEN_TIMEOUT_MS = 2000;
const IDB_READ_TIMEOUT_MS = 3000;

function openIndexedDB() {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(val);
    };
    const timer = setTimeout(() => finish(reject, new Error('IndexedDB open timeout')), IDB_OPEN_TIMEOUT_MS);

    try {
      const req = indexedDB.open(INDEXED_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(INDEXED_DB_TABLE)) {
          req.result.createObjectStore(INDEXED_DB_TABLE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        finish(resolve, db);
      };
      req.onerror = () => finish(reject, req.error || new Error('IndexedDB open error'));
      req.onblocked = () => finish(reject, new Error('IndexedDB open blocked by another tab'));
    } catch (error) {
      finish(reject, error);
    }
  });
}

export async function getCachedSiteData() {
  let db = null;
  try {
    db = await openIndexedDB();
    const cached = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('IndexedDB read timeout')), IDB_READ_TIMEOUT_MS);
      const tx = db.transaction(INDEXED_DB_TABLE, 'readonly');
      const req = tx.objectStore(INDEXED_DB_TABLE).get(SITE_CACHE_KEY);
      req.onsuccess = () => {
        clearTimeout(timer);
        resolve(req.result || null);
      };
      req.onerror = () => {
        clearTimeout(timer);
        reject(req.error);
      };
      tx.onabort = () => {
        clearTimeout(timer);
        reject(tx.error || new Error('IndexedDB read aborted'));
      };
    });
    return cached && cached.info ? cached : null;
  } catch (error) {
    console.warn('getCachedSiteData skipped:', error?.message || error);
    return null;
  } finally {
    if (db) {
      try {
        db.close();
      } catch (_) {}
    }
  }
}

export async function setCachedSiteData(data) {
  let db = null;
  try {
    if (!data || !data.info) return;
    db = await openIndexedDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(INDEXED_DB_TABLE, 'readwrite');
      const objStore = tx.objectStore(INDEXED_DB_TABLE);
      objStore.clear();
      objStore.put(data, SITE_CACHE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB write aborted'));
    });
  } catch (error) {
    console.warn('setCachedSiteData skipped:', error?.message || error);
  } finally {
    if (db) {
      try {
        db.close();
      } catch (_) {}
    }
  }
}
