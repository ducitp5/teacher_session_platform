/**
 * Full-Screen Lightbox with Zoom/Pan & Optional Menu Sidebar (js/web/lightbox.js)
 */
(function () {
  'use strict';

  let items = [];
  let index = 0;
  let scale = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let onChangeCb = null;
  let initialized = false;

  function els() {
    return {
      root: document.getElementById('btiger-lightbox'),
      img: document.getElementById('lb-img'),
      stage: document.getElementById('lb-stage'),
      caption: document.getElementById('lb-caption'),
      counter: document.getElementById('lb-counter'),
      zoomReset: document.getElementById('lb-zoom-reset'),
      sidebar: document.getElementById('lb-sidebar')
    };
  }

  function applyTransform() {
    const { img, zoomReset } = els();
    if (!img) return;
    img.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    img.style.cursor = scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in';
    if (zoomReset) zoomReset.textContent = `${Math.round(scale * 100)}%`;
  }

  function resetZoom() {
    scale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  function setZoom(next) {
    scale = Math.max(0.5, Math.min(3, Math.round(next * 100) / 100));
    if (scale <= 1) {
      panX = 0;
      panY = 0;
    }
    applyTransform();
  }

  function renderCurrent() {
    const { img, caption, counter, sidebar } = els();
    const cur = items[index];
    if (!cur || !img) return;
    resetZoom();
    img.src = cur.src;
    img.alt = cur.caption || '';
    if (caption) caption.textContent = cur.caption || '';
    if (counter) counter.textContent = `${index + 1} / ${items.length}`;

    if (sidebar && !sidebar.classList.contains('hidden')) {
      sidebar.querySelectorAll('[data-lb-idx]').forEach((btn) => {
        const active = Number(btn.dataset.lbIdx) === index;
        btn.className = active
          ? 'w-full text-left px-3 py-2 rounded-lg bg-light-primary text-white text-label-sm font-label transition-colors'
          : 'w-full text-left px-3 py-2 rounded-lg text-white/80 hover:bg-white/10 text-label-sm transition-colors';
        if (active) btn.scrollIntoView({ block: 'nearest' });
      });
    }

    if (typeof onChangeCb === 'function') onChangeCb(index);
  }

  function go(delta) {
    if (items.length === 0) return;
    index = (index + delta + items.length) % items.length;
    renderCurrent();
  }

  function close() {
    const { root } = els();
    if (!root) return;
    root.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function bindOnce() {
    if (initialized) return;
    const { root, img, stage } = els();
    if (!root) return;
    initialized = true;

    document.getElementById('lb-close')?.addEventListener('click', close);
    document.getElementById('lb-prev')?.addEventListener('click', () => go(-1));
    document.getElementById('lb-next')?.addEventListener('click', () => go(1));
    document.getElementById('lb-zoom-in')?.addEventListener('click', () => setZoom(scale + 0.25));
    document.getElementById('lb-zoom-out')?.addEventListener('click', () => setZoom(scale - 0.25));
    document.getElementById('lb-zoom-reset')?.addEventListener('click', resetZoom);

    stage?.addEventListener('click', (e) => {
      if (e.target === stage) close();
    });

    img?.addEventListener('click', () => {
      if (dragging) return;
      setZoom(scale > 1 ? 1 : 2);
    });

    stage?.addEventListener(
      'wheel',
      (e) => {
        if (root.classList.contains('hidden')) return;
        e.preventDefault();
        setZoom(scale + (e.deltaY < 0 ? 0.2 : -0.2));
      },
      { passive: false }
    );

    img?.addEventListener('mousedown', (e) => {
      if (scale <= 1) return;
      dragging = true;
      dragStartX = e.clientX - panX;
      dragStartY = e.clientY - panY;
      applyTransform();
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      panX = e.clientX - dragStartX;
      panY = e.clientY - dragStartY;
      applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      setTimeout(() => {
        dragging = false;
        applyTransform();
      }, 0);
    });

    document.addEventListener('keydown', (e) => {
      if (root.classList.contains('hidden')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        go(1);
      } else if (e.key === '+' || e.key === '=') setZoom(scale + 0.25);
      else if (e.key === '-') setZoom(scale - 0.25);
      else if (e.key === '0') resetZoom();
    });
  }

  function open(photoItems, startIndex = 0, options = {}) {
    bindOnce();
    const { root, sidebar } = els();
    if (!root || !Array.isArray(photoItems) || photoItems.length === 0) return;

    items = photoItems.map((p) => (typeof p === 'string' ? { src: p, caption: '' } : p));
    index = Math.max(0, Math.min(startIndex, items.length - 1));
    onChangeCb = typeof options.onChange === 'function' ? options.onChange : null;

    if (sidebar) {
      if (options.showSidebar && items.length > 1) {
        sidebar.innerHTML = items
          .map(
            (item, idx) =>
              `<button type="button" data-lb-idx="${idx}" class="w-full text-left px-3 py-2 rounded-lg text-white/80 hover:bg-white/10 text-label-sm">${window.BTigerWebUtils.escapeHtml(
                item.caption || `#${idx + 1}`
              )}</button>`
          )
          .join('');
        sidebar.querySelectorAll('[data-lb-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            index = Number(btn.dataset.lbIdx);
            renderCurrent();
          });
        });
        sidebar.classList.remove('hidden');
      } else {
        sidebar.classList.add('hidden');
        sidebar.innerHTML = '';
      }
    }

    root.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderCurrent();
  }

  window.BTigerLightbox = { open, close };
})();
