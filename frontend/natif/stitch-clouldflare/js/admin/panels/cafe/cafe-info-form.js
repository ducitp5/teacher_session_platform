/**
 * Admin Café Sub-Controller: General Info Modal + Café Cover/Slide Picker (reusing #gallery Modals)
 * (js/admin/panels/cafe/cafe-info-form.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class CafeInfoForm {
    constructor(siteData, onUpdate, mainEl) {
      this.siteData = siteData;
      this.cafe = siteData.cafe;
      this.onUpdate = onUpdate;
      this.mainEl = mainEl;
      this.mediaPickerModal = null;
      this.mediaDetailModal = null;
    }

    init() {
      this.modalEl = document.getElementById('cafe-info-modal');
      this.formEl = document.getElementById('cafe-info-form');
      this.hoursEl = document.getElementById('cafe-hours-vi');
      this.discountEl = document.getElementById('cafe-discount-vi');
      this.descViEl = document.getElementById('cafe-desc-vi');
      this.descEnEl = document.getElementById('cafe-desc-en');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      this.initSharedGalleryModals();

      document.getElementById('btn-edit-cafe-info')?.addEventListener('click', () => this.open());
      document.getElementById('btn-cafe-open-slides')?.addEventListener('click', () => this.openSlidePicker());
      document.getElementById('view-cafe-photo-box')?.addEventListener('click', () => this.openSlidePicker());
      document.getElementById('input-cafe-photo-upload')?.addEventListener('change', (e) => this.handleDirectUpload(e));

      document.getElementById('cim-close')?.addEventListener('click', () => this.close());
      document.getElementById('cim-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) this.close();
      };
      document.addEventListener('keydown', activeKeyHandler);

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
      this.renderSummary();
    }

    initSharedGalleryModals() {
      if (!window.NatifGalleryModules?.MediaPickerModal) return;
      const { escapeHtml, ensureMediaAlbums, ensureMediaStore, persist, showToast } = window.NatifAdminUtils;
      const albums = ensureMediaAlbums(this.siteData);
      const store = ensureMediaStore(this.siteData);
      const isCloudUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

      const pickerCtx = {
        mainEl: this.mainEl || document.getElementById('admin-panel-root'),
        siteData: this.siteData,
        albums,
        store,
        escapeHtml,
        persist,
        showToast,
        isCloudUrl,
        getDataUrlBytes: (dataUrl, itemOpt = null) => {
          if (itemOpt && typeof itemOpt.bytes === 'number' && itemOpt.bytes > 0) return itemOpt.bytes;
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) return Math.round((dataUrl.length * 3) / 4);
          return 0;
        },
        formatBytes: (bytes, isCloud = false) => {
          if (!bytes) return isCloud ? 'Cloud CDN' : '0 KB';
          const s = bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
          return isCloud ? `CDN • ${s}` : s;
        },
        getAlbumLabel: (albumId) => albums.find((a) => a.id === albumId)?.nameVi || 'Bìa & Chung',
        getFilteredStore: () => store,
        isMediaSelected: () => false,
        setMediaSelected: () => {},
        renderStore: () => this.renderSummary(),
        syncSlideBadges: () => this.renderSummary(),
        openMediaDetail: (id, customList) => this.mediaDetailModal?.open(id, customList)
      };

      this.mediaPickerModal = new window.NatifGalleryModules.MediaPickerModal(pickerCtx);
      this.mediaDetailModal = new window.NatifGalleryModules.MediaDetailModal(pickerCtx);
      this.mediaPickerModal.init();
      this.mediaDetailModal.init();
    }

    openSlidePicker() {
      if (!this.mediaPickerModal) return;
      const { ensureMediaStore, persist } = window.NatifAdminUtils;
      const store = ensureMediaStore(this.siteData);
      const curIds = Array.isArray(this.cafe.slidePhotoIds) ? this.cafe.slidePhotoIds : [];
      const curCoverItem = store.find((x) => x.dataUrl === (this.cafe.photo || ''));

      this.mediaPickerModal.open(
        'Quản lý Slide & Ảnh Bìa — NATIF Café',
        async (result) => {
          const ids = Array.isArray(result?.ids) ? result.ids : [];
          const coverId = result?.coverId || null;
          this.cafe.slidePhotoIds = ids;
          if (ids.length > 0) {
            const chosenCover =
              (coverId && ids.includes(coverId) ? store.find((x) => x.id === coverId) : null) ||
              store.find((x) => x.id === ids[0]);
            if (chosenCover) this.cafe.photo = chosenCover.dataUrl;
          }
          this.renderSummary();
          await persist(
            this.siteData,
            ids.length > 0 ? `Đã lưu ${ids.length} ảnh slide cho "NATIF Café"!` : 'Đã đưa slide "NATIF Café" về mặc định!'
          );
        },
        'coffeeSpace',
        {
          initialIds: curIds,
          initialCoverId: curCoverItem?.id || null
        }
      );
    }

    async handleDirectUpload(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      const { compressImageFile, uploadImageToCloud, ensureMediaStore, persist, showToast } = window.NatifAdminUtils;
      const store = ensureMediaStore(this.siteData);

      try {
        showToast('Đang tải ảnh NATIF Café lên Cloudinary...', 'ok');
        const processed = await compressImageFile(file, 1440, 0.82);
        const url = await uploadImageToCloud(processed, file.name);
        const newId = 'media-' + Date.now();
        store.unshift({
          id: newId,
          name: file.name.replace(/\.[^.]+$/, ''),
          category: 'coffeeSpace',
          dataUrl: url,
          createdAt: new Date().toISOString()
        });
        this.cafe.photo = url;
        const curIds = Array.isArray(this.cafe.slidePhotoIds) ? this.cafe.slidePhotoIds : [];
        this.cafe.slidePhotoIds = [newId, ...curIds.filter((id) => id !== newId)];
        this.renderSummary();
        await persist(this.siteData, 'Đã tải ảnh mới cho NATIF Café lên Cloudinary & Firebase!');
      } catch (err) {
        showToast(err.message || 'Lỗi tải ảnh NATIF Café.', 'err');
      } finally {
        e.target.value = '';
      }
    }

    renderSummary() {
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val || '—';
      };

      const store = Array.isArray(this.siteData.mediaStore) ? this.siteData.mediaStore : [];
      const ids = Array.isArray(this.cafe.slidePhotoIds) ? this.cafe.slidePhotoIds : [];
      const imgEl = document.getElementById('view-cafe-photo');
      const countEl = document.getElementById('view-cafe-slide-count');
      if (imgEl) {
        const firstById = ids.length > 0 ? store.find((m) => m.id === ids[0])?.dataUrl : '';
        imgEl.src = this.cafe.photo || firstById || './img/natif_cafe_mezzanine.jpg';
      }
      if (countEl) {
        countEl.textContent = ids.length > 0 ? `${ids.length} ảnh slide` : 'Mặc định';
      }

      set('view-cafe-hours-vi', this.cafe.hoursTextVi || this.cafe.hours);
      set('view-cafe-discount-vi', this.cafe.discountVi);
      set('view-cafe-desc-vi', this.cafe.descVi);
      set('view-cafe-desc-en', this.cafe.descEn);
    }

    open() {
      if (!this.modalEl) return;
      if (this.hoursEl) this.hoursEl.value = this.cafe.hoursTextVi || '';
      if (this.discountEl) this.discountEl.value = this.cafe.discountVi || '';
      if (this.descViEl) this.descViEl.value = this.cafe.descVi || '';
      if (this.descEnEl) this.descEnEl.value = this.cafe.descEn || '';
      this.modalEl.classList.remove('hidden');
      this.hoursEl?.focus();
    }

    close() {
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      const { persist } = window.NatifAdminUtils;
      this.cafe.hoursTextVi = (this.hoursEl?.value || '').trim();
      this.cafe.discountVi = (this.discountEl?.value || '').trim();
      this.cafe.descVi = (this.descViEl?.value || '').trim();
      this.cafe.descEn = (this.descEnEl?.value || '').trim();

      const match = this.cafe.hoursTextVi.match(/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/);
      if (match) this.cafe.hours = match[0];

      this.renderSummary();
      this.close();
      if (typeof this.onUpdate === 'function') this.onUpdate();
      await persist(this.siteData, 'Đã lưu thông tin NATIF Café lên Firebase!');
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeInfoForm = CafeInfoForm;
})();
