/**
 * Gallery Section Component Controller (js/sections/gallery.js)
 * Corresponds to: components/gallery.html
 */
(function () {
  'use strict';

  function renderGallery(data) {
    const { info, photos = [] } = data;
    const { escapeHtml } = window.HibikiUtils;

    const galleryHeadingName = document.getElementById('gallery-bar-name');
    if (galleryHeadingName) galleryHeadingName.textContent = info.name;

    const galleryGrid = document.getElementById('gallery-grid');
    if (galleryGrid && photos.length > 0) {
      galleryGrid.innerHTML = photos
        .map(
          (photo, index) => `
          <figure class="${index % 5 === 0 ? 'wide' : ''}">
            <img src="${escapeHtml(photo.imageKey)}" alt="${escapeHtml(photo.caption)}" loading="lazy" />
            ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ''}
          </figure>`
        )
        .join('');
    }
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderGallery = renderGallery;
})();

