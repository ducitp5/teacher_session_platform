/**
 * HTML Component Loader (js/components.js)
 *
 * Dynamically loads modular section files from `./components/*.html`
 * Supports both `<a data-component href="./components/..."></a>` (for IDE Ctrl+Click navigation)
 * and `<div data-component="./components/..."></div>`.
 */
(function () {
  'use strict';

  async function loadAllComponents() {
    const placeholders = Array.from(document.querySelectorAll('[data-component]'));
    await Promise.all(
      placeholders.map(async (el) => {
        const path = el.getAttribute('href') || el.getAttribute(' src') || el.getAttribute('data-component');
        if (!path) return;
        try {
          const res = await fetch(path);
          if (res.ok) {
            const html = await res.text();
            el.outerHTML = html;
          } else {
            console.error(`Failed to load component: ${path} (${res.status})`);
          }
        } catch (err) {
          console.error(`Error loading component: ${path}`, err);
        }
      })
    );
  }

  window.ComponentLoader = {
    loadAllComponents
  };
})();
