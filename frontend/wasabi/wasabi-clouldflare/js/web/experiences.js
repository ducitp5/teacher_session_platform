/**
 * Experiences 3x2 Circular Grid Controller (js/web/experiences.js)
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  window.WasabiSections.renderExperiences = function renderExperiences(data) {
    const gridEl = document.getElementById('experiences-grid');
    if (!gridEl) return;

    const { escapeHtml, pickLang } = window.WasabiWebUtils;
    const items = Array.isArray(data.experiences) ? data.experiences : [];

    gridEl.innerHTML = items
      .map((exp) => {
        const title = escapeHtml(pickLang(exp, 'title'));
        const note = escapeHtml(pickLang(exp, 'note'));
        const icon = escapeHtml(exp.icon || 'restaurant');
        const href = `./venue.html#${encodeURIComponent(exp.venueId || 'sushi')}`;

        return `
          <a href="${href}" class="wasabi-exp-circle flex flex-col items-center justify-center text-center p-6 group">
            <span class="w-14 h-14 rounded-2xl bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 flex items-center justify-center mb-3.5 group-hover:scale-110 transition-transform duration-200">
              <span class="material-symbols-outlined text-[32px]">${icon}</span>
            </span>
            <h3 class="text-[15px] font-extrabold text-wasabi-navy dark:text-white leading-snug max-w-[168px]">
              ${title}
            </h3>
            ${note ? `<span class="text-xs text-slate-500 dark:text-wasabi-dark-muted mt-1.5">${note}</span>` : ''}
          </a>
        `;
      })
      .join('');
  };
})();
