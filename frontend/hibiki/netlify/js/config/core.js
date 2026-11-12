/**
 * Core Bootstrap Loader (js/config/core.js)
 *
 * Single script included across index.html, admin.html, and guide.html
 * that loads config.js, storage.js, and components.js in order.
 */
(function () {
  'use strict';

  const CORE_SCRIPTS = [
    './js/config/config.js',
    './js/config/storage.js',
    './js/config/components.js'
  ];

  CORE_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });
})();
