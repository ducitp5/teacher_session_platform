/**
 * IndexedDB Cache Service (js/config/storage/cache.js)
 *
 * Stores the cached NATIF site JSON in IndexedDB (`natif_cache_idb`)
 * so large uploaded Base64 photos never exceed localStorage's 5MB limit.
 */
const INDEXED_DB_NAME = 'natif_cache_idb';
const INDEXED_DB_TABLE = 'site_cache';
const INDEXED_DB_TABLE_KEY = 'natif_site_cache_v1';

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
    } catch (error) {
      reject(error);
    }
  });
}

export async function getCachedSiteData() {
  try {
    const db = await openIndexedDB();
    const cached = await new Promise((resolve, reject) => {
      const tx = db.transaction(INDEXED_DB_TABLE, 'readonly');
      const req = tx.objectStore(INDEXED_DB_TABLE).get(INDEXED_DB_TABLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    return cached && cached.info ? cached : null;
  } catch (error) {
    console.error('getCachedSiteData error:', error);
    return null;
  }
}

export async function setCachedSiteData(data) {
  try {
    if (!data || !data.info) return;
    const db = await openIndexedDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(INDEXED_DB_TABLE, 'readwrite');
      const req = tx.objectStore(INDEXED_DB_TABLE).put(data, INDEXED_DB_TABLE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (error) {
    console.error('setCachedSiteData error:', error);
  }
}
