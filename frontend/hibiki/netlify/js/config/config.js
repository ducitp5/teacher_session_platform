/**
 * Cloud Database Configuration (js/config.js)
 *
 * Connected to your Firebase project: "hibiki-firebase"
 */
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDQMU0Jw6n8wrqgxU-xORgqHbqZjGMXIcc',
  authDomain: 'hibiki-firebase.firebaseapp.com',
  databaseURL: 'https://hibiki-firebase-default-rtdb.firebaseio.com',
  projectId: 'hibiki-firebase',
  storageBucket: 'hibiki-firebase.firebasestorage.app',
  messagingSenderId: '203029323066',
  appId: '1:203029323066:web:eca3967499e87fca4bc403',
  measurementId: 'G-4RVYJLQTHH'
};

window.CLOUD_CONFIG = {
  // Automatically uses your hibiki-firebase Realtime Database URL:
  // (If you select Singapore/Asia-Southeast1 when creating Realtime Database, paste that URL here)
  firebaseDatabaseUrl: window.FIREBASE_CONFIG.databaseURL,

  // Optional Cloudflare KV API Worker URL:
  cloudflareWorkerApiUrl: '',

  // Optional secret key / auth token:
  apiSecret: ''
};
