/**
 * Cloud Database Configuration (js/config/config.js)
 *
 * Configure Firebase Realtime Database or Cloudflare Workers KV here,
 * or override directly from Admin -> Database tab.
 */
window.CLOUD_CONFIG = {
  // Paste your Firebase Realtime Database URL (e.g. https://natif-hangbun-default-rtdb.asia-southeast1.firebasedatabase.app)
  firebaseDatabaseUrl: '',

  // Optional Cloudflare KV API Worker URL (e.g. https://natif-api.your-subdomain.workers.dev)
  cloudflareWorkerApiUrl: '',

  // Optional secret key / auth token
  apiSecret: ''
};
