/**
 * Admin Authentication Manager (js/admin/auth.js)
 * Default credentials: admin / admin (supports SHA-256 hash stored in siteData.adminAuth)
 */
(function () {
  'use strict';

  const SESSION_KEY = 'btiger_admin_auth_session';
  const HASH_CACHE_KEY = 'btiger_admin_pass_hash';
  const DEFAULT_USER = 'admin';
  const DEFAULT_PASS = 'admin';

  async function sha256Hex(text) {
    const str = String(text ?? '');
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return str;
  }

  function isAuthenticated() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function setAuthenticated(val) {
    try {
      if (val) sessionStorage.setItem(SESSION_KEY, '1');
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function showShell() {
    document.getElementById('admin-login-gate')?.classList.add('hidden');
    document.getElementById('admin-app-shell')?.classList.remove('hidden');
    const btn = document.getElementById('btn-admin-logout');
    if (btn && btn.dataset.bound !== '1') {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        setAuthenticated(false);
        window.location.reload();
      });
    }
  }

  function requireAuth() {
    if (isAuthenticated()) {
      showShell();
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const gate = document.getElementById('admin-login-gate');
      const shell = document.getElementById('admin-app-shell');
      const form = document.getElementById('admin-login-form');
      const userInput = document.getElementById('login-username');
      const passInput = document.getElementById('login-password');
      const errBox = document.getElementById('login-error');

      shell?.classList.add('hidden');
      gate?.classList.remove('hidden');
      passInput?.focus();

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const u = (userInput?.value || '').trim();
        const p = passInput?.value || '';
        const cachedHash = localStorage.getItem(HASH_CACHE_KEY) || '';
        let ok = false;
        if (u === DEFAULT_USER) {
          ok = cachedHash ? (await sha256Hex(p)) === cachedHash : p === DEFAULT_PASS;
        }
        if (ok) {
          setAuthenticated(true);
          errBox?.classList.add('hidden');
          showShell();
          resolve(true);
        } else {
          errBox?.classList.remove('hidden');
          passInput?.select();
        }
      });
    });
  }

  window.BTigerAdminAuth = {
    isAuthenticated,
    requireAuth
  };
})();
