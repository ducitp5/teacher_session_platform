/**
 * Venue Detail Page Controller (js/web/venue-detail.js)
 *
 * Supports `venue.html#sushi`, `venue.html#echo`, `venue.html#hibiki`
 * (and `?venue=` query fallback).
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  function resolveVenueId(venues) {
    const hashId = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    const queryId = new URLSearchParams(window.location.search).get('venue')?.trim().toLowerCase();
    const candidate = hashId || queryId || 'sushi';
    const match = venues.find((v) => v.id === candidate);
    return match ? match.id : (venues[0]?.id || 'sushi');
  }

  window.WasabiSections.renderVenueDetail = function renderVenueDetail(data) {
    const venues = Array.isArray(data.venues) ? data.venues : [];
    if (!venues.length) return;

    const { escapeHtml, pickLang, telHref } = window.WasabiWebUtils;
    const activeId = resolveVenueId(venues);
    const venue = venues.find((v) => v.id === activeId) || venues[0];

    const switcherEl = document.getElementById('venue-switcher');
    if (switcherEl) {
      switcherEl.innerHTML = venues
        .map((v) => {
          const active = v.id === venue.id;
          const cls = active
            ? 'bg-wasabi-primary text-white shadow-sm'
            : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text hover:bg-wasabi-cream border border-black/10 dark:border-white/10';
          return `
            <a href="#${encodeURIComponent(v.id)}" class="px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${cls}">
              ${escapeHtml(pickLang(v, 'name'))}
            </a>
          `;
        })
        .join('');
    }

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || '';
    };

    const photoEl = document.getElementById('venue-photo');
    if (photoEl) {
      photoEl.src = venue.photo || './img/hero-wasabi.jpg';
      photoEl.alt = pickLang(venue, 'name');
    }

    set('venue-category', pickLang(venue, 'category'));
    set('venue-name', pickLang(venue, 'name'));
    set('venue-short-desc', pickLang(venue, 'shortDesc'));
    set('venue-story', pickLang(venue, 'story'));
    set('venue-address', pickLang(venue, 'address'));
    set('venue-hours', venue.hours || '');
    set('venue-phone', venue.phone || data.info?.phone || '');

    const href = telHref(venue.phone || data.info?.phone);
    const phoneLink = document.getElementById('venue-phone-link');
    const reserveBtn = document.getElementById('venue-reserve-btn');
    if (phoneLink) phoneLink.href = href;
    if (reserveBtn) reserveBtn.href = href;

    const fbContainer = document.getElementById('venue-fb-links');
    if (fbContainer) {
      fbContainer.innerHTML = (venue.facebookLinks || [])
        .map(
          (fb) => `
            <a
              href="${escapeHtml(fb.url)}"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-wasabi-primary text-white text-xs sm:text-sm font-bold hover:bg-wasabi-navy transition-colors"
            >
              <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.35 2 1.87 6.48 1.87 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.77v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.75 8.44-4.91 8.44-9.93Z"/></svg>
              <span>${escapeHtml(fb.label)}</span>
            </a>
          `
        )
        .join('');
    }

    const highlightsEl = document.getElementById('venue-highlights');
    if (highlightsEl) {
      highlightsEl.innerHTML = (venue.highlights || [])
        .map(
          (h) => `
            <div class="rounded-[24px] bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/[0.04] dark:border-white/10 flex flex-col">
              <div class="flex items-center justify-between gap-2 mb-3">
                <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">${escapeHtml(pickLang(h, 'title'))}</h3>
                ${h.price ? `<span class="shrink-0 px-2.5 py-0.5 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-[11px] font-bold text-wasabi-primary dark:text-emerald-300">${escapeHtml(h.price)}</span>` : ''}
              </div>
              <p class="text-sm text-slate-600 dark:text-wasabi-dark-muted leading-relaxed">${escapeHtml(pickLang(h, 'desc'))}</p>
            </div>
          `
        )
        .join('');
    }

    document.title = `${pickLang(venue, 'name')} — WASABI Hospitality Hanoi`;
  };
})();
