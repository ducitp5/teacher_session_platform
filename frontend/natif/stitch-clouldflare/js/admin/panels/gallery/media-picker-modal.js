/**
 * OOP Controller: Reusable Media Picker & Slide CRUD Modal
 * (js/admin/panels/gallery/media-picker-modal.js)
 * Template: components/admin/panels/gallery/media-picker-modal.html
 */
(function () {
  'use strict';

  const PICKER_VIEW_KEY = 'natif_picker_view_mode';

  class MediaPickerModal {
    constructor(ctx) {
      this.ctx = ctx;
      this.modal = document.getElementById('media-picker-modal');
      this.titleEl = document.getElementById('picker-modal-title');
      this.subEl = document.getElementById('picker-modal-sub');
      this.tabsEl = document.getElementById('picker-filter-tabs');
      this.grid = document.getElementById('picker-grid');
      this.footer = document.getElementById('picker-multi-footer');
      this.tools = document.getElementById('picker-multi-tools');
      this.selectedWrap = document.getElementById('picker-selected-wrap');
      this.selectedStrip = document.getElementById('picker-selected-strip');
      this.selectedStripCount = document.getElementById('picker-selected-strip-count');
      this.multiCount = document.getElementById('picker-multi-count');

      this.viewMode = localStorage.getItem(PICKER_VIEW_KEY) === 'list' ? 'list' : 'grid';
      this.cat = 'all';
      this.callback = null;
      this.multiMode = false;
      this.selectedIds = [];
      this.coverId = null;
      this.lastId = null;
    }

    init() {
      this.bindStaticEvents();
    }

    getList() {
      const { store } = this.ctx;
      return this.cat === 'all' ? store : store.filter((x) => x.category === this.cat);
    }

    syncViewToggleUI() {
      const listBtn = document.getElementById('btn-picker-view-list');
      const gridBtn = document.getElementById('btn-picker-view-grid');
      const activeCls = ['bg-light-surface-variant', 'text-light-primary'];
      const inactiveCls = ['text-light-on-surface', 'hover:bg-light-surface-container-low'];

      const applyState = (btn, isActive) => {
        if (!btn) return;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        const chk = btn.querySelector('[data-view-check]');
        if (isActive) {
          btn.classList.add(...activeCls);
          btn.classList.remove(...inactiveCls);
          chk?.classList.remove('hidden');
        } else {
          btn.classList.remove(...activeCls);
          btn.classList.add(...inactiveCls);
          chk?.classList.add('hidden');
        }
      };

      applyState(listBtn, this.viewMode === 'list');
      applyState(gridBtn, this.viewMode === 'grid');
    }

    open(title, onSelect, defaultCat = 'all', multiOpts = null) {
      this.callback = onSelect;
      this.cat = defaultCat;
      this.multiMode = Boolean(multiOpts);
      this.selectedIds = this.multiMode && Array.isArray(multiOpts.initialIds) ? [...multiOpts.initialIds] : [];
      this.coverId = this.multiMode ? multiOpts.initialCoverId || this.selectedIds[0] || null : null;
      this.lastId = null;

      if (this.titleEl) this.titleEl.textContent = title;
      if (this.subEl) {
        this.subEl.textContent = this.multiMode
          ? 'Chọn nhiều ảnh (giữ Shift để chọn liên tiếp), bấm ★ để chọn 1 Ảnh bìa rồi bấm Lưu'
          : 'Nhấn vào ảnh bất kỳ để áp dụng ngay';
      }
      this.footer?.classList.toggle('hidden', !this.multiMode);
      this.tools?.classList.toggle('hidden', !this.multiMode);
      this.modal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      this.renderGrid();
    }

    close() {
      this.modal?.classList.add('hidden');
      document.body.style.overflow = '';
      this.callback = null;
      this.multiMode = false;
      this.selectedIds = [];
      this.coverId = null;
      this.lastId = null;
      this.footer?.classList.add('hidden');
      this.tools?.classList.add('hidden');
      this.selectedWrap?.classList.add('hidden');
    }

    renderSelectedStrip() {
      if (!this.multiMode || !this.selectedWrap || !this.selectedStrip) return;
      const { store, escapeHtml } = this.ctx;
      const byId = new Map(store.map((x) => [x.id, x]));
      this.selectedIds = this.selectedIds.filter((id) => byId.has(id));
      if (this.selectedIds.length > 0 && !this.selectedIds.includes(this.coverId)) {
        this.coverId = this.selectedIds[0];
      }
      if (this.selectedIds.length === 0) {
        this.coverId = null;
        this.selectedWrap.classList.add('hidden');
        this.selectedStrip.innerHTML = '';
        return;
      }

      this.selectedWrap.classList.remove('hidden');
      if (this.selectedStripCount) this.selectedStripCount.textContent = `${this.selectedIds.length} ảnh`;

      this.selectedStrip.innerHTML = this.selectedIds
        .map((id, idx) => {
          const item = byId.get(id);
          const isCover = id === this.coverId;
          const borderCls = isCover
            ? 'ring-2 ring-light-secondary border-light-secondary'
            : 'border-light-outline-variant/60';
          const starBtn = isCover
            ? `<button type="button" data-pstrip-cover="${escapeHtml(id)}" title="Đang là Ảnh bìa" class="w-full py-0.5 px-1 bg-light-secondary text-white font-label text-[10px] font-semibold inline-flex items-center justify-center gap-0.5"><span class="material-symbols-outlined text-[12px]" aria-hidden="true">star</span><span>Ảnh bìa</span></button>`
            : `<button type="button" data-pstrip-cover="${escapeHtml(id)}" title="Chọn làm Ảnh bìa" class="w-full py-0.5 px-1 bg-light-surface-container-low hover:bg-light-surface-variant text-light-on-surface-variant hover:text-light-primary font-label text-[10px] inline-flex items-center justify-center gap-0.5"><span class="material-symbols-outlined text-[12px]" aria-hidden="true">star_outline</span><span>Làm bìa</span></button>`;

          return `
        <div class="shrink-0 w-28 rounded-md overflow-hidden border ${borderCls} bg-light-surface-container-lowest shadow-sm flex flex-col">
          <div class="relative bg-light-surface-container">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" data-pstrip-zoom="${escapeHtml(id)}" title="Nhấn để phóng to &amp; xem chi tiết ảnh" class="w-full h-16 object-cover cursor-zoom-in hover:opacity-90 transition-opacity">
            <span class="absolute top-1 left-1 px-1 rounded bg-light-primary text-white font-mono text-[10px] font-semibold pointer-events-none">#${idx + 1}</span>
            <button type="button" data-pstrip-remove="${escapeHtml(id)}" title="Bỏ ảnh này" class="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/70 hover:bg-light-error text-white inline-flex items-center justify-center text-[11px] leading-none">×</button>
          </div>
          ${starBtn}
          <div class="px-1 py-0.5 flex items-center justify-between border-t border-light-outline-variant/30">
            <button type="button" data-pstrip-move="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Sang trái" class="text-light-on-surface-variant hover:text-light-primary disabled:opacity-30"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">chevron_left</span></button>
            <span class="font-label text-[10px] text-light-on-surface-variant truncate px-0.5">${escapeHtml(item.name || id)}</span>
            <button type="button" data-pstrip-move="${idx}" data-dir="1" ${idx === this.selectedIds.length - 1 ? 'disabled' : ''} title="Sang phải" class="text-light-on-surface-variant hover:text-light-primary disabled:opacity-30"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">chevron_right</span></button>
          </div>
        </div>`;
        })
        .join('');

      this.selectedStrip.querySelectorAll('[data-pstrip-zoom]').forEach((imgEl) => {
        imgEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const zid = imgEl.getAttribute('data-pstrip-zoom');
          const stripItems = this.selectedIds.map((id) => byId.get(id)).filter(Boolean);
          this.ctx.openMediaDetail(zid, stripItems);
        });
      });

      this.selectedStrip.querySelectorAll('[data-pstrip-cover]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.coverId = btn.getAttribute('data-pstrip-cover');
          this.renderSelectedStrip();
        });
      });

      this.selectedStrip.querySelectorAll('[data-pstrip-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rid = btn.getAttribute('data-pstrip-remove');
          this.selectedIds = this.selectedIds.filter((x) => x !== rid);
          this.syncSelectionUI();
        });
      });

      this.selectedStrip.querySelectorAll('[data-pstrip-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-pstrip-move'));
          const dir = Number(btn.getAttribute('data-dir'));
          const next = idx + dir;
          if (next < 0 || next >= this.selectedIds.length) return;
          [this.selectedIds[idx], this.selectedIds[next]] = [this.selectedIds[next], this.selectedIds[idx]];
          this.syncSelectionUI();
        });
      });
    }

    syncSelectionUI() {
      if (!this.multiMode) return;
      this.renderSelectedStrip();
      if (this.multiCount) this.multiCount.textContent = `Đã chọn ${this.selectedIds.length} ảnh`;
      const confirmBtn = document.getElementById('btn-picker-confirm');
      if (confirmBtn) confirmBtn.textContent = `Lưu danh sách (${this.selectedIds.length} ảnh)`;

      const list = this.getList();
      const allInTabSelected = list.length > 0 && list.every((x) => this.selectedIds.includes(x.id));
      const selAllLbl = document.getElementById('btn-picker-select-all-label');
      if (selAllLbl) {
        selAllLbl.textContent = allInTabSelected
          ? `Bỏ chọn nhóm này (${list.length})`
          : `Chọn tất cả (${list.length})`;
      }

      this.grid?.querySelectorAll('[data-pick-item]').forEach((btn) => {
        const id = btn.getAttribute('data-pick-item');
        const orderIdx = this.selectedIds.indexOf(id);
        const isSel = orderIdx !== -1;
        btn.classList.toggle('ring-2', isSel);
        btn.classList.toggle('ring-light-primary', isSel);
        btn.classList.toggle('border-light-primary', isSel);
        btn.classList.toggle('bg-light-surface-variant/35', isSel && this.viewMode === 'list');
        const badge = btn.querySelector('[data-pick-order]');
        if (badge) {
          badge.textContent = isSel ? `#${orderIdx + 1}` : '';
          badge.classList.toggle('hidden', !isSel);
        }
        const chk = btn.querySelector('[data-pick-chk]');
        if (chk) chk.checked = isSel;
      });
    }

    renderGrid() {
      if (!this.grid) return;
      const { store, albums, escapeHtml } = this.ctx;
      this.syncViewToggleUI();

      const activeCls = 'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';

      if (this.tabsEl) {
        const allTab = `<button type="button" data-picker-cat="all" class="${this.cat === 'all' ? activeCls : inactiveCls}">Tất cả (${store.length})</button>`;
        const albumTabs = albums
          .map((a) => {
            const cnt = store.filter((x) => x.category === a.id).length;
            return `<button type="button" data-picker-cat="${escapeHtml(a.id)}" class="${this.cat === a.id ? activeCls : inactiveCls}">${escapeHtml(a.nameVi)} (${cnt})</button>`;
          })
          .join('');
        this.tabsEl.innerHTML = allTab + albumTabs;
        this.tabsEl.querySelectorAll('[data-picker-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.cat = btn.getAttribute('data-picker-cat') || 'all';
            this.lastId = null;
            this.renderGrid();
          });
        });
      }

      const list = this.getList();
      this.grid.className =
        this.viewMode === 'list' ? 'flex flex-col gap-2' : 'grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4';

      if (list.length === 0) {
        this.grid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong album này.</div>`;
        this.syncSelectionUI();
        return;
      }

      if (this.viewMode === 'list') {
        this.grid.innerHTML = list
          .map((item) => {
            const orderIdx = this.multiMode ? this.selectedIds.indexOf(item.id) : -1;
            const isSel = orderIdx !== -1;
            return `
          <button type="button" data-pick-item="${escapeHtml(item.id)}" class="w-full px-3 py-2 rounded-lg border ${isSel ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/35' : 'border-light-outline-variant/60 bg-light-surface-container-low/50 hover:bg-light-surface-container-low'} flex items-center justify-between gap-3 text-left transition-all select-none">
            <div class="flex items-center gap-3 min-w-0">
              ${this.multiMode ? `<input type="checkbox" data-pick-chk ${isSel ? 'checked' : ''} tabindex="-1" class="w-4 h-4 rounded border-light-outline text-light-primary pointer-events-none shrink-0">` : ''}
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-16 h-12 rounded-md object-cover bg-light-surface-container border border-light-outline-variant/40 shrink-0">
              <div class="flex flex-col min-w-0">
                <span class="font-label text-label-sm text-light-on-surface truncate">${escapeHtml(item.name || item.id)}</span>
                <span class="font-label text-[11px] text-light-on-surface-variant">${escapeHtml(this.ctx.getAlbumLabel(item.category))}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="font-mono text-[11px] text-light-on-surface-variant tabular-nums">${escapeHtml(this.ctx.formatBytes(this.ctx.getDataUrlBytes(item.dataUrl)))}</span>
              <span role="button" tabindex="0" data-picker-zoom="${escapeHtml(item.id)}" title="Phóng to ảnh" class="p-1 rounded-md hover:bg-black/10 text-light-on-surface-variant hover:text-light-primary inline-flex items-center justify-center"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">zoom_in</span></span>
              <span data-pick-order class="${isSel ? '' : 'hidden'} px-2 py-0.5 rounded-full bg-light-primary text-white font-mono text-label-sm font-semibold">${isSel ? '#' + (orderIdx + 1) : ''}</span>
            </div>
          </button>`;
          })
          .join('');
      } else {
        this.grid.innerHTML = list
          .map((item) => {
            const orderIdx = this.multiMode ? this.selectedIds.indexOf(item.id) : -1;
            const isSel = orderIdx !== -1;
            return `
          <button type="button" data-pick-item="${escapeHtml(item.id)}" class="group block w-full text-left rounded-lg overflow-hidden border ${isSel ? 'ring-2 ring-light-primary border-light-primary' : 'border-light-outline-variant/60'} hover:border-light-primary hover:ring-2 hover:ring-light-primary/30 transition-all bg-light-surface-container-low shadow-sm select-none">
            <div class="relative w-full h-32 sm:h-44 lg:h-48 overflow-hidden bg-light-surface-container">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
              <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(this.ctx.getAlbumLabel(item.category))}</span>
              <span role="button" tabindex="0" data-picker-zoom="${escapeHtml(item.id)}" title="Phóng to ảnh" class="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/65 hover:bg-light-primary text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">zoom_in</span></span>
              <span data-pick-order class="${isSel ? '' : 'hidden'} absolute top-2 right-2 px-2 py-0.5 rounded-full bg-light-primary text-white font-mono text-label-sm font-semibold shadow">${isSel ? '#' + (orderIdx + 1) : ''}</span>
            </div>
            <div class="px-3 py-2.5 truncate font-label text-label-sm text-light-on-surface bg-light-surface-container-lowest border-t border-light-outline-variant/40">${escapeHtml(item.name || item.id)}</div>
          </button>`;
          })
          .join('');
      }

      this.grid.querySelectorAll('[data-picker-zoom]').forEach((zBtn) => {
        zBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          this.ctx.openMediaDetail(zBtn.getAttribute('data-picker-zoom'), list);
        });
      });

      this.grid.querySelectorAll('[data-pick-item]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          const id = btn.getAttribute('data-pick-item');
          if (this.multiMode) {
            if (e.shiftKey && this.lastId) {
              const startIdx = list.findIndex((x) => x.id === this.lastId);
              const endIdx = list.findIndex((x) => x.id === id);
              if (startIdx !== -1 && endIdx !== -1) {
                const from = Math.min(startIdx, endIdx);
                const to = Math.max(startIdx, endIdx);
                for (let i = from; i <= to; i++) {
                  if (!this.selectedIds.includes(list[i].id)) this.selectedIds.push(list[i].id);
                }
                this.lastId = id;
                this.syncSelectionUI();
                return;
              }
            }
            const pos = this.selectedIds.indexOf(id);
            if (pos === -1) this.selectedIds.push(id);
            else this.selectedIds.splice(pos, 1);
            this.lastId = id;
            this.syncSelectionUI();
            return;
          }
          const picked = store.find((x) => x.id === id);
          const cb = this.callback;
          this.close();
          if (picked && typeof cb === 'function') await cb(picked);
        });
      });

      this.syncSelectionUI();
    }

    bindStaticEvents() {
      document.getElementById('btn-picker-reset')?.addEventListener('click', async () => {
        const cb = this.callback;
        this.close();
        if (typeof cb === 'function') await cb({ ids: [], coverId: null });
      });

      document.getElementById('btn-picker-confirm')?.addEventListener('click', async () => {
        const cb = this.callback;
        const result = { ids: [...this.selectedIds], coverId: this.coverId };
        this.close();
        if (typeof cb === 'function') await cb(result);
      });

      document.getElementById('btn-picker-view-list')?.addEventListener('click', () => {
        this.viewMode = 'list';
        localStorage.setItem(PICKER_VIEW_KEY, 'list');
        this.renderGrid();
      });

      document.getElementById('btn-picker-view-grid')?.addEventListener('click', () => {
        this.viewMode = 'grid';
        localStorage.setItem(PICKER_VIEW_KEY, 'grid');
        this.renderGrid();
      });

      document.getElementById('btn-picker-select-all')?.addEventListener('click', () => {
        if (!this.multiMode) return;
        const list = this.getList();
        if (list.length === 0) return;
        const allSelected = list.every((x) => this.selectedIds.includes(x.id));
        if (allSelected) {
          const tabIds = new Set(list.map((x) => x.id));
          this.selectedIds = this.selectedIds.filter((id) => !tabIds.has(id));
        } else {
          list.forEach((x) => {
            if (!this.selectedIds.includes(x.id)) this.selectedIds.push(x.id);
          });
        }
        this.lastId = null;
        this.syncSelectionUI();
      });

      document.getElementById('btn-picker-deselect-all')?.addEventListener('click', () => {
        if (!this.multiMode) return;
        this.selectedIds = [];
        this.lastId = null;
        this.syncSelectionUI();
      });

      document.getElementById('btn-picker-cancel')?.addEventListener('click', () => this.close());
      document.getElementById('btn-close-picker')?.addEventListener('click', () => this.close());
      this.modal?.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.MediaPickerModal = MediaPickerModal;
})();
