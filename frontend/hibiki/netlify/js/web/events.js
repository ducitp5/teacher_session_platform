/**
 * Events Section Component Controller (js/web/events.js)
 * Corresponds to: components/web/events.html
 *
 * Renders upcoming event cards and opens an interactive detail modal
 * with a multi-photo gallery when a visitor clicks any event.
 */
(function () {
  'use strict';

  function getEventImages(ev) {
    const list = Array.isArray(ev.images) ? [...ev.images] : [];
    if (ev.imageKey && !list.includes(ev.imageKey)) {
      list.unshift(ev.imageKey);
    }
    return list.filter(Boolean);
  }

  function renderEvents(data) {
    const { events = [] } = data;
    const { escapeHtml, formatEventDate } = window.HibikiUtils;

    const eventsSection = document.getElementById('events');
    const eventsNavLink = document.getElementById('nav-events-link');
    const eventListEl = document.getElementById('event-list');

    if (!eventsSection || !eventListEl) return;

    if (events.length === 0) {
      eventsSection.classList.add('hidden');
      if (eventsNavLink) eventsNavLink.classList.add('hidden');
      return;
    }

    eventsSection.classList.remove('hidden');
    if (eventsNavLink) eventsNavLink.classList.remove('hidden');

    const sortedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
    eventListEl.innerHTML = sortedEvents
      .map((ev) => {
        const d = formatEventDate(ev.date);
        const imgs = getEventImages(ev);
        const cover = imgs[0] || '';
        return `
          <article class="event event-clickable" data-event-id="${escapeHtml(ev.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(ev.title)}">
            ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(ev.title)}" loading="lazy" />` : ''}
            ${imgs.length > 1 ? `<span class="event-photo-count">${imgs.length} photos</span>` : ''}
            <div class="event-date">
              <strong>${escapeHtml(d.day)}</strong>
              <span>${escapeHtml(d.month)}</span>
            </div>
            <div class="event-body">
              <span class="event-when">${escapeHtml(d.weekday)}${ev.time ? ` · ${escapeHtml(ev.time)}` : ''}</span>
              <h3>${escapeHtml(ev.title)}</h3>
              ${ev.description ? `<p>${escapeHtml(ev.description)}</p>` : ''}
              <span class="event-view-more">View details &amp; photos &rarr;</span>
            </div>
          </article>`;
      })
      .join('');

    // Modal Elements
    const modalEl = document.getElementById('event-detail-modal');
    const backdropEl = document.getElementById('event-modal-backdrop');
    const closeBtn = document.getElementById('event-modal-close');
    const galleryWrap = document.getElementById('event-modal-gallery');
    const mainImgEl = document.getElementById('event-modal-main-img');
    const thumbsEl = document.getElementById('event-modal-thumbs');
    const prevBtn = document.getElementById('event-modal-prev');
    const nextBtn = document.getElementById('event-modal-next');
    const whenEl = document.getElementById('event-modal-when');
    const titleEl = document.getElementById('event-modal-title');
    const descEl = document.getElementById('event-modal-desc');

    let activeImages = [];
    let activePhotoIdx = 0;

    function updateModalPhoto(index) {
      if (activeImages.length === 0) return;
      activePhotoIdx = (index + activeImages.length) % activeImages.length;
      mainImgEl.src = activeImages[activePhotoIdx];

      thumbsEl.querySelectorAll('button[data-photo-idx]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-photo-idx'));
        btn.classList.toggle('active', idx === activePhotoIdx);
      });
    }

    function openEventModal(ev) {
      if (!modalEl) return;
      const d = formatEventDate(ev.date);
      whenEl.textContent = `${d.weekday}, ${d.day} ${d.month}${ev.time ? ` · ${ev.time}` : ''}`;
      titleEl.textContent = ev.title || '';

      const paragraphs = (ev.description || '').split(/\n{2,}/).filter(Boolean);
      descEl.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');

      activeImages = getEventImages(ev);
      activePhotoIdx = 0;

      if (activeImages.length === 0) {
        galleryWrap.classList.add('hidden');
      } else {
        galleryWrap.classList.remove('hidden');
        const hasMultiple = activeImages.length > 1;
        prevBtn.classList.toggle('hidden', !hasMultiple);
        nextBtn.classList.toggle('hidden', !hasMultiple);
        thumbsEl.classList.toggle('hidden', !hasMultiple);

        thumbsEl.innerHTML = hasMultiple
          .valueOf()
          ? activeImages
              .map(
                (src, idx) => `
              <button type="button" class="event-modal-thumb ${idx === 0 ? 'active' : ''}" data-photo-idx="${idx}">
                <img src="${escapeHtml(src)}" alt="Thumbnail ${idx + 1}" />
              </button>`
              )
              .join('')
          : '';

        updateModalPhoto(0);
      }

      modalEl.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeEventModal() {
      if (!modalEl) return;
      modalEl.classList.add('hidden');
      document.body.style.overflow = '';
    }

    eventListEl.onclick = (e) => {
      const card = e.target.closest('[data-event-id]');
      if (!card) return;
      const id = card.getAttribute('data-event-id');
      const ev = sortedEvents.find((item) => String(item.id) === String(id));
      if (ev) openEventModal(ev);
    };

    if (closeBtn) closeBtn.onclick = closeEventModal;
    if (backdropEl) backdropEl.onclick = closeEventModal;
    if (prevBtn) prevBtn.onclick = () => updateModalPhoto(activePhotoIdx - 1);
    if (nextBtn) nextBtn.onclick = () => updateModalPhoto(activePhotoIdx + 1);

    if (thumbsEl) {
      thumbsEl.onclick = (e) => {
        const btn = e.target.closest('button[data-photo-idx]');
        if (btn) updateModalPhoto(Number(btn.getAttribute('data-photo-idx')));
      };
    }

    document.addEventListener('keydown', (e) => {
      if (!modalEl || modalEl.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeEventModal();
      else if (e.key === 'ArrowLeft') updateModalPhoto(activePhotoIdx - 1);
      else if (e.key === 'ArrowRight') updateModalPhoto(activePhotoIdx + 1);
    });
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderEvents = renderEvents;
})();
