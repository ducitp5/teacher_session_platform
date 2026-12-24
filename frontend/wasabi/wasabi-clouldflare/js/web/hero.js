/**
 * Hero Section & Multi-Photo Slider Controller (js/web/hero.js)
 */
(function () {
  'use strict';

  window.WasabiSections = window.WasabiSections || {};
  let slideTimer = null;
  let slideIdx = 0;

  window.WasabiSections.renderHero = function renderHero(data) {
    const info = data.info || {};
    const { pickLang, telHref, getEventPhotos } = window.WasabiWebUtils;

    const headlineEl = document.getElementById('hero-headline');
    if (headlineEl) headlineEl.textContent = pickLang(info, 'heroHeadline');

    const phoneText = document.getElementById('hero-phone-text');
    const phoneLink = document.getElementById('hero-phone-link');
    if (phoneText) phoneText.textContent = info.phone || '';
    if (phoneLink) phoneLink.href = telHref(info.phone);

    const photos = getEventPhotos({
      photo: info.heroPhoto || './img/hero-wasabi.jpg',
      photos: info.heroPhotos
    });
    if (!photos.length) return;
    if (slideIdx >= photos.length) slideIdx = 0;

    const photoEl = document.getElementById('hero-photo');
    const captionEl = document.getElementById('hero-slide-caption');
    const controlsEl = document.getElementById('hero-slide-controls');
    const dotsEl = document.getElementById('hero-slide-dots');
    const prevBtn = document.getElementById('hero-slide-prev');
    const nextBtn = document.getElementById('hero-slide-next');

    function applySlide() {
      const cur = photos[slideIdx] || photos[0];
      if (photoEl && cur?.url) {
        photoEl.src = cur.url;
      }
      if (captionEl) {
        if (cur?.caption) {
          captionEl.textContent = cur.caption;
          captionEl.classList.remove('hidden');
        } else {
          captionEl.textContent = '';
          captionEl.classList.add('hidden');
        }
      }
      if (dotsEl && photos.length > 1) {
        dotsEl.innerHTML = photos
          .map(
            (_, idx) => `
              <button
                type="button"
                data-hero-dot="${idx}"
                aria-label="Slide ${idx + 1}"
                class="h-2 rounded-full transition-all ${idx === slideIdx ? 'w-5 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}"
              ></button>
            `
          )
          .join('');
        dotsEl.querySelectorAll('[data-hero-dot]').forEach((b) => {
          b.onclick = () => {
            slideIdx = Number(b.getAttribute('data-hero-dot'));
            applySlide();
            restartAuto();
          };
        });
      }
    }

    function restartAuto() {
      clearInterval(slideTimer);
      if (photos.length > 1) {
        slideTimer = setInterval(() => {
          slideIdx = (slideIdx + 1) % photos.length;
          applySlide();
        }, 5500);
      }
    }

    if (controlsEl) {
      controlsEl.classList.toggle('hidden', photos.length <= 1);
    }

    if (prevBtn) {
      prevBtn.onclick = () => {
        slideIdx = (slideIdx - 1 + photos.length) % photos.length;
        applySlide();
        restartAuto();
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        slideIdx = (slideIdx + 1) % photos.length;
        applySlide();
        restartAuto();
      };
    }

    const openHeroFullscreen = () => {
      const heroTitle = pickLang(info, 'heroHeadline').replace(/\n+/g, ' ');
      const heroDesc = pickLang(info, 'tagline');
      const heroSlides = photos.map((p) => ({
        url: p.url,
        caption: p.caption || '',
        title: heroTitle || info.brandName || 'WASABI',
        category: info.brandSub || 'HOSPITALITY HANOI',
        venueName: pickLang(info, 'areaAddress'),
        description: heroDesc
      }));
      window.WasabiWebUtils.openFullscreenLightbox(heroSlides, slideIdx, {
        heading: info.brandName || 'WASABI',
        onChange: (nextIdx) => {
          slideIdx = nextIdx;
          applySlide();
        }
      });
    };
    if (photoEl) photoEl.onclick = openHeroFullscreen;
    const zoomBtn = document.getElementById('hero-zoom-btn');
    if (zoomBtn) {
      zoomBtn.onclick = (e) => {
        e.stopPropagation();
        openHeroFullscreen();
      };
    }

    applySlide();
    restartAuto();
  };
})();
