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

  const DEFAULT_ALBUMS = [
    { id: 'apt1br', nameVi: 'Căn 1 ngủ', nameEn: '1-Bedroom', system: true },
    { id: 'apt2br', nameVi: 'Căn 2 ngủ', nameEn: '2-Bedroom', system: true },
    { id: 'coffeeSpace', nameVi: 'Không gian Café', nameEn: 'Café Space', system: true },
    { id: 'coffeeMenu', nameVi: 'Thực đơn Café', nameEn: 'Café Menu', system: true },
    { id: 'general', nameVi: 'Bìa & Chung', nameEn: 'General', system: true }
  ];

  function getMediaAlbums(data) {
    const custom = Array.isArray(data?.mediaAlbums) ? data.mediaAlbums : [];
    if (custom.length > 0) return custom;
    return DEFAULT_ALBUMS.map((a) => ({ ...a }));
  }

  /**
   * Resolves gallery photos by album id ('apt1br' | 'apt2br' | 'coffeeSpace' | 'coffeeMenu' | custom | 'all').
   * Reads from Firebase `data.mediaStore` first so Admin add/edit/delete/album changes sync live.
   */
  function getGalleryPhotos(data, category) {
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];
    if (store.length > 0) {
      const publicItems = store.filter(
        (item) => item.category !== 'general' && !String(item.id || '').startsWith('core-')
      );

      if (category === 'all') {
        return publicItems.map((item) => item.dataUrl).filter(Boolean);
      }

      if (category === 'apartment') {
        return publicItems
          .filter((item) => item.category === 'apt1br' || item.category === 'apt2br' || item.category === 'apartment')
          .map((item) => item.dataUrl)
          .filter(Boolean);
      }

      const exact = publicItems.filter((item) => item.category === category);
      if (exact.length > 0) {
        return exact.map((item) => item.dataUrl).filter(Boolean);
      }

      // Backward compatibility if older cache still has category === 'apartment'
      if (category === 'apt1br' || category === 'apt2br') {
        const legacy = publicItems.filter((item) => item.category === 'apartment');
        if (legacy.length > 0) return legacy.map((item) => item.dataUrl).filter(Boolean);
      }
      return [];
    }

    const g = data?.galleries || {};
    const apt = Array.isArray(g.apartment) ? g.apartment : [];
    const space = Array.isArray(g.coffeeSpace) ? g.coffeeSpace : [];
    const menu = Array.isArray(g.coffeeMenu) ? g.coffeeMenu : [];

    if (category === 'apartment' || category === 'apt1br' || category === 'apt2br') return apt;
    if (category === 'coffeeSpace') return space;
    if (category === 'coffeeMenu') return menu;
    if (category === 'all') return [...apt, ...space, ...menu];
    return [];
  }

  /**
   * Resolves ordered slide photos from explicit `slidePhotoIds` (referencing `mediaStore`),
   * falling back to `fallbackCategory` album, and placing `coverPhoto` first when present.
   */
  function resolveSlidePhotos(data, slidePhotoIds, coverPhoto, fallbackCategory) {
    const store = Array.isArray(data?.mediaStore) ? data.mediaStore : [];
    let list = [];
    if (Array.isArray(slidePhotoIds) && slidePhotoIds.length > 0) {
      const byId = new Map(store.filter((item) => item && item.id && item.dataUrl).map((item) => [item.id, item.dataUrl]));
      list = slidePhotoIds.map((id) => byId.get(id)).filter(Boolean);
    }
    if (list.length === 0 && fallbackCategory) {
      list = getGalleryPhotos(data, fallbackCategory);
    }
    if (coverPhoto) {
      const rest = list.filter((src) => src !== coverPhoto);
      return [coverPhoto, ...rest];
    }
    return list;
  }

  const VALID_LAYOUTS = new Set(['classic', 'cinematic', 'luminous', 'vivid']);
  let revealObserver = null;

  function resolveActiveLayout(data) {
    try {
      const preview = String(new URLSearchParams(window.location.search).get('previewLayout') || '')
        .trim()
        .toLowerCase();
      if (VALID_LAYOUTS.has(preview)) return { layout: preview, isPreview: true };
    } catch (_) {}
    const saved = String(data?.theme?.layout || 'classic')
      .trim()
      .toLowerCase();
    return { layout: VALID_LAYOUTS.has(saved) ? saved : 'classic', isPreview: false };
  }

  function setupLayoutReveal(layout) {
    const sections = document.querySelectorAll('main > section:not(#hero-section)');
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    if (layout === 'classic' || typeof IntersectionObserver === 'undefined') {
      sections.forEach((sec) => {
        sec.classList.remove('natif-reveal-ready', 'natif-revealed');
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('natif-revealed');
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach((sec) => {
      if (!sec.classList.contains('natif-revealed')) {
        sec.classList.add('natif-reveal-ready');
        revealObserver.observe(sec);
      }
    });
  }

  function renderLayoutPreviewBanner(layout, isPreview) {
    const existing = document.getElementById('natif-layout-preview-banner');
    if (!isPreview) {
      existing?.remove();
      return;
    }
    if (existing) return;
    const labels = {
      classic: 'Cổ điển (Classic)',
      cinematic: 'Điện ảnh Toàn màn hình (Cinematic)',
      luminous: 'Pha lê Ánh sáng (Luminous Aurora)',
      vivid: 'Boutique Resort Sống động (Vivid)'
    };
    const bar = document.createElement('div');
    bar.id = 'natif-layout-preview-banner';
    bar.className =
      'fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full bg-black/85 text-white text-label-sm font-label shadow-2xl border border-white/20 backdrop-blur-md';
    bar.innerHTML = `
      <span class="material-symbols-outlined text-[18px] text-amber-300" aria-hidden="true">visibility</span>
      <span>Đang xem trước Layout: <strong>${escapeHtml(labels[layout] || layout)}</strong></span>
      <button type="button" onclick="window.close()" class="ml-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] transition-colors">Đóng</button>
    `;
    document.body.appendChild(bar);
  }

  function applySiteTheme(data) {
    const theme = data?.theme || {};
    const { layout, isPreview } = resolveActiveLayout(data);
    document.documentElement.setAttribute('data-natif-layout', layout);
    setupLayoutReveal(layout);
    renderLayoutPreviewBanner(layout, isPreview);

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
    getMediaAlbums,
    getGalleryPhotos,
    resolveSlidePhotos,
    applySiteTheme
  };
})();
