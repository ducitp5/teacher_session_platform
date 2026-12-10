/**
 * Web Section Orchestrator: NATIF Café Spotlight, Slider & Split-Pane Menu
 * (js/web/cafe.js)
 * Component: components/web/cafe.html
 *
 * Composes 2 OOP sub-controllers under `js/web/cafe/`:
 *  1. CafeSpaceSlider (space-slider.js)
 *  2. CafeDrinkMenu   (drink-menu.js)
 */
(function () {
  'use strict';

  let cafeSpaceSlider = null;
  let cafeDrinkMenu = null;

  function renderCafe(data) {
    const { CafeSpaceSlider, CafeDrinkMenu } = window.NatifCafeWebModules;

    if (!cafeSpaceSlider) {
      cafeSpaceSlider = new CafeSpaceSlider();
    }
    if (!cafeDrinkMenu) {
      cafeDrinkMenu = new CafeDrinkMenu(() => ({
        menuPhotos: cafeSpaceSlider.menuPhotos,
        cafePhotos: cafeSpaceSlider.cafePhotos
      }));
    }

    cafeSpaceSlider.render(data);
    cafeDrinkMenu.render(data);
  }

  window.NatifSections = window.NatifSections || {};
  window.NatifSections.renderCafe = renderCafe;
})();
