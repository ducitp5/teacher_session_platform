/**
 * Shared Light / Dark Mode Controller (js/config/theme.js)
 *
 * Loaded via js/config/core.js across index.html, detail.html, and admin.html.
 * Persists user preference in `localStorage` (`natif_color_mode`) and syncs across tabs.
 */
(function () {
  'use strict';

  const THEME_KEY = 'natif_color_mode';

  function getSavedMode() {
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (v === 'dark' || v === 'light') return v;
    } catch (_) {}
    return 'light';
  }

  function syncButtons() {
    const dark = document.documentElement.classList.contains('dark');
    const nextIcon = dark ? 'light_mode' : 'dark_mode';
    const nextTitle = dark ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối';
    const nextPressed = dark ? 'true' : 'false';

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (btn.getAttribute('aria-pressed') !== nextPressed) btn.setAttribute('aria-pressed', nextPressed);
      if (btn.getAttribute('title') !== nextTitle) btn.setAttribute('title', nextTitle);
      const icon = btn.querySelector('[data-theme-icon]');
      if (icon && icon.textContent !== nextIcon) icon.textContent = nextIcon;
    });
  }

  function applyMode(mode, persist = true) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      } catch (_) {}
    }
    syncButtons();
  }

  function toggle() {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyMode(next, true);
  }

  // Apply immediately before paint to avoid flash
  applyMode(getSavedMode(), false);

  document.addEventListener('DOMContentLoaded', syncButtons);

  // Sync Dark/Light mode across tabs in the same browser
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      applyMode(e.newValue, false);
    }
  });

  window.NatifTheme = {
    isDark: () => document.documentElement.classList.contains('dark'),
    setMode: applyMode,
    toggle,
    syncButtons
  };
  window.toggleNatifTheme = toggle;
})();
