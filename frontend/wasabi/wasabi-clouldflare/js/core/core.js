/**
 * Core Bootstrap Loader (js/core/core.js)
 *
 * Single shared script included across index.html, venue.html, and admin.html
 * that loads config.js, theme.js, components.js, i18n/{vi,en,ja}.js, i18n.js,
 * and storage.js (ES module).
 */
(function () {
  'use strict';

  const CORE_SCRIPTS = [
    './js/config/config.js',
    './js/core/theme.js',
    './js/core/components.js',
    './js/core/i18n/vi.js',
    './js/core/i18n/en.js',
    './js/core/i18n/ja.js',
    './js/core/i18n.js'
  ];

  CORE_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  document.write('<script type="module" src="./js/config/storage.js"><\/script>');
  document.write('<script type="module" src="./js/config/firebase-analytics.js"><\/script>');
})();
