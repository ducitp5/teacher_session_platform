/**
 * HTML Component & Layout Loader (js/config/components.js)
 *
 * Supports Laravel Blade-style layout inheritance & modular includes with
 * relative path resolution (so Ctrl+Click works in IntelliJ / VS Code):
 *  - `<div data-extends="./components/web/layout.html">...page content...</div>`
 *    injects the page's children into `[data-yield="content"]` inside the layout.
 *  - `<a data-component href="./header.html" hidden></a>`
 *    resolves relative to the declaring HTML component file (supports nesting).
 */
(function () {
  'use strict';

  function resolveUrl(rawPath, baseUrl) {
    try {
      return new URL(rawPath, baseUrl || window.location.href).href;
    } catch (_) {
      return rawPath;
    }
  }

  function stampChildBases(container, baseUrl) {
    container.querySelectorAll('[data-component]').forEach((child) => {
      if (!child.hasAttribute('data-component-base')) {
        child.setAttribute('data-component-base', baseUrl);
      }
    });
  }

  async function resolveExtends(rootEl = document, defaultBaseUrl = window.location.href) {
    const hosts = Array.from(rootEl.querySelectorAll('[data-extends]'));
    if (hosts.length === 0) return;

    await Promise.all(
      hosts.map(async (host) => {
        const layoutPath = host.getAttribute('data-extends');
        const hostBase = host.getAttribute('data-component-base') || defaultBaseUrl;
        host.removeAttribute('data-extends');
        if (!layoutPath) return;

        const layoutUrl = resolveUrl(layoutPath, hostBase);
        try {
          const res = await fetch(layoutUrl);
          if (!res.ok) {
            console.error(`Failed to load layout: ${layoutUrl} (${res.status})`);
            return;
          }

          const layoutHtml = await res.text();
          const pageChildren = Array.from(host.childNodes);

          const temp = document.createElement('div');
          temp.innerHTML = layoutHtml;
          stampChildBases(temp, layoutUrl);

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
          console.error(`Error loading layout: ${layoutUrl}`, error);
        }
      })
    );
  }

  async function loadAllComponents(rootEl = document, defaultBaseUrl = window.location.href) {
    await resolveExtends(rootEl, defaultBaseUrl);

    while (true) {
      const placeholders = Array.from(rootEl.querySelectorAll('[data-component]'));
      if (placeholders.length === 0) break;

      await Promise.all(
        placeholders.map(async (el) => {
          const rawPath =
            el.getAttribute('href') ||
            el.getAttribute('src') ||
            el.getAttribute('data-component');
          const elBase = el.getAttribute('data-component-base') || defaultBaseUrl;
          el.removeAttribute('data-component');
          if (!rawPath) return;

          const resolvedUrl = resolveUrl(rawPath, elBase);
          try {
            const res = await fetch(resolvedUrl);
            if (res.ok) {
              const temp = document.createElement('div');
              temp.innerHTML = await res.text();
              stampChildBases(temp, resolvedUrl);

              const fragment = document.createDocumentFragment();
              while (temp.firstChild) {
                fragment.appendChild(temp.firstChild);
              }
              el.replaceWith(fragment);
            } else {
              console.error(`Failed to load component: ${resolvedUrl} (${res.status})`);
            }
          } catch (error) {
            console.error(`Error loading component: ${resolvedUrl}`, error);
          }
        })
      );
    }
  }

  window.ComponentLoader = {
    loadAllComponents
  };
})();
