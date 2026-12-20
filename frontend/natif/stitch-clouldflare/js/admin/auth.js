/**
 * Admin & Super Admin Authentication + Password Manager (js/admin/auth.js)
 * Components:
 *  - components/admin/login.html
 *  - components/admin/change-password-modal.html
 *
 * Supports two roles:
 *  - `admin`      (default: admin / admin)       -> `siteData.adminAuth`
 *  - `superadmin` (default: superadmin / superadmin123) -> `siteData.superAdminAuth`
 *
 * Uses 6-month (180-day) cross-tab `localStorage` session with sliding refresh
 * and instant cross-tab logout sync.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'natif_admin_auth_session';
  const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000; // 6 months (~180 days) across browser tabs
  const HASH_CACHE_KEY = 'natif_admin_pass_hash';
  const SUPER_HASH_CACHE_KEY = 'natif_superadmin_pass_hash';

  const DEFAULT_ADMIN_USER = 'admin';
  const DEFAULT_ADMIN_PASS = 'admin';
  const DEFAULT_SUPER_USER = 'superadmin';
  const DEFAULT_SUPER_PASS = 'superadmin123';

  let cachedRemoteAdminAuth = null;
  let cachedRemoteSuperAuth = null;

  async function sha256Hex(text) {
    const str = String(text ?? '');
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv-' + (h >>> 0).toString(16);
  }

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        if (raw === '1') {
          return { role: 'admin', username: DEFAULT_ADMIN_USER, expiresAt: Date.now() + SESSION_TTL_MS };
        }
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
          const role = parsed.role === 'superadmin' ? 'superadmin' : 'admin';
          const username = parsed.username || (role === 'superadmin' ? DEFAULT_SUPER_USER : DEFAULT_ADMIN_USER);
          const nextExpires = Date.now() + SESSION_TTL_MS;
          if (parsed.expiresAt < nextExpires - 24 * 60 * 60 * 1000) {
            localStorage.setItem(SESSION_KEY, JSON.stringify({ role, username, expiresAt: nextExpires }));
          }
          return { role, username, expiresAt: parsed.expiresAt };
        }
        localStorage.removeItem(SESSION_KEY);
      }
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        setAuthenticated(true, 'admin', DEFAULT_ADMIN_USER);
        return { role: 'admin', username: DEFAULT_ADMIN_USER, expiresAt: Date.now() + SESSION_TTL_MS };
      }
    } catch (_) {}
    return null;
  }

  function isAuthenticated() {
    return Boolean(readSession());
  }

  function getRole() {
    return readSession()?.role || 'admin';
  }

  function isSuperAdmin() {
    return getRole() === 'superadmin';
  }

  function getCurrentUser() {
    const s = readSession();
    return s ? { role: s.role, username: s.username } : { role: 'admin', username: DEFAULT_ADMIN_USER };
  }

  function setAuthenticated(val, role = 'admin', username = DEFAULT_ADMIN_USER) {
    try {
      if (val) {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            role: role === 'superadmin' ? 'superadmin' : 'admin',
            username: username || (role === 'superadmin' ? DEFAULT_SUPER_USER : DEFAULT_ADMIN_USER),
            expiresAt: Date.now() + SESSION_TTL_MS
          })
        );
        sessionStorage.setItem(SESSION_KEY, '1');
      } else {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (_) {}
  }

  // Sync logout or role change across all open Admin tabs in the same browser
  window.addEventListener('storage', (e) => {
    if (e.key === SESSION_KEY && !e.newValue) {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch (_) {}
      window.location.reload();
    }
  });

  function getCachedLocalHash(key) {
    try {
      return localStorage.getItem(key) || '';
    } catch (_) {
      return '';
    }
  }

  function setCachedLocalHash(key, hash) {
    try {
      if (hash) localStorage.setItem(key, hash);
      else localStorage.removeItem(key);
    } catch (_) {}
  }

  async function fetchRemoteNode(base, path) {
    try {
      const res = await fetch(`${base}/${path}.json`, { cache: 'no-store' });
      if (!res.ok) return null;
      const obj = await res.json();
      return obj && obj.passwordHash ? obj : null;
    } catch (_) {
      return null;
    }
  }

  async function fetchRemoteAuthRecords() {
    const cfg = window.SiteStorage?.getCloudConfig?.();
    const base = (cfg?.firebaseDatabaseUrl || '').replace(/\/+$/, '');
    if (!base) return { adminAuth: cachedRemoteAdminAuth, superAdminAuth: cachedRemoteSuperAuth };

    const [adminAuth, superAdminAuth] = await Promise.all([
      cachedRemoteAdminAuth ? Promise.resolve(cachedRemoteAdminAuth) : fetchRemoteNode(base, 'site/adminAuth'),
      cachedRemoteSuperAuth ? Promise.resolve(cachedRemoteSuperAuth) : fetchRemoteNode(base, 'site/superAdminAuth')
    ]);

    if (adminAuth?.passwordHash) {
      cachedRemoteAdminAuth = adminAuth;
      setCachedLocalHash(HASH_CACHE_KEY, adminAuth.passwordHash);
    }
    if (superAdminAuth?.passwordHash) {
      cachedRemoteSuperAuth = superAdminAuth;
      setCachedLocalHash(SUPER_HASH_CACHE_KEY, superAdminAuth.passwordHash);
    }

    return { adminAuth: cachedRemoteAdminAuth, superAdminAuth: cachedRemoteSuperAuth };
  }

  async function verifySingleAccount(password, remoteAuth, cacheKey, defaultPass) {
    const activeHash = remoteAuth?.passwordHash || getCachedLocalHash(cacheKey);
    if (activeHash) {
      const enteredHash = await sha256Hex(password);
      return enteredHash === activeHash;
    }
    return password === defaultPass;
  }

  async function verifyCredentials(username, password, siteDataOpt = null) {
    const remote = await fetchRemoteAuthRecords();
    const adminRec = siteDataOpt?.adminAuth?.passwordHash ? siteDataOpt.adminAuth : remote.adminAuth;
    const superRec = siteDataOpt?.superAdminAuth?.passwordHash ? siteDataOpt.superAdminAuth : remote.superAdminAuth;

    const expectedSuperUser = superRec?.username || DEFAULT_SUPER_USER;
    const expectedAdminUser = adminRec?.username || DEFAULT_ADMIN_USER;

    if (username === expectedSuperUser) {
      const ok = await verifySingleAccount(password, superRec, SUPER_HASH_CACHE_KEY, DEFAULT_SUPER_PASS);
      return ok ? { ok: true, role: 'superadmin', username: expectedSuperUser } : { ok: false };
    }

    if (username === expectedAdminUser) {
      const ok = await verifySingleAccount(password, adminRec, HASH_CACHE_KEY, DEFAULT_ADMIN_PASS);
      return ok ? { ok: true, role: 'admin', username: expectedAdminUser } : { ok: false };
    }

    return { ok: false };
  }

  function applyRoleUI() {
    const isSuper = isSuperAdmin();
    const badge = document.getElementById('admin-role-badge');
    if (badge) badge.classList.toggle('hidden', !isSuper);

    document.querySelectorAll('[data-superadmin-only]').forEach((el) => {
      el.classList.toggle('hidden', !isSuper);
    });
  }

  function showAdminShell() {
    const gate = document.getElementById('admin-login-gate');
    const shell = document.getElementById('admin-app-shell');
    gate?.classList.add('hidden');
    shell?.classList.remove('hidden');
    applyRoleUI();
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
    fetchRemoteAuthRecords();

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

        const result = await verifyCredentials(u, p);
        if (result.ok) {
          setAuthenticated(true, result.role, result.username);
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
    const targetWrap = document.getElementById('cp-target-wrap');
    const targetSel = document.getElementById('cp-target');
    const curLabel = document.getElementById('cp-current-label');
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

    const syncTargetLabels = () => {
      const superMode = isSuperAdmin();
      targetWrap?.classList.toggle('hidden', !superMode);
      if (curLabel) {
        if (superMode && targetSel?.value === 'admin') {
          curLabel.textContent = 'Mật khẩu Super Admin hiện tại (để xác nhận)';
        } else {
          curLabel.textContent = 'Mật khẩu hiện tại';
        }
      }
    };

    const closeModal = () => {
      modal.classList.add('hidden');
      form.reset();
      clearErr();
    };

    targetSel?.addEventListener('change', () => {
      clearErr();
      syncTargetLabels();
    });

    openBtn.addEventListener('click', () => {
      form.reset();
      if (targetSel) targetSel.value = 'self';
      syncTargetLabels();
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

      const me = getCurrentUser();
      const target = isSuperAdmin() && targetSel?.value === 'admin' ? 'admin' : 'self';

      const check = await verifyCredentials(me.username, curPass, siteData);
      if (!check.ok) {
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
      const updatingSuper = target === 'self' && isSuperAdmin();

      if (updatingSuper) {
        const superRecord = {
          username: siteData?.superAdminAuth?.username || DEFAULT_SUPER_USER,
          passwordHash: nextHash,
          updatedAt: new Date().toISOString()
        };
        cachedRemoteSuperAuth = superRecord;
        setCachedLocalHash(SUPER_HASH_CACHE_KEY, nextHash);
        if (siteData) {
          siteData.superAdminAuth = superRecord;
          await window.NatifAdminUtils.persist(siteData, 'Đã đổi mật khẩu Super Admin & đồng bộ lên Firebase!');
        } else {
          window.NatifAdminUtils?.showToast('Đã đổi mật khẩu Super Admin trên trình duyệt này!', 'ok');
        }
      } else {
        const adminRecord = {
          username: siteData?.adminAuth?.username || DEFAULT_ADMIN_USER,
          passwordHash: nextHash,
          updatedAt: new Date().toISOString()
        };
        cachedRemoteAdminAuth = adminRecord;
        setCachedLocalHash(HASH_CACHE_KEY, nextHash);
        if (siteData) {
          siteData.adminAuth = adminRecord;
          await window.NatifAdminUtils.persist(
            siteData,
            target === 'admin'
              ? 'Đã đặt lại mật khẩu tài khoản Admin thường & đồng bộ Firebase!'
              : 'Đã đổi mật khẩu Admin & đồng bộ lên Firebase!'
          );
        } else {
          window.NatifAdminUtils?.showToast('Đã đổi mật khẩu Admin trên trình duyệt này!', 'ok');
        }
      }

      closeModal();
    });
  }

  window.NatifAdminAuth = {
    isAuthenticated,
    getRole,
    isSuperAdmin,
    getCurrentUser,
    applyRoleUI,
    requireAuth,
    initChangePasswordModal,
    logout: () => {
      setAuthenticated(false);
      window.location.reload();
    }
  };
})();
