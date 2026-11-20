/**
 * HTML Component Loader (js/config/components.js)
 *
 * Dynamically fetches `./components/**.html` into `[data-component]` elements.
 * Supports nested components (e.g. `sidebar.html` containing `<a data-component href="./components/admin/sidebar-foot.html" hidden></a>`).
 */
(function () {
  'use strict';

  async function loadAllComponents() {
    while (true) {
      const placeholders = Array.from(document.querySelectorAll('[data-component]'));
      if (placeholders.length === 0) break;

      await Promise.all(
        placeholders.map(async (el) => {
          const path =
            el.getAttribute('href') ||
            el.getAttribute('src') ||
            el.getAttribute('data-component');
          el.removeAttribute('data-component');
          if (!path) return;

          try {
            const res = await fetch(path);
            if (res.ok) {
              el.outerHTML = await res.text();
            } else {
              console.error(`Failed to load component: ${path} (${res.status})`);
            }
          } catch (error) {
            console.error(`Error loading component: ${path}`, error);
          }
        })
      );
    }
  }

  window.ComponentLoader = {
    loadAllComponents
  };
})();
