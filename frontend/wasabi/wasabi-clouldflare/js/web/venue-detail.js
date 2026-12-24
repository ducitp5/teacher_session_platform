/**
 * Venue Detail Page Controller (js/web/venue-detail.js)
 *
 * Renders per-venue story, menu (with category tabs & photos), photo gallery,
 * and per-venue announcements/events timeline.
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};
  const MENU_VIEW_KEY = 'wasabi_menu_view';
  let activeMenuCategory = 'all';
  let activeMenuView = 'grid';
  let selectedMenuIdx = 0;
  try {
    const savedView = localStorage.getItem(MENU_VIEW_KEY);
    if (savedView === 'list' || savedView === 'grid') activeMenuView = savedView;
  } catch (_) {}
  let lastVenueId = '';
  let lastOpenedVenueHash = '';
  let menuKeydownBound = false;

  function resolveVenueId(venues) {
    const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
    const rawFirst = rawHash.split('/')[0].toLowerCase();
    const queryId = new URLSearchParams(window.location.search).get('venue')?.trim().toLowerCase();
    const rawCandidate = rawFirst || queryId || 'anko';
    const candidate = rawCandidate === 'sushi' ? 'anko' : rawCandidate;
    const match = venues.find((v) => v.id === candidate);
    return match ? match.id : (venues[0]?.id || 'anko');
  }

  window.WasabiSections.renderVenueDetail = function renderVenueDetail(data) {
    const venues = Array.isArray(data.venues) ? data.venues : [];
    if (!venues.length) return;

    const { escapeHtml, pickLang, telHref, sortNewsTimeline, openNewsModal } = window.WasabiWebUtils;
    const activeId = resolveVenueId(venues);
    if (activeId !== lastVenueId) {
      activeMenuCategory = 'all';
      selectedMenuIdx = 0;
      lastVenueId = activeId;
    }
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
      photoEl.classList.add('cursor-zoom-in');
      photoEl.onclick = () => {
        const allPhotos = window.WasabiWebUtils.getEventPhotos({
          photo: venue.photo || './img/hero-wasabi.jpg',
          photos: venue.photos
        }).map((p) => ({
          url: p.url,
          caption: p.caption || '',
          title: pickLang(venue, 'name'),
          category: pickLang(venue, 'category'),
          venueName: pickLang(venue, 'address'),
          description: pickLang(venue, 'shortDesc')
        }));
        window.WasabiWebUtils.openFullscreenLightbox(allPhotos, 0, {
          heading: pickLang(venue, 'name')
        });
      };
    }

    set('venue-category', pickLang(venue, 'category'));
    set('venue-name', pickLang(venue, 'name'));
    set('venue-short-desc', pickLang(venue, 'shortDesc'));
    set('venue-story', pickLang(venue, 'story'));
    const venueAddrText = pickLang(venue, 'address');
    set('venue-address', venueAddrText);
    set('venue-hours', venue.hours || '');
    set('venue-phone', venue.phone || data.info?.phone || '');

    const mapQuery = String(venue.mapCoords || '').trim() || venueAddrText || pickLang(venue, 'name');
    const mapHref = String(venue.mapUrl || '').trim() || `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}`;
    const mapLink = document.getElementById('venue-map-link');
    if (mapLink) mapLink.href = mapHref;

    const mapIframe = document.getElementById('venue-map-iframe');
    const mapWrap = document.getElementById('venue-map-wrap');
    if (mapIframe && mapWrap) {
      if (mapQuery) {
        mapIframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=16&output=embed`;
        mapWrap.classList.remove('hidden');
      } else {
        mapWrap.classList.add('hidden');
      }
    }

    const href = telHref(venue.phone || data.info?.phone);
    const phoneLink = document.getElementById('venue-phone-link');
    const reserveBtn = document.getElementById('venue-reserve-btn');
    if (phoneLink) phoneLink.href = href;
    if (reserveBtn) reserveBtn.href = href;

    const fbContainer = document.getElementById('venue-fb-links');
    if (fbContainer) {
      const fbHtml = (venue.facebookLinks || [])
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

      const lineHtml = venue.lineUrl
        ? `
            <a
              href="${escapeHtml(venue.lineUrl)}"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#06C755] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity"
            >
              <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 5.58 2 10c0 2.54 1.48 4.81 3.79 6.27-.14.51-.52 1.87-.6 2.16-.1.36.13.36.28.26.11-.08 1.84-1.25 2.59-1.76.62.17 1.27.26 1.94.26 5.52 0 10-3.58 10-8s-4.48-8-10-8Zm-3.6 9.5H6.3V8h.9v2.6h1.2v.9Zm1.9 0h-.9V8h.9v3.5Zm4.1 0h-.85L11.8 9.2v2.3h-.9V8h.85l1.75 2.3V8h.9v3.5Zm3.3-2.6h-1.3v.55h1.3v.85h-1.3v.3h1.3v.9h-2.2V8h2.2v.9Z"/></svg>
              <span>LINE</span>
            </a>
          `
        : '';

      fbContainer.innerHTML = fbHtml + lineHtml;
    }

    // 0. Per-Venue Services Section (above Menu)
    const servicesSec = document.getElementById('venue-services-section');
    const servicesGrid = document.getElementById('venue-services-grid');
    const storeServices = (Array.isArray(data.experiences) ? data.experiences : []).filter(
      (e) => e.venueId === venue.id
    );
    if (servicesSec && servicesGrid) {
      if (storeServices.length) {
        servicesSec.classList.remove('hidden');
        const openVenueService = (found) => {
          if (!found) return;
          const ownPhotos = window.WasabiWebUtils.getEventPhotos(found);
          const photos = ownPhotos.length
            ? ownPhotos
            : venue.photo
              ? [{ url: venue.photo, caption: '' }]
              : [];
          openNewsModal(
            {
              type: 'service',
              price: found.price || '',
              venueId: venue.id,
              titleVi: found.titleVi,
              titleEn: found.titleEn,
              titleJa: found.titleJa,
              noteVi: found.noteVi || '',
              noteEn: found.noteEn || '',
              noteJa: found.noteJa || '',
              bodyVi: found.descVi || venue.shortDescVi || '',
              bodyEn: found.descEn || venue.shortDescEn || '',
              bodyJa: found.descJa || venue.shortDescJa || '',
              photos
            },
            data,
            {
              shareHash: `${encodeURIComponent(venue.id)}/service/${encodeURIComponent(found.id)}`,
              closeHash: encodeURIComponent(venue.id)
            }
          );
        };

        servicesGrid.innerHTML = storeServices
          .map((svc) => {
            const title = escapeHtml(pickLang(svc, 'title'));
            const note = escapeHtml(pickLang(svc, 'note'));
            const price = escapeHtml(window.WasabiWebUtils.formatPriceDisplay(svc.price));
            const icon = escapeHtml(svc.icon || 'star');
            const photos = window.WasabiWebUtils.getEventPhotos(svc);
            return `
              <button type="button" data-venue-svc-id="${escapeHtml(svc.id)}" class="wasabi-exp-circle flex flex-col items-center justify-center text-center p-6 group cursor-pointer">
                <span class="w-14 h-14 rounded-2xl bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200">
                  <span class="material-symbols-outlined text-[32px]">${icon}</span>
                </span>
                <h3 class="text-[15px] font-extrabold text-wasabi-navy dark:text-white leading-snug max-w-[168px]">
                  ${title}
                </h3>
                ${price ? `<span class="mt-1.5 px-2.5 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[11px] font-extrabold">${price}</span>` : ''}
                ${note ? `<span class="text-xs text-slate-500 dark:text-wasabi-dark-muted mt-1">${note}</span>` : ''}
                ${photos.length ? `<span class="text-[10px] font-bold text-wasabi-primary/80 dark:text-emerald-300/80 mt-1">${photos.length} ảnh</span>` : ''}
              </button>
            `;
          })
          .join('');

        servicesGrid.querySelectorAll('[data-venue-svc-id]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-venue-svc-id');
            openVenueService(storeServices.find((s) => s.id === id));
          };
        });

        const rawHash = String(window.location.hash || '').replace(/^#/, '');
        const svcMatch = rawHash.match(/^[^/]+\/service\/(.+)$/);
        if (svcMatch && lastOpenedVenueHash !== rawHash) {
          const targetId = decodeURIComponent(svcMatch[1]);
          const foundSvc = storeServices.find((s) => s.id === targetId);
          if (foundSvc) {
            lastOpenedVenueHash = rawHash;
            openVenueService(foundSvc);
          }
        }
      } else {
        servicesSec.classList.add('hidden');
      }
    }

    // 1. Per-Venue Menu (falls back to legacy highlights if menu is empty)
    const menuItems = Array.isArray(venue.menu) && venue.menu.length ? venue.menu : (venue.highlights || []);
    const categories = Array.from(new Set(menuItems.map((m) => m.category).filter(Boolean)));
    const catEl = document.getElementById('venue-menu-categories');
    if (catEl) {
      if (categories.length > 1) {
        const allLabel = window.WasabiI18n ? window.WasabiI18n.t('news_filter_all') : 'Tất cả';
        catEl.innerHTML = ['all', ...categories]
          .map((cat) => {
            const act = cat === activeMenuCategory;
            const cls = act
              ? 'bg-wasabi-primary text-white'
              : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text border border-black/10 dark:border-white/10 hover:text-wasabi-primary';
            return `<button type="button" data-menu-cat="${escapeHtml(cat)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${cls}">${escapeHtml(cat === 'all' ? allLabel : cat)}</button>`;
          })
          .join('');
        catEl.querySelectorAll('[data-menu-cat]').forEach((btn) => {
          btn.onclick = () => {
            activeMenuCategory = btn.getAttribute('data-menu-cat') || 'all';
            selectedMenuIdx = 0;
            window.WasabiSections.renderVenueDetail(data);
          };
        });
      } else {
        catEl.innerHTML = '';
      }
    }

    const filteredMenu =
      activeMenuCategory === 'all'
        ? menuItems
        : menuItems.filter((m) => m.category === activeMenuCategory);

    const gridViewBtn = document.getElementById('menu-view-grid');
    const listViewBtn = document.getElementById('menu-view-list');
    const syncViewButtons = () => {
      const actCls = 'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-wasabi-primary text-white transition-colors';
      const inactCls = 'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold text-slate-600 dark:text-wasabi-dark-muted hover:text-wasabi-primary transition-colors';
      if (gridViewBtn) {
        gridViewBtn.className = activeMenuView === 'grid' ? actCls : inactCls;
        gridViewBtn.setAttribute('aria-pressed', activeMenuView === 'grid' ? 'true' : 'false');
      }
      if (listViewBtn) {
        listViewBtn.className = activeMenuView === 'list' ? actCls : inactCls;
        listViewBtn.setAttribute('aria-pressed', activeMenuView === 'list' ? 'true' : 'false');
      }
    };
    const setMenuView = (mode) => {
      activeMenuView = mode === 'list' ? 'list' : 'grid';
      try {
        localStorage.setItem(MENU_VIEW_KEY, activeMenuView);
      } catch (_) {}
      window.WasabiSections.renderVenueDetail(data);
    };
    if (gridViewBtn) gridViewBtn.onclick = () => setMenuView('grid');
    if (listViewBtn) listViewBtn.onclick = () => setMenuView('list');
    syncViewButtons();

    const highlightsEl = document.getElementById('venue-highlights');
    if (highlightsEl) {
      const openMenuDetail = (item) => {
        if (!item) return;
        const itemId = item.id || String(menuItems.indexOf(item));
        openNewsModal(
          {
            type: 'menu',
            price: item.price || '',
            category: item.category || '',
            venueId: venue.id,
            titleVi: item.titleVi,
            titleEn: item.titleEn,
            titleJa: item.titleJa,
            bodyVi: item.descVi || '',
            bodyEn: item.descEn || '',
            bodyJa: item.descJa || '',
            photos: window.WasabiWebUtils.getEventPhotos(item)
          },
          data,
          {
            shareHash: `${encodeURIComponent(venue.id)}/menu/${encodeURIComponent(itemId)}`,
            closeHash: encodeURIComponent(venue.id)
          }
        );
      };

      if (activeMenuView === 'list') {
        if (selectedMenuIdx >= filteredMenu.length) selectedMenuIdx = 0;

        // NATIF Café-style 2-column split menu: scrollable list (left) + live sticky preview card (right)
        highlightsEl.className = 'block';
        highlightsEl.innerHTML = `
          <div id="wasabi-split-menu" class="rounded-3xl bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 p-5 sm:p-7 shadow-soft">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <!-- Left: Scrollable Menu List -->
              <div class="lg:col-span-7 order-2 lg:order-1">
                <ul id="wasabi-menu-split-list" class="flex flex-col gap-2 max-h-[38rem] overflow-y-auto wasabi-scrollbar pr-1.5">
                  ${filteredMenu
                    .map((h, idx) => {
                      const title = escapeHtml(pickLang(h, 'title'));
                      const sub = h.titleEn && h.titleEn !== pickLang(h, 'title') ? h.titleEn : '';
                      const desc = escapeHtml(pickLang(h, 'desc'));
                      const price = escapeHtml(window.WasabiWebUtils.formatPriceDisplay(h.price));
                      const thumb = h.photo
                        ? `<img src="${escapeHtml(h.photo)}" alt="" loading="lazy" class="w-12 h-12 rounded-lg object-cover shrink-0 bg-wasabi-ink">`
                        : `<span class="w-12 h-12 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined">restaurant</span></span>`;
                      return `
                        <li>
                          <button
                            type="button"
                            data-select-menu-row="${idx}"
                            class="w-full p-3.5 rounded-xl border flex items-start justify-between gap-3 text-left transition-all group"
                          >
                            <div class="flex items-start gap-3 min-w-0">
                              ${thumb}
                              <div class="flex flex-col gap-0.5 min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                  <span class="text-sm sm:text-[15px] font-extrabold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary transition-colors">${title}</span>
                                  ${sub ? `<span class="text-xs text-slate-500 dark:text-wasabi-dark-muted">• ${escapeHtml(sub)}</span>` : ''}
                                </div>
                                ${desc ? `<p class="text-xs text-slate-500 dark:text-wasabi-dark-muted line-clamp-2">${desc}</p>` : ''}
                              </div>
                            </div>
                            ${price ? `<span class="font-mono text-xs sm:text-sm text-wasabi-primary dark:text-emerald-300 font-bold tabular-nums shrink-0 pt-0.5">${price}</span>` : ''}
                          </button>
                        </li>
                      `;
                    })
                    .join('')}
                </ul>
              </div>

              <!-- Right: Live Sticky Dish/Drink Photo & Detail Card -->
              <aside class="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-44 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-wasabi-cream/50 dark:bg-wasabi-dark-surface shadow-sm flex flex-col">
                <div class="relative aspect-[4/3] sm:aspect-square w-full bg-wasabi-ink/90 overflow-hidden group">
                  <img id="menu-preview-img" src="${escapeHtml(venue.photo || './img/hero-wasabi.jpg')}" alt="" class="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.02]" />
                  <span id="menu-preview-cat" class="hidden absolute top-3 left-3 px-3 py-1 rounded-full bg-wasabi-primary text-white text-xs font-extrabold shadow"></span>
                  <button id="menu-preview-zoom" type="button" class="absolute bottom-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/60 hover:bg-wasabi-primary text-white text-xs font-bold backdrop-blur-sm transition-colors">
                    <span class="material-symbols-outlined text-base">fullscreen</span>
                    <span>Phóng to</span>
                  </button>
                </div>

                <div class="p-5 flex flex-col gap-3 bg-white dark:bg-wasabi-dark-card">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <h4 id="menu-preview-name" class="text-lg sm:text-xl font-extrabold text-wasabi-navy dark:text-white leading-tight"></h4>
                      <span id="menu-preview-sub" class="text-xs text-slate-500 dark:text-wasabi-dark-muted block mt-0.5"></span>
                    </div>
                    <span id="menu-preview-price" class="font-mono text-base sm:text-lg text-wasabi-primary dark:text-emerald-300 font-extrabold tabular-nums shrink-0"></span>
                  </div>

                  <p id="menu-preview-desc" class="text-sm text-slate-600 dark:text-wasabi-dark-muted leading-relaxed"></p>

                  <div class="flex items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                    <button id="menu-preview-prev" type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface hover:bg-wasabi-primary hover:text-white text-xs font-bold transition-colors">
                      <span class="material-symbols-outlined text-base">chevron_left</span>
                      <span>Món trước</span>
                    </button>
                    <button id="menu-preview-share" type="button" class="font-mono text-xs font-bold text-slate-500 dark:text-wasabi-dark-muted hover:text-wasabi-primary transition-colors" title="Xem chi tiết &amp; lấy link">
                      <span id="menu-preview-counter">1 / ${filteredMenu.length}</span>
                    </button>
                    <button id="menu-preview-next" type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface hover:bg-wasabi-primary hover:text-white text-xs font-bold transition-colors">
                      <span>Món sau</span>
                      <span class="material-symbols-outlined text-base">chevron_right</span>
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        `;

        const syncSelectedPreview = (shouldScroll = false) => {
          const cur = filteredMenu[selectedMenuIdx];
          if (!cur) return;
          const curTitle = pickLang(cur, 'title');
          const curSub = cur.titleEn && cur.titleEn !== curTitle ? cur.titleEn : '';
          const curDesc = pickLang(cur, 'desc');
          const curPrice = window.WasabiWebUtils.formatPriceDisplay(cur.price);

          const imgEl = document.getElementById('menu-preview-img');
          if (imgEl) {
            imgEl.src = cur.photo || venue.photo || './img/hero-wasabi.jpg';
            imgEl.alt = curTitle;
          }
          const catBadge = document.getElementById('menu-preview-cat');
          if (catBadge) {
            catBadge.textContent = cur.category || '';
            catBadge.classList.toggle('hidden', !cur.category);
          }
          const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val || '';
          };
          setTxt('menu-preview-name', curTitle);
          setTxt('menu-preview-sub', curSub);
          setTxt('menu-preview-price', curPrice);
          setTxt('menu-preview-desc', curDesc);
          setTxt('menu-preview-counter', `${selectedMenuIdx + 1} / ${filteredMenu.length}`);

          highlightsEl.querySelectorAll('[data-select-menu-row]').forEach((btn) => {
            const idx = Number(btn.getAttribute('data-select-menu-row'));
            const active = idx === selectedMenuIdx;
            btn.className = `w-full p-3.5 rounded-xl border flex items-start justify-between gap-3 text-left transition-all group ${
              active
                ? 'bg-wasabi-primary/10 dark:bg-wasabi-primary/20 border-wasabi-primary ring-1 ring-wasabi-primary/25'
                : 'bg-wasabi-cream/55 dark:bg-wasabi-dark-surface/60 border-black/5 dark:border-white/10 hover:border-wasabi-primary/50'
            }`;
            if (active && shouldScroll) {
              btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
        };

        const stepMenu = (delta, shouldFocus = false) => {
          if (!filteredMenu.length) return;
          selectedMenuIdx = (selectedMenuIdx + delta + filteredMenu.length) % filteredMenu.length;
          syncSelectedPreview(true);
          if (shouldFocus) {
            highlightsEl.querySelector(`[data-select-menu-row="${selectedMenuIdx}"]`)?.focus({ preventScroll: true });
          }
        };

        const openZoomAllMenu = () => {
          const vName = pickLang(venue, 'name');
          const slides = filteredMenu.map((m) => {
            const mTitle = pickLang(m, 'title');
            const mSub = m.titleEn && m.titleEn !== mTitle ? m.titleEn : '';
            return {
              url: m.photo || venue.photo || './img/hero-wasabi.jpg',
              title: mTitle,
              subtitle: mSub,
              category: m.category || 'Thực đơn',
              venueName: vName,
              price: window.WasabiWebUtils.formatPriceDisplay(m.price),
              description: pickLang(m, 'desc')
            };
          });
          window.WasabiWebUtils.openFullscreenLightbox(slides, selectedMenuIdx, {
            heading: `${vName} — Thực đơn`,
            onChange: (nextIdx) => {
              selectedMenuIdx = nextIdx;
              syncSelectedPreview(true);
            }
          });
        };

        highlightsEl.querySelectorAll('[data-select-menu-row]').forEach((btn) => {
          btn.onclick = () => {
            selectedMenuIdx = Number(btn.getAttribute('data-select-menu-row')) || 0;
            syncSelectedPreview(false);
          };
        });

        document.getElementById('menu-preview-prev').onclick = () => stepMenu(-1);
        document.getElementById('menu-preview-next').onclick = () => stepMenu(1);
        document.getElementById('menu-preview-img').onclick = openZoomAllMenu;
        document.getElementById('menu-preview-zoom').onclick = openZoomAllMenu;
        document.getElementById('menu-preview-share').onclick = () => openMenuDetail(filteredMenu[selectedMenuIdx]);

        window.__wasabiStepSplitMenu = stepMenu;
        if (!menuKeydownBound) {
          menuKeydownBound = true;
          document.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            const splitRoot = document.getElementById('wasabi-split-menu');
            if (!splitRoot || !splitRoot.contains(document.activeElement)) return;
            e.preventDefault();
            if (typeof window.__wasabiStepSplitMenu === 'function') {
              window.__wasabiStepSplitMenu(e.key === 'ArrowDown' ? 1 : -1, true);
            }
          });
        }

        syncSelectedPreview(false);
      } else {
        highlightsEl.className = 'grid grid-cols-1 md:grid-cols-3 gap-6';
        highlightsEl.innerHTML = filteredMenu
          .map((h, idx) => {
            const title = escapeHtml(pickLang(h, 'title'));
            const desc = escapeHtml(pickLang(h, 'desc'));
            const price = escapeHtml(window.WasabiWebUtils.formatPriceDisplay(h.price));
            return `
              <button type="button" data-menu-detail-idx="${idx}" class="group text-left rounded-[24px] bg-white dark:bg-wasabi-dark-card overflow-hidden shadow-soft border border-black/[0.04] dark:border-white/10 hover:border-wasabi-primary/40 transition-colors flex flex-col">
                ${h.photo ? `<div class="aspect-[16/10] w-full bg-wasabi-ink overflow-hidden"><img src="${escapeHtml(h.photo)}" alt="${title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /></div>` : ''}
                <div class="p-6 flex-1 w-full flex flex-col">
                  <div class="flex items-start justify-between gap-2 mb-2.5">
                    <div>
                      ${h.category ? `<span class="text-[10px] font-extrabold uppercase tracking-wider text-wasabi-primary/80 dark:text-emerald-300/80 block mb-0.5">${escapeHtml(h.category)}</span>` : ''}
                      <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary transition-colors">${title}</h3>
                    </div>
                    ${price ? `<span class="shrink-0 px-2.5 py-0.5 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-[11px] font-bold text-wasabi-primary dark:text-emerald-300">${price}</span>` : ''}
                  </div>
                  <p class="text-sm text-slate-600 dark:text-wasabi-dark-muted leading-relaxed">${desc}</p>
                </div>
              </button>
            `;
          })
          .join('');

        highlightsEl.querySelectorAll('[data-menu-detail-idx]').forEach((btn) => {
          btn.onclick = () => openMenuDetail(filteredMenu[Number(btn.getAttribute('data-menu-detail-idx'))]);
        });
      }

      // Auto-open deep-linked menu item (`venue.html#<venueId>/menu/<itemId>`)
      const rawHash = String(window.location.hash || '').replace(/^#/, '');
      const menuMatch = rawHash.match(/^[^/]+\/menu\/(.+)$/);
      if (menuMatch && lastOpenedVenueHash !== rawHash) {
        const targetId = decodeURIComponent(menuMatch[1]);
        const foundMenu = menuItems.find((m, idx) => (m.id || String(idx)) === targetId);
        if (foundMenu) {
          lastOpenedVenueHash = rawHash;
          openMenuDetail(foundMenu);
        }
      }
    }

    // 2. Per-Venue Photo Gallery
    const gallerySec = document.getElementById('venue-gallery-section');
    const galleryGrid = document.getElementById('venue-gallery-grid');
    // Supports legacy `string[]` and `{ url, caption }[]` (per-photo comments set in Admin)
    const photos = window.WasabiWebUtils.getEventPhotos({ photos: venue.photos });
    if (gallerySec && galleryGrid) {
      if (photos.length) {
        gallerySec.classList.remove('hidden');
        const venueName = pickLang(venue, 'name');
        galleryGrid.innerHTML = photos
          .map(
            (p, i) => `
              <button type="button" data-gallery-idx="${i}" class="group text-left rounded-2xl overflow-hidden bg-white dark:bg-wasabi-dark-card shadow-soft border border-black/5 dark:border-white/10 block">
                <div class="aspect-[4/3] bg-wasabi-ink overflow-hidden">
                  <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption || `${venueName} #${i + 1}`)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                ${p.caption ? `<p class="px-3 py-2 text-xs text-slate-600 dark:text-wasabi-dark-muted line-clamp-2">${escapeHtml(p.caption)}</p>` : ''}
              </button>
            `
          )
          .join('');

        const openGalleryAt = (startIndex) => {
          openNewsModal(
            {
              type: 'gallery',
              venueId: venue.id,
              titleVi: venue.nameVi,
              titleEn: venue.nameEn,
              titleJa: venue.nameJa,
              photos
            },
            data,
            {
              startIndex,
              shareHash: `${encodeURIComponent(venue.id)}/gallery/${startIndex + 1}`,
              closeHash: encodeURIComponent(venue.id)
            }
          );
        };

        galleryGrid.querySelectorAll('[data-gallery-idx]').forEach((btn) => {
          btn.onclick = () => openGalleryAt(Number(btn.getAttribute('data-gallery-idx')));
        });

        const rawHash = String(window.location.hash || '').replace(/^#/, '');
        const galMatch = rawHash.match(/^[^/]+\/gallery\/(\d+)$/);
        if (galMatch && lastOpenedVenueHash !== rawHash) {
          const idx = Math.max(0, Math.min(photos.length - 1, Number(galMatch[1]) - 1));
          lastOpenedVenueHash = rawHash;
          openGalleryAt(idx);
        }
      } else {
        gallerySec.classList.add('hidden');
      }
    }

    // 3. Per-Venue Announcements & Events Timeline
    const eventsSec = document.getElementById('venue-events-section');
    const eventsList = document.getElementById('venue-events-list');
    const venueEvents = sortNewsTimeline(data.news || []).filter(
      (n) => n.venueId === venue.id
    );
    if (eventsSec && eventsList) {
      if (venueEvents.length) {
        eventsSec.classList.remove('hidden');
        eventsList.innerHTML = venueEvents
          .map((ev) => {
            const title = escapeHtml(pickLang(ev, 'title'));
            const body = escapeHtml(pickLang(ev, 'body'));
            const badge = ev.type === 'event' ? 'EVENT' : 'NEWS';
            return `
              <li class="relative">
                <span class="absolute -left-[31px] top-2 w-3.5 h-3.5 rounded-full bg-wasabi-primary ring-4 ring-wasabi-cream dark:ring-wasabi-dark-bg"></span>
                <button type="button" data-venue-event-id="${escapeHtml(ev.id)}" class="w-full text-left rounded-2xl bg-white dark:bg-wasabi-dark-card p-5 shadow-soft border border-black/[0.04] dark:border-white/10 hover:border-wasabi-primary/40 transition-colors">
                  <div class="flex items-center gap-2 mb-1.5">
                    <span class="font-mono text-xs font-bold text-wasabi-navy dark:text-wasabi-dark-muted">${escapeHtml(ev.date || '')}</span>
                    <span class="px-2 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[10px] font-extrabold">${badge}</span>
                  </div>
                  <h3 class="text-base font-extrabold text-wasabi-primary dark:text-emerald-300">${title}</h3>
                  <p class="text-sm text-slate-600 dark:text-wasabi-dark-muted mt-1 line-clamp-2">${body}</p>
                </button>
              </li>
            `;
          })
          .join('');
        const openVenueEvent = (found) => {
          if (!found) return;
          openNewsModal(found, data, {
            shareHash: `${encodeURIComponent(venue.id)}/news/${encodeURIComponent(found.id)}`,
            closeHash: encodeURIComponent(venue.id)
          });
        };

        eventsList.querySelectorAll('[data-venue-event-id]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-venue-event-id');
            openVenueEvent(venueEvents.find((e) => e.id === id));
          };
        });

        const rawHash = String(window.location.hash || '').replace(/^#/, '');
        const evMatch = rawHash.match(/^[^/]+\/news\/(.+)$/);
        if (evMatch && lastOpenedVenueHash !== rawHash) {
          const targetId = decodeURIComponent(evMatch[1]);
          const foundEv = venueEvents.find((e) => e.id === targetId);
          if (foundEv) {
            lastOpenedVenueHash = rawHash;
            openVenueEvent(foundEv);
          }
        }
      } else {
        eventsSec.classList.add('hidden');
      }
    }

    document.title = `${pickLang(venue, 'name')} — WASABI Hospitality Hanoi`;
  };
})();
