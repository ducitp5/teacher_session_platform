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

    const CLOUD_SIZE_CACHE_KEY = 'natif_cloudinary_size_cache';
    let cloudSizeCache = {};
    try {
      cloudSizeCache = JSON.parse(localStorage.getItem(CLOUD_SIZE_CACHE_KEY) || '{}') || {};
    } catch (_) {
      cloudSizeCache = {};
    }
    const saveCloudSizeCache = () => {
      try {
        localStorage.setItem(CLOUD_SIZE_CACHE_KEY, JSON.stringify(cloudSizeCache));
      } catch (_) {}
    };

    const getDataUrlBytes = (dataUrl, itemOpt = null) => {
      if (itemOpt && typeof itemOpt.bytes === 'number' && itemOpt.bytes > 0) return itemOpt.bytes;
      if (typeof dataUrl !== 'string') return 0;
      if (dataUrl.startsWith('data:image/')) return Math.round((dataUrl.length * 3) / 4);
      if (cloudSizeCache[dataUrl]) return cloudSizeCache[dataUrl];
      return 0;
    };

    const getTotalStoreBytes = () => store.reduce((sum, item) => sum + getDataUrlBytes(item?.dataUrl, item), 0);

    const formatBytes = (bytes, isCloud = false) => {
      if (!bytes) return isCloud ? 'Cloud CDN' : '0 KB';
      const sizeStr =
        bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
      return isCloud ? `CDN • ${sizeStr}` : sizeStr;
    };

    const isCloudUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

    const updateStorageMeter = () => {
      const totalBytes = getTotalStoreBytes();
      const pct = Math.min(100, (totalBytes / MAX_STORE_BYTES) * 100);
      const sizeBadge = document.getElementById('store-size-badge');
      const sizeBar = document.getElementById('store-size-bar');

      if (sizeBadge) sizeBadge.textContent = `${(totalBytes / (1024 * 1024)).toFixed(2)} MB / ${MAX_STORE_MB} MB Cloudinary`;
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

    const probeCloudinarySizes = async () => {
      const missing = store.filter(
        (item) =>
          item &&
          typeof item.dataUrl === 'string' &&
          /^https?:\/\//i.test(item.dataUrl) &&
          !getDataUrlBytes(item.dataUrl, item)
      );
      if (missing.length === 0) {
        updateStorageMeter();
        return;
      }

      const BATCH = 8;
      for (let i = 0; i < missing.length; i += BATCH) {
        const chunk = missing.slice(i, i + BATCH);
        await Promise.all(
          chunk.map(async (item) => {
            try {
              const res = await fetch(item.dataUrl, { method: 'HEAD' });
              if (!res.ok) return;
              const len = Number(res.headers.get('content-length') || 0);
              if (len > 0) {
                cloudSizeCache[item.dataUrl] = len;
                item.bytes = len;
                const badge = document.querySelector(`[data-size-badge="${CSS.escape(item.id)}"]`);
                if (badge) badge.textContent = formatBytes(len, isCloudUrl(item.dataUrl));
              }
            } catch (_) {}
          })
        );
        updateStorageMeter();
      }
      saveCloudSizeCache();
      updateStorageMeter();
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
      const approxBytes = Math.round((localDataUrl.length * 3) / 4);
      const url = await uploadImageToCloud(localDataUrl, file?.name || 'natif-photo');
      if (typeof url === 'string' && /^https?:\/\//i.test(url) && approxBytes > 0) {
        cloudSizeCache[url] = approxBytes;
        saveCloudSizeCache();
      }
      return url;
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
      isCloudUrl,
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
    probeCloudinarySizes();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
