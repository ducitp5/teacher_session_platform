/**
 * Web Section Controller: Pricing & Service Hours (js/web/pricing.js)
 * Component: components/web/pricing.html
 */
(function () {
  'use strict';

  function renderPricing(data) {
    const tbody = document.getElementById('pricing-tbody');
    if (!tbody) return;

    const lang = window.BTigerI18n.getLang();
    const esc = window.BTigerWebUtils.escapeHtml;
    const tickets = (Array.isArray(data?.tickets) ? data.tickets : []).filter((t) => t && t.status !== 'deleted');

    tbody.innerHTML = tickets
      .map((t) => {
        const name = lang === 'en' ? t.nameEn || t.nameVi : t.nameVi;
        const time = lang === 'en' ? t.timeEn || t.timeVi : t.timeVi;
        const note = lang === 'en' ? t.noteEn || t.noteVi : t.noteVi;
        const price = window.BTigerWebUtils.formatVnd(t.price, lang);
        return `
          <tr class="hover:bg-light-surface-container-low/60 transition-colors">
            <td class="py-4 px-4">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-semibold text-light-on-surface">${esc(name)}</span>
                ${
                  t.badge
                    ? `<span class="px-2 py-0.5 rounded-full bg-light-secondary-container/70 text-light-on-secondary-container text-[0.75rem] font-label">${esc(t.badge)}</span>`
                    : ''
                }
              </div>
              ${note ? `<div class="text-label-sm text-light-on-surface-variant mt-0.5">${esc(note)}</div>` : ''}
            </td>
            <td class="py-4 px-4 text-light-on-surface-variant text-label-sm whitespace-nowrap">${esc(time)}</td>
            <td class="py-4 px-4 text-right font-mono font-bold text-title-md text-light-primary whitespace-nowrap">${esc(price)}</td>
          </tr>
        `;
      })
      .join('');

    const info = data?.info || {};
    const lunchEl = document.getElementById('pricing-hours-lunch');
    const dinnerEl = document.getElementById('pricing-hours-dinner');
    if (lunchEl && info.hoursLunch) lunchEl.textContent = info.hoursLunch;
    if (dinnerEl && info.hoursDinner) dinnerEl.textContent = info.hoursDinner;

    const promoTitle = document.getElementById('pricing-promo-title');
    const promoDesc = document.getElementById('pricing-promo-desc');
    if (promoTitle) promoTitle.textContent = lang === 'en' ? info.promoTitleEn || info.promoTitleVi || '' : info.promoTitleVi || '';
    if (promoDesc) promoDesc.textContent = lang === 'en' ? info.promoDescEn || info.promoDescVi || '' : info.promoDescVi || '';
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderPricing = renderPricing;
})();
