/**
 * Web Section Controller: NATIF Café Spotlight & Menu (js/web/cafe.js)
 * Component: components/web/cafe.html
 */
(function () {
  'use strict';

  function renderCafe(data) {
    const { escapeHtml, formatVnd } = window.NatifWebUtils;
    const lang = window.NatifI18n.getLang();
    const cafe = data?.cafe || {};

    const photoEl = document.getElementById('cafe-photo');
    if (photoEl && cafe.photo) photoEl.src = cafe.photo;

    const eyebrowEl = document.getElementById('cafe-eyebrow');
    if (eyebrowEl) {
      eyebrowEl.textContent =
        lang === 'en'
          ? `Ground & Mezzanine • Open ${cafe.hours || '07:00 – 22:30'}`
          : `Tầng 1 & Tầng lửng • Mở cửa ${cafe.hours || '07:00 – 22:30'}`;
    }

    const descEl = document.getElementById('cafe-desc');
    if (descEl) {
      descEl.textContent = lang === 'en' ? cafe.descEn || cafe.descVi || '' : cafe.descVi || '';
    }

    const discountEl = document.getElementById('cafe-discount-pill');
    if (discountEl) {
      discountEl.textContent = lang === 'en' ? cafe.discountEn || cafe.discountVi || '' : cafe.discountVi || '';
    }

    const menuList = document.getElementById('cafe-menu-list');
    if (menuList && Array.isArray(cafe.menu)) {
      const availableItems = cafe.menu.filter((item) => item.status !== 'soldout');
      menuList.innerHTML = availableItems
        .map(
          (item) => `
          <li class="py-2.5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-2.5">
              <span class="font-body text-body-md text-light-on-surface">${escapeHtml(item.name)}</span>
              <span class="px-2 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">${escapeHtml(item.category)}</span>
            </div>
            <span class="font-mono text-mono-md text-light-primary tabular-nums">${escapeHtml(formatVnd(item.price, lang))}</span>
          </li>`
        )
        .join('');
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderCafe = renderCafe;
})();
