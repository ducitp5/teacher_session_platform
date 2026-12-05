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

  /**
   * Resolves gallery photos by category ('apartment' | 'coffeeSpace' | 'coffeeMenu' | 'all').
   * Reads from Firebase `data.mediaStore` first so Admin add/edit/delete updates live automatically,
   * falling back to `data.galleries` if mediaStore is empty.
   */
  function getGalleryPhotos(data, category) {
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];
    if (store.length > 0) {
      const galleryCats = new Set(['apartment', 'coffeeSpace', 'coffeeMenu']);
      const filtered =
        category === 'all'
          ? store.filter((item) => galleryCats.has(item.category) && !String(item.id || '').startsWith('core-'))
          : store.filter((item) => item.category === category && !String(item.id || '').startsWith('core-'));
      if (filtered.length > 0) {
        return filtered.map((item) => item.dataUrl).filter(Boolean);
      }
    }

    const g = data?.galleries || {};
    const apt = Array.isArray(g.apartment) ? g.apartment : [];
    const space = Array.isArray(g.coffeeSpace) ? g.coffeeSpace : [];
    const menu = Array.isArray(g.coffeeMenu) ? g.coffeeMenu : [];

    if (category === 'apartment') return apt;
    if (category === 'coffeeSpace') return space;
    if (category === 'coffeeMenu') return menu;
    return [...apt, ...space, ...menu];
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
    getGalleryPhotos,
    applySiteTheme
  };
})();
