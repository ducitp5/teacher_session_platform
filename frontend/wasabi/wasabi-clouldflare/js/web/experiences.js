/**
 * Experiences 3-Column Store-Grouped Controller (js/web/experiences.js)
 *
 * Arranges services into 3 columns corresponding to the 3 stores
 * (Sushi Restaurant | Echo Wine Bar | Hibiki Karaoke Girl Bar), displaying
 * optional price pills and opening the photo-slide detail modal on click.
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};
  let lastData = null;
  let lastOpenedExpHash = '';

  const BASE_FRAME_HEIGHT = 380;
  const STEP_FRAME_HEIGHT = 340;
  const MAX_FRAME_HEIGHT = 1060;
  let currentFrameHeight = BASE_FRAME_HEIGHT;

  function syncFrameScrollUi() {
    const scrollBox = document.getElementById('experiences-scroll-box');
    const controls = document.getElementById('experiences-controls');
    const expandBtn = document.getElementById('experiences-expand-btn');
    const collapseBtn = document.getElementById('experiences-collapse-btn');
    const fadeEl = document.getElementById('experiences-scroll-fade');
    if (!scrollBox) return;

    scrollBox.style.maxHeight = `${currentFrameHeight}px`;

    const hasOverflow = scrollBox.scrollHeight > scrollBox.clientHeight + 6;
    const atBottom = scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 8;
    const canExpandMore =
      scrollBox.scrollHeight > currentFrameHeight + 8 && currentFrameHeight < MAX_FRAME_HEIGHT;
    const isExpanded = currentFrameHeight > BASE_FRAME_HEIGHT;

    if (fadeEl) {
      fadeEl.classList.toggle('opacity-0', !hasOverflow || atBottom);
    }

    if (controls) {
      const showControls = canExpandMore || isExpanded;
      controls.classList.toggle('hidden', !showControls);
      controls.classList.toggle('flex', showControls);
    }

    if (expandBtn) {
      expandBtn.classList.toggle('hidden', !canExpandMore);
      expandBtn.classList.toggle('inline-flex', canExpandMore);
    }

    if (collapseBtn) {
      collapseBtn.classList.toggle('hidden', !isExpanded);
      collapseBtn.classList.toggle('inline-flex', isExpanded);
    }
  }

  function bindFrameControls() {
    const scrollBox = document.getElementById('experiences-scroll-box');
    const expandBtn = document.getElementById('experiences-expand-btn');
    const collapseBtn = document.getElementById('experiences-collapse-btn');
    if (!scrollBox || scrollBox.dataset.bound === '1') return;
    scrollBox.dataset.bound = '1';

    scrollBox.addEventListener('scroll', syncFrameScrollUi, { passive: true });

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        currentFrameHeight = Math.min(MAX_FRAME_HEIGHT, currentFrameHeight + STEP_FRAME_HEIGHT);
        syncFrameScrollUi();
        setTimeout(syncFrameScrollUi, 320);
      });
    }

    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        currentFrameHeight = BASE_FRAME_HEIGHT;
        scrollBox.scrollTo({ top: 0, behavior: 'smooth' });
        syncFrameScrollUi();
        setTimeout(syncFrameScrollUi, 320);
      });
    }

    window.addEventListener('resize', syncFrameScrollUi, { passive: true });
  }

  function openServiceDetail(found, data) {
    if (!found || !data) return;
    const { getEventPhotos, openNewsModal } = window.WasabiWebUtils;
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const venue = venues.find((v) => v.id === found.venueId);
    const ownPhotos = getEventPhotos(found);
    const photos = ownPhotos.length
      ? ownPhotos
      : venue?.photo
        ? [{ url: venue.photo, caption: '' }]
        : [];
    openNewsModal(
      {
        type: 'service',
        price: found.price || '',
        venueId: found.venueId,
        titleVi: found.titleVi,
        titleEn: found.titleEn,
        titleJa: found.titleJa,
        noteVi: found.noteVi || '',
        noteEn: found.noteEn || '',
        noteJa: found.noteJa || '',
        bodyVi: found.descVi || venue?.shortDescVi || '',
        bodyEn: found.descEn || venue?.shortDescEn || '',
        bodyJa: found.descJa || venue?.shortDescJa || '',
        photos
      },
      data,
      {
        shareHash: `experiences/${encodeURIComponent(found.id)}`,
        closeHash: 'experiences'
      }
    );
  }

  function tryOpenFromHash(data) {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const match = raw.match(/^experiences\/(.+)$/);
    if (!match) {
      lastOpenedExpHash = '';
      return;
    }
    if (lastOpenedExpHash === raw) return;
    const targetId = decodeURIComponent(match[1]);
    const found = (data?.experiences || []).find((e) => e.id === targetId);
    if (found) {
      lastOpenedExpHash = raw;
      openServiceDetail(found, data);
    }
  }

  window.WasabiSections.renderExperiences = function renderExperiences(data) {
    lastData = data;
    const gridEl = document.getElementById('experiences-grid');
    if (!gridEl) return;

    const { escapeHtml, pickLang, getEventPhotos, openNewsModal } = window.WasabiWebUtils;
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const items = Array.isArray(data.experiences) ? data.experiences : [];

    gridEl.innerHTML = venues
      .map((venue) => {
        const venueName = escapeHtml(pickLang(venue, 'name'));
        const venueCat = escapeHtml(pickLang(venue, 'category'));
        const venueHref = `./venue.html#${encodeURIComponent(venue.id)}`;
        const storeServices = items.filter((exp) => exp.venueId === venue.id);

        const circlesHtml = storeServices
          .map((exp) => {
            const title = escapeHtml(pickLang(exp, 'title'));
            const note = escapeHtml(pickLang(exp, 'note'));
            const price = escapeHtml(window.WasabiWebUtils.formatPriceDisplay(exp.price));
            const icon = escapeHtml(exp.icon || 'restaurant');
            const photos = getEventPhotos(exp);

            return `
              <button type="button" data-exp-id="${escapeHtml(exp.id)}" class="wasabi-exp-circle flex flex-col items-center justify-center text-center p-6 group cursor-pointer">
                <span class="w-14 h-14 rounded-2xl bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200">
                  <span class="material-symbols-outlined text-[32px]">${icon}</span>
                </span>
                <h4 class="text-[15px] font-extrabold text-wasabi-navy dark:text-white leading-snug max-w-[168px]">
                  ${title}
                </h4>
                ${price ? `<span class="mt-1.5 px-2.5 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[11px] font-extrabold">${price}</span>` : ''}
                ${note ? `<span class="text-xs text-slate-500 dark:text-wasabi-dark-muted mt-1">${note}</span>` : ''}
                ${photos.length ? `<span class="text-[10px] font-bold text-wasabi-primary/80 dark:text-emerald-300/80 mt-1">${photos.length} ảnh</span>` : ''}
              </button>
            `;
          })
          .join('');

        return `
          <div class="flex flex-col items-center text-center">
            <!-- Sticky Store Column Header inside Scrollable Frame -->
            <div class="sticky top-0 z-10 w-full py-2.5 mb-4 bg-wasabi-cream/95 dark:bg-wasabi-dark-surface/95 backdrop-blur-sm border-b border-black/[0.06] dark:border-white/[0.08]">
              <a href="${venueHref}" class="group inline-flex flex-col items-center">
                <span class="px-4 py-1.5 rounded-full bg-white dark:bg-wasabi-dark-card border border-wasabi-primary/20 text-xs font-extrabold uppercase tracking-[0.14em] text-wasabi-primary dark:text-emerald-300 group-hover:bg-wasabi-primary group-hover:text-white transition-colors">
                  ${venueName}
                </span>
                <span class="text-[11px] text-slate-500 dark:text-wasabi-dark-muted mt-1">${venueCat}</span>
              </a>
            </div>

            <!-- Store Service Circles -->
            <div class="flex flex-col items-center gap-6 w-full pb-2">
              ${circlesHtml}
            </div>
          </div>
        `;
      })
      .join('');

    gridEl.querySelectorAll('[data-exp-id]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-exp-id');
        const found = items.find((e) => e.id === id);
        if (found) openServiceDetail(found, data);
      };
    });

    bindFrameControls();
    requestAnimationFrame(syncFrameScrollUi);
    tryOpenFromHash(data);
  };

  window.addEventListener('hashchange', () => {
    if (lastData) tryOpenFromHash(lastData);
  });
})();
