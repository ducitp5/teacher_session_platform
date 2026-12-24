/**
 * Shared Document Head Loader (js/core/head.js)
 *
 * Include once in `<head>` across index.html, venue.html, admin.html, and any future page
 * so preconnects, Tailwind CDN, design tokens, Google Fonts, Material Symbols, and style.css
 * are managed in one single place.
 */
(function () {
  'use strict';

  // Apply Dark Mode immediately before paint (default: dark unless user explicitly chose light)
  try {
    const savedTheme = localStorage.getItem('wasabi_color_mode');
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark');
    }
  } catch (_) {
    document.documentElement.classList.add('dark');
  }

  const HEAD_TAGS = [
    '<link rel="preconnect" href="https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app" crossorigin />',
    '<link rel="preconnect" href="https://res.cloudinary.com" crossorigin />',
    '<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"><\/script>',
    '<script src="./js/config/tailwind-config.js"><\/script>',
    '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800&family=Open+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />',
    '<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet" />',
    '<link rel="stylesheet" href="./css/style.css" />'
  ];

  document.write(HEAD_TAGS.join('\n'));
})();
