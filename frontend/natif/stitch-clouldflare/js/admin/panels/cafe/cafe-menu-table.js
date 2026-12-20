/**
 * Admin Café Sub-Controller: Read-only Menu Table + Sort, Filter & Modal CRUD Triggers
 * (js/admin/panels/cafe/cafe-menu-table.js)
 */
(function () {
  'use strict';

  const STATUS_META = {
    active: { label: 'Đang bán', badgeCls: 'bg-emerald-100 text-emerald-800' },
    pending: { label: 'Tạm ngừng', badgeCls: 'bg-amber-100 text-amber-800' },
    deleted: { label: 'Đã xóa', badgeCls: 'bg-rose-100 text-rose-800' }
  };

  class CafeMenuTable {
    constructor(mainEl, siteData, callbacks = {}) {
      this.mainEl = mainEl;
      this.siteData = siteData;
      this.menu = siteData.cafe.menu;
      this.onOpenModal = callbacks.onOpenModal;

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

    populateDynamicFilters() {
      const { escapeHtml } = window.NatifAdminUtils;

      if (this.filterCatSelect) {
        const cats = [];
        this.menu.forEach((m) => {
          if (m?.category && !cats.includes(m.category)) cats.push(m.category);
        });
        const cur = this.viewState.filterCat;
        this.filterCatSelect.innerHTML =
          '<option value="all">Tất cả</option>' +
          cats.map((c) => `<option value="${escapeHtml(c)}" ${c === cur ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
      }

      if (this.filterPriceSelect) {
        const prices = Array.from(new Set(this.menu.map((m) => this.parsePriceNum(m?.price)).filter((n) => n > 0))).sort(
          (a, b) => a - b
        );
        const cur = this.viewState.filterPrice;
        this.filterPriceSelect.innerHTML =
          '<option value="all">Tất cả</option>' +
          prices
            .map((p) => `<option value="${p}" ${String(p) === cur ? 'selected' : ''}>${p.toLocaleString('vi-VN')}đ</option>`)
            .join('');
      }
    }

    updateSortIcons() {
      this.mainEl.querySelectorAll('[data-cafe-sort]').forEach((btn) => {
        const col = btn.getAttribute('data-cafe-sort');
        const icon = btn.querySelector('[data-sort-icon]');
        if (!icon) return;
        if (this.viewState.col === col) {
          icon.textContent = this.viewState.dir === 'asc' ? '↑' : '↓';
          icon.classList.remove('opacity-40');
          icon.classList.add('text-light-primary', 'opacity-100');
        } else {
          icon.textContent = '↕';
          icon.classList.add('opacity-40');
          icon.classList.remove('text-light-primary', 'opacity-100');
        }
      });

      const hasFilter = Boolean(
        this.viewState.filterName ||
          this.viewState.filterCat !== 'all' ||
          this.viewState.filterPrice !== 'all' ||
          this.viewState.filterStatus !== 'all' ||
          this.viewState.col
      );
      this.resetFiltersBtn?.classList.toggle('hidden', !hasFilter);
    }

    getFilteredRows() {
      const nameQ = this.viewState.filterName.toLowerCase();
      const rows = this.menu
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => {
          if (!item) return false;
          const st = this.normalizeStatus(item.status);
          if (this.viewState.filterStatus !== 'all' && st !== this.viewState.filterStatus) return false;
          if (this.viewState.filterCat !== 'all' && (item.category || '') !== this.viewState.filterCat) return false;
          if (this.viewState.filterPrice !== 'all' && String(this.parsePriceNum(item.price)) !== this.viewState.filterPrice) {
            return false;
          }
          if (nameQ) {
            const hay = [item.name, item.nameEn, item.descVi, item.descEn].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(nameQ)) return false;
          }
          return true;
        });

      if (this.viewState.col) {
        const dir = this.viewState.dir === 'desc' ? -1 : 1;
        rows.sort((a, b) => {
          let cmp = 0;
          if (this.viewState.col === 'name') {
            cmp = String(a.item.name || '').localeCompare(String(b.item.name || ''), 'vi');
          } else if (this.viewState.col === 'category') {
            cmp = String(a.item.category || '').localeCompare(String(b.item.category || ''), 'vi');
          } else if (this.viewState.col === 'price') {
            cmp = this.parsePriceNum(a.item.price) - this.parsePriceNum(b.item.price);
          } else if (this.viewState.col === 'status') {
            cmp = this.normalizeStatus(a.item.status).localeCompare(this.normalizeStatus(b.item.status));
          }
          return cmp !== 0 ? cmp * dir : a.idx - b.idx;
        });
      }

      return rows;
    }

    renderRows() {
      if (!this.tbody) return;
      const { escapeHtml } = window.NatifAdminUtils;
      const rows = this.getFilteredRows();

      const countEl = document.getElementById('cafe-filter-count');
      if (countEl) countEl.textContent = `${rows.length} / ${this.menu.length} món`;

      if (rows.length === 0) {
        this.tbody.innerHTML =
          '<tr><td colspan="6" class="px-6 py-10 text-center font-body text-body-md text-light-on-surface-variant">Không tìm thấy món phù hợp bộ lọc.</td></tr>';
        return;
      }

      this.tbody.innerHTML = rows
        .map(({ item, idx }) => {
          const st = this.normalizeStatus(item.status);
          const meta = STATUS_META[st] || STATUS_META.active;
          const thumb = item.photo
            ? `<img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name || '')}" loading="lazy" class="w-12 h-12 rounded-lg object-cover border border-light-outline-variant/50">`
            : '<div class="w-12 h-12 rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 flex items-center justify-center text-light-on-surface-variant"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">local_cafe</span></div>';

          const rowOpacity = st === 'deleted' ? 'opacity-60 bg-rose-50/40' : 'hover:bg-light-surface-container-low/40';
          const priceStr = item.price ? (String(item.price).includes('đ') ? item.price : `${item.price}đ`) : '—';

          return `
          <tr class="${rowOpacity} transition-colors">
            <td class="px-4 py-3">${thumb}</td>
            <td class="px-4 py-3 whitespace-normal min-w-[220px] max-w-[340px]">
              <div class="flex flex-col gap-0.5">
                <span class="font-title text-label-lg text-light-on-surface">${escapeHtml(item.name || 'Chưa đặt tên')}</span>
                ${item.nameEn ? `<span class="font-label text-[11px] text-light-on-surface-variant">${escapeHtml(item.nameEn)}</span>` : ''}
                ${item.descVi ? `<p class="font-body text-[12px] text-light-on-surface-variant line-clamp-2">${escapeHtml(item.descVi)}</p>` : ''}
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/50 font-label text-[12px] text-light-on-surface">${escapeHtml(item.category || 'Signature')}</span>
            </td>
            <td class="px-4 py-3 font-mono text-mono-md font-semibold text-light-primary tabular-nums">${escapeHtml(priceStr)}</td>
            <td class="px-4 py-3">
              <span class="px-2.5 py-0.5 rounded-full font-label text-[11px] ${meta.badgeCls}">${meta.label}</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <button type="button" data-drink-edit="${idx}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-[12px] transition-colors">
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">edit</span>
                  <span>Sửa</span>
                </button>
                ${
                  st === 'deleted'
                    ? `<button type="button" data-drink-restore="${idx}" title="Khôi phục món" class="p-1.5 rounded-md bg-emerald-100 text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restore</span>
                      </button>
                      <button type="button" data-drink-perm-del="${idx}" title="Xóa vĩnh viễn" class="p-1.5 rounded-md bg-rose-100 text-rose-700 hover:bg-rose-600 hover:text-white transition-colors">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete_forever</span>
                      </button>`
                    : `<button type="button" data-drink-soft-del="${idx}" title="Chuyển vào Đã xóa" class="p-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-error hover:bg-light-error hover:text-white transition-colors">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                      </button>`
                }
              </div>
            </td>
          </tr>`;
        })
        .join('');

      this.bindRowActions();
    }

    bindRowActions() {
      const { persist } = window.NatifAdminUtils;

      this.tbody.querySelectorAll('[data-drink-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onOpenModal === 'function') this.onOpenModal(Number(btn.getAttribute('data-drink-edit')));
        });
      });

      this.tbody.querySelectorAll('[data-drink-soft-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-drink-soft-del'));
          if (!this.menu[i]) return;
          this.menu[i].status = 'deleted';
          this.redraw();
          await persist(this.siteData, `Đã chuyển món "${this.menu[i].name}" sang Đã xóa.`);
        });
      });

      this.tbody.querySelectorAll('[data-drink-restore]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-drink-restore'));
          if (!this.menu[i]) return;
          this.menu[i].status = 'active';
          this.redraw();
          await persist(this.siteData, `Đã khôi phục món "${this.menu[i].name}"!`);
        });
      });

      this.tbody.querySelectorAll('[data-drink-perm-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const i = Number(btn.getAttribute('data-drink-perm-del'));
          const item = this.menu[i];
          if (!item || !window.confirm(`Xóa vĩnh viễn món "${item.name}"?`)) return;
          this.menu.splice(i, 1);
          this.redraw();
          await persist(this.siteData, `Đã xóa vĩnh viễn món "${item.name}".`);
        });
      });
    }

    redraw() {
      this.populateDynamicFilters();
      this.updateSortIcons();
      this.renderRows();
    }

    bindToolbarEvents() {
      this.filterNameInput?.addEventListener('input', () => {
        this.viewState.filterName = (this.filterNameInput.value || '').trim();
        this.updateSortIcons();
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
        this.viewState = { col: '', dir: 'asc', filterName: '', filterCat: 'all', filterPrice: 'all', filterStatus: 'all' };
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
        if (typeof this.onOpenModal === 'function') this.onOpenModal(-1, defaultCat);
      });
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeMenuTable = CafeMenuTable;
})();
