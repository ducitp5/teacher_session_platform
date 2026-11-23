/**
 * Core Bootstrap Loader (js/config/core.js)
 *
 * Single script included across index.html, admin.html, and guide.html
 * that loads config.js, storage.js (ES module), and components.js.
 */
(function () {
  'use strict';

  const CORE_SCRIPTS = [
    './js/config/config.js',
    './js/config/components.js'
  ];

  CORE_SCRIPTS.forEach((src) => {
    document.write(`<script src="${src}"><\/script>`);
  });

  document.write('<script type="module" src="./js/config/storage.js"><\/script>');
})();
