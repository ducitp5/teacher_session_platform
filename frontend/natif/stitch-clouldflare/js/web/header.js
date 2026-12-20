/**
 * Web Section Controller: Unified Header (js/web/header.js)
 * Component: components/web/header.html
 *
 * Automatically adapts anchor links for both index.html (smooth in-page anchors)
 * and detail.html (links back to ./index.html#section, Book CTA to #reserve-card).
 */
(function () {
  'use strict';

  let navBound = false;

  function highlightActiveNavLink() {
    const baseHash = '#' + String(window.location.hash || '').replace(/^#/, '').split('/')[0];
    document.querySelectorAll('#primary-nav [data-section-link]').forEach((a) => {
      const target = a.getAttribute('data-section-link');
      const isActive = baseHash !== '#' && target === baseHash;
      a.classList.toggle('text-light-primary', isActive);
      a.classList.toggle('text-light-on-surface', !isActive);
      if (isActive) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function renderHeader(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('nav-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('nav-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;

    const lang = window.NatifI18n?.getLang() || 'vi';
    const brandSubEl = document.getElementById('nav-brand-sub');
    const shortAddr = lang === 'en' ? info.shortAddressEn || info.addressEn : info.shortAddressVi || info.addressVi;
    if (brandSubEl && shortAddr) brandSubEl.textContent = shortAddr;

    const isHome = Boolean(document.getElementById('apartments'));
    const brandLink = document.getElementById('nav-brand-link');
    if (brandLink) brandLink.setAttribute('href', isHome ? '#top' : './index.html');

    document.querySelectorAll('#primary-nav [data-section-link]').forEach((a) => {
      const hash = a.getAttribute('data-section-link');
      a.setAttribute('href', isHome ? hash : `./index.html${hash}`);
    });

    if (isHome && !navBound) {
      navBound = true;
      brandLink?.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        try {
          const url = new URL(window.location.href);
          url.hash = '';
          window.history.pushState(null, '', url.toString());
        } catch (_) {}
        highlightActiveNavLink();
    window.NatifTheme?.syncButtons?.();
      });

      document.querySelectorAll('#primary-nav [data-section-link]').forEach((a) => {
        a.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
          const hash = a.getAttribute('data-section-link');
          const sectionId = String(hash || '').replace(/^#/, '');
          const target = sectionId ? document.getElementById(sectionId) : null;
          if (!target) return;
          e.preventDefault();
          try {
            const url = new URL(window.location.href);
            url.hash = hash;
            window.history.pushState(null, '', url.toString());
          } catch (_) {
            window.location.hash = hash;
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          highlightActiveNavLink();
    window.NatifTheme?.syncButtons?.();
        });
      });

      window.addEventListener('hashchange', highlightActiveNavLink);
      window.addEventListener('popstate', highlightActiveNavLink);
    }

    highlightActiveNavLink();
    window.NatifTheme?.syncButtons?.();

    const bookCta = document.getElementById('nav-book-cta');
    if (bookCta) {
      bookCta.setAttribute('href', document.getElementById('reserve-card') ? '#reserve-card' : '#contact');
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHeader = renderHeader;
})();
