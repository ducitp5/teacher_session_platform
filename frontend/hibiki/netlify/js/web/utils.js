/**
 * Shared UI & Time Utilities (js/sections/utils.js)
 */
(function () {
  'use strict';

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function parseMinutes(timeStr) {
    if (!timeStr) return NaN;
    const parts = timeStr.split(':').map(Number);
    return Number.isFinite(parts[0]) ? parts[0] * 60 + (parts[1] || 0) : NaN;
  }

  /**
   * Computes whether the bar is currently open and returns { open: boolean, label: string }
   */
  function getOpenStatus(hours, now = new Date()) {
    const findDay = (dayIndex) => hours.find((h) => h.day === DAYS[dayIndex]);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const today = findDay(now.getDay());
    const yesterday = findDay((now.getDay() + 6) % 7);

    // Check late-night spillover from yesterday (e.g. open until 02:00)
    if (yesterday && !yesterday.closed) {
      const openMin = parseMinutes(yesterday.open);
      const closeMin = parseMinutes(yesterday.close);
      if (closeMin <= openMin && currentMinutes < closeMin) {
        return { open: true, label: `Open until ${yesterday.close}` };
      }
    }

    // Check today's hours
    if (today && !today.closed) {
      const openMin = parseMinutes(today.open);
      const closeMin = parseMinutes(today.close);
      if (currentMinutes >= openMin && (closeMin <= openMin || currentMinutes < closeMin)) {
        return { open: true, label: `Open until ${today.close}` };
      }
      if (currentMinutes < openMin) {
        return { open: false, label: `Opens today at ${today.open}` };
      }
    }

    // Look ahead to the next open day
    for (let offset = 1; offset <= 7; offset++) {
      const nextDay = findDay((now.getDay() + offset) % 7);
      if (nextDay && !nextDay.closed && nextDay.open) {
        const dayLabel = offset === 1 ? 'tomorrow' : nextDay.day;
        return { open: false, label: `Opens ${dayLabel} at ${nextDay.open}` };
      }
    }

    return { open: false, label: 'Closed' };
  }

  function formatEventDate(dateStr) {
    const date = new Date(`${dateStr}T12:00:00`);
    return {
      day: date.toLocaleDateString(undefined, { day: '2-digit' }),
      month: date.toLocaleDateString(undefined, { month: 'short' }),
      weekday: date.toLocaleDateString(undefined, { weekday: 'long' })
    };
  }

  window.HibikiUtils = {
    DAYS,
    escapeHtml,
    getOpenStatus,
    formatEventDate
  };
  window.HibikiSections = window.HibikiSections || {};
})();

