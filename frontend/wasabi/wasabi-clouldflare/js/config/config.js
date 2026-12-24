/**
 * Cloud Database & Image CDN Configuration (js/config/config.js)
 *
 * Connected to Firebase project: "wasabi-firebase"
 * Connected to Cloudinary cloud: "ystd9hg4"
 */
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDY2AztfDX7Bl8ppzD5hpb4BaKKtRZ2MPc',
  authDomain: 'wasabi-firebase.firebaseapp.com',
  databaseURL: 'https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'wasabi-firebase',
  storageBucket: 'wasabi-firebase.firebasestorage.app',
  messagingSenderId: '294296915020',
  appId: '1:294296915020:web:7b75e405a566f5ddf9b8e9',
  measurementId: 'G-3D78XWX34P'
};

window.CLOUD_CONFIG = {
  // Firebase Realtime Database URL (override anytime in Admin -> Cloud DB & JSON)
  firebaseDatabaseUrl: window.FIREBASE_CONFIG.databaseURL,

  // Optional Cloudflare KV API Worker URL
  cloudflareWorkerApiUrl: '',

  // Optional secret key / auth token
  apiSecret: '',

  // Cloudinary Image CDN (unsigned upload preset only — NEVER put API Secret in frontend JS)
  imageHostProvider: 'cloudinary',
  cloudinaryCloudName: 'ystd9hg4',
  cloudinaryUploadPreset: 'wasabi_unsigned',
  cloudinaryFolder: 'wasabi',
  imgbbApiKey: ''
};
