/**
 * Announcements / News Section Controller (js/web/news.js)
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};
  let expanded = false;

  window.WasabiSections.renderNews = function renderNews(data) {
    const listEl = document.getElementById('news-list');
    if (!listEl) return;

    const { escapeHtml, pickLang, openNewsModal } = window.WasabiWebUtils;
    const items = Array.isArray(data.news) ? data.news : [];
    const visibleItems = expanded ? items : items.slice(0, 5);

    listEl.innerHTML = visibleItems
      .map((item) => {
        const title = escapeHtml(pickLang(item, 'title'));
        const date = escapeHtml(item.date || '');
        return `
          <li class="wasabi-news-row py-4 first:pt-1 last:pb-1">
            <button
              type="button"
              data-news-id="${escapeHtml(item.id)}"
              class="w-full text-left flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6 group"
            >
              <span class="shrink-0 font-mono text-xs sm:text-sm font-semibold text-wasabi-navy dark:text-wasabi-dark-muted">
                ${date}
              </span>
              <span class="text-sm sm:text-[15px] font-bold text-wasabi-primary dark:text-emerald-300 group-hover:underline leading-snug">
                ${title}
              </span>
            </button>
          </li>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-news-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-news-id');
        const found = items.find((n) => n.id === id);
        if (found) openNewsModal(found, data);
      });
    });

    const toggleBtn = document.getElementById('news-toggle-all-btn');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        if (items.length <= 5 && items[0]) {
          openNewsModal(items[0], data);
          return;
        }
        expanded = !expanded;
        window.WasabiSections.renderNews(data);
      };
    }
  };
})();
