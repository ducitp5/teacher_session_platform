/**
 * Cloud Database & Image CDN Configuration (js/config/config.js)
 *
 * Configure Firebase Realtime Database or Cloudflare Workers KV here,
 * or override directly from Admin -> Database tab.
 * When empty, the site runs seamlessly on `./api/site.json` + IndexedDB cache.
 */
window.CLOUD_CONFIG = {
  firebaseDatabaseUrl: '',
  cloudflareWorkerApiUrl: '',
  apiSecret: '',
  imageHostProvider: 'cloudinary',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
  cloudinaryFolder: 'wasabi',
  imgbbApiKey: ''
};
