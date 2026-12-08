/**
 * Cloud Database Configuration (js/config/config.js)
 *
 * Connected to Firebase project: "natif-firebase"
 */
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCU7AEY5L2jDsbhVImPCKqDFQhHVDogio8',
  authDomain: 'natif-firebase.firebaseapp.com',
  databaseURL: 'https://natif-firebase-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'natif-firebase',
  storageBucket: 'natif-firebase.firebasestorage.app',
  messagingSenderId: '147019770001',
  appId: '1:147019770001:web:05fd3ea995091c425cb730',
  measurementId: 'G-9BSSK11CMH'
};

window.CLOUD_CONFIG = {
  // Automatically uses your natif-firebase Realtime Database URL.
  // (If you selected Singapore/Asia-Southeast1 when creating Realtime Database,
  //  paste that URL here or override it in Admin -> Cơ sở dữ liệu (Cloud).)
  firebaseDatabaseUrl: window.FIREBASE_CONFIG.databaseURL,

  // Optional Cloudflare KV API Worker URL:
  cloudflareWorkerApiUrl: '',

  // Optional secret key / auth token:
  apiSecret: '',

  // Free External Image CDN (Cloudinary) — keeps Firebase /site.json under ~40 KB
  imageHostProvider: 'cloudinary',
  cloudinaryCloudName: 'dxr3fz1s',
  cloudinaryUploadPreset: 'w47wuqhx',
  cloudinaryFolder: 'natif',
  imgbbApiKey: ''
};
