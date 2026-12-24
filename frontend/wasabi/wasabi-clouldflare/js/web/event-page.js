/**
 * Dedicated Events Page Controller (js/web/event-page.js)
 *
 * Renders the full searchable, venue-filterable Events & Announcements list
 * paired with a live Detail Panel, multi-photo slider, fullscreen zoom with info,
 * and direct shareable URL links (`event.html#<event-id>`).
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  let activeVenueFilter = 'all';
  let searchQuery = '';
  let activeEventId = '';
  let activeSlideIdx = 0;
  let searchBound = false;

  function t(key, fallback) {
    if (window.WasabiI18n && typeof window.WasabiI18n.t === 'function') {
      const val = window.WasabiI18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function parseEventIdFromUrl() {
    const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
    if (rawHash) {
      const clean = rawHash.replace(/^event\//i, '').replace(/^news\//i, '');
      if (clean && clean.toLowerCase() !== 'all') return decodeURIComponent(clean);
    }
    const queryId = new URLSearchParams(window.location.search).get('id');
    return queryId ? queryId.trim() : '';
  }

  function buildEventShareUrl(eventId) {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#${encodeURIComponent(eventId)}`;
  }

  function getVenueLabel(venueId, venues) {
    const { pickLang } = window.WasabiWebUtils;
    if (!venueId || venueId === 'all') return t('news_filter_all', 'Tất cả');
    const found = (venues || []).find((v) => v.id === venueId);
    return found ? pickLang(found, 'name') : venueId;
  }

  window.WasabiSections.renderEventPage = function renderEventPage(data, opts = {}) {
    const listEl = document.getElementById('event-page-list');
    const filtersEl = document.getElementById('event-venue-filters');
    if (!listEl) return;

    const { escapeHtml, pickLang, telHref, sortNewsTimeline, getEventPhotos, openFullscreenLightbox } =
      window.WasabiWebUtils;
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const sorted = sortNewsTimeline(data.news || []);

    // Sync requested event ID from URL hash/query if present
    const urlId = parseEventIdFromUrl();
    if (urlId && sorted.some((n) => n.id === urlId)) {
      if (activeEventId !== urlId) {
        activeEventId = urlId;
        activeSlideIdx = 0;
      }
      // If active filter hides the target event from a direct link, reset to 'all'
      const targetObj = sorted.find((n) => n.id === urlId);
      if (
        opts.fromUrl &&
        targetObj &&
        activeVenueFilter !== 'all' &&
        targetObj.venueId !== activeVenueFilter
      ) {
        activeVenueFilter = 'all';
      }
    }

    // Bind search box once
    const searchInput = document.getElementById('event-search-input');
    if (searchInput && !searchBound) {
      searchBound = true;
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value || '';
        window.WasabiSections.renderEventPage(data);
      });
    }

    // Filter by venue + search query
    const q = searchQuery.trim().toLowerCase();
    const filtered = sorted.filter((item) => {
      if (activeVenueFilter !== 'all' && item.venueId !== activeVenueFilter) return false;
      if (!q) return true;
      const hay = [
        item.date,
        item.titleVi,
        item.titleEn,
        item.titleJa,
        item.bodyVi,
        item.bodyEn,
        item.bodyJa,
        getVenueLabel(item.venueId, venues)
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    // Ensure valid selected event
    let activeIdx = filtered.findIndex((n) => n.id === activeEventId);
    if (activeIdx < 0 && filtered.length) {
      activeIdx = 0;
      activeEventId = filtered[0].id;
      activeSlideIdx = 0;
    }

    // Render sticky store filter tabs
    if (filtersEl) {
      const allLabel = t('news_filter_all', 'Tất cả');
      const filterOpts = [{ id: 'all', label: allLabel }].concat(
        venues.map((v) => ({ id: v.id, label: pickLang(v, 'name') }))
      );
      filtersEl.innerHTML = filterOpts
        .map((opt) => {
          const act = opt.id === activeVenueFilter;
          const cls = act
            ? 'bg-wasabi-primary text-white shadow-sm'
            : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text hover:text-wasabi-primary border border-black/10 dark:border-white/10';
          return `<button type="button" data-ev-filter="${escapeHtml(opt.id)}" class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${cls}">${escapeHtml(opt.label)}</button>`;
        })
        .join('');

      filtersEl.querySelectorAll('[data-ev-filter]').forEach((btn) => {
        btn.onclick = () => {
          activeVenueFilter = btn.getAttribute('data-ev-filter') || 'all';
          activeSlideIdx = 0;
          window.WasabiSections.renderEventPage(data);
        };
      });
    }

    // Update counts
    const countBadge = document.getElementById('event-count-badge');
    if (countBadge) countBadge.textContent = `${filtered.length} sự kiện`;
    const listMeta = document.getElementById('event-list-meta');
    if (listMeta) {
      listMeta.textContent =
        activeVenueFilter === 'all'
          ? t('news_filter_all', 'Tất cả')
          : getVenueLabel(activeVenueFilter, venues);
    }

    // Render Left Event List
    if (!filtered.length) {
      listEl.innerHTML = `<li class="text-sm text-slate-500 dark:text-wasabi-dark-muted py-6">Chưa có sự kiện phù hợp.</li>`;
    } else {
      listEl.innerHTML = filtered
        .map((item) => {
          const isAct = item.id === activeEventId;
          const title = escapeHtml(pickLang(item, 'title'));
          const body = escapeHtml(pickLang(item, 'body'));
          const date = escapeHtml(item.date || '');
          const vLabel = escapeHtml(getVenueLabel(item.venueId, venues));
          const typeBadge = item.type === 'event' ? 'EVENT' : 'NEWS';
          const photos = getEventPhotos(item);
          const cover = photos[0]?.url || '';
          const href = `#${encodeURIComponent(item.id)}`;
          return `
            <li class="relative">
              <span class="absolute -left-[27px] top-4 w-3.5 h-3.5 rounded-full transition-colors ${isAct ? 'bg-wasabi-primary ring-4 ring-wasabi-primary/25 scale-110' : 'bg-wasabi-primary/45 ring-4 ring-white dark:ring-wasabi-dark-card'}"></span>
              <a
                href="${href}"
                data-select-event="${escapeHtml(item.id)}"
                class="block w-full text-left rounded-2xl p-3.5 sm:p-4 border transition-all ${
                  isAct
                    ? 'bg-wasabi-cream/90 dark:bg-wasabi-dark-surface border-wasabi-primary ring-1 ring-wasabi-primary/40 shadow-sm'
                    : 'bg-white dark:bg-wasabi-dark-card border-black/[0.06] dark:border-white/10 hover:border-wasabi-primary/40'
                }"
              >
                <div class="flex flex-wrap items-center gap-1.5 mb-2">
                  <span class="font-mono text-[11px] font-bold text-wasabi-navy dark:text-wasabi-dark-muted">${date}</span>
                  <span class="px-2 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[10px] font-extrabold uppercase">${typeBadge}</span>
                  <span class="px-2 py-0.5 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-bg text-[10px] font-bold text-slate-600 dark:text-wasabi-dark-muted">${vLabel}</span>
                  ${photos.length > 1 ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">${photos.length} ảnh</span>` : ''}
                </div>
                <div class="flex items-start gap-3">
                  ${cover ? `<img src="${escapeHtml(cover)}" alt="${title}" class="w-16 h-12 sm:w-20 sm:h-14 rounded-xl object-cover shrink-0 bg-wasabi-ink" />` : ''}
                  <div class="min-w-0 flex-1">
                    <h3 class="text-sm font-extrabold leading-snug ${isAct ? 'text-wasabi-primary dark:text-emerald-300' : 'text-wasabi-navy dark:text-white'}">${title}</h3>
                    <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted line-clamp-2 mt-1">${body}</p>
                  </div>
                </div>
              </a>
            </li>
          `;
        })
        .join('');

      listEl.querySelectorAll('[data-select-event]').forEach((link) => {
        link.onclick = (e) => {
          e.preventDefault();
          const nextId = link.getAttribute('data-select-event');
          if (!nextId) return;
          activeEventId = nextId;
          activeSlideIdx = 0;
          const nextHash = `#${encodeURIComponent(nextId)}`;
          if (window.location.hash !== nextHash) {
            history.pushState(null, '', nextHash);
          }
          window.WasabiSections.renderEventPage(data);
          if (window.innerWidth < 1024) {
            document.getElementById('event-detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        };
      });
    }

    // Render Right Event Detail Panel
    const emptyEl = document.getElementById('event-detail-empty');
    const contentEl = document.getElementById('event-detail-content');
    const current = activeIdx >= 0 ? filtered[activeIdx] : null;

    if (!current) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (contentEl) contentEl.classList.add('hidden');
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    if (contentEl) contentEl.classList.remove('hidden');

    const title = pickLang(current, 'title');
    const body = pickLang(current, 'body');
    const typeLabel =
      current.type === 'event' ? t('modal_type_event', 'Sự kiện') : t('modal_type_news', 'Thông báo');
    const venueObj = venues.find((v) => v.id === current.venueId) || null;
    const venueLabel = getVenueLabel(current.venueId, venues);
    const shareUrl = buildEventShareUrl(current.id);

    document.title = `${title} — WASABI Hospitality Hanoi`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text || '';
    };

    setText('ev-det-type', typeLabel);
    setText('ev-det-date', current.date || '');
    setText('ev-det-venue-badge', venueLabel);
    setText('ev-det-title', title);
    setText('ev-det-body', body);

    const titleLabelEl = document.getElementById('ev-det-title-label');
    if (titleLabelEl) {
      titleLabelEl.textContent =
        current.type === 'event'
          ? t('modal_label_title_event', 'Tiêu đề sự kiện')
          : t('modal_label_title_news', 'Tiêu đề thông báo');
    }

    const bodyWrap = document.getElementById('ev-det-body-wrap');
    if (bodyWrap) bodyWrap.classList.toggle('hidden', !String(body || '').trim());

    // Direct shareable link display + copy button
    const permalinkEl = document.getElementById('ev-det-permalink');
    if (permalinkEl) {
      permalinkEl.href = `#${encodeURIComponent(current.id)}`;
      permalinkEl.textContent = shareUrl;
    }

    const copyBtn = document.getElementById('ev-det-copy-link');
    const copyLabel = document.getElementById('ev-det-copy-label');
    if (copyBtn && copyLabel) {
      copyLabel.textContent = t('modal_copy_link', 'Sao chép link');
      copyBtn.onclick = async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          copyLabel.textContent = t('modal_copied_link', 'Đã sao chép!');
          setTimeout(() => {
            copyLabel.textContent = t('modal_copy_link', 'Sao chép link');
          }, 2000);
        } catch (_) {}
      };
    }

    // Store link & call button
    const venueLink = document.getElementById('ev-det-venue-link');
    const venueLinkLabel = document.getElementById('ev-det-venue-link-label');
    if (venueLink && venueLinkLabel) {
      if (venueObj) {
        venueLink.href = `./venue.html#${encodeURIComponent(venueObj.id)}`;
        venueLinkLabel.textContent = `${t('modal_view_venue', 'Xem trang cửa hàng')}: ${pickLang(venueObj, 'name')}`;
        venueLink.classList.remove('hidden');
      } else {
        venueLink.classList.add('hidden');
      }
    }

    const callBtn = document.getElementById('ev-det-call-btn');
    if (callBtn) {
      callBtn.href = telHref(venueObj?.phone || data.info?.phone || '0867076680');
    }

    // Prev / Next event navigation
    const prevEventBtn = document.getElementById('ev-det-prev-item');
    const nextEventBtn = document.getElementById('ev-det-next-item');
    if (prevEventBtn) {
      prevEventBtn.disabled = activeIdx <= 0;
      prevEventBtn.onclick = () => {
        if (activeIdx <= 0) return;
        const prevItem = filtered[activeIdx - 1];
        activeEventId = prevItem.id;
        activeSlideIdx = 0;
        history.pushState(null, '', `#${encodeURIComponent(prevItem.id)}`);
        window.WasabiSections.renderEventPage(data);
      };
    }
    if (nextEventBtn) {
      nextEventBtn.disabled = activeIdx >= filtered.length - 1;
      nextEventBtn.onclick = () => {
        if (activeIdx >= filtered.length - 1) return;
        const nextItem = filtered[activeIdx + 1];
        activeEventId = nextItem.id;
        activeSlideIdx = 0;
        history.pushState(null, '', `#${encodeURIComponent(nextItem.id)}`);
        window.WasabiSections.renderEventPage(data);
      };
    }

    // Multi-Photo Slider & Fullscreen Zoom with Rich Metadata
    const photos = getEventPhotos(current);
    const sliderWrap = document.getElementById('ev-det-slider');
    const photoEl = document.getElementById('ev-det-photo');
    const prevBtn = document.getElementById('ev-det-prev');
    const nextBtn = document.getElementById('ev-det-next');
    const counterEl = document.getElementById('ev-det-counter');
    const zoomBtn = document.getElementById('ev-det-zoom');
    const capWrap = document.getElementById('ev-det-caption-wrap');
    const capEl = document.getElementById('ev-det-caption');
    const thumbsEl = document.getElementById('ev-det-thumbs');

    if (!photos.length) {
      if (sliderWrap) sliderWrap.classList.add('hidden');
    } else {
      if (sliderWrap) sliderWrap.classList.remove('hidden');
      if (activeSlideIdx < 0 || activeSlideIdx >= photos.length) activeSlideIdx = 0;

      const syncSlide = () => {
        const curPhoto = photos[activeSlideIdx];
        if (photoEl) {
          photoEl.src = curPhoto.url;
          photoEl.alt = curPhoto.caption || title;
        }
        if (capWrap && capEl) {
          capEl.textContent = curPhoto.caption || '';
          capWrap.classList.toggle('hidden', !curPhoto.caption);
        }
        const multi = photos.length > 1;
        if (prevBtn) prevBtn.classList.toggle('hidden', !multi);
        if (nextBtn) nextBtn.classList.toggle('hidden', !multi);
        if (counterEl) {
          counterEl.textContent = `${activeSlideIdx + 1} / ${photos.length}`;
          counterEl.classList.toggle('hidden', !multi);
        }
        if (thumbsEl) {
          thumbsEl.classList.toggle('hidden', !multi);
          if (multi) {
            thumbsEl.innerHTML = photos
              .map(
                (p, i) => `
                  <button type="button" data-ev-thumb="${i}" class="shrink-0 w-16 h-11 rounded-lg overflow-hidden border-2 transition-all ${
                    i === activeSlideIdx
                      ? 'border-wasabi-primary scale-105'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }">
                    <img src="${escapeHtml(p.url)}" alt="" class="w-full h-full object-cover" />
                  </button>
                `
              )
              .join('');
            thumbsEl.querySelectorAll('[data-ev-thumb]').forEach((b) => {
              b.onclick = () => {
                activeSlideIdx = Number(b.getAttribute('data-ev-thumb')) || 0;
                syncSlide();
              };
            });
          }
        }
      };

      const openZoom = () => {
        const enriched = photos.map((p) => ({
          url: p.url,
          caption: p.caption || '',
          title,
          subtitle: current.date || '',
          category: typeLabel,
          venueName: venueLabel,
          description: body
        }));
        openFullscreenLightbox(enriched, activeSlideIdx, {
          heading: title,
          onChange: (nextIdx) => {
            activeSlideIdx = nextIdx;
            syncSlide();
          }
        });
      };

      if (photoEl) photoEl.onclick = openZoom;
      if (zoomBtn) zoomBtn.onclick = openZoom;
      if (prevBtn) {
        prevBtn.onclick = () => {
          activeSlideIdx = (activeSlideIdx - 1 + photos.length) % photos.length;
          syncSlide();
        };
      }
      if (nextBtn) {
        nextBtn.onclick = () => {
          activeSlideIdx = (activeSlideIdx + 1) % photos.length;
          syncSlide();
        };
      }

      syncSlide();
    }
  };
})();
