/**
 * Admin SHA-256 Auth (js/admin/auth.js)
 * Default password: `admin123` (180-day cross-tab localStorage session).
 */
(function () {
  'use strict';

  const SESSION_KEY = 'wasabi_admin_session';
  const HASH_KEY = 'wasabi_admin_pw_hash';
  const DEFAULT_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'; // sha256('admin123')
  const TTL_MS = 180 * 24 * 60 * 60 * 1000;

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function isAuthenticated() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.exp > Date.now());
    } catch (_) {
      return false;
    }
  }

  async function login(password) {
    const hash = await sha256(String(password || ''));
    const expected = localStorage.getItem(HASH_KEY) || DEFAULT_HASH;
    if (hash !== expected) return false;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ exp: Date.now() + TTL_MS }));
    return true;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  window.WasabiAdminAuth = { isAuthenticated, login, logout };
})();
