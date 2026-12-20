/**
 * Admin Rooms Sub-Module: Apartment 1BR / 2BR Copy + Cover/Slide Picker (reusing #gallery Modals)
 * (js/admin/panels/rooms/apt-copy-modal.js)
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  class RoomAptCopyEditor {
    constructor(siteData, mainEl) {
      this.siteData = siteData;
      this.mainEl = mainEl;
      this.editingKey = '';
      this.mediaPickerModal = null;
      this.mediaDetailModal = null;
    }

    ensureAptCopy() {
      const apts = (this.siteData.apartments = this.siteData.apartments || {});
      apts['1br'] = apts['1br'] || { vi: {}, en: {} };
      apts['2br'] = apts['2br'] || { vi: {}, en: {} };
      apts['1br'].vi = apts['1br'].vi || {};
      apts['1br'].en = apts['1br'].en || {};
      apts['2br'].vi = apts['2br'].vi || {};
      apts['2br'].en = apts['2br'].en || {};
    }

    init() {
      this.ensureAptCopy();
      this.modalEl = document.getElementById('rooms-apt-copy-modal');
      this.formEl = document.getElementById('rooms-apt-copy-form');
      this.titleEl = document.getElementById('rac-title');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      this.initSharedGalleryModals();

      document.querySelectorAll('[data-edit-apt-copy]').forEach((btn) => {
        btn.addEventListener('click', () => this.open(btn.getAttribute('data-edit-apt-copy') || '1br'));
      });

      document.querySelectorAll('[data-open-apt-slides]').forEach((el) => {
        el.addEventListener('click', () => this.openSlidePicker(el.getAttribute('data-open-apt-slides') || '1br'));
      });

      document.querySelectorAll('[data-upload-apt-photo]').forEach((input) => {
        input.addEventListener('change', (e) =>
          this.handleDirectUpload(e, input.getAttribute('data-upload-apt-photo') || '1br')
        );
      });

      document.getElementById('rac-close')?.addEventListener('click', () => this.close());
      document.getElementById('rac-cancel')?.addEventListener('click', () => this.close());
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

    openSlidePicker(key) {
      if (!this.mediaPickerModal) return;
      const { ensureMediaStore, persist } = window.NatifAdminUtils;
      const store = ensureMediaStore(this.siteData);
      const apt = this.siteData.apartments[key];
      const label = key === '2br' ? 'Căn hộ 2PN (50m²)' : 'Căn hộ 1PN (30m²)';
      const defaultCat = key === '2br' ? 'apt2br' : 'apt1br';
      const curIds = Array.isArray(apt?.slidePhotoIds) ? apt.slidePhotoIds : [];
      const curCoverItem = store.find((x) => x.dataUrl === (apt?.photo || ''));

      this.mediaPickerModal.open(
        `Quản lý Slide & Ảnh Bìa — ${label}`,
        async (result) => {
          const ids = Array.isArray(result?.ids) ? result.ids : [];
          const coverId = result?.coverId || null;
          apt.slidePhotoIds = ids;
          if (ids.length > 0) {
            const chosenCover =
              (coverId && ids.includes(coverId) ? store.find((x) => x.id === coverId) : null) ||
              store.find((x) => x.id === ids[0]);
            if (chosenCover) apt.photo = chosenCover.dataUrl;
          }
          this.renderSummary();
          await persist(
            this.siteData,
            ids.length > 0 ? `Đã lưu ${ids.length} ảnh slide cho "${label}"!` : `Đã đưa slide "${label}" về mặc định!`
          );
        },
        defaultCat,
        {
          initialIds: curIds,
          initialCoverId: curCoverItem?.id || null
        }
      );
    }

    async handleDirectUpload(e, key) {
      const file = e.target.files?.[0];
      if (!file) return;
      const { compressImageFile, uploadImageToCloud, ensureMediaStore, persist, showToast } = window.NatifAdminUtils;
      const store = ensureMediaStore(this.siteData);
      const apt = this.siteData.apartments[key];
      const albumCat = key === '2br' ? 'apt2br' : 'apt1br';
      const label = key === '2br' ? 'Căn hộ 2PN' : 'Căn hộ 1PN';

      try {
        showToast(`Đang tải ảnh ${label} lên Cloudinary...`, 'ok');
        const processed = await compressImageFile(file, 1440, 0.82);
        const url = await uploadImageToCloud(processed, file.name);
        const newId = 'media-' + Date.now();
        store.unshift({
          id: newId,
          name: file.name.replace(/\.[^.]+$/, ''),
          category: albumCat,
          dataUrl: url,
          createdAt: new Date().toISOString()
        });
        apt.photo = url;
        const curIds = Array.isArray(apt.slidePhotoIds) ? apt.slidePhotoIds : [];
        apt.slidePhotoIds = [newId, ...curIds.filter((id) => id !== newId)];
        this.renderSummary();
        await persist(this.siteData, `Đã tải ảnh mới cho ${label} lên Cloudinary & Firebase!`);
      } catch (err) {
        showToast(err.message || 'Lỗi tải ảnh.', 'err');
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
      const a1 = this.siteData.apartments['1br'];
      const a2 = this.siteData.apartments['2br'];

      const syncPhoto = (apt, imgId, badgeId, fallbackSrc) => {
        const ids = Array.isArray(apt?.slidePhotoIds) ? apt.slidePhotoIds : [];
        const imgEl = document.getElementById(imgId);
        const badgeEl = document.getElementById(badgeId);
        if (imgEl) {
          const firstById = ids.length > 0 ? store.find((m) => m.id === ids[0])?.dataUrl : '';
          imgEl.src = apt?.photo || firstById || fallbackSrc;
        }
        if (badgeEl) {
          badgeEl.textContent = ids.length > 0 ? `${ids.length} ảnh slide` : 'Mặc định';
        }
      };

      syncPhoto(a1, 'view-apt1-photo', 'view-apt1-slide-count', './img/apt_1br_30m2.jpg');
      syncPhoto(a2, 'view-apt2-photo', 'view-apt2-slide-count', './img/apt_2br_50m2.jpg');

      set('view-apt1-meta-vi', a1.vi.meta);
      set('view-apt1-desc-vi', a1.vi.desc);
      set('view-apt1-desc-en', a1.en.desc);

      set('view-apt2-meta-vi', a2.vi.meta);
      set('view-apt2-desc-vi', a2.vi.desc);
      set('view-apt2-desc-en', a2.en.desc);
    }

    open(key) {
      if (!this.modalEl || !this.siteData.apartments[key]) return;
      this.editingKey = key;
      const apt = this.siteData.apartments[key];
      if (this.titleEl) {
        this.titleEl.textContent =
          key === '2br' ? 'Sửa mô tả Căn hộ 2 Phòng ngủ (50m²)' : 'Sửa mô tả Căn hộ 1 Phòng ngủ (30m²)';
      }
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('rac-meta-vi', apt.vi.meta);
      setVal('rac-meta-en', apt.en.meta);
      setVal('rac-desc-vi', apt.vi.desc);
      setVal('rac-desc-en', apt.en.desc);
      setVal('rac-detail-vi', apt.vi.detailDesc);
      setVal('rac-detail-en', apt.en.detailDesc);
      this.modalEl.classList.remove('hidden');
    }

    close() {
      this.editingKey = '';
      this.modalEl?.classList.add('hidden');
    }

    async handleSubmit(e) {
      e.preventDefault();
      if (!this.editingKey || !this.siteData.apartments[this.editingKey]) return;
      const { persist } = window.NatifAdminUtils;
      const apt = this.siteData.apartments[this.editingKey];
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();

      apt.vi.meta = getVal('rac-meta-vi');
      apt.en.meta = getVal('rac-meta-en');
      apt.vi.desc = getVal('rac-desc-vi');
      apt.en.desc = getVal('rac-desc-en');
      apt.vi.detailDesc = getVal('rac-detail-vi');
      apt.en.detailDesc = getVal('rac-detail-en');

      this.close();
      this.renderSummary();
      await persist(this.siteData, 'Đã lưu mô tả căn hộ lên Firebase!');
    }
  }

  window.NatifRoomsAdminModules = window.NatifRoomsAdminModules || {};
  window.NatifRoomsAdminModules.RoomAptCopyEditor = RoomAptCopyEditor;
})();
