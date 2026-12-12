/**
 * OOP Helper: Media Store Albums & Multi-File Upload
 * (js/admin/panels/gallery/media-store-albums.js)
 *
 * Manages album filter tabs, creating/deleting custom albums, syncing upload/move selects,
 * and batch uploading images into the Firebase Media Store.
 */
(function () {
  'use strict';

  class MediaStoreAlbums {
    constructor(ctx, storeManager) {
      this.ctx = ctx;
      this.storeManager = storeManager;
    }

    init() {
      this.bindAlbumCreator();
      this.bindUploadInput();
    }

    syncUploadSelect() {
      const { albums } = this.ctx;
      const activeCat = this.storeManager.activeCat;

      const uploadSel = document.getElementById('store-upload-cat');
      if (uploadSel) {
        const prev = uploadSel.value || (activeCat !== 'all' ? activeCat : 'apt1br');
        const validPrev = albums.some((a) => a.id === prev) ? prev : albums[0]?.id || 'apt1br';
        uploadSel.innerHTML = this.ctx.renderAlbumSelectOptions(validPrev, true);
      }

      const bulkMoveSel = document.getElementById('select-bulk-move-album');
      if (bulkMoveSel) {
        const prevMove = bulkMoveSel.value;
        const fallbackMove = albums.find((a) => a.id !== activeCat)?.id || albums[0]?.id || 'general';
        const validMove = albums.some((a) => a.id === prevMove) ? prevMove : fallbackMove;
        bulkMoveSel.innerHTML = this.ctx.renderAlbumSelectOptions(validMove, false);
      }
    }

    renderFilterTabs() {
      const { store, albums, escapeHtml, siteData, persist } = this.ctx;
      const activeCat = this.storeManager.activeCat;

      const badgeEl = document.getElementById('store-total-badge');
      if (badgeEl) badgeEl.textContent = `${store.length} ảnh`;
      this.ctx.updateStorageMeter();

      const tabsEl = document.getElementById('store-filter-tabs');
      if (!tabsEl) return;

      const activeCls =
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';

      const allBtn = `<button type="button" data-store-cat="all" class="${activeCat === 'all' ? activeCls : inactiveCls}"><span>Tất cả (${store.length})</span></button>`;
      const albumBtns = albums
        .map((a) => {
          const count = store.filter((x) => x.category === a.id).length;
          const delBtn = !a.system
            ? `<span role="button" tabindex="0" data-delete-album="${escapeHtml(a.id)}" title="Xóa album" class="ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-black/20 text-[13px] leading-none">×</span>`
            : '';
          return `<button type="button" data-store-cat="${escapeHtml(a.id)}" class="${activeCat === a.id ? activeCls : inactiveCls}"><span>${escapeHtml(a.nameVi)} (${count})</span>${delBtn}</button>`;
        })
        .join('');

      tabsEl.innerHTML = allBtn + albumBtns;

      tabsEl.querySelectorAll('[data-store-cat]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (e.target.closest('[data-delete-album]')) return;
          const nextCat = btn.getAttribute('data-store-cat') || 'all';
          this.storeManager.activeCat = nextCat;
          const uploadSel = document.getElementById('store-upload-cat');
          if (uploadSel && nextCat !== 'all') uploadSel.value = nextCat;
          this.storeManager.render();
        });
      });

      tabsEl.querySelectorAll('[data-delete-album]').forEach((delEl) => {
        delEl.addEventListener('click', async (e) => {
          e.stopPropagation();
          const albumId = delEl.getAttribute('data-delete-album');
          const idx = albums.findIndex((a) => a.id === albumId && !a.system);
          if (idx === -1) return;
          const removed = albums[idx];
          store.forEach((item) => {
            if (item.category === albumId) item.category = 'general';
          });
          albums.splice(idx, 1);
          if (this.storeManager.activeCat === albumId) this.storeManager.activeCat = 'all';
          this.storeManager.render();
          await persist(siteData, `Đã xóa album "${removed.nameVi}" (ảnh được chuyển về Bìa & Chung).`);
        });
      });
    }

    bindAlbumCreator() {
      const { albums, siteData, persist } = this.ctx;
      const albumForm = document.getElementById('form-create-album');
      const albumViInput = document.getElementById('input-new-album-vi');
      const albumEnInput = document.getElementById('input-new-album-en');

      document.getElementById('btn-toggle-create-album')?.addEventListener('click', () => {
        albumForm?.classList.toggle('hidden');
        if (albumForm && !albumForm.classList.contains('hidden')) albumViInput?.focus();
      });

      document.getElementById('btn-cancel-create-album')?.addEventListener('click', () => {
        albumForm?.classList.add('hidden');
        albumForm?.reset();
      });

      albumForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameVi = (albumViInput?.value || '').trim();
        const nameEn = (albumEnInput?.value || '').trim() || nameVi;
        if (!nameVi) return;

        const newAlbum = { id: 'album-' + Date.now(), nameVi, nameEn, system: false };
        const genIdx = albums.findIndex((a) => a.id === 'general');
        if (genIdx >= 0) albums.splice(genIdx, 0, newAlbum);
        else albums.push(newAlbum);

        this.storeManager.activeCat = newAlbum.id;
        albumForm.reset();
        albumForm.classList.add('hidden');
        this.storeManager.render();
        await persist(siteData, `Đã tạo album "${nameVi}"!`);
      });
    }

    bindUploadInput() {
      const { store, siteData, persist, showToast } = this.ctx;

      document.getElementById('input-store-upload')?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        const cat = document.getElementById('store-upload-cat')?.value || 'apt1br';
        showToast(`Đang nén & tải ${files.length} ảnh lên Cloud...`, 'ok');
        try {
          let addedCount = 0;
          for (let i = 0; i < files.length; i++) {
            const f = files[i];
            const isMenu = cat === 'coffeeMenu';
            const dataUrl = await this.ctx.processUploadFile(f, isMenu ? 2200 : 1440, isMenu ? 0.86 : 0.82);
            if (!this.ctx.checkQuotaOrToast(this.ctx.getDataUrlBytes(dataUrl))) break;
            store.unshift({
              id: `media-${Date.now()}-${i}`,
              name: f.name.replace(/\.[^.]+$/, '') || `${this.ctx.getAlbumLabel(cat)} mới`,
              category: cat,
              dataUrl,
              createdAt: new Date().toISOString()
            });
            addedCount++;
          }
          if (addedCount > 0) {
            this.storeManager.activeCat = cat;
            this.storeManager.render();
            await persist(siteData, `Đã thêm ${addedCount} ảnh vào "${this.ctx.getAlbumLabel(cat)}"!`);
          }
        } catch (err) {
          showToast(err.message || 'Lỗi khi tải ảnh lên.', 'err');
        } finally {
          e.target.value = '';
        }
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.MediaStoreAlbums = MediaStoreAlbums;
})();
