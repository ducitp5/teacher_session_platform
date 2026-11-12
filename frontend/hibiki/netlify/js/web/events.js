/**
 * Events Section Component Controller (js/sections/events.js)
 * Corresponds to: components/events.html
 */
(function () {
  'use strict';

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
        return `
          <article class="event">
            ${ev.imageKey ? `<img src="${escapeHtml(ev.imageKey)}" alt="" loading="lazy" />` : ''}
            <div class="event-date">
              <strong>${escapeHtml(d.day)}</strong>
              <span>${escapeHtml(d.month)}</span>
            </div>
            <div class="event-body">
              <span class="event-when">${escapeHtml(d.weekday)}${ev.time ? ` · ${escapeHtml(ev.time)}` : ''}</span>
              <h3>${escapeHtml(ev.title)}</h3>
              ${ev.description ? `<p>${escapeHtml(ev.description)}</p>` : ''}
            </div>
          </article>`;
      })
      .join('');
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderEvents = renderEvents;
})();

