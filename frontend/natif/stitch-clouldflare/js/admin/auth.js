/**
 * Admin Authentication Gate Controller (js/admin/auth.js)
 * Component: components/admin/login.html
 *
 * Blocks rendering & data loading of the Admin dashboard until valid login.
 * Session persists in `sessionStorage` for the current browser tab.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'natif_admin_auth_session';
  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'admin';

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

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = (userInput?.value || '').trim();
        const p = passInput?.value || '';

        if (u === ADMIN_USER && p === ADMIN_PASS) {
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

  window.NatifAdminAuth = {
    isAuthenticated,
    requireAuth,
    logout: () => {
      setAuthenticated(false);
      window.location.reload();
    }
  };
})();
