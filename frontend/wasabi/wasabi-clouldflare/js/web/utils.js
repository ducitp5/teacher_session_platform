/**
 * Shared Public Web Utilities (js/web/utils.js)
 */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pickLang(obj, baseKey) {
    if (!obj) return '';
    const lang = window.WasabiI18n ? window.WasabiI18n.getLang() : 'vi';
    const cap = lang.charAt(0).toUpperCase() + lang.slice(1);
    return obj[`${baseKey}${cap}`] || obj[`${baseKey}Vi`] || obj[`${baseKey}En`] || '';
  }

  function telHref(phone) {
    const clean = String(phone || '').replace(/[^0-9+]/g, '');
    return clean ? `tel:${clean}` : '#contact';
  }

  function initRevealObserver() {
    const els = document.querySelectorAll('.wasabi-reveal:not(.is-visible)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  function openNewsModal(item, data) {
    const modal = document.getElementById('news-modal');
    if (!modal || !item) return;

    const dateEl = document.getElementById('news-modal-date');
    const titleEl = document.getElementById('news-modal-title');
    const bodyEl = document.getElementById('news-modal-body');
    const venueLink = document.getElementById('news-modal-venue-link');
    const venueLabel = document.getElementById('news-modal-venue-label');

    if (dateEl) dateEl.textContent = item.date || '';
    if (titleEl) titleEl.textContent = pickLang(item, 'title');
    if (bodyEl) bodyEl.textContent = pickLang(item, 'body');

    if (venueLink && venueLabel) {
      const venue = (data?.venues || []).find((v) => v.id === item.venueId);
      if (venue) {
        venueLink.href = `./venue.html#${venue.id}`;
        venueLabel.textContent = pickLang(venue, 'name');
        venueLink.classList.remove('hidden');
      } else {
        venueLink.classList.add('hidden');
      }
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const close = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    };

    const closeBtn = document.getElementById('news-modal-close');
    const okBtn = document.getElementById('news-modal-ok');
    if (closeBtn) closeBtn.onclick = close;
    if (okBtn) okBtn.onclick = close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
  }

  window.WasabiWebUtils = {
    escapeHtml,
    pickLang,
    telHref,
    initRevealObserver,
    openNewsModal
  };
})();
