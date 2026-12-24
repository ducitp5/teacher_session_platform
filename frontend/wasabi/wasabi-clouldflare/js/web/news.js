/**
 * Announcements & Global Timeline Section Controller (js/web/news.js)
 *
 * - Default (`#news` or no hash): compact scrollable timeline (`max-h-[420px] overflow-y-auto`).
 * - Clicking "Xem tất cả" navigates to `#news/all`: expands FULL timeline (no height cap)
 *   and is directly shareable via URL.
 * - Clicking "Thu gọn" returns to `#news`.
 * - Clicking any card opens the Detail Modal and updates `#news/<id>`.
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};
  let activeVenueFilter = 'all';
  let lastData = null;
  let lastOpenedNewsHash = '';

  function isFullNewsHash() {
    return /^#news\/all$/i.test(window.location.hash || '');
  }

  let timelineMode = isFullNewsHash();

  function openNewsDetailWithHash(item, data) {
    if (!item) return;
    window.WasabiWebUtils.openNewsModal(item, data, {
      shareHash: `news/${encodeURIComponent(item.id)}`,
      closeHash: timelineMode ? 'news/all' : 'news'
    });
  }

  function tryOpenNewsFromHash(data) {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const match = raw.match(/^news\/(.+)$/);
    if (!match || match[1].toLowerCase() === 'all') {
      lastOpenedNewsHash = '';
      return;
    }
    if (lastOpenedNewsHash === raw) return;
    const targetId = decodeURIComponent(match[1]);
    const found = (data?.news || []).find((n) => n.id === targetId);
    if (found) {
      lastOpenedNewsHash = raw;
      openNewsDetailWithHash(found, data);
    }
  }

  function getVenueLabel(venueId, venues) {
    const { pickLang } = window.WasabiWebUtils;
    if (!venueId || venueId === 'all') {
      return window.WasabiI18n ? window.WasabiI18n.t('news_filter_all') : 'Tất cả';
    }
    const found = (venues || []).find((v) => v.id === venueId);
    return found ? pickLang(found, 'name') : venueId;
  }

  window.WasabiSections.renderNews = function renderNews(data) {
    lastData = data;
    const listEl = document.getElementById('news-list');
    const scrollBox = document.getElementById('news-scroll-box');
    const filtersEl = document.getElementById('news-venue-filters');
    if (!listEl) return;

    const { escapeHtml, pickLang, sortNewsTimeline, getEventPhotos } = window.WasabiWebUtils;
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const sorted = sortNewsTimeline(data.news || []);
    const filtered =
      activeVenueFilter === 'all'
        ? sorted
        : sorted.filter((n) => n.venueId === activeVenueFilter);

    const visibleItems = filtered;

    // Venue filter pills
    if (filtersEl) {
      const allLabel = window.WasabiI18n ? window.WasabiI18n.t('news_filter_all') : 'Tất cả';
      const filterOpts = [{ id: 'all', label: allLabel }].concat(
        venues.map((v) => ({ id: v.id, label: pickLang(v, 'name') }))
      );
      filtersEl.innerHTML = filterOpts
        .map((opt) => {
          const act = opt.id === activeVenueFilter;
          const cls = act
            ? 'bg-wasabi-primary text-white'
            : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text hover:text-wasabi-primary border border-black/10 dark:border-white/10';
          return `<button type="button" data-news-filter="${escapeHtml(opt.id)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${cls}">${escapeHtml(opt.label)}</button>`;
        })
        .join('');

      filtersEl.querySelectorAll('[data-news-filter]').forEach((btn) => {
        btn.onclick = () => {
          activeVenueFilter = btn.getAttribute('data-news-filter') || 'all';
          window.WasabiSections.renderNews(data);
        };
      });
    }

    // `#news/all`: full unclipped list | default: compact scrollable div
    if (scrollBox) {
      scrollBox.className = timelineMode
        ? 'wasabi-scrollbar pl-2 pr-1 overflow-visible'
        : 'wasabi-scrollbar pl-2 pr-2 max-h-[420px] overflow-y-auto';
    }

    listEl.className = 'relative border-l-2 border-wasabi-primary/25 dark:border-emerald-400/25 pl-6 space-y-5 my-2';
    listEl.innerHTML = visibleItems
      .map((item) => {
        const title = escapeHtml(pickLang(item, 'title'));
        const body = escapeHtml(pickLang(item, 'body'));
        const date = escapeHtml(item.date || '');
        const vLabel = escapeHtml(getVenueLabel(item.venueId, venues));
        const typeBadge = item.type === 'event' ? 'EVENT' : 'NEWS';
        const photos = getEventPhotos(item);
        const cover = photos[0]?.url || '';
        return `
          <li class="relative">
            <span class="absolute -left-[31px] top-2 w-3.5 h-3.5 rounded-full bg-wasabi-primary ring-4 ring-wasabi-cream dark:ring-wasabi-dark-surface"></span>
            <button
              type="button"
              data-news-id="${escapeHtml(item.id)}"
              class="w-full text-left rounded-2xl bg-white dark:bg-wasabi-dark-card p-4 sm:p-5 shadow-sm border border-black/[0.04] dark:border-white/10 hover:border-wasabi-primary/40 transition-colors group"
            >
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="font-mono text-xs font-bold text-wasabi-navy dark:text-wasabi-dark-muted">${date}</span>
                <span class="px-2 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[10px] font-extrabold tracking-wider">${typeBadge}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-[11px] font-bold text-slate-600 dark:text-wasabi-dark-muted">${vLabel}</span>
                ${photos.length > 1 ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-bold">${photos.length} ảnh</span>` : ''}
              </div>
              <div class="flex items-start gap-4">
                ${cover ? `<img src="${escapeHtml(cover)}" alt="${title}" class="hidden sm:block w-24 h-16 rounded-xl object-cover shrink-0" />` : ''}
                <div class="min-w-0 flex-1">
                  <h3 class="text-sm sm:text-base font-extrabold text-wasabi-primary dark:text-emerald-300 group-hover:underline leading-snug">${title}</h3>
                  <p class="text-xs sm:text-sm text-slate-600 dark:text-wasabi-dark-muted line-clamp-2 mt-1">${body}</p>
                </div>
              </div>
            </button>
          </li>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-news-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-news-id');
        const found = sorted.find((n) => n.id === id);
        if (found) openNewsDetailWithHash(found, data);
      });
    });

    tryOpenNewsFromHash(data);

    const toggleBtn = document.getElementById('news-toggle-all-btn');
    if (toggleBtn) {
      toggleBtn.setAttribute('href', timelineMode ? '#news' : '#news/all');
      const labelSpan = toggleBtn.querySelector('span[data-i18n]');
      if (labelSpan && window.WasabiI18n) {
        labelSpan.textContent = timelineMode
          ? window.WasabiI18n.t('news_timeline_collapse')
          : window.WasabiI18n.t('news_more');
      }
      toggleBtn.onclick = (e) => {
        e.preventDefault();
        timelineMode = !timelineMode;
        const nextHash = timelineMode ? '#news/all' : '#news';
        if (window.location.hash !== nextHash) {
          window.location.hash = nextHash;
        }
        window.WasabiSections.renderNews(data);
      };
    }
  };

  window.addEventListener('hashchange', () => {
    if (!lastData) return;
    const nextFull = isFullNewsHash();
    if (nextFull !== timelineMode) {
      timelineMode = nextFull;
      window.WasabiSections.renderNews(lastData);
    } else if (/^#news\//.test(window.location.hash || '')) {
      tryOpenNewsFromHash(lastData);
    }
  });
})();
