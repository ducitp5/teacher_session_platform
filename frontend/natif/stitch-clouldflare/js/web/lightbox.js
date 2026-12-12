/**
 * Reusable Full-Screen Lightbox Slider Modal Controller (js/web/lightbox.js)
 * Component: components/web/lightbox.html
 *
 * Usage:
 *   window.NatifLightbox.open({ images: [...], index: 0, title: 'Căn hộ NATIF' });
 */
(function () {
  'use strict';

  let images = [];
  let currentIndex = 0;
  let defaultTitle = 'NATIF Gallery';
  let onChangeCb = null;
  let bound = false;
  let touchStartX = 0;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragMoved = false;
  let startX = 0;
  let startY = 0;

  function updateTransform() {
    const imgEl = document.getElementById('lb-img');
    if (!imgEl) return;
    imgEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    imgEl.classList.toggle('cursor-grab', zoom > 1 && !dragging);
    imgEl.classList.toggle('cursor-grabbing', zoom > 1 && dragging);
    imgEl.classList.toggle('cursor-zoom-in', zoom <= 1);
    imgEl.classList.toggle('transition-none', dragging);
    imgEl.classList.toggle('transition-transform', !dragging);
  }

  function applyZoom(nextZoom) {
    zoom = Math.max(0.5, Math.min(3, Math.round(nextZoom * 100) / 100));
    if (zoom <= 1) {
      panX = 0;
      panY = 0;
    }
    updateTransform();
    const resetBtn = document.getElementById('lb-zoom-reset');
    if (resetBtn) resetBtn.textContent = `${Math.round(zoom * 100)}%`;
  }

  function renderSlide() {
    const imgEl = document.getElementById('lb-img');
    const titleEl = document.getElementById('lb-title');
    const counterEl = document.getElementById('lb-counter');
    const thumbsEl = document.getElementById('lb-thumbs');
    if (!imgEl || images.length === 0) return;

    applyZoom(1);

    const item = images[currentIndex];
    const src = typeof item === 'string' ? item : item.src;
    const caption = typeof item === 'string' ? '' : item.caption || '';
    const alt = caption || 'NATIF Photo';

    imgEl.src = src;
    imgEl.alt = alt;
    if (titleEl) titleEl.textContent = caption || defaultTitle;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${images.length}`;
    if (typeof onChangeCb === 'function') onChangeCb(currentIndex);

    // Populate optional item detail panel (e.g., drink category, name, price, resident discount, description)
    const detailPanel = document.getElementById('lb-detail-panel');
    if (detailPanel) {
      const hasDetail = Boolean(
        item && typeof item === 'object' && (item.description || item.price || item.category)
      );
      detailPanel.classList.toggle('hidden', !hasDetail);
      detailPanel.classList.toggle('flex', hasDetail);
      if (hasDetail) {
        const setDetail = (id, val, hideWhenEmpty = false) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.textContent = val || '';
          if (hideWhenEmpty) el.classList.toggle('hidden', !val);
        };
        setDetail('lb-detail-cat', item.category || '', true);
        setDetail('lb-detail-name', item.title || item.caption || '');
        setDetail('lb-detail-sub', item.subtitle || '', true);
        setDetail('lb-detail-price', item.price || '', true);
        setDetail('lb-detail-resident', item.residentPrice || '', true);
        setDetail('lb-detail-desc', item.description || '', true);

        const actionEl = document.getElementById('lb-detail-action');
        const actionLbl = document.getElementById('lb-detail-action-label');
        if (actionEl) {
          const hasAction = Boolean(item.actionUrl);
          actionEl.classList.toggle('hidden', !hasAction);
          actionEl.classList.toggle('inline-flex', hasAction);
          if (hasAction) {
            actionEl.setAttribute('href', item.actionUrl);
            if (actionLbl) actionLbl.textContent = item.actionLabel || 'Xem chi tiết';
            actionEl.onclick = () => {
              if (String(item.actionUrl).startsWith('#')) close();
            };
          }
        }
      }
    }

    if (thumbsEl) {
      thumbsEl.querySelectorAll('[data-lb-idx]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-lb-idx'));
        if (idx === currentIndex) {
          btn.classList.add('ring-2', 'ring-light-secondary-container', 'opacity-100');
          btn.classList.remove('opacity-55');
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else {
          btn.classList.remove('ring-2', 'ring-light-secondary-container', 'opacity-100');
          btn.classList.add('opacity-55');
        }
      });
    }

    const sideListEl = document.getElementById('lb-sidebar-list');
    if (sideListEl) {
      sideListEl.querySelectorAll('[data-lb-side-idx]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-lb-side-idx'));
        if (idx === currentIndex) {
          btn.classList.add('bg-white/20', 'border-light-secondary-container', 'text-white');
          btn.classList.remove('bg-white/5', 'border-transparent', 'text-white/75');
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          btn.classList.remove('bg-white/20', 'border-light-secondary-container', 'text-white');
          btn.classList.add('bg-white/5', 'border-transparent', 'text-white/75');
        }
      });
    }
  }

  function renderSidebar(showSidebar, sidebarTitle) {
    const sideEl = document.getElementById('lb-sidebar');
    const sideListEl = document.getElementById('lb-sidebar-list');
    const sideTitleEl = document.getElementById('lb-sidebar-title');
    const thumbsBar = document.getElementById('lb-thumbs-bar');
    if (!sideEl || !sideListEl) return;

    if (!showSidebar) {
      sideEl.classList.add('hidden');
      sideEl.classList.remove('lg:flex');
      thumbsBar?.classList.remove('lg:hidden');
      sideListEl.innerHTML = '';
      return;
    }

    sideEl.classList.add('hidden', 'lg:flex');
    thumbsBar?.classList.add('lg:hidden');
    if (sideTitleEl) sideTitleEl.textContent = sidebarTitle || 'Danh sách món';

    const esc = (s) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    sideListEl.innerHTML = images
      .map((item, idx) => {
        const src = typeof item === 'string' ? item : item.src;
        const title = typeof item === 'string' ? `#${idx + 1}` : item.title || item.caption || `#${idx + 1}`;
        const sub = typeof item === 'string' ? '' : item.subtitle || '';
        const price = typeof item === 'string' ? '' : item.price || '';
        return `
        <li>
          <button type="button" data-lb-side-idx="${idx}" class="w-full p-2 rounded-lg border border-transparent bg-white/5 hover:bg-white/15 text-white/75 flex items-center justify-between gap-2.5 text-left transition-colors focus:outline-none">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${esc(src)}" alt="" loading="lazy" class="w-10 h-10 rounded-md object-cover shrink-0 bg-white/10">
              <div class="flex flex-col min-w-0">
                <span class="font-title text-label-lg truncate">${esc(title)}</span>
                ${sub ? `<span class="font-body text-label-sm text-white/60 truncate">${esc(sub)}</span>` : ''}
              </div>
            </div>
            ${price ? `<span class="font-mono text-label-sm text-light-secondary-container tabular-nums shrink-0">${esc(price)}</span>` : ''}
          </button>
        </li>`;
      })
      .join('');

    sideListEl.querySelectorAll('[data-lb-side-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.getAttribute('data-lb-side-idx'));
        renderSlide();
      });
    });
  }

  function renderThumbs() {
    const thumbsEl = document.getElementById('lb-thumbs');
    if (!thumbsEl) return;
    thumbsEl.innerHTML = images
      .map((item, idx) => {
        const src = typeof item === 'string' ? item : item.src;
        return `
        <button type="button" data-lb-idx="${idx}" class="shrink-0 w-16 h-12 rounded-md overflow-hidden opacity-55 hover:opacity-100 transition-opacity focus:outline-none">
          <img src="${src}" alt="" loading="lazy" class="w-full h-full object-cover">
        </button>`;
      })
      .join('');

    thumbsEl.querySelectorAll('[data-lb-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.getAttribute('data-lb-idx'));
        renderSlide();
      });
    });
  }

  function step(delta) {
    if (images.length === 0) return;
    currentIndex = (currentIndex + delta + images.length) % images.length;
    renderSlide();
  }

  function close() {
    const modal = document.getElementById('natif-lightbox');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function bindEvents() {
    if (bound) return;
    const modal = document.getElementById('natif-lightbox');
    if (!modal) return;

    document.getElementById('lb-close')?.addEventListener('click', close);
    document.getElementById('lb-prev')?.addEventListener('click', () => step(-1));
    document.getElementById('lb-next')?.addEventListener('click', () => step(1));
    document.getElementById('lb-zoom-in')?.addEventListener('click', () => applyZoom(zoom + 0.25));
    document.getElementById('lb-zoom-out')?.addEventListener('click', () => applyZoom(zoom - 0.25));
    document.getElementById('lb-zoom-reset')?.addEventListener('click', () => applyZoom(1));

    const imgEl = document.getElementById('lb-img');
    imgEl?.addEventListener('mousedown', (e) => {
      if (zoom <= 1 || e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      dragMoved = false;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      updateTransform();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nextX = e.clientX - startX;
      const nextY = e.clientY - startY;
      if (Math.abs(nextX - panX) > 2 || Math.abs(nextY - panY) > 2) dragMoved = true;
      panX = nextX;
      panY = nextY;
      updateTransform();
    });
    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      updateTransform();
    });
    imgEl?.addEventListener('click', () => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      applyZoom(zoom > 1 ? 1 : 2);
    });

    const stage = document.getElementById('lb-stage');
    stage?.addEventListener('click', (e) => {
      if (e.target === stage) close();
    });
    stage?.addEventListener(
      'wheel',
      (e) => {
        const el = document.getElementById('natif-lightbox');
        if (!el || el.classList.contains('hidden')) return;
        e.preventDefault();
        applyZoom(zoom + (e.deltaY < 0 ? 0.2 : -0.2));
      },
      { passive: false }
    );
    stage?.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0]?.screenX || 0;
      },
      { passive: true }
    );
    stage?.addEventListener(
      'touchend',
      (e) => {
        if (zoom > 1) return;
        const endX = e.changedTouches[0]?.screenX || 0;
        const diff = endX - touchStartX;
        if (Math.abs(diff) > 40) step(diff < 0 ? 1 : -1);
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      const el = document.getElementById('natif-lightbox');
      if (!el || el.classList.contains('hidden')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        step(1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoom(zoom + 0.25);
      } else if (e.key === '-') {
        e.preventDefault();
        applyZoom(zoom - 0.25);
      } else if (e.key === '0') {
        e.preventDefault();
        applyZoom(1);
      }
    });

    bound = true;
  }

  function open(opts) {
    const list = Array.isArray(opts?.images) ? opts.images : [];
    if (list.length === 0) return;
    bindEvents();

    images = list;
    currentIndex = Math.max(0, Math.min(opts.index || 0, images.length - 1));
    defaultTitle = opts.title || 'NATIF Gallery';
    onChangeCb = typeof opts.onChange === 'function' ? opts.onChange : null;

    const titleEl = document.getElementById('lb-title');
    if (titleEl) titleEl.textContent = defaultTitle;

    const modal = document.getElementById('natif-lightbox');
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    renderThumbs();
    renderSidebar(Boolean(opts.sidebar), opts.sidebarTitle);
    renderSlide();
  }

  window.NatifLightbox = { open, close };
})();
