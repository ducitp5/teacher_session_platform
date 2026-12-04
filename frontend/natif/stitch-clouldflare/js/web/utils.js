/**
 * Shared Public Web Helpers (js/web/utils.js)
 */
(function () {
  'use strict';

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function formatVnd(raw, lang = 'vi') {
    const clean = String(raw ?? '').trim();
    if (!clean) return '';
    if (lang === 'en') {
      return clean.replace(/\./g, ',') + '₫';
    }
    return clean + 'đ';
  }

  function countAvailableUnits(data) {
    const units = Array.isArray(data?.units) ? data.units : [];
    const avail1br = units.filter((u) => u.type === '1br' && u.status === 'avail').length;
    const avail2br = units.filter((u) => u.type === '2br' && u.status === 'avail').length;
    return {
      total: avail1br + avail2br,
      avail1br,
      avail2br
    };
  }

  function applySiteTheme(data) {
    const theme = data?.theme || {};
    const shell = document.getElementById('page-shell');
    if (theme.bgMode === 'image' && theme.bgImage) {
      document.body.classList.add('natif-has-bg-image');
      document.body.style.backgroundImage = `url("${theme.bgImage}")`;
      document.body.style.backgroundColor = '';
      if (shell) shell.style.backgroundColor = 'rgba(248, 250, 248, 0.88)';
    } else {
      document.body.classList.remove('natif-has-bg-image');
      document.body.style.backgroundImage = 'none';
      const color = theme.bgColor || '#F8FAF8';
      document.body.style.backgroundColor = color;
      if (shell) shell.style.backgroundColor = color;
    }
  }

  window.NatifWebUtils = {
    escapeHtml,
    formatVnd,
    countAvailableUnits,
    applySiteTheme
  };
})();
