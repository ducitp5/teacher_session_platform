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

  function parseEventTimestamp(item) {
    if (!item) return 0;
    if (item.dateIso) {
      const t = Date.parse(item.dateIso);
      if (!Number.isNaN(t)) return t;
    }
    const m = String(item.date || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (m) {
      return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime();
    }
    return 0;
  }

  function sortNewsTimeline(items) {
    return (Array.isArray(items) ? items.slice() : []).sort(
      (a, b) => parseEventTimestamp(b) - parseEventTimestamp(a)
    );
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

  function getEventPhotos(item) {
    if (!item) return [];
    const list = [];
    const seen = new Set();
    const pushEntry = (raw) => {
      if (!raw) return;
      const url = typeof raw === 'string' ? raw.trim() : String(raw.url || '').trim();
      const caption = typeof raw === 'string' ? '' : String(raw.caption || '').trim();
      if (!url || seen.has(url)) return;
      seen.add(url);
      list.push({ url, caption });
    };
    if (Array.isArray(item.photos)) {
      item.photos.forEach(pushEntry);
    }
    const single = String(item.photo || '').trim();
    if (single && !seen.has(single)) {
      seen.add(single);
      list.unshift({ url: single, caption: '' });
    }
    return list;
  }

  let activeModalKeyHandler = null;

  function formatPriceDisplay(rawPrice) {
    const clean = String(rawPrice || '').trim();
    if (!clean) return '';
    if (/^\d{4,}$/.test(clean)) {
      return `${Number(clean).toLocaleString('vi-VN')}đ`;
    }
    return clean;
  }

  function openNewsModal(item, data, opts = {}) {
    const modal = document.getElementById('news-modal');
    if (!modal || !item) return;

    const t = (k, fallback) => {
      const val = window.WasabiI18n ? window.WasabiI18n.t(k) : '';
      return val && val !== k ? val : fallback;
    };

    const dateEl = document.getElementById('news-modal-date');
    const typeEl = document.getElementById('news-modal-type');
    const sliderEl = document.getElementById('news-modal-slider');
    const photoEl = document.getElementById('news-modal-photo');
    const prevBtn = document.getElementById('news-slide-prev');
    const nextBtn = document.getElementById('news-slide-next');
    const counterEl = document.getElementById('news-slide-counter');
    const captionWrap = document.getElementById('news-slide-caption-wrap');
    const captionLabel = document.getElementById('news-slide-caption-label');
    const captionEl = document.getElementById('news-slide-caption');
    const thumbsEl = document.getElementById('news-slide-thumbs');
    const titleLabelEl = document.getElementById('news-modal-title-label');
    const titleEl = document.getElementById('news-modal-title');
    const metaGridEl = document.getElementById('news-modal-meta-grid');
    const bodyWrapEl = document.getElementById('news-modal-body-wrap');
    const bodyLabelEl = document.getElementById('news-modal-body-label');
    const bodyEl = document.getElementById('news-modal-body');
    const venueLink = document.getElementById('news-modal-venue-link');
    const venueLabel = document.getElementById('news-modal-venue-label');
    const copyBtn = document.getElementById('news-modal-copy-link');
    const copyLabelEl = document.getElementById('news-modal-copy-label');

    // Update shareable #hash without jumping scroll
    const shareHash = opts.shareHash ? String(opts.shareHash).replace(/^#/, '') : '';
    const closeHash = opts.closeHash !== undefined ? String(opts.closeHash).replace(/^#/, '') : '';
    if (shareHash && window.location.hash !== `#${shareHash}`) {
      try {
        history.replaceState(null, '', `#${shareHash}`);
      } catch (_) {
        window.location.hash = shareHash;
      }
    }

    if (copyBtn && copyLabelEl) {
      if (shareHash) {
        copyLabelEl.textContent = t('modal_copy_link', 'Sao chép link');
        copyBtn.classList.remove('hidden');
        copyBtn.onclick = async () => {
          const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#${shareHash}`;
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(shareUrl);
            } else {
              const ta = document.createElement('textarea');
              ta.value = shareUrl;
              ta.style.position = 'fixed';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              ta.remove();
            }
            copyLabelEl.textContent = t('modal_copied_link', 'Đã sao chép!');
            setTimeout(() => {
              copyLabelEl.textContent = t('modal_copy_link', 'Sao chép link');
            }, 2000);
          } catch (_) {
            window.prompt(t('modal_copy_link', 'Sao chép link'), shareUrl);
          }
        };
      } else {
        copyBtn.classList.add('hidden');
      }
    }

    const itemType = item.type || 'news';
    const typeLabelMap = {
      service: t('modal_type_service', 'Dịch vụ & Trải nghiệm'),
      menu: t('modal_type_menu', 'Thực đơn'),
      event: t('modal_type_event', 'Sự kiện'),
      news: t('modal_type_news', 'Thông báo'),
      gallery: t('modal_type_gallery', 'Thư viện ảnh')
    };
    const titleHeadingMap = {
      service: t('modal_label_title_service', 'Tên dịch vụ'),
      menu: t('modal_label_title_menu', 'Tên món'),
      event: t('modal_label_title_event', 'Tiêu đề sự kiện'),
      news: t('modal_label_title_news', 'Tiêu đề thông báo'),
      gallery: t('modal_type_gallery', 'Thư viện ảnh')
    };

    const titleText = pickLang(item, 'title');
    const venue = (data?.venues || []).find((v) => v.id === item.venueId);
    const formattedPrice = formatPriceDisplay(item.price);
    const noteText = pickLang(item, 'note');
    const bodyText = pickLang(item, 'body');

    if (typeEl) {
      const badgeLabel = typeLabelMap[itemType] || '';
      typeEl.textContent = badgeLabel;
      typeEl.classList.toggle('hidden', !badgeLabel);
    }

    if (dateEl) {
      const topPill =
        itemType === 'service' || itemType === 'menu'
          ? formattedPrice
            ? `${t('modal_label_price', 'Mức giá')}: ${formattedPrice}`
            : ''
          : item.date
            ? `${t('modal_label_date', 'Thời gian')}: ${item.date}`
            : '';
      dateEl.textContent = topPill;
      dateEl.classList.toggle('hidden', !topPill);
    }

    if (titleLabelEl) titleLabelEl.textContent = titleHeadingMap[itemType] || 'Tiêu đề';
    if (titleEl) titleEl.textContent = titleText;
    if (captionLabel) captionLabel.textContent = t('modal_label_caption', 'Chú thích ảnh');
    if (bodyLabelEl) bodyLabelEl.textContent = t('modal_label_desc', 'Mô tả chi tiết');

    // Structured Meta Info Cards
    if (metaGridEl) {
      const metaRows = [];
      if (formattedPrice) {
        metaRows.push({
          icon: 'payments',
          label: t('modal_label_price', 'Mức giá'),
          value: formattedPrice,
          accent: true
        });
      }
      if (item.category) {
        metaRows.push({
          icon: 'category',
          label: t('modal_label_category', 'Danh mục'),
          value: item.category
        });
      }
      if (item.date && (itemType === 'event' || itemType === 'news')) {
        metaRows.push({
          icon: 'calendar_month',
          label: t('modal_label_date', 'Thời gian'),
          value: item.date
        });
      }
      if (noteText && noteText !== bodyText) {
        metaRows.push({
          icon: 'info',
          label: t('modal_label_note', 'Ghi chú'),
          value: noteText
        });
      }
      if (venue) {
        metaRows.push({
          icon: 'storefront',
          label: t('modal_label_venue', 'Cửa hàng áp dụng'),
          value: pickLang(venue, 'name')
        });
      }

      if (metaRows.length) {
        metaGridEl.classList.remove('hidden');
        metaGridEl.classList.add('grid');
        metaGridEl.innerHTML = metaRows
          .map(
            (row) => `
              <div class="rounded-2xl bg-wasabi-cream/70 dark:bg-wasabi-dark-surface px-4 py-3 border border-black/5 dark:border-white/10 flex items-start gap-3">
                <span class="material-symbols-outlined text-[20px] text-wasabi-primary dark:text-emerald-300 mt-0.5 shrink-0">${escapeHtml(row.icon)}</span>
                <div class="min-w-0">
                  <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-wasabi-dark-muted block">${escapeHtml(row.label)}</span>
                  <span class="text-sm font-extrabold ${row.accent ? 'text-wasabi-primary dark:text-emerald-300' : 'text-wasabi-navy dark:text-white'} block mt-0.5">${escapeHtml(row.value)}</span>
                </div>
              </div>
            `
          )
          .join('');
      } else {
        metaGridEl.classList.add('hidden');
        metaGridEl.classList.remove('grid');
        metaGridEl.innerHTML = '';
      }
    }

    if (bodyWrapEl && bodyEl) {
      if (bodyText) {
        bodyEl.textContent = bodyText;
        bodyWrapEl.classList.remove('hidden');
      } else {
        bodyEl.textContent = '';
        bodyWrapEl.classList.add('hidden');
      }
    }

    const photos = getEventPhotos(item);
    const requestedIdx = Number(opts.startIndex) || 0;
    let slideIdx = requestedIdx >= 0 && requestedIdx < photos.length ? requestedIdx : 0;

    function renderSlide() {
      if (!sliderEl || !photoEl) return;
      if (!photos.length) {
        sliderEl.classList.add('hidden');
        return;
      }
      sliderEl.classList.remove('hidden');
      const current = photos[slideIdx];
      photoEl.src = current.url;
      photoEl.alt = current.caption || `${titleText} (${slideIdx + 1}/${photos.length})`;
      photoEl.classList.add('cursor-zoom-in');
      photoEl.onclick = () => {
        const enriched = photos.map((p) => ({
          url: p.url,
          caption: p.caption || '',
          title: titleText,
          category: typeLabelMap[itemType] || item.category || '',
          venueName: venue ? pickLang(venue, 'name') : '',
          price: formattedPrice,
          description: bodyText
        }));
        openFullscreenLightbox(enriched, slideIdx, {
          heading: typeLabelMap[itemType] || '',
          onChange: (nextIdx) => {
            slideIdx = nextIdx;
            renderSlide();
          }
        });
      };

      if (captionWrap && captionEl) {
        if (current.caption) {
          captionEl.textContent = current.caption;
          captionWrap.classList.remove('hidden');
        } else {
          captionEl.textContent = '';
          captionWrap.classList.add('hidden');
        }
      }

      const multi = photos.length > 1;
      if (prevBtn) prevBtn.classList.toggle('hidden', !multi);
      if (nextBtn) nextBtn.classList.toggle('hidden', !multi);
      if (counterEl) {
        counterEl.textContent = `${slideIdx + 1} / ${photos.length}`;
        counterEl.classList.toggle('hidden', !multi);
      }
      if (thumbsEl) {
        thumbsEl.classList.toggle('hidden', !multi);
        if (multi) {
          thumbsEl.innerHTML = photos
            .map(
              (entry, idx) => `
                <button
                  type="button"
                  data-slide-idx="${idx}"
                  title="${escapeHtml(entry.caption || '')}"
                  class="shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                    idx === slideIdx
                      ? 'border-wasabi-primary scale-[1.03]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }"
                >
                  <img src="${escapeHtml(entry.url)}" alt="" class="w-full h-full object-cover" />
                </button>
              `
            )
            .join('');
          thumbsEl.querySelectorAll('[data-slide-idx]').forEach((btn) => {
            btn.onclick = () => {
              slideIdx = Number(btn.getAttribute('data-slide-idx'));
              renderSlide();
            };
          });
        }
      }
    }

    if (prevBtn) {
      prevBtn.onclick = () => {
        if (photos.length <= 1) return;
        slideIdx = (slideIdx - 1 + photos.length) % photos.length;
        renderSlide();
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (photos.length <= 1) return;
        slideIdx = (slideIdx + 1) % photos.length;
        renderSlide();
      };
    }
    renderSlide();

    if (venueLink && venueLabel) {
      if (venue) {
        venueLink.href = `./venue.html#${venue.id}`;
        venueLabel.textContent = `${t('modal_view_venue', 'Xem trang cửa hàng')}: ${pickLang(venue, 'name')}`;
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
      if (activeModalKeyHandler) {
        document.removeEventListener('keydown', activeModalKeyHandler);
        activeModalKeyHandler = null;
      }
      if (shareHash && window.location.hash === `#${shareHash}`) {
        try {
          const nextUrl = closeHash
            ? `${window.location.pathname}${window.location.search}#${closeHash}`
            : `${window.location.pathname}${window.location.search}`;
          history.replaceState(null, '', nextUrl);
        } catch (_) {}
      }
    };

    if (activeModalKeyHandler) {
      document.removeEventListener('keydown', activeModalKeyHandler);
    }
    activeModalKeyHandler = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && photos.length > 1) {
        slideIdx = (slideIdx - 1 + photos.length) % photos.length;
        renderSlide();
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        slideIdx = (slideIdx + 1) % photos.length;
        renderSlide();
      }
    };
    document.addEventListener('keydown', activeModalKeyHandler);

    const closeBtn = document.getElementById('news-modal-close');
    const okBtn = document.getElementById('news-modal-ok');
    if (closeBtn) closeBtn.onclick = close;
    if (okBtn) okBtn.onclick = close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
  }

  let activeFsKeyHandler = null;

  function openFullscreenLightbox(rawPhotos, startIndex = 0, opts = {}) {
    const lb = document.getElementById('wasabi-fullscreen-lightbox');
    if (!lb) return;
    const rawList = Array.isArray(rawPhotos) ? rawPhotos : [rawPhotos];
    const photos = rawList
      .map((item) => {
        if (!item) return null;
        if (typeof item === 'string') return { url: item.trim() };
        const url = String(item.url || item.src || '').trim();
        if (!url) return null;
        return {
          url,
          caption: String(item.caption || '').trim(),
          title: String(item.title || '').trim(),
          subtitle: String(item.subtitle || '').trim(),
          category: String(item.category || '').trim(),
          venueName: String(item.venueName || '').trim(),
          price: String(item.price || '').trim(),
          description: String(item.description || '').trim()
        };
      })
      .filter(Boolean);
    if (!photos.length) return;

    const imgEl = document.getElementById('fs-lb-img');
    const counterEl = document.getElementById('fs-lb-counter');
    const headingEl = document.getElementById('fs-lb-heading');
    const capEl = document.getElementById('fs-lb-caption');
    const prevBtn = document.getElementById('fs-lb-prev');
    const nextBtn = document.getElementById('fs-lb-next');
    const thumbsEl = document.getElementById('fs-lb-thumbs');
    const closeBtn = document.getElementById('fs-lb-close');

    const infoPanel = document.getElementById('fs-lb-info');
    const catEl = document.getElementById('fs-lb-category');
    const venueEl = document.getElementById('fs-lb-venue');
    const titleEl = document.getElementById('fs-lb-title');
    const subEl = document.getElementById('fs-lb-subtitle');
    const priceBox = document.getElementById('fs-lb-price-box');
    const priceEl = document.getElementById('fs-lb-price');
    const descBox = document.getElementById('fs-lb-desc-box');
    const descEl = document.getElementById('fs-lb-desc');
    const noteBox = document.getElementById('fs-lb-note-box');
    const noteEl = document.getElementById('fs-lb-note');
    const navBar = document.getElementById('fs-lb-nav-bar');
    const sidePrev = document.getElementById('fs-lb-side-prev');
    const sideNext = document.getElementById('fs-lb-side-next');
    const sideCounter = document.getElementById('fs-lb-side-counter');

    let idx = Number(startIndex) || 0;
    if (idx < 0 || idx >= photos.length) idx = 0;

    if (headingEl) {
      headingEl.textContent = opts.heading || '';
      headingEl.classList.toggle('hidden', !opts.heading);
    }

    function sync(notify = false) {
      const cur = photos[idx];
      if (imgEl) {
        imgEl.src = cur.url;
        imgEl.alt = cur.title || cur.caption || `Photo ${idx + 1}`;
      }
      if (counterEl) {
        counterEl.textContent = `${idx + 1} / ${photos.length}`;
        counterEl.classList.toggle('hidden', photos.length <= 1);
      }

      const hasRichInfo = Boolean(
        cur.title || cur.category || cur.price || cur.description || cur.venueName
      );

      if (infoPanel) {
        if (hasRichInfo) {
          infoPanel.classList.remove('hidden');
          infoPanel.classList.add('flex');
          if (catEl) {
            catEl.textContent = cur.category;
            catEl.classList.toggle('hidden', !cur.category);
          }
          if (venueEl) {
            venueEl.textContent = cur.venueName;
            venueEl.classList.toggle('hidden', !cur.venueName);
          }
          if (titleEl) titleEl.textContent = cur.title || cur.caption || '';
          if (subEl) {
            subEl.textContent = cur.subtitle;
            subEl.classList.toggle('hidden', !cur.subtitle);
          }
          if (priceBox && priceEl) {
            priceEl.textContent = cur.price;
            priceBox.classList.toggle('hidden', !cur.price);
          }
          if (descBox && descEl) {
            descEl.textContent = cur.description;
            descBox.classList.toggle('hidden', !cur.description);
          }
          if (noteBox && noteEl) {
            const showNote = Boolean(cur.caption && cur.caption !== cur.title && cur.caption !== cur.description);
            noteEl.textContent = cur.caption;
            noteBox.classList.toggle('hidden', !showNote);
          }
          if (navBar && sideCounter) {
            sideCounter.textContent = `${idx + 1} / ${photos.length}`;
            navBar.classList.toggle('hidden', photos.length <= 1);
            navBar.classList.toggle('flex', photos.length > 1);
          }
        } else {
          infoPanel.classList.add('hidden');
          infoPanel.classList.remove('flex');
        }
      }

      if (capEl) {
        const showBottomCap = Boolean(cur.caption && !hasRichInfo);
        capEl.textContent = showBottomCap ? cur.caption : '';
        capEl.classList.toggle('hidden', !showBottomCap);
      }

      const multi = photos.length > 1;
      if (prevBtn) prevBtn.classList.toggle('hidden', !multi);
      if (nextBtn) nextBtn.classList.toggle('hidden', !multi);
      if (thumbsEl) {
        thumbsEl.classList.toggle('hidden', !multi);
        if (multi) {
          thumbsEl.innerHTML = photos
            .map(
              (p, i) => `
                <button type="button" data-fs-thumb="${i}" title="${escapeHtml(p.title || p.caption || '')}" class="shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === idx ? 'border-wasabi-primary scale-105' : 'border-transparent opacity-55 hover:opacity-100'}">
                  <img src="${escapeHtml(p.url)}" alt="" class="w-full h-full object-cover" />
                </button>
              `
            )
            .join('');
          thumbsEl.querySelectorAll('[data-fs-thumb]').forEach((b) => {
            b.onclick = () => {
              idx = Number(b.getAttribute('data-fs-thumb'));
              sync(true);
            };
          });
        }
      }

      if (notify && typeof opts.onChange === 'function') {
        opts.onChange(idx);
      }
    }

    const step = (delta) => {
      if (photos.length <= 1) return;
      idx = (idx + delta + photos.length) % photos.length;
      sync(true);
    };

    const close = () => {
      lb.classList.add('hidden');
      lb.classList.remove('flex');
      if (activeFsKeyHandler) {
        document.removeEventListener('keydown', activeFsKeyHandler);
        activeFsKeyHandler = null;
      }
    };

    if (prevBtn) prevBtn.onclick = (e) => { e.stopPropagation(); step(-1); };
    if (nextBtn) nextBtn.onclick = (e) => { e.stopPropagation(); step(1); };
    if (sidePrev) sidePrev.onclick = () => step(-1);
    if (sideNext) sideNext.onclick = () => step(1);
    if (closeBtn) closeBtn.onclick = close;
    lb.onclick = (e) => {
      if (e.target === lb) close();
    };

    if (activeFsKeyHandler) document.removeEventListener('keydown', activeFsKeyHandler);
    activeFsKeyHandler = (e) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        close();
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        step(-1);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        step(1);
      }
    };
    document.addEventListener('keydown', activeFsKeyHandler);

    sync(false);
    lb.classList.remove('hidden');
    lb.classList.add('flex');
  }

  window.WasabiWebUtils = {
    escapeHtml,
    pickLang,
    telHref,
    formatPriceDisplay,
    parseEventTimestamp,
    sortNewsTimeline,
    getEventPhotos,
    initRevealObserver,
    openNewsModal,
    openFullscreenLightbox
  };
})();
