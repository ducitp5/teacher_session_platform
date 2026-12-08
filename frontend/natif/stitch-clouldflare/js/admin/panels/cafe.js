/**
 * Admin Panel Controller: NATIF Café & Menu (js/admin/panels/cafe.js)
 * Template: components/admin/panels/cafe.html
 */
(function () {
  'use strict';

  const MENU_CATEGORIES = [
    'Signature',
    'Cà phê phin',
    'Cold Brew',
    'Cà phê máy',
    'Đồ nóng',
    'Trà hoa quả',
    'Matcha',
    'Nước ép',
    'Trà sữa',
    'Topping'
  ];

  function renderCategoryOptions(selected, escapeHtml) {
    const list = MENU_CATEGORIES.includes(selected) || !selected ? MENU_CATEGORIES : [selected, ...MENU_CATEGORIES];
    return list
      .map((cat) => `<option value="${escapeHtml(cat)}" ${cat === selected ? 'selected' : ''}>${escapeHtml(cat)}</option>`)
      .join('');
  }

  function renderMenuRows(tbody, menu, onReRender) {
    const { escapeHtml, compressImageFile, showToast } = window.NatifAdminUtils;

    tbody.innerHTML = menu
      .map((item, idx) => {
        const preview = item.photo
          ? `<div class="relative inline-block group">
               <label class="cursor-pointer block" title="Thay ảnh món (chỉ 1 ảnh/món)">
                 <img src="${escapeHtml(item.photo)}" alt="" class="w-14 h-14 rounded-md object-cover border border-light-outline-variant/60">
                 <input type="file" accept="image/*" class="hidden" data-menu-photo="${idx}">
               </label>
               <button type="button" data-clear-menu-photo="${idx}" title="Xóa ảnh món" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-light-error text-white inline-flex items-center justify-center shadow text-[12px] opacity-90 hover:opacity-100">×</button>
             </div>`
          : `<label class="cursor-pointer inline-block" title="Chọn 1 ảnh cho món này">
               <span class="w-14 h-14 rounded-md bg-light-surface-container-low border border-dashed border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"><span class="material-symbols-outlined text-title-md" aria-hidden="true">add_a_photo</span></span>
               <input type="file" accept="image/*" class="hidden" data-menu-photo="${idx}">
             </label>`;

        return `
      <tr class="align-top">
        <td class="px-4 py-3">
          ${preview}
        </td>
        <td class="px-4 py-3 min-w-[260px]">
          <div class="flex flex-col gap-1.5">
            <input type="text" data-menu-field="name" data-idx="${idx}" value="${escapeHtml(item.name)}" placeholder="Tên món (VN)..." class="w-full px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none">
            <input type="text" data-menu-field="nameEn" data-idx="${idx}" value="${escapeHtml(item.nameEn || '')}" placeholder="Tên tiếng Anh (tùy chọn)..." class="w-full px-3 py-1 rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/70 text-label-sm text-light-on-surface-variant focus:border-light-primary focus:outline-none">
            <input type="text" data-menu-field="descVi" data-idx="${idx}" value="${escapeHtml(item.descVi || '')}" placeholder="Mô tả ngắn khi khách bấm xem món..." class="w-full px-3 py-1 rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/70 text-label-sm text-light-on-surface-variant focus:border-light-primary focus:outline-none">
          </div>
        </td>
        <td class="px-4 py-3">
          <select data-menu-field="category" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:outline-none">
            ${renderCategoryOptions(item.category || 'Signature', escapeHtml)}
          </select>
        </td>
        <td class="px-4 py-3">
          <input type="text" data-menu-field="price" data-idx="${idx}" value="${escapeHtml(item.price)}" class="w-28 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-primary tabular-nums focus:border-light-primary focus:outline-none">
        </td>
        <td class="px-4 py-3">
          <select data-menu-field="status" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary focus:outline-none">
            <option value="available" ${item.status !== 'soldout' ? 'selected' : ''}>Đang bán</option>
            <option value="soldout" ${item.status === 'soldout' ? 'selected' : ''}>Tạm hết</option>
          </select>
        </td>
        <td class="px-4 py-3">
          <button type="button" data-delete-menu="${idx}" class="p-1.5 rounded-md text-light-error hover:bg-light-error-container/40" title="Xóa món">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
          </button>
        </td>
      </tr>`;
      })
      .join('');

    tbody.querySelectorAll('[data-menu-field]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const i = Number(el.getAttribute('data-idx'));
        const field = el.getAttribute('data-menu-field');
        if (menu[i]) menu[i][field] = el.value;
      });
    });

    tbody.querySelectorAll('[data-menu-photo]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const i = Number(input.getAttribute('data-menu-photo'));
        if (!menu[i]) return;
        try {
          // Enforce strictly 1 photo per drink (uploads to Cloud CDN if configured)
          const compressed = await compressImageFile(file, 900, 0.85);
          menu[i].photo = await window.NatifAdminUtils.uploadImageToCloud(compressed, file.name || `drink-${i + 1}`);
          delete menu[i].photos;
          onReRender();
          showToast('Đã cập nhật 1 ảnh duy nhất cho món! Nhấn "Lưu & Cập nhật web" để đồng bộ Firebase.', 'ok');
        } catch (err) {
          showToast(err.message || 'Không thể đọc ảnh.', 'err');
        } finally {
          e.target.value = '';
        }
      });
    });

    tbody.querySelectorAll('[data-clear-menu-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-clear-menu-photo'));
        if (!menu[i]) return;
        menu[i].photo = '';
        delete menu[i].photos;
        onReRender();
      });
    });

    tbody.querySelectorAll('[data-delete-menu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-delete-menu'));
        menu.splice(i, 1);
        onReRender();
      });
    });
  }

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/cafe.html');

    siteData.cafe = siteData.cafe || { menu: [] };
    siteData.cafe.menu = Array.isArray(siteData.cafe.menu) ? siteData.cafe.menu : [];
    const cafe = siteData.cafe;

    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = cafe[key] || '';
      el.addEventListener('input', () => {
        cafe[key] = el.value;
        if (key === 'hoursTextVi') {
          const match = el.value.match(/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/);
          if (match) cafe.hours = match[0];
          if (typeof onUpdate === 'function') onUpdate();
        }
      });
    };

    bindField('cafe-hours-vi', 'hoursTextVi');
    bindField('cafe-discount-vi', 'discountVi');
    bindField('cafe-desc-vi', 'descVi');
    bindField('cafe-desc-en', 'descEn');

    const tbody = document.getElementById('cafe-menu-tbody');
    const redraw = () => renderMenuRows(tbody, cafe.menu, redraw);
    redraw();

    document.getElementById('btn-add-drink')?.addEventListener('click', () => {
      cafe.menu.unshift({
        id: 'm-' + Date.now(),
        name: '',
        nameEn: '',
        category: 'Signature',
        price: '55.000',
        descVi: '',
        descEn: '',
        status: 'available'
      });
      redraw();
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.cafe = panelRenderer;
})();
