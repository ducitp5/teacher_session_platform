/**
 * Admin SHA-256 Auth (js/admin/auth.js)
 * Default password: `admin` (180-day cross-tab localStorage session).
 * Supports changing password with SHA-256 hash synced to Firebase (`site.adminAuth.passwordHash`)
 * and cached in localStorage (`wasabi_admin_pw_hash`).
 */
(function () {
  'use strict';

  const SESSION_KEY = 'wasabi_admin_session';
  const HASH_KEY = 'wasabi_admin_pw_hash';
  const DEFAULT_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918'; // sha256('admin')
  const TTL_MS = 180 * 24 * 60 * 60 * 1000;
  const HEX64_RE = /^[a-f0-9]{64}$/i;

  function isValidHash(val) {
    return typeof val === 'string' && HEX64_RE.test(val.trim());
  }

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function fetchRemotePasswordHash() {
    try {
      const cfg = window.SiteStorage?.getCloudConfig?.() || {};
      const dbUrl = String(cfg.firebaseDatabaseUrl || '').trim();
      if (!dbUrl) return '';
      const base = dbUrl.replace(/\/+$/, '').replace(/\/site\.json$/i, '');
      const res = await fetch(`${base}/site/adminAuth/passwordHash.json?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!res.ok) return '';
      const remoteHash = await res.json();
      return isValidHash(remoteHash) ? remoteHash.trim().toLowerCase() : '';
    } catch (_) {
      return '';
    }
  }

  async function resolveExpectedHash(siteData = null) {
    const fromData = siteData?.adminAuth?.passwordHash;
    if (isValidHash(fromData)) {
      const clean = fromData.trim().toLowerCase();
      try {
        localStorage.setItem(HASH_KEY, clean);
      } catch (_) {}
      return clean;
    }

    const fromRemote = await fetchRemotePasswordHash();
    if (fromRemote) {
      try {
        localStorage.setItem(HASH_KEY, fromRemote);
      } catch (_) {}
      return fromRemote;
    }

    try {
      const localHash = localStorage.getItem(HASH_KEY);
      if (isValidHash(localHash)) return localHash.trim().toLowerCase();
    } catch (_) {}

    return DEFAULT_HASH;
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
    const expected = await resolveExpectedHash();
    if (hash !== expected) return false;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ exp: Date.now() + TTL_MS }));
    return true;
  }

  async function changePassword(currentPassword, newPassword, siteData = null) {
    const nextPw = String(newPassword || '');
    if (nextPw.length < 4) {
      throw new Error('Mật khẩu mới cần ít nhất 4 ký tự.');
    }

    const currentHash = await sha256(String(currentPassword || ''));
    const expected = await resolveExpectedHash(siteData);
    if (currentHash !== expected) {
      throw new Error('Mật khẩu hiện tại không đúng.');
    }

    const newHash = await sha256(nextPw);
    try {
      localStorage.setItem(HASH_KEY, newHash);
      localStorage.setItem(SESSION_KEY, JSON.stringify({ exp: Date.now() + TTL_MS }));
    } catch (_) {}

    if (siteData && typeof siteData === 'object') {
      siteData.adminAuth = {
        passwordHash: newHash,
        updatedAt: new Date().toISOString()
      };
    }

    return newHash;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  window.WasabiAdminAuth = {
    isAuthenticated,
    login,
    changePassword,
    logout
  };
})();
