/**
 * Web Section Controller: Hero Cover Slider (js/web/hero.js)
 * Component: components/web/hero.html
 */
(function () {
  'use strict';

  let slides = [];
  let slideIdx = 0;
  let timer = null;
  let controlsBound = false;

  function renderSlide() {
    const imgEl = document.getElementById('hero-slide-img');
    const dotsEl = document.getElementById('hero-dots');
    if (!imgEl || slides.length === 0) return;

    imgEl.src = slides[slideIdx];
    if (dotsEl) {
      dotsEl.innerHTML = slides
        .map(
          (_, i) =>
            `<button type="button" data-hero-dot="${i}" aria-label="Slide ${i + 1}" class="h-2 rounded-full transition-all ${
              i === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'
            }"></button>`
        )
        .join('');
      dotsEl.querySelectorAll('[data-hero-dot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          slideIdx = Number(btn.dataset.heroDot);
          renderSlide();
          restartTimer();
        });
      });
    }
  }

  function restartTimer() {
    clearInterval(timer);
    if (slides.length <= 1) return;
    timer = setInterval(() => {
      slideIdx = (slideIdx + 1) % slides.length;
      renderSlide();
    }, 5000);
  }

  function bindControls() {
    if (controlsBound) return;
    controlsBound = true;

    document.getElementById('hero-prev')?.addEventListener('click', () => {
      if (slides.length === 0) return;
      slideIdx = (slideIdx - 1 + slides.length) % slides.length;
      renderSlide();
      restartTimer();
    });

    document.getElementById('hero-next')?.addEventListener('click', () => {
      if (slides.length === 0) return;
      slideIdx = (slideIdx + 1) % slides.length;
      renderSlide();
      restartTimer();
    });

    document.getElementById('hero-zoom-btn')?.addEventListener('click', () => {
      if (slides.length === 0) return;
      window.BTigerLightbox?.open(
        slides.map((src) => ({ src, caption: 'B-Tiger Buffet Pizza — 1228 Đường Láng' })),
        slideIdx
      );
    });
  }

  function renderHero(data) {
    const info = data?.info || {};
    const lang = window.BTigerI18n.getLang();

    const descEl = document.getElementById('hero-desc');
    if (descEl) descEl.textContent = lang === 'en' ? info.heroDescEn || info.heroDescVi || '' : info.heroDescVi || '';

    const phoneEl = document.getElementById('hero-phone-label');
    if (phoneEl && info.phone) phoneEl.textContent = info.phone;

    const hoursEl = document.getElementById('hero-hours-pill');
    if (hoursEl) {
      hoursEl.textContent = `${info.hoursLunch || '11:30 – 14:00'} · ${info.hoursDinner || '18:00 – 22:00'}`;
    }

    slides = window.BTigerWebUtils.resolveSlidePhotos(data, info.heroPhotoIds, info.heroPhoto, 'pizza');
    if (slides.length === 0 && info.heroPhoto) slides = [info.heroPhoto];
    if (slideIdx >= slides.length) slideIdx = 0;

    bindControls();
    renderSlide();
    restartTimer();
  }

  window.BTigerSections = window.BTigerSections || {};
  window.BTigerSections.renderHero = renderHero;
})();
