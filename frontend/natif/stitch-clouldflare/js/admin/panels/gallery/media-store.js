/**
 * OOP Controller: Firebase Media Store (List/Grid View, Sort & Single-Item CRUD)
 * (js/admin/panels/gallery/media-store.js)
 * Template: components/admin/panels/gallery/media-store.html
 *
 * Composes:
 *  - MediaStoreAlbums      (media-store-albums.js)
 *  - MediaStoreBulkActions (media-store-bulk.js)
 */
(function () {
  'use strict';

  const VIEW_MODE_KEY = 'natif_media_view_mode';

  class MediaStoreManager {
    constructor(ctx) {
      this.ctx = ctx;
      this.activeCat = 'all';
      this.viewMode = localStorage.getItem(VIEW_MODE_KEY) === 'list' ? 'list' : 'grid';
      this.sortBy = 'default';
      this.sortDir = 'desc';

      const { MediaStoreAlbums, MediaStoreBulkActions } = window.NatifGalleryModules;
      this.mediaStoreAlbums = new MediaStoreAlbums(ctx, this);
      this.mediaStoreBulkActions = new MediaStoreBulkActions(ctx, this);
    }

    init() {
      this.mediaStoreAlbums.init();
      this.mediaStoreBulkActions.init();
      this.bindViewAndSortEvents();
      this.render();
    }

    isSelected(id) {
      return this.mediaStoreBulkActions.isSelected(id);
    }

    setSelected(id, checked) {
      this.mediaStoreBulkActions.setSelected(id, checked);
    }

    getFilteredStore() {
      const { store } = this.ctx;
      const base = this.activeCat === 'all' ? [...store] : store.filter((item) => item.category === this.activeCat);
      if (this.sortBy === 'default') return base;
      const mul = this.sortDir === 'asc' ? 1 : -1;
      return base.sort((a, b) => {
        if (this.sortBy === 'size') {
          return (this.ctx.getDataUrlBytes(a.dataUrl, a) - this.ctx.getDataUrlBytes(b.dataUrl, b)) * mul;
        }
        if (this.sortBy === 'name') {
          return String(a.name || a.id || '').localeCompare(String(b.name || b.id || ''), 'vi', { numeric: true }) * mul;
        }
        if (this.sortBy === 'album') {
          return this.ctx.getAlbumLabel(a.category).localeCompare(this.ctx.getAlbumLabel(b.category), 'vi') * mul;
        }
        return 0;
      });
    }

    syncSortSelectUI() {
      const sel = document.getElementById('select-store-sort');
      if (!sel) return;
      const val = `${this.sortBy}:${this.sortDir}`;
      if (Array.from(sel.options).some((o) => o.value === val)) sel.value = val;
    }

    syncViewToggleUI() {
      const listBtn = document.getElementById('btn-view-list');
      const gridBtn = document.getElementById('btn-view-grid');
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

    renderListView(grid, filtered) {
      const { escapeHtml } = this.ctx;
      const sortArrow = (col) =>
        this.sortBy !== col
          ? '<span class="opacity-40 text-[12px]">↕</span>'
          : this.sortDir === 'asc'
            ? '<span class="text-light-primary text-[12px]">↑</span>'
            : '<span class="text-light-primary text-[12px]">↓</span>';
      const colCls = (col) =>
        this.sortBy === col
          ? 'text-light-primary font-semibold'
          : 'text-light-on-surface-variant hover:text-light-on-surface';

      const headerRow = `
        <div class="hidden md:flex items-center gap-3 px-3 py-2 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 font-label text-label-sm select-none">
          <span class="w-[84px] shrink-0 text-light-on-surface-variant">Ảnh</span>
          <button type="button" data-sort-col="name" class="flex-1 min-w-[180px] inline-flex items-center gap-1 text-left transition-colors ${colCls('name')}"><span>Tên ảnh</span>${sortArrow('name')}</button>
          <button type="button" data-sort-col="album" class="w-40 shrink-0 inline-flex items-center gap-1 text-left transition-colors ${colCls('album')}"><span>Album</span>${sortArrow('album')}</button>
          <button type="button" data-sort-col="size" class="w-24 shrink-0 inline-flex items-center justify-end gap-1 text-right transition-colors ${colCls('size')}"><span>Dung lượng</span>${sortArrow('size')}</button>
          <span class="w-[152px] shrink-0 text-right text-light-on-surface-variant">Thao tác</span>
        </div>`;

      grid.innerHTML =
        headerRow +
        filtered
          .map((item) => {
            const isSel = this.isSelected(item.id);
            const rowCls = isSel
              ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/35'
              : 'border-light-outline-variant/50 bg-light-surface-container-low/45 hover:bg-light-surface-container-low';
            return `
        <article data-card-id="${escapeHtml(item.id)}" class="${rowCls} rounded-lg border px-3 py-2 flex flex-wrap md:flex-nowrap items-center gap-3 transition-all">
          <div class="flex items-center gap-3 shrink-0 select-none">
            <input type="checkbox" data-select-media="${escapeHtml(item.id)}" ${isSel ? 'checked' : ''} title="Chọn ảnh (giữ Shift để chọn khoảng)" class="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" data-preview-media="${escapeHtml(item.id)}" loading="lazy" title="Nhấn để xem chi tiết &amp; phóng to ảnh" class="w-16 h-12 rounded-md object-cover bg-light-surface-container border border-light-outline-variant/40 cursor-zoom-in hover:ring-2 hover:ring-light-primary/60 transition-all">
          </div>
          <div class="flex-1 min-w-[180px] flex items-center gap-1.5">
            <input type="text" data-edit-name="${escapeHtml(item.id)}" data-orig-name="${escapeHtml(item.name || '')}" value="${escapeHtml(item.name || '')}" placeholder="Tên / Chú thích ảnh..." class="flex-1 min-w-0 px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none" />
            <div data-name-actions="${escapeHtml(item.id)}" class="hidden items-center gap-1 shrink-0">
              <button type="button" data-save-name="${escapeHtml(item.id)}" title="Lưu tên ảnh" class="inline-flex items-center justify-center w-7 h-7 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
              </button>
              <button type="button" data-cancel-name="${escapeHtml(item.id)}" title="Hủy đổi tên" class="inline-flex items-center justify-center w-7 h-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-error transition-colors">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
              </button>
            </div>
          </div>
          <select data-edit-cat="${escapeHtml(item.id)}" class="w-40 shrink-0 px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none">
            ${this.ctx.renderAlbumSelectOptions(item.category, false)}
          </select>
          <span data-size-badge="${escapeHtml(item.id)}" class="w-28 text-right font-mono text-label-sm text-light-on-surface-variant tabular-nums shrink-0">${escapeHtml(this.ctx.formatBytes(this.ctx.getDataUrlBytes(item.dataUrl, item), this.ctx.isCloudUrl(item.dataUrl)))}</span>
          <div class="flex items-center justify-end gap-1.5 w-[152px] shrink-0">
            <label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span><span>Đổi ảnh</span>
              <input type="file" accept="image/*" class="hidden" data-replace-id="${escapeHtml(item.id)}">
            </label>
            <button type="button" data-delete-id="${escapeHtml(item.id)}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-light-error hover:bg-light-error-container/40 font-label text-label-sm">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span><span>Xóa</span>
            </button>
          </div>
        </article>`;
          })
          .join('');

      grid.querySelectorAll('[data-sort-col]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const col = btn.getAttribute('data-sort-col');
          if (this.sortBy === col) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
          else {
            this.sortBy = col;
            this.sortDir = col === 'size' ? 'desc' : 'asc';
          }
          this.render();
        });
      });
    }

    renderGridView(grid, filtered) {
      const { escapeHtml } = this.ctx;
      grid.innerHTML = filtered
        .map((item) => {
          const isSel = this.isSelected(item.id);
          const cardCls = isSel
            ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/30'
            : 'border-light-outline-variant/50 bg-light-surface-container-low/50';
          return `
        <article data-card-id="${escapeHtml(item.id)}" class="${cardCls} rounded-lg overflow-hidden border flex flex-col justify-between transition-all">
          <div class="relative h-40 bg-light-surface-container select-none group">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" data-preview-media="${escapeHtml(item.id)}" loading="lazy" title="Nhấn để xem chi tiết &amp; phóng to ảnh" class="w-full h-full object-cover cursor-zoom-in ${isSel ? 'opacity-90' : ''}">
            <label class="absolute top-2 left-2 z-10 inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/95 shadow border border-light-outline-variant cursor-pointer" title="Chọn ảnh (giữ Shift để chọn khoảng)">
              <input type="checkbox" data-select-media="${escapeHtml(item.id)}" ${isSel ? 'checked' : ''} class="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer">
            </label>
            <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(this.ctx.getAlbumLabel(item.category))}</span>
            <span data-size-badge="${escapeHtml(item.id)}" class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-mono text-[11px] tabular-nums backdrop-blur-sm">${escapeHtml(this.ctx.formatBytes(this.ctx.getDataUrlBytes(item.dataUrl, item), this.ctx.isCloudUrl(item.dataUrl)))}</span>
          </div>
          <div class="p-3.5 flex flex-col gap-2.5">
            <div class="flex items-center gap-1.5">
              <input type="text" data-edit-name="${escapeHtml(item.id)}" data-orig-name="${escapeHtml(item.name || '')}" value="${escapeHtml(item.name || '')}" placeholder="Tên / Chú thích ảnh..." class="flex-1 min-w-0 px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none" />
              <div data-name-actions="${escapeHtml(item.id)}" class="hidden items-center gap-1 shrink-0">
                <button type="button" data-save-name="${escapeHtml(item.id)}" title="Lưu tên ảnh" class="inline-flex items-center justify-center w-7 h-7 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors">
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
                </button>
                <button type="button" data-cancel-name="${escapeHtml(item.id)}" title="Hủy đổi tên" class="inline-flex items-center justify-center w-7 h-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-error transition-colors">
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
                </button>
              </div>
            </div>
            <select data-edit-cat="${escapeHtml(item.id)}" class="w-full px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none">
              ${this.ctx.renderAlbumSelectOptions(item.category, false)}
            </select>
            <div class="flex items-center justify-between gap-2 pt-1">
              <label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span><span>Đổi ảnh</span>
                <input type="file" accept="image/*" class="hidden" data-replace-id="${escapeHtml(item.id)}">
              </label>
              <button type="button" data-delete-id="${escapeHtml(item.id)}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-light-error hover:bg-light-error-container/40 font-label text-label-sm">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span><span>Xóa</span>
              </button>
            </div>
          </div>
        </article>`;
        })
        .join('');
    }

    bindItemEvents(grid, filtered) {
      const { store, siteData, persist, showToast } = this.ctx;

      grid.querySelectorAll('[data-select-media]').forEach((chk) => {
        chk.addEventListener('click', (e) => {
          e.stopPropagation();
          this.mediaStoreBulkActions.handleSelect(chk.getAttribute('data-select-media'), e.shiftKey, filtered);
        });
      });

      grid.querySelectorAll('[data-preview-media]').forEach((imgEl) => {
        imgEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = imgEl.getAttribute('data-preview-media');
          if (e.shiftKey) {
            this.mediaStoreBulkActions.handleSelect(id, true, filtered);
            return;
          }
          this.ctx.openMediaDetail(id);
        });
      });

      grid.querySelectorAll('[data-edit-name]').forEach((input) => {
        const id = input.getAttribute('data-edit-name');
        const actionsEl = grid.querySelector(`[data-name-actions="${CSS.escape(id)}"]`);
        const saveBtn = grid.querySelector(`[data-save-name="${CSS.escape(id)}"]`);
        const cancelBtn = grid.querySelector(`[data-cancel-name="${CSS.escape(id)}"]`);

        const toggleActions = () => {
          const orig = input.getAttribute('data-orig-name') || '';
          const dirty = input.value.trim() !== orig.trim();
          actionsEl?.classList.toggle('hidden', !dirty);
          actionsEl?.classList.toggle('flex', dirty);
          input.classList.toggle('border-light-primary', dirty);
        };

        const commitSave = async () => {
          const target = store.find((x) => x.id === id);
          if (!target) return;
          const nextName = input.value.trim();
          target.name = nextName;
          input.value = nextName;
          input.setAttribute('data-orig-name', nextName);
          toggleActions();
          await persist(siteData, 'Đã cập nhật tên ảnh!');
        };

        const cancelEdit = () => {
          input.value = input.getAttribute('data-orig-name') || '';
          toggleActions();
        };

        input.addEventListener('input', toggleActions);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitSave();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
          }
        });
        saveBtn?.addEventListener('click', commitSave);
        cancelBtn?.addEventListener('click', cancelEdit);
      });

      grid.querySelectorAll('[data-edit-cat]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          const target = store.find((x) => x.id === sel.getAttribute('data-edit-cat'));
          if (target) {
            target.category = sel.value;
            this.render();
            await persist(siteData, 'Đã chuyển album ảnh!');
          }
        });
      });

      grid.querySelectorAll('[data-replace-id]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const target = store.find((x) => x.id === input.getAttribute('data-replace-id'));
          if (!target) return;
          try {
            const isMenu = target.category === 'coffeeMenu';
            const nextUrl = await this.ctx.processUploadFile(file, isMenu ? 2200 : 1440, isMenu ? 0.86 : 0.82);
            if (!this.ctx.checkQuotaOrToast(this.ctx.getDataUrlBytes(nextUrl), this.ctx.getDataUrlBytes(target.dataUrl))) return;
            target.dataUrl = nextUrl;
            this.render();
            await persist(siteData, 'Đã thay ảnh mới lên Firebase!');
          } catch (err) {
            showToast(err.message, 'err');
          } finally {
            e.target.value = '';
          }
        });
      });

      grid.querySelectorAll('[data-delete-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-delete-id');
          const idx = store.findIndex((x) => x.id === id);
          if (idx === -1) return;
          store.splice(idx, 1);
          this.mediaStoreBulkActions.deleteId(id);
          this.render();
          this.ctx.syncSlideBadges();
          await persist(siteData, 'Đã xóa ảnh khỏi Kho Firebase!');
        });
      });
    }

    render() {
      this.mediaStoreAlbums.syncUploadSelect();
      this.mediaStoreAlbums.renderFilterTabs();
      this.syncViewToggleUI();
      this.syncSortSelectUI();

      const grid = document.getElementById('media-store-grid');
      if (!grid) return;

      const filtered = this.getFilteredStore();
      this.mediaStoreBulkActions.updateBulkBar();

      grid.className =
        this.viewMode === 'list'
          ? 'flex flex-col gap-2'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4';

      if (filtered.length === 0) {
        grid.innerHTML =
          '<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong album này. Bấm "Thêm ảnh vào kho" để tải lên.</div>';
        return;
      }

      if (this.viewMode === 'list') this.renderListView(grid, filtered);
      else this.renderGridView(grid, filtered);

      this.bindItemEvents(grid, filtered);
    }

    bindViewAndSortEvents() {
      document.getElementById('select-store-sort')?.addEventListener('change', (e) => {
        const [col, dir] = String(e.target.value || 'default:desc').split(':');
        this.sortBy = col || 'default';
        this.sortDir = dir === 'asc' ? 'asc' : 'desc';
        this.render();
      });

      document.getElementById('btn-view-list')?.addEventListener('click', () => {
        this.viewMode = 'list';
        localStorage.setItem(VIEW_MODE_KEY, 'list');
        this.render();
      });

      document.getElementById('btn-view-grid')?.addEventListener('click', () => {
        this.viewMode = 'grid';
        localStorage.setItem(VIEW_MODE_KEY, 'grid');
        this.render();
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.MediaStoreManager = MediaStoreManager;
})();
