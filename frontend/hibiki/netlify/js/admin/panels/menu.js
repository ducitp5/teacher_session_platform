/**
 * Admin Panel: Menu Management (js/admin/menu.js)
 */
(function () {
  'use strict';

  let editingMenuItem = null;

  function renderMenuPanel(mainEl, siteData) {
    const { escapeHtml, persist } = window.HibikiAdminUtils;
    const items = [...siteData.menu].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
    const categories = Array.from(new Set(items.map((i) => i.category)));

    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Menu</h1>
          <p>Group drinks and food into categories — each becomes a tab on your site.</p>
        </header>

        <div class="panel-actions">
          <button type="button" class="btn btn-brass" id="btn-add-menu">+ Add item</button>
        </div>

        ${
          editingMenuItem
            ? `
          <form id="form-menu-item" class="card editor">
            <h2>${editingMenuItem.id ? 'Edit item' : 'New menu item'}</h2>
            <div class="grid-2">
              <label class="field">
                <span class="field-label">Name</span>
                <input name="name" value="${escapeHtml(editingMenuItem.name)}" placeholder="Smoked Old Fashioned" required />
              </label>
              <label class="field">
                <span class="field-label">Category</span>
                <input name="category" list="menu-categories" value="${escapeHtml(editingMenuItem.category)}" required />
                <datalist id="menu-categories">
                  ${Array.from(new Set([...categories, 'Cocktails', 'Beer', 'Wine', 'Spirits', 'Alcohol-free', 'Bites']))
                    .map((c) => `<option value="${escapeHtml(c)}"></option>`)
                    .join('')}
                </datalist>
                <span class="field-hint">Type a new one or reuse an existing one</span>
              </label>
              <label class="field">
                <span class="field-label">Price</span>
                <input name="price" value="${escapeHtml(editingMenuItem.price)}" placeholder="$14" required />
              </label>
              <label class="field">
                <span class="field-label">Position</span>
                <input type="number" name="sortOrder" value="${Number(editingMenuItem.sortOrder || 0)}" />
                <span class="field-hint">Lower numbers appear first</span>
              </label>
            </div>
            <label class="field">
              <span class="field-label">Description</span>
              <textarea name="description" rows="2" placeholder="Bourbon, demerara, orange bitters">${escapeHtml(
                editingMenuItem.description
              )}</textarea>
            </label>
            <label class="check">
              <input type="checkbox" name="featured" ${editingMenuItem.featured ? 'checked' : ''} />
              Mark as house favourite
            </label>
            <div class="editor-actions">
              <button type="button" class="btn btn-ghost" id="btn-cancel-menu">Cancel</button>
              <button type="submit" class="btn btn-brass">Save item</button>
            </div>
          </form>`
            : ''
        }

        ${
          items.length === 0 && !editingMenuItem
            ? `<div class="empty">Your menu is empty. Add your first drink — the menu section appears on the website as soon as it has items.</div>`
            : ''
        }

        ${categories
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
          .join('')}
      </section>
    `;

    document.getElementById('btn-add-menu').onclick = () => {
      editingMenuItem = {
        category: categories[0] || 'Cocktails',
        name: '',
        description: '',
        price: '',
        featured: false,
        sortOrder: 0
      };
      renderMenuPanel(mainEl, siteData);
    };

    const cancelBtn = document.getElementById('btn-cancel-menu');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        editingMenuItem = null;
        renderMenuPanel(mainEl, siteData);
      };
    }

    const formEl = document.getElementById('form-menu-item');
    if (formEl) {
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
        renderMenuPanel(mainEl, siteData);
      };
    }

    mainEl.querySelectorAll('[data-edit-menu]').forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-edit-menu'));
        editingMenuItem = { ...siteData.menu.find((m) => m.id === id) };
        renderMenuPanel(mainEl, siteData);
      };
    });

    mainEl.querySelectorAll('[data-del-menu]').forEach((btn) => {
      btn.onclick = async () => {
        const id = Number(btn.getAttribute('data-del-menu'));
        siteData.menu = siteData.menu.filter((m) => m.id !== id);
        await persist(siteData, 'Menu item removed.');
        renderMenuPanel(mainEl, siteData);
      };
    });
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.menu = renderMenuPanel;
})();

