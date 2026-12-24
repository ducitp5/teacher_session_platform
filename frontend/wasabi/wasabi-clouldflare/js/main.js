/**
 * Homepage Orchestrator (js/main.js)
 */
(function () {
  'use strict';

  window.WasabiClientApp.boot((data, sections) => {
    if (sections.renderHero) sections.renderHero(data);
    if (sections.renderNews) sections.renderNews(data);
    if (sections.renderVenues) sections.renderVenues(data);
    if (sections.renderExperiences) sections.renderExperiences(data);
  });
})();
