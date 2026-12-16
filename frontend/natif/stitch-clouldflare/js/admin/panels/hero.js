/**
 * Admin Panel Controller: Hero Cover, Slides & Homepage Intro Copy — Modal CRUD
 * (js/admin/panels/hero.js)
 * Template: components/admin/panels/hero.html
 */
(function () {
  'use strict';

  let activeKeyHandler = null;

  async function panelRenderer(mainEl, siteData) {
    const {
      escapeHtml,
      loadPanelTemplate,
      compressImageFile,
      uploadImageToCloud,
      ensureMediaAlbums,
      ensureMediaStore,
      persist,
      showToast
    } = window.NatifAdminUtils;

    await loadPanelTemplate(mainEl, './components/admin/panels/hero.html');

    if (activeKeyHandler) {
      document.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }

    siteData.info = siteData.info || {};
    const albums = ensureMediaAlbums(siteData);
    const store = ensureMediaStore(siteData);

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || '—';
    };

    const renderHeroCard = () => {
      const info = siteData.info;
      const imgEl = document.getElementById('view-info-hero-photo');
      const countEl = document.getElementById('view-info-hero-count');
      const ids = Array.isArray(info.heroPhotoIds) ? info.heroPhotoIds : [];
      if (imgEl) {
        const firstById = ids.length > 0 ? store.find((m) => m.id === ids[0])?.dataUrl : '';
        imgEl.src = info.heroPhoto || firstById || './img/hero_hang_bun.jpg';
      }
      if (countEl) {
        countEl.textContent = `${ids.length || (info.heroPhoto ? 1 : 0)} ảnh slide`;
      }
    };

    const renderSummary = () => {
      const info = siteData.info;
      renderHeroCard();
      setText('view-hero-vi', info.heroDescVi || window.NatifI18n.t('heroDesc', 'vi'));
      setText('view-hero-en', info.heroDescEn || window.NatifI18n.t('heroDesc', 'en'));
      setText('view-aptsub-vi', info.aptSubVi || window.NatifI18n.t('aptSub', 'vi'));
      setText('view-aptsub-en', info.aptSubEn || window.NatifI18n.t('aptSub', 'en'));
    };

    const introModalEl = document.getElementById('info-intro-modal');
    const closeIntroModal = () => introModalEl?.classList.add('hidden');

    document.querySelectorAll('[data-close-hero-modal]').forEach((btn) => {
      btn.addEventListener('click', closeIntroModal);
    });
    introModalEl?.addEventListener('click', (e) => {
      if (e.target === introModalEl) closeIntroModal();
    });

    activeKeyHandler = (e) => {
      if (e.key === 'Escape' && introModalEl && !introModalEl.classList.contains('hidden')) closeIntroModal();
    };
    document.addEventListener('keydown', activeKeyHandler);

    // 1. Direct Upload (Tải mới)
    document.getElementById('input-info-hero-upload')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        showToast('Đang tải ảnh bìa Hero lên Cloudinary...', 'ok');
        const processed = await compressImageFile(file, 1600, 0.85);
        const url = await uploadImageToCloud(processed, file.name);
        const newId = 'media-' + Date.now();
        store.unshift({
          id: newId,
          name: file.name.replace(/\.[^.]+$/, ''),
          category: 'general',
          dataUrl: url,
          createdAt: new Date().toISOString()
        });
        siteData.info.heroPhoto = url;
        const curIds = Array.isArray(siteData.info.heroPhotoIds) ? siteData.info.heroPhotoIds : [];
        siteData.info.heroPhotoIds = [newId, ...curIds.filter((id) => id !== newId)];
        renderHeroCard();
        await persist(siteData, 'Đã tải ảnh bìa Hero mới lên Cloudinary & Firebase!');
      } catch (err) {
        showToast(err.message || 'Lỗi tải ảnh bìa Hero.', 'err');
      } finally {
        e.target.value = '';
      }
    });

    // 2. Shared Gallery MediaPickerModal & MediaDetailModal
    const isCloudUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);
    let mediaPickerModal = null;
    let mediaDetailModal = null;

    const pickerCtx = {
      mainEl,
      siteData,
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
      renderStore: () => renderHeroCard(),
      syncSlideBadges: () => renderHeroCard(),
      openMediaDetail: (id, customList) => mediaDetailModal?.open(id, customList)
    };

    if (window.NatifGalleryModules?.MediaPickerModal) {
      mediaPickerModal = new window.NatifGalleryModules.MediaPickerModal(pickerCtx);
      mediaDetailModal = new window.NatifGalleryModules.MediaDetailModal(pickerCtx);
      mediaPickerModal.init();
      mediaDetailModal.init();
    }

    const openHeroSlidePicker = () => {
      if (!mediaPickerModal) return;
      const curIds = Array.isArray(siteData.info.heroPhotoIds) ? siteData.info.heroPhotoIds : [];
      const curCoverItem = store.find((x) => x.dataUrl === (siteData.info.heroPhoto || ''));

      mediaPickerModal.open(
        'Quản lý Slide & Ảnh Bìa — Mặt tiền (Hero)',
        async (result) => {
          const ids = Array.isArray(result?.ids) ? result.ids : [];
          const coverId = result?.coverId || null;
          siteData.info.heroPhotoIds = ids;
          if (ids.length > 0) {
            const chosenCover =
              (coverId && ids.includes(coverId) ? store.find((x) => x.id === coverId) : null) ||
              store.find((x) => x.id === ids[0]);
            if (chosenCover) siteData.info.heroPhoto = chosenCover.dataUrl;
          }
          renderHeroCard();
          await persist(
            siteData,
            ids.length > 0
              ? `Đã lưu ${ids.length} ảnh slide cho "Mặt tiền (Hero)"!`
              : 'Đã đưa slide "Mặt tiền (Hero)" về mặc định!'
          );
        },
        'all',
        {
          initialIds: curIds,
          initialCoverId: curCoverItem?.id || null
        }
      );
    };

    document.getElementById('btn-info-hero-slides')?.addEventListener('click', openHeroSlidePicker);
    document.getElementById('view-info-hero-photo')?.addEventListener('click', openHeroSlidePicker);

    // 3. Edit Hero & Intro Copy Modal
    document.getElementById('btn-edit-info-intro')?.addEventListener('click', () => {
      const info = siteData.info;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('info-hero-vi', info.heroDescVi || window.NatifI18n.t('heroDesc', 'vi'));
      setVal('info-hero-en', info.heroDescEn || window.NatifI18n.t('heroDesc', 'en'));
      setVal('info-aptsub-vi', info.aptSubVi || window.NatifI18n.t('aptSub', 'vi'));
      setVal('info-aptsub-en', info.aptSubEn || window.NatifI18n.t('aptSub', 'en'));
      introModalEl?.classList.remove('hidden');
    });

    document.getElementById('info-intro-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.heroDescVi = getVal('info-hero-vi');
      siteData.info.heroDescEn = getVal('info-hero-en');
      siteData.info.aptSubVi = getVal('info-aptsub-vi');
      siteData.info.aptSubEn = getVal('info-aptsub-en');

      closeIntroModal();
      renderSummary();
      await persist(siteData, 'Đã lưu nội dung giới thiệu trang chủ lên Firebase!');
    });

    renderSummary();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.hero = panelRenderer;
})();
