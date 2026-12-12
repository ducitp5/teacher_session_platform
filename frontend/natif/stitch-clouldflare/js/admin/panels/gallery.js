/**
 * Admin Panel Orchestrator: Photo Gallery, Media Store & Background Customizer
 * (js/admin/panels/gallery.js)
 *
 * Composes 5 OOP sub-controllers under `js/admin/panels/gallery/`:
 *  1. BackgroundCustomizer  (background-customizer.js)
 *  2. FeaturedSlotsManager  (featured-slots.js)
 *  3. MediaStoreManager     (media-store.js)
 *  4. MediaPickerModal      (media-picker-modal.js)
 *  5. MediaDetailModal      (media-detail-modal.js)
 */
(function () {
  'use strict';

  const KEEP_ORIG_KEY = 'natif_keep_original_img';
  const MAX_STORE_MB = 50;
  const MAX_STORE_BYTES = MAX_STORE_MB * 1024 * 1024;

  async function panelRenderer(mainEl, siteData) {
    const {
      escapeHtml,
      loadPanelTemplate,
      readFileAsDataUrl,
      compressImageFile,
      uploadImageToCloud,
      ensureMediaAlbums,
      ensureMediaStore,
      persist,
      showToast
    } = window.NatifAdminUtils;

    await loadPanelTemplate(mainEl, './components/admin/panels/gallery.html');

    siteData.theme = siteData.theme || {
      bgMode: 'color',
      bgColor: '#F8FAF8',
      bgLabel: 'Giấy dó (Mặc định)',
      bgImage: ''
    };

    const albums = ensureMediaAlbums(siteData);
    const store = ensureMediaStore(siteData);

    // Keep-original toggle persisted in localStorage
    const keepOrigCheckbox = document.getElementById('chk-keep-original');
    if (keepOrigCheckbox) {
      try {
        keepOrigCheckbox.checked = localStorage.getItem(KEEP_ORIG_KEY) === '1';
      } catch (_) {}
      keepOrigCheckbox.addEventListener('change', () => {
        try {
          localStorage.setItem(KEEP_ORIG_KEY, keepOrigCheckbox.checked ? '1' : '0');
        } catch (_) {}
      });
    }

    const getDataUrlBytes = (dataUrl) => {
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return 0;
      return dataUrl.length;
    };

    const getTotalStoreBytes = () => store.reduce((sum, item) => sum + getDataUrlBytes(item?.dataUrl), 0);

    const formatBytes = (bytes) => {
      if (!bytes) return 'Cloud CDN';
      if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    };

    const updateStorageMeter = () => {
      const totalBytes = getTotalStoreBytes();
      const pct = Math.min(100, (totalBytes / MAX_STORE_BYTES) * 100);
      const sizeBadge = document.getElementById('store-size-badge');
      const sizeBar = document.getElementById('store-size-bar');

      if (sizeBadge) sizeBadge.textContent = `${(totalBytes / (1024 * 1024)).toFixed(2)} MB / ${MAX_STORE_MB} MB`;
      if (sizeBar) {
        sizeBar.style.width = `${pct.toFixed(1)}%`;
        sizeBar.className =
          pct >= 95
            ? 'h-full bg-light-error transition-all duration-300'
            : pct >= 80
              ? 'h-full bg-light-secondary transition-all duration-300'
              : 'h-full bg-light-primary transition-all duration-300';
      }
    };

    const checkQuotaOrToast = (addedBytes, replacedBytes = 0) => {
      const projected = getTotalStoreBytes() - replacedBytes + addedBytes;
      if (projected > MAX_STORE_BYTES) {
        showToast(
          `Vượt giới hạn ${MAX_STORE_MB} MB của Kho Ảnh (${(projected / (1024 * 1024)).toFixed(2)} MB). Vui lòng xóa bớt ảnh hoặc tắt "Giữ nguyên ảnh gốc".`,
          'err'
        );
        return false;
      }
      return true;
    };

    const processUploadFile = async (file, maxDim = 1440, quality = 0.82) => {
      const localDataUrl = keepOrigCheckbox?.checked
        ? await readFileAsDataUrl(file)
        : await compressImageFile(file, maxDim, quality);
      return await uploadImageToCloud(localDataUrl, file?.name || 'natif-photo');
    };

    const getAlbumLabel = (albumId) => {
      const found = albums.find((a) => a.id === albumId);
      return found ? found.nameVi : 'Bìa & Chung';
    };

    const renderAlbumSelectOptions = (selectedId, withPrefix = false) =>
      albums
        .map((a) => {
          const text = withPrefix ? `Nhóm: ${a.nameVi}` : a.nameVi;
          return `<option value="${escapeHtml(a.id)}" ${a.id === selectedId ? 'selected' : ''}>${escapeHtml(text)}</option>`;
        })
        .join('');

    // Shared Mediator Context wired to the 5 OOP controllers
    let featuredSlotsManager = null;
    let mediaStoreManager = null;
    let mediaPickerModal = null;
    let mediaDetailModal = null;

    const ctx = {
      mainEl,
      siteData,
      albums,
      store,
      escapeHtml,
      persist,
      showToast,
      getDataUrlBytes,
      formatBytes,
      updateStorageMeter,
      checkQuotaOrToast,
      processUploadFile,
      getAlbumLabel,
      renderAlbumSelectOptions,
      renderStore: () => mediaStoreManager?.render(),
      getFilteredStore: () => mediaStoreManager?.getFilteredStore() || store,
      isMediaSelected: (id) => Boolean(mediaStoreManager?.isSelected(id)),
      setMediaSelected: (id, checked) => mediaStoreManager?.setSelected(id, checked),
      syncSlideBadges: () => featuredSlotsManager?.syncSlideBadges(),
      saveActiveSectionSlides: (ids) => featuredSlotsManager?.saveSlideIds(featuredSlotsManager.activeSection, ids),
      openPicker: (title, onSelect, defaultCat, multiOpts) =>
        mediaPickerModal?.open(title, onSelect, defaultCat, multiOpts),
      openMediaDetail: (id, customList) => mediaDetailModal?.open(id, customList)
    };

    const {
      BackgroundCustomizer,
      FeaturedSlotsManager,
      MediaStoreManager,
      MediaPickerModal,
      MediaDetailModal
    } = window.NatifGalleryModules;

    const backgroundCustomizer = new BackgroundCustomizer(ctx);
    featuredSlotsManager = new FeaturedSlotsManager(ctx);
    mediaStoreManager = new MediaStoreManager(ctx);
    mediaPickerModal = new MediaPickerModal(ctx);
    mediaDetailModal = new MediaDetailModal(ctx);

    backgroundCustomizer.init();
    featuredSlotsManager.init();
    mediaStoreManager.init();
    mediaPickerModal.init();
    mediaDetailModal.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
