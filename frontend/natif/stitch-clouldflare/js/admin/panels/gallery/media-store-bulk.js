/**
 * OOP Helper: Media Store Multi-Select & Bulk Actions
 * (js/admin/panels/gallery/media-store-bulk.js)
 *
 * Manages selected IDs, Shift+Click range selection, instant <1ms DOM class toggling,
 * Select All / Clear, Bulk Move Album, Bulk Set Covers, and Bulk Delete.
 */
(function () {
  'use strict';

  class MediaStoreBulkActions {
    constructor(ctx, storeManager) {
      this.ctx = ctx;
      this.storeManager = storeManager;
      this.selectedIds = new Set();
      this.lastSelectedId = null;
    }

    init() {
      this.bindBulkButtons();
    }

    isSelected(id) {
      return this.selectedIds.has(id);
    }

    setSelected(id, checked) {
      if (checked) this.selectedIds.add(id);
      else this.selectedIds.delete(id);
      this.lastSelectedId = id;
      this.syncSelectionUI();
    }

    deleteId(id) {
      this.selectedIds.delete(id);
      if (this.lastSelectedId === id) this.lastSelectedId = null;
    }

    handleSelect(id, shiftKey, filtered) {
      if (shiftKey && this.lastSelectedId) {
        const startIdx = filtered.findIndex((x) => x.id === this.lastSelectedId);
        const endIdx = filtered.findIndex((x) => x.id === id);
        if (startIdx !== -1 && endIdx !== -1) {
          const from = Math.min(startIdx, endIdx);
          const to = Math.max(startIdx, endIdx);
          for (let i = from; i <= to; i++) this.selectedIds.add(filtered[i].id);
          this.lastSelectedId = id;
          this.syncSelectionUI();
          return;
        }
      }
      if (this.selectedIds.has(id)) this.selectedIds.delete(id);
      else this.selectedIds.add(id);
      this.lastSelectedId = id;
      this.syncSelectionUI();
    }

    updateBulkBar() {
      const validIds = new Set(this.ctx.store.map((x) => x.id));
      Array.from(this.selectedIds).forEach((id) => {
        if (!validIds.has(id)) this.selectedIds.delete(id);
      });
      if (this.lastSelectedId && !validIds.has(this.lastSelectedId)) this.lastSelectedId = null;

      const filtered = this.storeManager.getFilteredStore();
      const allFilteredSelected = filtered.length > 0 && filtered.every((item) => this.selectedIds.has(item.id));

      const selectAllLbl = document.getElementById('btn-media-select-all-label');
      if (selectAllLbl) {
        selectAllLbl.textContent = allFilteredSelected
          ? `Bỏ chọn nhóm này (${filtered.length})`
          : `Chọn tất cả (${filtered.length})`;
      }

      const countEl = document.getElementById('store-selected-count');
      const actionsEl = document.getElementById('store-bulk-actions');
      const delLbl = document.getElementById('btn-media-delete-sel-label');

      if (this.selectedIds.size > 0) {
        if (countEl) {
          countEl.textContent = `Đã chọn ${this.selectedIds.size} ảnh (giữ Shift để chọn khoảng)`;
          countEl.classList.add('text-light-primary', 'font-semibold');
          countEl.classList.remove('text-light-on-surface-variant');
        }
        if (delLbl) delLbl.textContent = `Xóa đã chọn (${this.selectedIds.size})`;
        actionsEl?.classList.remove('hidden');
      } else {
        if (countEl) {
          countEl.textContent = 'Nhấn chọn hoặc giữ Shift để chọn nhiều ảnh liên tiếp';
          countEl.classList.remove('text-light-primary', 'font-semibold');
          countEl.classList.add('text-light-on-surface-variant');
        }
        actionsEl?.classList.add('hidden');
      }
    }

    syncSelectionUI() {
      const grid = document.getElementById('media-store-grid');
      if (grid) {
        const isList = this.storeManager.viewMode === 'list';
        grid.querySelectorAll('[data-card-id]').forEach((card) => {
          const id = card.getAttribute('data-card-id');
          const isSel = this.selectedIds.has(id);
          const chk = card.querySelector('[data-select-media]');
          if (chk) chk.checked = isSel;

          card.classList.toggle('ring-2', isSel);
          card.classList.toggle('ring-light-primary', isSel);
          card.classList.toggle('border-light-primary', isSel);
          card.classList.toggle('border-light-outline-variant/50', !isSel);
          if (isList) {
            card.classList.toggle('bg-light-surface-variant/35', isSel);
            card.classList.toggle('bg-light-surface-container-low/45', !isSel);
          } else {
            card.classList.toggle('bg-light-surface-variant/30', isSel);
            card.classList.toggle('bg-light-surface-container-low/50', !isSel);
            card.querySelector('img')?.classList.toggle('opacity-90', isSel);
          }
        });
      }
      this.updateBulkBar();
    }

    bindBulkButtons() {
      const { store, siteData, persist, showToast } = this.ctx;

      document.getElementById('btn-media-select-all')?.addEventListener('click', () => {
        const filtered = this.storeManager.getFilteredStore();
        if (filtered.length === 0) return;
        const allSelected = filtered.every((item) => this.selectedIds.has(item.id));
        filtered.forEach((item) => {
          if (allSelected) this.selectedIds.delete(item.id);
          else this.selectedIds.add(item.id);
        });
        this.lastSelectedId = null;
        this.syncSelectionUI();
      });

      document.getElementById('btn-media-clear-sel')?.addEventListener('click', () => {
        this.selectedIds.clear();
        this.lastSelectedId = null;
        this.syncSelectionUI();
      });

      document.getElementById('btn-media-move-sel')?.addEventListener('click', async () => {
        if (this.selectedIds.size === 0) return;
        const targetCat = document.getElementById('select-bulk-move-album')?.value;
        if (!targetCat) return;
        let moved = 0;
        store.forEach((item) => {
          if (this.selectedIds.has(item.id) && item.category !== targetCat) {
            item.category = targetCat;
            moved++;
          }
        });
        this.selectedIds.clear();
        this.lastSelectedId = null;
        this.storeManager.render();
        if (moved > 0) {
          await persist(siteData, `Đã chuyển ${moved} ảnh sang album "${this.ctx.getAlbumLabel(targetCat)}"!`);
        } else {
          showToast(`Các ảnh đã chọn đều đang ở trong "${this.ctx.getAlbumLabel(targetCat)}".`, 'ok');
        }
      });

      document.getElementById('btn-media-set-covers')?.addEventListener('click', async () => {
        if (this.selectedIds.size === 0) return;
        const ordered = this.storeManager
          .getFilteredStore()
          .filter((item) => this.selectedIds.has(item.id))
          .map((item) => item.id);
        this.selectedIds.clear();
        this.lastSelectedId = null;
        this.syncSelectionUI();
        await this.ctx.saveActiveSectionSlides(ordered);
      });

      document.getElementById('btn-media-delete-sel')?.addEventListener('click', async () => {
        const count = this.selectedIds.size;
        if (count === 0) return;
        if (!window.confirm(`Bạn có chắc muốn xóa ${count} ảnh đã chọn khỏi Kho Firebase không?`)) return;
        for (let i = store.length - 1; i >= 0; i--) {
          if (this.selectedIds.has(store[i].id)) store.splice(i, 1);
        }
        this.selectedIds.clear();
        this.storeManager.render();
        this.ctx.syncSlideBadges();
        await persist(siteData, `Đã xóa ${count} ảnh khỏi Kho Firebase!`);
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.MediaStoreBulkActions = MediaStoreBulkActions;
})();
