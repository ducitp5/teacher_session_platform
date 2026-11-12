/**
 * HTML Component Loader (js/components.js)
 *
 * Dynamically fetches `./components/*.html` into `[data-component]` elements.
 * Note: Requires HTTP/HTTPS (e.g. IntelliJ built-in server `localhost:63342` or Cloudflare Workers)
 * because browsers block `fetch()` on local `file://` URLs due to CORS policy.
 */
(function () {
  'use strict';

  async function loadAllComponents() {
    const placeholders = Array.from(document.querySelectorAll('[data-component]'));
    await Promise.all(
      placeholders.map(async (el) => {
        const path =
          el.getAttribute('href') ||
          el.getAttribute('src') ||
          el.getAttribute('data-component');
        if (!path) return;
        const res = await fetch(path);
        if (res.ok) {
          el.outerHTML = await res.text();
        }
      })
    );
  }

  window.ComponentLoader = {
    loadAllComponents
  };
})();
