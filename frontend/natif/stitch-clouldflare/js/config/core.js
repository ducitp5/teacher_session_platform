/**
 * Core Bootstrap Loader (js/config/core.js)
 *
 * Single shared script included across index.html, detail.html, and admin.html
 * that loads config.js, components.js, i18n.js, and storage.js (ES module).
 */
(function () {
  'use strict';

  const CORE_SCRIPTS = [
    './js/config/config.js',
    './js/config/theme.js',
    './js/config/components.js',
    './js/config/i18n/vi.js',
    './js/config/i18n/en.js',
    './js/config/i18n.js'
  ];

  CORE_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  document.write('<script type="module" src="./js/config/storage.js"><\/script>');
})();
