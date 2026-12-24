/**
 * Firebase App & Analytics Initializer (js/config/firebase-analytics.js)
 *
 * Initializes Firebase JS SDK v13.5.1 using `window.FIREBASE_CONFIG`.
 * Fails silently if blocked by ad-blockers or offline mode.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js';

(async () => {
  try {
    if (!window.FIREBASE_CONFIG?.apiKey) return;
    const app = initializeApp(window.FIREBASE_CONFIG);
    window.WasabiFirebaseApp = app;

    if (window.location.protocol.startsWith('http') && (await isSupported())) {
      window.WasabiFirebaseAnalytics = getAnalytics(app);
    }
  } catch (err) {
    console.warn('Firebase Analytics skipped:', err?.message || err);
  }
})();
