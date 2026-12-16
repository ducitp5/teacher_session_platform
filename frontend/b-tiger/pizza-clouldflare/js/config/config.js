/**
 * Cloud Database & Image CDN Configuration (js/config/config.js)
 *
 * Works out-of-the-box with local `./api/site.json` + IndexedDB (`btiger_cache_idb`).
 * Paste your Firebase Realtime Database URL, Cloudflare KV Worker URL, or
 * Cloudinary/ImgBB credentials below — or configure them live in Admin -> Database.
 */
window.FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

window.CLOUD_CONFIG = {
  firebaseDatabaseUrl: window.FIREBASE_CONFIG.databaseURL || '',
  cloudflareWorkerApiUrl: '',
  apiSecret: '',

  // Optional External Image CDN (Cloudinary unsigned upload preset or ImgBB API)
  imageHostProvider: 'cloudinary',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
  cloudinaryFolder: 'b-tiger',
  imgbbApiKey: ''
};
