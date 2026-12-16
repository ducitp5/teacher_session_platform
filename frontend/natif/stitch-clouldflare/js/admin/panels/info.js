/**
 * Admin Panel Controller: Hero Intro, Hero Cover/Slides, Contact Info & Address — Modal CRUD
 * (js/admin/panels/info.js)
 * Template: components/admin/panels/info.html
 */
(function () {
  'use strict';

  const DEFAULT_COORDS = '21.04190556050422, 105.84521633022892';

  function buildContactUrls(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D+/g, '');
    if (!digits) return null;
    const vnLocal = digits.startsWith('84') ? '0' + digits.slice(2) : digits;
    const intl = digits.startsWith('0') ? '84' + digits.slice(1) : digits;
    return {
      zaloUrl: `https://zalo.me/${vnLocal}`,
      whatsappUrl: `https://wa.me/${intl}`
    };
  }

  function extractCoords(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const bang = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (bang) return `${bang[1]}, ${bang[2]}`;
    const pair = s.match(/(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    if (pair) return `${pair[1]}, ${pair[2]}`;
    return s;
  }

  let activeKeyHandler = null;

  async function panelRenderer(mainEl, siteData, onUpdate) {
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

    await loadPanelTemplate(mainEl, './components/admin/panels/info.html');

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

    const setMapSrc = (iframeId, coords) => {
      const iframe = document.getElementById(iframeId);
      if (!iframe) return;
      const q = (coords || '').trim() || DEFAULT_COORDS;
      iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;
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

      setText('view-info-phone', info.phone);
      setText('view-info-coords', info.mapCoords || DEFAULT_COORDS);
      setText('view-info-zalo', info.zaloUrl);
      setText('view-info-wa', info.whatsappUrl);
      setText('view-info-addr-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setText('view-info-addr-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setMapSrc('view-admin-map-iframe', info.mapCoords || DEFAULT_COORDS);

      setText('view-hero-vi', info.heroDescVi || window.NatifI18n.t('heroDesc', 'vi'));
      setText('view-hero-en', info.heroDescEn || window.NatifI18n.t('heroDesc', 'en'));
      setText('view-aptsub-vi', info.aptSubVi || window.NatifI18n.t('aptSub', 'vi'));
      setText('view-aptsub-en', info.aptSubEn || window.NatifI18n.t('aptSub', 'en'));

      const headerAddr = document.getElementById('admin-header-address');
      if (headerAddr) {
        const shortVi = (info.shortAddressVi || '').split('•')[0].trim();
        const fullVi = (info.addressVi || '').split(',')[0].trim();
        headerAddr.textContent = shortVi || fullVi || 'Số 3 Ngõ Hàng Bún';
      }
    };

    const closeModal = (id) => document.getElementById(id)?.classList.add('hidden');
    const modalIds = ['info-contact-modal', 'info-intro-modal'];

    document.querySelectorAll('[data-close-info-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-info-modal')));
    });
    modalIds.forEach((id) => {
      const m = document.getElementById(id);
      m?.addEventListener('click', (e) => {
        if (e.target === m) closeModal(id);
      });
    });

    activeKeyHandler = (e) => {
      if (e.key === 'Escape') modalIds.forEach((id) => closeModal(id));
    };
    document.addEventListener('keydown', activeKeyHandler);

    // 1. Hero Cover Direct Upload (Tải mới)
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

    // 2. Reuse Gallery's MediaPickerModal & MediaDetailModal for Hero Cover & Slides
    const getAlbumLabel = (albumId) => {
      const found = albums.find((a) => a.id === albumId);
      return found ? found.nameVi : 'Bìa & Chung';
    };
    const isCloudUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);
    const getDataUrlBytes = (dataUrl, itemOpt = null) => {
      if (itemOpt && typeof itemOpt.bytes === 'number' && itemOpt.bytes > 0) return itemOpt.bytes;
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) return Math.round((dataUrl.length * 3) / 4);
      return 0;
    };
    const formatBytes = (bytes, isCloud = false) => {
      if (!bytes) return isCloud ? 'Cloud CDN' : '0 KB';
      const s = bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
      return isCloud ? `CDN • ${s}` : s;
    };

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
      getDataUrlBytes,
      formatBytes,
      isCloudUrl,
      getAlbumLabel,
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

    // 3. Contact, Address & Map Modal
    const mapInput = document.getElementById('info-map-coords');
    mapInput?.addEventListener('change', () => {
      const cleaned = extractCoords(mapInput.value);
      mapInput.value = cleaned;
      setMapSrc('admin-map-preview-iframe', cleaned);
    });

    document.getElementById('btn-sync-phone-links')?.addEventListener('click', () => {
      const phoneVal = document.getElementById('info-phone')?.value || '';
      const urls = buildContactUrls(phoneVal);
      if (!urls) {
        showToast('Vui lòng nhập số điện thoại trước.', 'err');
        return;
      }
      const zaloEl = document.getElementById('info-zalo');
      const waEl = document.getElementById('info-wa');
      if (zaloEl) zaloEl.value = urls.zaloUrl;
      if (waEl) waEl.value = urls.whatsappUrl;
      showToast('Đã tạo tự động link Zalo & WhatsApp theo SĐT!', 'ok');
    });

    document.getElementById('btn-edit-info-contact')?.addEventListener('click', () => {
      const info = siteData.info;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('info-phone', info.phone);
      setVal('info-zalo', info.zaloUrl);
      setVal('info-wa', info.whatsappUrl);
      setVal('info-address-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setVal('info-address-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setVal('info-short-address-vi', info.shortAddressVi || 'Số 3 Ngõ Hàng Bún • Hà Nội');
      setVal('info-short-address-en', info.shortAddressEn || '3 Ngo Hang Bun • Hanoi Old Quarter');
      setVal('info-map-coords', info.mapCoords || DEFAULT_COORDS);
      setMapSrc('admin-map-preview-iframe', info.mapCoords || DEFAULT_COORDS);
      document.getElementById('info-contact-modal')?.classList.remove('hidden');
    });

    document.getElementById('info-contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.phone = getVal('info-phone');
      siteData.info.zaloUrl = getVal('info-zalo');
      siteData.info.whatsappUrl = getVal('info-wa');
      siteData.info.addressVi = getVal('info-address-vi');
      siteData.info.addressEn = getVal('info-address-en');
      siteData.info.shortAddressVi = getVal('info-short-address-vi');
      siteData.info.shortAddressEn = getVal('info-short-address-en');
      siteData.info.mapCoords = extractCoords(getVal('info-map-coords'));

      closeModal('info-contact-modal');
      renderSummary();
      if (typeof onUpdate === 'function') onUpdate();
      await persist(siteData, 'Đã lưu thông tin liên hệ, địa chỉ & tọa độ lên Firebase!');
    });

    // 4. Hero & Intro Copy Modal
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
      document.getElementById('info-intro-modal')?.classList.remove('hidden');
    });

    document.getElementById('info-intro-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.heroDescVi = getVal('info-hero-vi');
      siteData.info.heroDescEn = getVal('info-hero-en');
      siteData.info.aptSubVi = getVal('info-aptsub-vi');
      siteData.info.aptSubEn = getVal('info-aptsub-en');

      closeModal('info-intro-modal');
      renderSummary();
      await persist(siteData, 'Đã lưu nội dung giới thiệu trang chủ lên Firebase!');
    });

    renderSummary();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.info = panelRenderer;
})();
