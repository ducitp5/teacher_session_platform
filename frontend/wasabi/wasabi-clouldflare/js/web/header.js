/**
 * Header Controller (js/web/header.js)
 *
 * Normalizes `./index.html#<section>` to `#<section>` on homepage so Cloudflare's
 * `/index.html` -> `/` redirect never triggers a reload, and powers the 3-venues dropdown.
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};

  function isHomePage() {
    const p = (window.location.pathname || '/').toLowerCase();
    return p === '/' || p.endsWith('/index.html') || p.endsWith('/');
  }

  function bindVenuesDropdown() {
    const trigger = document.getElementById('nav-venues-trigger');
    const menu = document.getElementById('nav-venues-dropdown');
    const chevron = document.getElementById('nav-venues-chevron');
    if (!trigger || !menu || trigger.dataset.bound === '1') return;
    trigger.dataset.bound = '1';

    let closeTimer = null;

    function positionMenu() {
      const rect = trigger.getBoundingClientRect();
      const menuWidth = menu.offsetWidth || 310;
      const viewportW = window.innerWidth || document.documentElement.clientWidth;
      let left = rect.left;
      if (left + menuWidth > viewportW - 12) {
        left = Math.max(12, viewportW - menuWidth - 12);
      }
      menu.style.top = `${Math.round(rect.bottom + 8)}px`;
      menu.style.left = `${Math.round(left)}px`;
    }

    function openMenu() {
      clearTimeout(closeTimer);
      menu.classList.remove('hidden');
      positionMenu();
      trigger.setAttribute('aria-expanded', 'true');
      if (chevron) chevron.style.transform = 'rotate(180deg)';
    }

    function closeMenu() {
      clearTimeout(closeTimer);
      menu.classList.add('hidden');
      trigger.setAttribute('aria-expanded', 'false');
      if (chevron) chevron.style.transform = '';
    }

    function scheduleClose() {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(closeMenu, 160);
    }

    trigger.addEventListener('click', (e) => {
      const isTouchOnly = !window.matchMedia('(hover: hover)').matches;
      if (isTouchOnly && menu.classList.contains('hidden')) {
        e.preventDefault();
        e.stopPropagation();
        openMenu();
        return;
      }
      closeMenu();
      if (isHomePage()) {
        const target = document.getElementById('venues');
        if (target) {
          e.preventDefault();
          if (window.location.hash !== '#venues') {
            history.pushState(null, '', '#venues');
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });

    trigger.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover)').matches) openMenu();
    });
    trigger.addEventListener('mouseleave', () => {
      if (window.matchMedia('(hover: hover)').matches) scheduleClose();
    });
    menu.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover)').matches) clearTimeout(closeTimer);
    });
    menu.addEventListener('mouseleave', () => {
      if (window.matchMedia('(hover: hover)').matches) scheduleClose();
    });

    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !trigger.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) closeMenu();
    });

    window.addEventListener('resize', () => {
      if (!menu.classList.contains('hidden')) positionMenu();
    });

    window.addEventListener(
      'scroll',
      () => {
        if (!menu.classList.contains('hidden')) positionMenu();
      },
      { passive: true }
    );
  }

  window.WasabiSections.renderHeader = function renderHeader(data) {
    const info = data.info || {};
    const venues = Array.isArray(data.venues) ? data.venues : [];
    const { escapeHtml, pickLang, telHref } = window.WasabiWebUtils;

    const noticeEl = document.getElementById('header-notice');
    if (noticeEl) noticeEl.textContent = pickLang(info, 'notice');

    const addrText = document.getElementById('header-address-text');
    const addrLink = document.getElementById('header-address-link');
    if (addrText) addrText.textContent = pickLang(info, 'areaAddress');
    if (addrLink && info.mapUrl) addrLink.href = info.mapUrl;

    const phoneText = document.getElementById('header-phone-text');
    const phoneLink = document.getElementById('header-phone-link');
    if (phoneText) phoneText.textContent = info.phone || '';
    if (phoneLink) phoneLink.href = telHref(info.phone);

    const zaloLink = document.getElementById('header-zalo-link');
    if (zaloLink && info.zaloUrl) zaloLink.href = info.zaloUrl;

    const brandName = document.getElementById('header-brand-name');
    const brandSub = document.getElementById('header-brand-sub');
    if (brandName && info.brandName) brandName.textContent = info.brandName;
    if (brandSub && info.brandSub) brandSub.textContent = info.brandSub;

    const dropdownList = document.getElementById('nav-venues-dropdown-list');
    if (dropdownList) {
      dropdownList.innerHTML = venues
        .map((v) => {
          const name = escapeHtml(pickLang(v, 'name'));
          const category = escapeHtml(pickLang(v, 'category'));
          const photo = escapeHtml(v.photo || './img/hero-wasabi.jpg');
          const href = `./venue.html#${encodeURIComponent(v.id)}`;
          return `
            <a
              href="${href}"
              role="menuitem"
              class="flex items-center gap-3 p-2 rounded-xl hover:bg-wasabi-cream dark:hover:bg-wasabi-dark-surface transition-colors group"
            >
              <img
                src="${photo}"
                alt="${name}"
                class="w-11 h-11 rounded-lg object-cover shrink-0 border border-black/5 dark:border-white/10"
              />
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-extrabold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary dark:group-hover:text-emerald-300 truncate">
                  ${name}
                </span>
                <span class="block text-[11px] text-slate-500 dark:text-wasabi-dark-muted truncate">
                  ${category}
                </span>
              </span>
              <span class="material-symbols-outlined text-base text-slate-400 group-hover:text-wasabi-primary group-hover:translate-x-0.5 transition-all">
                chevron_right
              </span>
            </a>
          `;
        })
        .join('');
    }

    bindVenuesDropdown();

    if (isHomePage()) {
      document.querySelectorAll('a[data-nav-link]').forEach((a) => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('./index.html#')) {
          a.setAttribute('href', href.replace('./index.html', ''));
        }
      });
    }
  };
})();
