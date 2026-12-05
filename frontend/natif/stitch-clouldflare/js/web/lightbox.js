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
  let bound = false;
  let touchStartX = 0;

  function renderSlide() {
    const imgEl = document.getElementById('lb-img');
    const counterEl = document.getElementById('lb-counter');
    const thumbsEl = document.getElementById('lb-thumbs');
    if (!imgEl || images.length === 0) return;

    const item = images[currentIndex];
    const src = typeof item === 'string' ? item : item.src;
    const alt = typeof item === 'string' ? 'NATIF Photo' : item.caption || 'NATIF Photo';

    imgEl.src = src;
    imgEl.alt = alt;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${images.length}`;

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

    const stage = document.getElementById('lb-stage');
    stage?.addEventListener('click', (e) => {
      if (e.target === stage) close();
    });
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
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    bound = true;
  }

  function open(opts) {
    const list = Array.isArray(opts?.images) ? opts.images : [];
    if (list.length === 0) return;
    bindEvents();

    images = list;
    currentIndex = Math.max(0, Math.min(opts.index || 0, images.length - 1));

    const titleEl = document.getElementById('lb-title');
    if (titleEl) titleEl.textContent = opts.title || 'NATIF Gallery';

    const modal = document.getElementById('natif-lightbox');
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    renderThumbs();
    renderSlide();
  }

  window.NatifLightbox = { open, close };
})();
