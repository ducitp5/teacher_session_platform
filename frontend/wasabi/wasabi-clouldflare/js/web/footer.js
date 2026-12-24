/**
 * Footer Controller (js/web/footer.js)
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  window.WasabiSections.renderFooter = function renderFooter(data) {
    const info = data.info || {};
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const { escapeHtml, pickLang, telHref } = window.WasabiWebUtils;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || '';
    };

    set('footer-brand-name', info.brandName || 'WASABI');
    set('footer-brand-sub', info.brandSub || 'HOSPITALITY HANOI');
    set('footer-tagline', pickLang(info, 'tagline'));
    set('footer-address', pickLang(info, 'areaAddress'));
    set('footer-phone', info.phone || '');
    set('footer-legal', pickLang(info, 'legalNote'));
    set('footer-year', String(new Date().getFullYear()));

    const hoursEl = document.getElementById('footer-hours');
    if (hoursEl) {
      const rawHours = String(pickLang(info, 'hoursSummary') || '').trim();
      let lines = rawHours
        ? rawHours
            .split(/\r?\n|\s*\/\s*/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      if (!lines.length && venues.length) {
        lines = venues
          .map((v) => {
            const name = pickLang(v, 'name');
            return v.hours ? `${name}: ${v.hours}` : '';
          })
          .filter(Boolean);
      }
      hoursEl.innerHTML = lines
        .map((line) => {
          const idx = line.indexOf(':');
          if (idx > 0 && idx < line.length - 1) {
            const label = escapeHtml(line.slice(0, idx).trim());
            const time = escapeHtml(line.slice(idx + 1).trim());
            return `<div class="leading-snug"><span class="font-bold text-wasabi-navy dark:text-white">${label}:</span> <span>${time}</span></div>`;
          }
          return `<div class="leading-snug">${escapeHtml(line)}</div>`;
        })
        .join('');
    }

    const phoneLink = document.getElementById('footer-phone-link');
    if (phoneLink) phoneLink.href = telHref(info.phone);

    const venuesList = document.getElementById('footer-venues-list');
    if (venuesList) {
      venuesList.innerHTML = venues
        .map((v) => {
          const name = escapeHtml(pickLang(v, 'name'));
          const addr = escapeHtml(pickLang(v, 'address'));
          return `
            <li>
              <a href="./venue.html#${encodeURIComponent(v.id)}" class="font-bold text-wasabi-navy dark:text-white hover:text-wasabi-primary transition-colors block">
                ${name}
              </a>
              <span class="text-xs text-slate-500 dark:text-wasabi-dark-muted block mt-0.5">${addr}</span>
            </li>
          `;
        })
        .join('');
    }

    const socialContainer = document.getElementById('footer-social-links');
    if (socialContainer) {
      const allFb = [];
      venues.forEach((v) => {
        (v.facebookLinks || []).forEach((fb) => {
          allFb.push({ label: fb.label || pickLang(v, 'name'), url: fb.url });
        });
      });

      const fbHtml = allFb
        .map(
          (fb) => `
            <a
              href="${escapeHtml(fb.url)}"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-wasabi-primary text-white text-xs sm:text-sm font-bold hover:bg-wasabi-navy transition-colors shadow-sm"
            >
              <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.35 2 1.87 6.48 1.87 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.77v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.75 8.44-4.91 8.44-9.93Z"/></svg>
              <span>${escapeHtml(fb.label)}</span>
            </a>
          `
        )
        .join('');

      socialContainer.innerHTML = fbHtml;
    }
  };
})();
