/**
 * Admin Authentication & Password Manager (js/admin/auth.js)
 * Components:
 *  - components/admin/login.html
 *  - components/admin/change-password-modal.html
 *
 * Blocks rendering & data loading of the Admin dashboard until valid login.
 * Stores password securely as a SHA-256 hash inside `siteData.adminAuth` (synced to Firebase)
 * with localStorage mirror + default fallback (`admin` / `admin`).
 */
(function () {
  'use strict';

  const SESSION_KEY = 'natif_admin_auth_session';
  const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours across browser tabs
  const HASH_CACHE_KEY = 'natif_admin_pass_hash';
  const DEFAULT_USER = 'admin';
  const DEFAULT_PASS = 'admin';

  let cachedRemoteAuth = null;

  async function sha256Hex(text) {
    const str = String(text ?? '');
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Fallback simple deterministic hash for non-HTTPS legacy contexts
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv-' + (h >>> 0).toString(16);
  }

  function isAuthenticated() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        if (raw === '1') return true;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
          return true;
        }
        localStorage.removeItem(SESSION_KEY);
      }
      // Migrate legacy per-tab sessionStorage login to shared localStorage
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        setAuthenticated(true);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function setAuthenticated(val) {
    try {
      if (val) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ expiresAt: Date.now() + SESSION_TTL_MS }));
        sessionStorage.setItem(SESSION_KEY, '1');
      } else {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (_) {}
  }

  // Sync logout across all open Admin tabs in the same browser
  window.addEventListener('storage', (e) => {
    if (e.key === SESSION_KEY && !e.newValue) {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch (_) {}
      window.location.reload();
    }
  });

  function getCachedLocalHash() {
    try {
      return localStorage.getItem(HASH_CACHE_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  function setCachedLocalHash(hash) {
    try {
      if (hash) localStorage.setItem(HASH_CACHE_KEY, hash);
      else localStorage.removeItem(HASH_CACHE_KEY);
    } catch (_) {}
  }

  async function fetchRemoteAdminAuth() {
    if (cachedRemoteAuth) return cachedRemoteAuth;
    try {
      const cfg = window.SiteStorage?.getCloudConfig?.();
      const base = (cfg?.firebaseDatabaseUrl || '').replace(/\/+$/, '');
      if (!base) return null;
      const res = await fetch(`${base}/site/adminAuth.json`, { cache: 'no-store' });
      if (!res.ok) return null;
      const authObj = await res.json();
      if (authObj && authObj.passwordHash) {
        cachedRemoteAuth = authObj;
        setCachedLocalHash(authObj.passwordHash);
        return authObj;
      }
    } catch (_) {}
    return null;
  }

  async function verifyCredentials(username, password, siteDataOpt = null) {
    const expectedUser = siteDataOpt?.adminAuth?.username || cachedRemoteAuth?.username || DEFAULT_USER;
    if (username !== expectedUser) return false;

    const remoteAuth = siteDataOpt?.adminAuth?.passwordHash
      ? siteDataOpt.adminAuth
      : (await fetchRemoteAdminAuth()) || null;
    const activeHash = remoteAuth?.passwordHash || getCachedLocalHash();

    if (activeHash) {
      const enteredHash = await sha256Hex(password);
      return enteredHash === activeHash;
    }
    return password === DEFAULT_PASS;
  }

  function showAdminShell() {
    const gate = document.getElementById('admin-login-gate');
    const shell = document.getElementById('admin-app-shell');
    gate?.classList.add('hidden');
    shell?.classList.remove('hidden');
    bindLogoutButton();
  }

  function bindLogoutButton() {
    const btn = document.getElementById('btn-admin-logout');
    if (!btn || btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      setAuthenticated(false);
      window.location.reload();
    });
  }

  function requireAuth() {
    // Pre-fetch remote password hash in background
    fetchRemoteAdminAuth();

    if (isAuthenticated()) {
      showAdminShell();
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const gate = document.getElementById('admin-login-gate');
      const shell = document.getElementById('admin-app-shell');
      const form = document.getElementById('admin-login-form');
      const userInput = document.getElementById('login-username');
      const passInput = document.getElementById('login-password');
      const errBox = document.getElementById('login-error');
      const togglePassBtn = document.getElementById('btn-toggle-login-pass');

      shell?.classList.add('hidden');
      gate?.classList.remove('hidden');
      userInput?.focus();

      togglePassBtn?.addEventListener('click', () => {
        if (!passInput) return;
        const showing = passInput.type === 'text';
        passInput.type = showing ? 'password' : 'text';
        const icon = togglePassBtn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = showing ? 'visibility' : 'visibility_off';
      });

      const clearError = () => errBox?.classList.add('hidden');
      userInput?.addEventListener('input', clearError);
      passInput?.addEventListener('input', clearError);

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const u = (userInput?.value || '').trim();
        const p = passInput?.value || '';

        const ok = await verifyCredentials(u, p);
        if (ok) {
          setAuthenticated(true);
          form.reset();
          clearError();
          showAdminShell();
          resolve(true);
        } else {
          errBox?.classList.remove('hidden');
          passInput?.select();
        }
      });
    });
  }

  function initChangePasswordModal(getSiteData) {
    const openBtn = document.getElementById('btn-admin-change-pass');
    const modal = document.getElementById('admin-change-pass-modal');
    const closeBtn = document.getElementById('btn-close-change-pass');
    const cancelBtn = document.getElementById('btn-cancel-change-pass');
    const form = document.getElementById('admin-change-pass-form');
    const curInput = document.getElementById('cp-current');
    const newInput = document.getElementById('cp-new');
    const cfmInput = document.getElementById('cp-confirm');
    const errEl = document.getElementById('cp-error');

    if (!openBtn || !modal || !form || openBtn.dataset.bound === '1') return;
    openBtn.dataset.bound = '1';

    const showErr = (msg) => {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    };
    const clearErr = () => errEl?.classList.add('hidden');

    const closeModal = () => {
      modal.classList.add('hidden');
      form.reset();
      clearErr();
    };

    openBtn.addEventListener('click', () => {
      form.reset();
      clearErr();
      modal.classList.remove('hidden');
      curInput?.focus();
    });

    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });

    [curInput, newInput, cfmInput].forEach((el) => el?.addEventListener('input', clearErr));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErr();

      const siteData = typeof getSiteData === 'function' ? getSiteData() : null;
      const curPass = curInput?.value || '';
      const newPass = newInput?.value || '';
      const cfmPass = cfmInput?.value || '';

      const validCurrent = await verifyCredentials(
        siteData?.adminAuth?.username || DEFAULT_USER,
        curPass,
        siteData
      );
      if (!validCurrent) {
        showErr('Mật khẩu hiện tại không đúng.');
        curInput?.select();
        return;
      }

      if (newPass.length < 4) {
        showErr('Mật khẩu mới phải có ít nhất 4 ký tự.');
        newInput?.focus();
        return;
      }

      if (newPass !== cfmPass) {
        showErr('Mật khẩu xác nhận không khớp.');
        cfmInput?.select();
        return;
      }

      const nextHash = await sha256Hex(newPass);
      const authRecord = {
        username: siteData?.adminAuth?.username || DEFAULT_USER,
        passwordHash: nextHash,
        updatedAt: new Date().toISOString()
      };

      cachedRemoteAuth = authRecord;
      setCachedLocalHash(nextHash);

      if (siteData) {
        siteData.adminAuth = authRecord;
        await window.NatifAdminUtils.persist(siteData, 'Đã đổi mật khẩu Admin & đồng bộ lên Firebase!');
      } else {
        window.NatifAdminUtils?.showToast('Đã đổi mật khẩu Admin trên trình duyệt này!', 'ok');
      }

      closeModal();
    });
  }

  window.NatifAdminAuth = {
    isAuthenticated,
    requireAuth,
    initChangePasswordModal,
    logout: () => {
      setAuthenticated(false);
      window.location.reload();
    }
  };
})();
