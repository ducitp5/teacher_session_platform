/**
 * Admin Panel Controller: Menu Management (js/admin/panels/menu.js)
 * Template: components/admin/panels/menu.html
 */
(function () {
  'use strict';

  let editingMenuItem = null;

  async function panelRenderer(mainEl, siteData) {
    const { escapeHtml, persist, loadPanelTemplate } = window.HibikiAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/menu.html');

    const items = [...siteData.menu].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
    const categories = Array.from(new Set(items.map((i) => i.category)));

    const formEl = document.getElementById('form-menu-item');
    const emptyEl = document.getElementById('menu-empty-state');
    const listContainer = document.getElementById('menu-categories-list');

    if (editingMenuItem) {
      formEl.classList.remove('hidden');
      document.getElementById('menu-editor-title').textContent = editingMenuItem.id ? 'Edit item' : 'New menu item';
      document.getElementById('menu-item-name').value = editingMenuItem.name || '';
      document.getElementById('menu-item-category').value = editingMenuItem.category || '';
      document.getElementById('menu-item-price').value = editingMenuItem.price || '';
      document.getElementById('menu-item-sort').value = Number(editingMenuItem.sortOrder || 0);
      document.getElementById('menu-item-desc').value = editingMenuItem.description || '';
      document.getElementById('menu-item-featured').checked = !!editingMenuItem.featured;

      const allCats = Array.from(
        new Set([...categories, 'Cocktails', 'Beer', 'Wine', 'Spirits', 'Alcohol-free', 'Bites'])
      );
      document.getElementById('menu-categories').innerHTML = allCats
        .map((c) => `<option value="${escapeHtml(c)}"></option>`)
        .join('');
    } else {
      formEl.classList.add('hidden');
    }

    if (items.length === 0 && !editingMenuItem) {
      emptyEl.classList.remove('hidden');
    } else {
      emptyEl.classList.add('hidden');
    }

    listContainer.innerHTML = categories
      .map(
        (cat) => `
      <div class="card list-card">
        <h2>${escapeHtml(cat)}</h2>
        <ul class="rows">
          ${items
            .filter((i) => i.category === cat)
            .map(
              (item) => `
            <li>
              <div>
                <strong>
                  ${escapeHtml(item.name)}
                  ${item.featured ? '<span class="pill">Favourite</span>' : ''}
                </strong>
                ${item.description ? `<small>${escapeHtml(item.description)}</small>` : ''}
              </div>
              <span class="row-price">${escapeHtml(item.price)}</span>
              <div class="row-actions">
                <button type="button" class="link" data-edit-menu="${item.id}">Edit</button>
                <button type="button" class="link danger" data-del-menu="${item.id}">Delete</button>
              </div>
            </li>`
            )
            .join('')}
        </ul>
      </div>`
      )
      .join('');

    document.getElementById('btn-add-menu').onclick = () => {
      editingMenuItem = {
        category: categories[0] || 'Cocktails',
        name: '',
        description: '',
        price: '',
        featured: false,
        sortOrder: 0
      };
      panelRenderer(mainEl, siteData);
    };

    document.getElementById('btn-cancel-menu').onclick = () => {
      editingMenuItem = null;
      panelRenderer(mainEl, siteData);
    };

    formEl.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(formEl);
      const updated = {
        id: editingMenuItem.id || Date.now(),
        name: fd.get('name'),
        category: fd.get('category'),
        price: fd.get('price'),
        sortOrder: Number(fd.get('sortOrder') || 0),
        description: fd.get('description'),
        featured: fd.get('featured') === 'on'
      };
      if (editingMenuItem.id) {
        siteData.menu = siteData.menu.map((m) => (m.id === updated.id ? updated : m));
      } else {
        siteData.menu.push(updated);
      }
      editingMenuItem = null;
      await persist(siteData, 'Menu updated.');
      await panelRenderer(mainEl, siteData);
    };

    mainEl.querySelectorAll('[data-edit-menu]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-menu'));
        editingMenuItem = { ...siteData.menu.find((m) => m.id === id) };
        panelRenderer(mainEl, siteData);
      };
    });

    mainEl.querySelectorAll('[data-del-menu]').forEach((btn) => {
      btn.onclick = async () => {
        const id = Number(btn.getAttribute('data-del-menu'));
        siteData.menu = siteData.menu.filter((m) => m.id !== id);
        await persist(siteData, 'Menu item removed.');
        await panelRenderer(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.menu = panelRenderer;
})();
