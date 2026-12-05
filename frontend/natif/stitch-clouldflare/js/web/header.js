/**
 * Web Section Controller: Header & Mobile Drawer (js/web/header.js)
 * Component: components/web/header.html
 */
(function () {
  'use strict';

  let bound = false;

  function renderHeader(data) {
    const info = data?.info || {};
    const logoEl = document.getElementById('nav-logo');
    if (logoEl && info.logo) logoEl.src = info.logo;
    const brandEl = document.getElementById('nav-brand');
    if (brandEl && info.brandName) brandEl.textContent = info.brandName;

    if (!bound) {
      const btn = document.getElementById('btn-mobile-menu');
      const drawer = document.getElementById('mobile-nav-drawer');
      const icon = document.getElementById('mobile-menu-icon');

      if (btn && drawer) {
        const setOpen = (open) => {
          drawer.classList.toggle('hidden', !open);
          btn.setAttribute('aria-expanded', String(open));
          if (icon) icon.textContent = open ? 'close' : 'menu';
        };

        btn.addEventListener('click', () => {
          setOpen(drawer.classList.contains('hidden'));
        });

        drawer.querySelectorAll('[data-mobile-link]').forEach((link) => {
          link.addEventListener('click', () => setOpen(false));
        });
      }
      bound = true;
    }
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderHeader = renderHeader;
})();
