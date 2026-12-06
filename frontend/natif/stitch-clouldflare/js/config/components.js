/**
 * HTML Component & Layout Loader (js/config/components.js)
 *
 * Supports Laravel Blade-style layout inheritance & modular includes:
 *  - `<div data-extends="./components/web/layout.html">...page content...</div>`
 *    injects the page's children into `[data-yield="content"]` inside the layout.
 *  - `<a data-component href="./components/web/header.html" hidden></a>`
 *    replaces the placeholder with the fetched HTML component (supports nesting).
 */
(function () {
  'use strict';

  async function resolveExtends() {
    const hosts = Array.from(document.querySelectorAll('[data-extends]'));
    if (hosts.length === 0) return;

    await Promise.all(
      hosts.map(async (host) => {
        const layoutPath = host.getAttribute('data-extends');
        host.removeAttribute('data-extends');
        if (!layoutPath) return;

        try {
          const res = await fetch(layoutPath);
          if (!res.ok) {
            console.error(`Failed to load layout: ${layoutPath} (${res.status})`);
            return;
          }

          const layoutHtml = await res.text();
          const pageChildren = Array.from(host.childNodes);

          const temp = document.createElement('div');
          temp.innerHTML = layoutHtml;

          const yieldSlot = temp.querySelector('[data-yield="content"]');
          if (yieldSlot) {
            pageChildren.forEach((node) => yieldSlot.appendChild(node));
          }

          const fragment = document.createDocumentFragment();
          while (temp.firstChild) {
            fragment.appendChild(temp.firstChild);
          }
          host.replaceWith(fragment);
        } catch (error) {
          console.error(`Error loading layout: ${layoutPath}`, error);
        }
      })
    );
  }

  async function loadAllComponents() {
    await resolveExtends();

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
