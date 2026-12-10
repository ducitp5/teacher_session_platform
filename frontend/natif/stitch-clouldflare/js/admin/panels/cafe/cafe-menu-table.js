/**
 * Admin Café Sub-Controller: Menu CRUD Table (Sort, Filter, Status, 1-Photo/Drink)
 * (js/admin/panels/cafe/cafe-menu-table.js)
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

  class CafeMenuTable {
    constructor(mainEl, menu) {
      this.mainEl = mainEl;
      this.menu = menu;
      this.tbody = null;
      this.filterNameInput = null;
      this.filterCatSelect = null;
      this.filterPriceSelect = null;
      this.filterStatusSelect = null;
      this.resetFiltersBtn = null;
      this.viewState = {
        col: '',
        dir: 'asc',
        filterName: '',
        filterCat: 'all',
        filterPrice: 'all',
        filterStatus: 'all'
      };
    }

    init() {
      this.tbody = document.getElementById('cafe-menu-tbody');
      this.filterNameInput = document.getElementById('cafe-filter-name');
      this.filterCatSelect = document.getElementById('cafe-filter-cat');
      this.filterPriceSelect = document.getElementById('cafe-filter-price');
      this.filterStatusSelect = document.getElementById('cafe-filter-status');
      this.resetFiltersBtn = document.getElementById('btn-cafe-reset-filters');

      this.bindToolbarEvents();
      this.redraw();
    }

    parsePriceNum(val) {
      return Number(String(val || '').replace(/\D+/g, '')) || 0;
    }

    normalizeStatus(raw) {
      if (raw === 'deleted') return 'deleted';
      if (raw === 'pending' || raw === 'soldout') return 'pending';
      return 'active';
    }

    renderCategoryOptions(selected) {
      const { escapeHtml } = window.NatifAdminUtils;
      const list = MENU_CATEGORIES.includes(selected) || !selected ? MENU_CATEGORIES : [selected, ...MENU_CATEGORIES];
      return list
        .map((cat) => `<option value="${escapeHtml(cat)}" ${cat === selected ? 'selected' : ''}>${escapeHtml(cat)}</option>`)
        .join('');
    }

    bindToolbarEvents() {
      this.filterNameInput?.addEventListener('input', () => {
        this.viewState.filterName = (this.filterNameInput.value || '').trim();
        this.renderRows();
      });

      this.filterCatSelect?.addEventListener('change', () => {
        this.viewState.filterCat = this.filterCatSelect.value || 'all';
        this.redraw();
      });

      this.filterPriceSelect?.addEventListener('change', () => {
        this.viewState.filterPrice = this.filterPriceSelect.value || 'all';
        this.redraw();
      });

      this.filterStatusSelect?.addEventListener('change', () => {
        this.viewState.filterStatus = this.filterStatusSelect.value || 'all';
        this.redraw();
      });

      this.resetFiltersBtn?.addEventListener('click', () => {
        this.viewState.filterName = '';
        this.viewState.filterCat = 'all';
        this.viewState.filterPrice = 'all';
        this.viewState.filterStatus = 'all';
        if (this.filterNameInput) this.filterNameInput.value = '';
        if (this.filterStatusSelect) this.filterStatusSelect.value = 'all';
        this.redraw();
      });

      this.mainEl.querySelectorAll('[data-cafe-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const col = btn.getAttribute('data-cafe-sort');
          if (this.viewState.col === col) {
            this.viewState.dir = this.viewState.dir === 'asc' ? 'desc' : 'asc';
          } else {
            this.viewState.col = col;
            this.viewState.dir = col === 'price' ? 'desc' : 'asc';
          }
          this.redraw();
        });
      });

      document.getElementById('btn-add-drink')?.addEventListener('click', () => {
        const defaultCat = this.viewState.filterCat !== 'all' ? this.viewState.filterCat : 'Signature';
        this.menu.unshift({
          id: 'm-' + Date.now(),
          name: '',
          nameEn: '',
          category: defaultCat,
          price: '55.000',
          descVi: '',
          descEn: '',
          status: 'active'
        });
        this.redraw();
      });
    }

    syncFilterOptions() {
      const { escapeHtml } = window.NatifAdminUtils;

      if (this.filterCatSelect) {
        const cats = [...MENU_CATEGORIES];
        this.menu.forEach((m) => {
          if (m.category && !cats.includes(m.category)) cats.push(m.category);
        });
        const opts = [
          `<option value="all">Tất cả (${this.menu.length})</option>`,
          ...cats.map((c) => {
            const cnt = this.menu.filter((m) => m.category === c).length;
            return `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${cnt})</option>`;
          })
        ];
        this.filterCatSelect.innerHTML = opts.join('');
        this.filterCatSelect.value = this.viewState.filterCat;
      }

      if (this.filterPriceSelect) {
        const priceMap = new Map();
        this.menu.forEach((m) => {
          const num = this.parsePriceNum(m.price);
          if (num > 0) priceMap.set(num, (priceMap.get(num) || 0) + 1);
        });
        const sortedPrices = Array.from(priceMap.entries()).sort((a, b) => a[0] - b[0]);
        const opts = [
          `<option value="all">Tất cả</option>`,
          ...sortedPrices.map(
            ([num, cnt]) => `<option value="${num}">${num.toLocaleString('vi-VN')}đ (${cnt})</option>`
          )
        ];
        this.filterPriceSelect.innerHTML = opts.join('');
        this.filterPriceSelect.value = this.viewState.filterPrice;
      }
    }

    syncSortHeaders() {
      this.mainEl.querySelectorAll('[data-cafe-sort]').forEach((btn) => {
        const col = btn.getAttribute('data-cafe-sort');
        const icon = btn.querySelector('[data-sort-icon]');
        const active = this.viewState.col === col;
        btn.classList.toggle('text-light-primary', active);
        if (icon) {
          icon.textContent = !active ? '↕' : this.viewState.dir === 'asc' ? '↑' : '↓';
          icon.classList.toggle('opacity-40', !active);
          icon.classList.toggle('text-light-primary', active);
        }
      });
    }

    getFilteredAndSortedRows() {
      let rows = this.menu.map((item, origIdx) => ({
        item,
        origIdx,
        normStatus: this.normalizeStatus(item.status)
      }));

      if (this.viewState.filterName) {
        const q = this.viewState.filterName.toLowerCase();
        rows = rows.filter(
          (r) =>
            String(r.item.name || '').toLowerCase().includes(q) ||
            String(r.item.nameEn || '').toLowerCase().includes(q) ||
            String(r.item.descVi || '').toLowerCase().includes(q)
        );
      }
      if (this.viewState.filterCat && this.viewState.filterCat !== 'all') {
        rows = rows.filter((r) => (r.item.category || '') === this.viewState.filterCat);
      }
      if (this.viewState.filterPrice && this.viewState.filterPrice !== 'all') {
        const targetPrice = Number(this.viewState.filterPrice);
        rows = rows.filter((r) => this.parsePriceNum(r.item.price) === targetPrice);
      }
      if (this.viewState.filterStatus && this.viewState.filterStatus !== 'all') {
        rows = rows.filter((r) => r.normStatus === this.viewState.filterStatus);
      }

      if (this.viewState.col) {
        const mul = this.viewState.dir === 'asc' ? 1 : -1;
        const statusOrder = { active: 0, pending: 1, deleted: 2 };
        rows.sort((a, b) => {
          if (this.viewState.col === 'price') {
            return (this.parsePriceNum(a.item.price) - this.parsePriceNum(b.item.price)) * mul;
          }
          if (this.viewState.col === 'status') {
            return (statusOrder[a.normStatus] - statusOrder[b.normStatus]) * mul;
          }
          if (this.viewState.col === 'category') {
            return String(a.item.category || '').localeCompare(String(b.item.category || ''), 'vi') * mul;
          }
          return String(a.item.name || '').localeCompare(String(b.item.name || ''), 'vi', { numeric: true }) * mul;
        });
      }

      return rows;
    }

    renderRowHtml({ item, origIdx: idx, normStatus }) {
      const { escapeHtml } = window.NatifAdminUtils;
      const rowTone =
        normStatus === 'deleted'
          ? 'opacity-60 bg-light-error-container/15'
          : normStatus === 'pending'
            ? 'bg-light-secondary-container/10'
            : '';
      const statusCls =
        normStatus === 'deleted'
          ? 'text-light-error border-light-error/40'
          : normStatus === 'pending'
            ? 'text-light-secondary border-light-secondary/40'
            : 'text-light-primary border-light-outline-variant';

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

      const quickActions =
        normStatus === 'deleted'
          ? `<div class="inline-flex items-center gap-1">
               <button type="button" data-set-status="active" data-idx="${idx}" title="Khôi phục (Active)" class="px-2 py-1 rounded-md bg-light-surface-variant text-light-primary hover:bg-light-primary hover:text-white font-label text-[12px] transition-colors">Active</button>
               <button type="button" data-hard-delete="${idx}" title="Xóa vĩnh viễn khỏi DB" class="p-1.5 rounded-md text-light-error hover:bg-light-error-container/40"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete_forever</span></button>
             </div>`
          : `<div class="inline-flex items-center gap-1">
               <button type="button" data-set-status="${normStatus === 'active' ? 'pending' : 'active'}" data-idx="${idx}" title="${normStatus === 'active' ? 'Chuyển sang Pending (tạm ẩn)' : 'Chuyển sang Active (đang bán)'}" class="px-2 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-[12px] text-light-on-surface transition-colors">${normStatus === 'active' ? 'Pending' : 'Active'}</button>
               <button type="button" data-set-status="deleted" data-idx="${idx}" title="Chuyển vào Deleted (xóa mềm)" class="p-1.5 rounded-md text-light-error hover:bg-light-error-container/40"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span></button>
             </div>`;

      return `
      <tr class="align-top ${rowTone}">
        <td class="px-4 py-3">${preview}</td>
        <td class="px-4 py-3 min-w-[260px]">
          <div class="flex flex-col gap-1.5">
            <input type="text" data-menu-field="name" data-idx="${idx}" value="${escapeHtml(item.name)}" placeholder="Tên món (VN)..." class="w-full px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface ${normStatus === 'deleted' ? 'line-through' : ''} focus:border-light-primary focus:outline-none">
            <input type="text" data-menu-field="nameEn" data-idx="${idx}" value="${escapeHtml(item.nameEn || '')}" placeholder="Tên tiếng Anh (tùy chọn)..." class="w-full px-3 py-1.5 rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/70 text-label-sm text-light-on-surface-variant focus:border-light-primary focus:outline-none">
            <input type="text" data-menu-field="descVi" data-idx="${idx}" value="${escapeHtml(item.descVi || '')}" placeholder="Mô tả ngắn khi khách bấm xem món..." class="w-full px-3 py-1.5 rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/70 text-label-sm text-light-on-surface-variant focus:border-light-primary focus:outline-none">
          </div>
        </td>
        <td class="px-4 py-3">
          <select data-menu-field="category" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:outline-none">
            ${this.renderCategoryOptions(item.category || 'Signature')}
          </select>
        </td>
        <td class="px-4 py-3">
          <input type="text" data-menu-field="price" data-idx="${idx}" value="${escapeHtml(item.price)}" class="w-28 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-primary tabular-nums focus:border-light-primary focus:outline-none">
        </td>
        <td class="px-4 py-3">
          <select data-menu-field="status" data-idx="${idx}" class="px-3 py-1.5 rounded-md bg-light-surface-container-low border font-label text-label-sm focus:outline-none ${statusCls}">
            <option value="active" ${normStatus === 'active' ? 'selected' : ''}>Active (Đang bán)</option>
            <option value="pending" ${normStatus === 'pending' ? 'selected' : ''}>Pending (Tạm ẩn)</option>
            <option value="deleted" ${normStatus === 'deleted' ? 'selected' : ''}>Deleted (Đã xóa)</option>
          </select>
        </td>
        <td class="px-4 py-3">${quickActions}</td>
      </tr>`;
    }

    renderRows() {
      if (!this.tbody) return;
      const rows = this.getFilteredAndSortedRows();

      const countEl = document.getElementById('cafe-filter-count');
      if (countEl) countEl.textContent = `${rows.length} / ${this.menu.length} món`;

      if (this.resetFiltersBtn) {
        const hasFilter = Boolean(
          this.viewState.filterName ||
            this.viewState.filterCat !== 'all' ||
            this.viewState.filterPrice !== 'all' ||
            this.viewState.filterStatus !== 'all'
        );
        this.resetFiltersBtn.classList.toggle('hidden', !hasFilter);
      }

      if (rows.length === 0) {
        this.tbody.innerHTML =
          '<tr><td colspan="6" class="px-6 py-8 text-center text-body-md text-light-on-surface-variant">Không có món nào khớp bộ lọc hiện tại.</td></tr>';
        return;
      }

      this.tbody.innerHTML = rows.map((row) => this.renderRowHtml(row)).join('');
      this.bindRowEvents();
    }

    bindRowEvents() {
      const { compressImageFile, uploadImageToCloud, showToast } = window.NatifAdminUtils;

      this.tbody.querySelectorAll('[data-menu-field]').forEach((el) => {
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, () => {
          const i = Number(el.getAttribute('data-idx'));
          const field = el.getAttribute('data-menu-field');
          if (this.menu[i]) {
            this.menu[i][field] = el.value;
            if (field === 'status' || field === 'category') this.redraw();
          }
        });
      });

      this.tbody.querySelectorAll('[data-set-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-idx'));
          const nextStatus = btn.getAttribute('data-set-status');
          if (!this.menu[i] || !nextStatus) return;
          this.menu[i].status = nextStatus;
          this.redraw();
        });
      });

      this.tbody.querySelectorAll('[data-hard-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-hard-delete'));
          if (!this.menu[i]) return;
          if (!window.confirm(`Xóa vĩnh viễn món "${this.menu[i].name || 'này'}"?`)) return;
          this.menu.splice(i, 1);
          this.redraw();
        });
      });

      this.tbody.querySelectorAll('[data-menu-photo]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const i = Number(input.getAttribute('data-menu-photo'));
          if (!this.menu[i]) return;
          try {
            // Enforce strictly 1 photo per drink (uploads to Cloud CDN if configured)
            const compressed = await compressImageFile(file, 900, 0.85);
            this.menu[i].photo = await uploadImageToCloud(compressed, file.name || `drink-${i + 1}`);
            delete this.menu[i].photos;
            this.redraw();
            showToast('Đã cập nhật 1 ảnh duy nhất cho món! Nhấn "Lưu & Cập nhật web" để đồng bộ Firebase.', 'ok');
          } catch (err) {
            showToast(err.message || 'Không thể đọc ảnh.', 'err');
          } finally {
            e.target.value = '';
          }
        });
      });

      this.tbody.querySelectorAll('[data-clear-menu-photo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-clear-menu-photo'));
          if (!this.menu[i]) return;
          this.menu[i].photo = '';
          delete this.menu[i].photos;
          this.redraw();
        });
      });
    }

    redraw() {
      this.syncFilterOptions();
      this.syncSortHeaders();
      this.renderRows();
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeMenuTable = CafeMenuTable;
})();
