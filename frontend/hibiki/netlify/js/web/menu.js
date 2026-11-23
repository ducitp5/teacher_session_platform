/**
 * Menu Section Component Controller (js/sections/menu.js)
 * Corresponds to: components/menu.html
 */
(function () {
  'use strict';

  function renderMenu(data) {
    const { menu = [] } = data;
    const { escapeHtml } = window.HibikiUtils;

    const menuSection = document.getElementById('menu');
    const menuNavLink = document.getElementById('nav-menu-link');
    const heroMenuBtn = document.getElementById('hero-menu-btn');
    const menuTabsEl = document.getElementById('menu-tabs');
    const menuListEl = document.getElementById('menu-list');

    if (!menuSection || !menuTabsEl || !menuListEl) return;

    if (menu.length === 0) {
      menuSection.classList.add('hidden');
      if (menuNavLink) menuNavLink.classList.add('hidden');
      if (heroMenuBtn) heroMenuBtn.classList.add('hidden');
      return;
    }

    menuSection.classList.remove('hidden');
    if (menuNavLink) menuNavLink.classList.remove('hidden');
    if (heroMenuBtn) heroMenuBtn.classList.remove('hidden');

    const sortedMenu = [...menu].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
    const categories = Array.from(new Set(sortedMenu.map((item) => item.category)));
    let activeCategory = categories[0];

    function renderMenuCategory(category) {
      activeCategory = category;

      if (categories.length > 1) {
        menuTabsEl.classList.remove('hidden');
        menuTabsEl.innerHTML = categories
          .map(
            (cat) =>
              `<button role="tab" aria-selected="${cat === activeCategory}" class="${
                cat === activeCategory ? 'active' : ''
              }" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
          )
          .join('');
      } else {
        menuTabsEl.classList.add('hidden');
      }

      const items = sortedMenu.filter((item) => item.category === activeCategory);
      menuListEl.innerHTML = items
        .map(
          (item) => `
          <li class="${item.featured ? 'featured' : ''}">
            <div class="menu-line">
              <span class="menu-name">
                ${escapeHtml(item.name)}
                ${item.featured ? '<em>House favourite</em>' : ''}
              </span>
              <span class="menu-dots"></span>
              <span class="menu-price">${escapeHtml(item.price)}</span>
            </div>
            ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
          </li>`
        )
        .join('');
    }

    menuTabsEl.onclick = (e) => {
      const btn = e.target.closest('button[data-category]');
      if (btn) {
        renderMenuCategory(btn.getAttribute('data-category'));
      }
    };

    renderMenuCategory(activeCategory);
  }

  window.HibikiSections = window.HibikiSections || {};
  window.HibikiSections.renderMenu = renderMenu;
})();

