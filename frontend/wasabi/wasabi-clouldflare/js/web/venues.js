/**
 * 3 Venues Portrait Showcase Controller (js/web/venues.js)
 *
 * Renders Sushi, Echo Wine Bar, and Hibiki Karaoke with thick white portrait frames,
 * overlapping Agrie-style "Xem thêm →" pill buttons, and direct Facebook links.
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  window.WasabiSections.renderVenues = function renderVenues(data) {
    const gridEl = document.getElementById('venues-grid');
    if (!gridEl) return;

    const { escapeHtml, pickLang } = window.WasabiWebUtils;
    const moreLabel = window.WasabiI18n ? window.WasabiI18n.t('venues_more') : 'Xem thêm';
    const venues = Array.isArray(data.venues) ? data.venues : [];

    gridEl.innerHTML = venues
      .map((venue) => {
        const name = escapeHtml(pickLang(venue, 'name'));
        const category = escapeHtml(pickLang(venue, 'category'));
        const shortDesc = escapeHtml(pickLang(venue, 'shortDesc'));
        const photo = escapeHtml(venue.photo || './img/hero-wasabi.jpg');
        const detailHref = `./venue.html#${encodeURIComponent(venue.id)}`;
        const fbLinks = Array.isArray(venue.facebookLinks) ? venue.facebookLinks : [];

        const fbHtml = fbLinks
          .map(
            (fb, idx) => `
              <a
                href="${escapeHtml(fb.url)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 text-xs font-bold text-wasabi-navy dark:text-wasabi-dark-text hover:bg-wasabi-primary hover:text-white hover:border-wasabi-primary transition-colors"
              >
                <svg class="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.35 2 1.87 6.48 1.87 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.77v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.75 8.44-4.91 8.44-9.93Z"/></svg>
                <span>Facebook${fbLinks.length > 1 ? ` #${idx + 1}` : ''}</span>
              </a>
            `
          )
          .join('');

        const lineHtml = venue.lineUrl
          ? `
              <a
                href="${escapeHtml(venue.lineUrl)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#06C755] text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                <span>LINE</span>
              </a>
            `
          : '';

        const mapQuery = String(venue.mapCoords || '').trim() || pickLang(venue, 'address');
        const mapHref = String(venue.mapUrl || '').trim() || (mapQuery ? `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}` : '');
        const mapHtml = mapHref
          ? `
              <a
                href="${escapeHtml(mapHref)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 text-xs font-bold text-wasabi-primary dark:text-emerald-300 hover:bg-wasabi-primary hover:text-white transition-colors"
              >
                <span class="material-symbols-outlined text-[14px]">location_on</span>
                <span>Maps</span>
              </a>
            `
          : '';

        const phoneHtml = venue.phone
          ? `
              <a
                href="${escapeHtml(window.WasabiWebUtils.telHref(venue.phone))}"
                class="inline-flex items-center gap-1 text-xs font-extrabold text-wasabi-primary dark:text-emerald-300 hover:underline mt-2"
              >
                <span class="material-symbols-outlined text-[15px]">call</span>
                <span>${escapeHtml(venue.phone)}</span>
              </a>
            `
          : '';

        return `
          <article class="flex flex-col items-center text-center group">
            <!-- Framed Vertical Portrait with Overlapping Pill Button (Agrie Doctor Card style) -->
            <div class="relative w-full max-w-[330px] mb-10">
              <a href="${detailHref}" class="block rounded-[28px] bg-white dark:bg-wasabi-dark-card p-3 shadow-soft border border-black/[0.04] dark:border-white/10 overflow-hidden">
                <div class="rounded-[20px] overflow-hidden aspect-[3/4] bg-wasabi-ink">
                  <img
                    src="${photo}"
                    alt="${name}"
                    loading="lazy"
                    class="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>
              </a>

              <!-- Overlapping Signature Pill Button -->
              <a
                href="${detailHref}"
                class="wasabi-pill-btn absolute left-1/2 -translate-x-1/2 -bottom-6 z-10 min-w-[205px]"
              >
                <span>${escapeHtml(moreLabel)}</span>
                <span class="pill-arrow material-symbols-outlined text-lg">arrow_forward</span>
              </a>
            </div>

            <!-- Venue Name, Category, Phone & Social/Map Badges Underneath -->
            <span class="text-xs font-bold uppercase tracking-[0.14em] text-wasabi-primary dark:text-emerald-300 mt-2">
              ${category}
            </span>
            <h3 class="text-xl font-extrabold text-wasabi-navy dark:text-white mt-1">
              <a href="${detailHref}" class="hover:text-wasabi-primary transition-colors">${name}</a>
            </h3>
            ${phoneHtml}
            <p class="text-sm text-slate-600 dark:text-wasabi-dark-muted leading-relaxed mt-2 max-w-[310px]">
              ${shortDesc}
            </p>
            <div class="flex flex-wrap items-center justify-center gap-2 mt-4">
              ${fbHtml}${lineHtml}${mapHtml}
            </div>
          </article>
        `;
      })
      .join('');
  };
})();
