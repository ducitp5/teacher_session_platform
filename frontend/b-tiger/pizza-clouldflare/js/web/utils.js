/**
 * Shared Public Web Helpers (js/web/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function formatVnd(raw, lang = 'vi') {
    const clean = String(raw ?? '').trim();
    if (!clean) return '';
    if (!/^\d[\d.,]*$/.test(clean)) return clean;
    if (lang === 'en') {
      return clean.replace(/\./g, ',') + '₫';
    }
    return clean + 'đ';
  }

  const DEFAULT_ALBUMS = [
    { id: 'pizza', nameVi: 'Pizza Nướng Lò', nameEn: 'Wood-Fired Pizza', system: true },
    { id: 'teppanyaki', nameVi: 'Teppanyaki & Món Nhật', nameEn: 'Teppanyaki & Japanese', system: true },
    { id: 'dessert', nameVi: 'Tráng miệng & Kem', nameEn: 'Desserts & Gelato', system: true },
    { id: 'space', nameVi: 'Không gian 2 Tầng', nameEn: '2-Floor Space', system: true },
    { id: 'general', nameVi: 'Bìa & Chung', nameEn: 'General', system: true }
  ];

  function getMediaAlbums(data) {
    const custom = Array.isArray(data?.mediaAlbums) ? data.mediaAlbums : [];
    if (custom.length > 0) return custom;
    return DEFAULT_ALBUMS.map((a) => ({ ...a }));
  }

  function getGalleryPhotos(data, category) {
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];
    const publicItems = store.filter((item) => item && item.dataUrl && item.category !== 'general');
    if (category === 'all') {
      return publicItems.length > 0 ? publicItems : store.filter((item) => item && item.dataUrl);
    }
    return publicItems.filter((item) => item.category === category);
  }

  function resolveSlidePhotos(data, slidePhotoIds, coverPhoto, fallbackCategory) {
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];
    let list = [];
    if (Array.isArray(slidePhotoIds) && slidePhotoIds.length > 0) {
      const byId = new Map(store.filter((item) => item && item.id && item.dataUrl).map((item) => [item.id, item.dataUrl]));
      list = slidePhotoIds.map((id) => byId.get(id)).filter(Boolean);
    }
    if (list.length === 0 && fallbackCategory) {
      list = getGalleryPhotos(data, fallbackCategory).map((i) => i.dataUrl);
    }
    if (coverPhoto) {
      const rest = list.filter((src) => src !== coverPhoto);
      return [coverPhoto, ...rest];
    }
    return list;
  }

  function applySiteTheme(data) {
    const theme = data?.theme || {};
    const shell = document.getElementById('page-shell');
    if (theme.bgMode === 'image' && theme.bgImage) {
      document.body.classList.add('btiger-has-bg-image');
      document.body.style.backgroundImage = `url("${theme.bgImage}")`;
      document.body.style.backgroundColor = '';
      if (shell) shell.style.backgroundColor = 'rgba(255, 251, 247, 0.90)';
    } else {
      document.body.classList.remove('btiger-has-bg-image');
      document.body.style.backgroundImage = 'none';
      const color = theme.bgColor || '#FFFBF7';
      document.body.style.backgroundColor = color;
      if (shell) shell.style.backgroundColor = color;
    }
  }

  function showWebToast(message, tone = 'ok') {
    const el = document.getElementById('web-toast');
    if (!el) return;
    el.textContent = message;
    el.className = `btiger-toast ${tone}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 4000);
  }

  window.BTigerWebUtils = {
    escapeHtml,
    formatVnd,
    getMediaAlbums,
    getGalleryPhotos,
    resolveSlidePhotos,
    applySiteTheme,
    showWebToast
  };
})();
