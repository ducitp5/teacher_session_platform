/**
 * IndexedDB Cache Service (js/config/storage/cache.js)
 *
 * Stores the cached NATIF site JSON in IndexedDB (`natif_cache_idb`)
 * so large uploaded Base64 photos never exceed localStorage's 5MB limit.
 */
const INDEXED_DB_NAME = 'natif_cache_idb';
const INDEXED_DB_TABLE = 'site_cache';
const LEGACY_CACHE_KEY = 'natif_site_cache_v1';
const META_CACHE_KEY = 'natif_site_meta_v2';
const MEDIA_CACHE_KEY = 'natif_site_media_v2';
const IDB_OPEN_TIMEOUT_MS = 2000;
const IDB_READ_TIMEOUT_MS = 8000;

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

function idbGet(store, key) {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function getCachedSiteData() {
  let db = null;
  try {
    db = await openIndexedDB();
    const cached = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('IndexedDB read timeout')), IDB_READ_TIMEOUT_MS);
      const tx = db.transaction(INDEXED_DB_TABLE, 'readonly');
      const objStore = tx.objectStore(INDEXED_DB_TABLE);

      Promise.all([
        idbGet(objStore, META_CACHE_KEY),
        idbGet(objStore, MEDIA_CACHE_KEY),
        idbGet(objStore, LEGACY_CACHE_KEY)
      ])
        .then(([meta, mediaStore, legacy]) => {
          clearTimeout(timer);
          if (meta && meta.info) {
            resolve({ ...meta, mediaStore: Array.isArray(mediaStore) ? mediaStore : [] });
          } else if (legacy && legacy.info) {
            resolve(legacy);
          } else {
            resolve(null);
          }
        })
        .catch((err) => {
          clearTimeout(timer);
          reject(err);
        });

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
    const { mediaStore, ...meta } = data;
    db = await openIndexedDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(INDEXED_DB_TABLE, 'readwrite');
      const objStore = tx.objectStore(INDEXED_DB_TABLE);
      objStore.put(meta, META_CACHE_KEY);
      objStore.put(Array.isArray(mediaStore) ? mediaStore : [], MEDIA_CACHE_KEY);
      objStore.delete(LEGACY_CACHE_KEY);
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
