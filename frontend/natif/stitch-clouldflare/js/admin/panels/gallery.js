/**
 * Admin Panel Controller: Photo Gallery, Dynamic Albums, Firebase Media Store & Background Customizer
 * (js/admin/panels/gallery.js)
 * Template: components/admin/panels/gallery.html
 */
(function () {
  'use strict';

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

    const KEEP_ORIG_KEY = 'natif_keep_original_img';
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

    const MAX_STORE_MB = 50;
    const MAX_STORE_BYTES = MAX_STORE_MB * 1024 * 1024;

    function getDataUrlBytes(dataUrl) {
      if (typeof dataUrl !== 'string') return 0;
      if (!dataUrl.startsWith('data:image/')) return 0; // External CDN / static file uses 0 Firebase bytes
      return dataUrl.length;
    }

    function getTotalStoreBytes() {
      return store.reduce((sum, item) => sum + getDataUrlBytes(item?.dataUrl), 0);
    }

    function formatBytes(bytes) {
      if (!bytes) return 'Cloud CDN';
      if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    }

    function updateStorageMeter() {
      const totalBytes = getTotalStoreBytes();
      const pct = Math.min(100, (totalBytes / MAX_STORE_BYTES) * 100);
      const sizeBadge = document.getElementById('store-size-badge');
      const sizeBar = document.getElementById('store-size-bar');

      if (sizeBadge) {
        sizeBadge.textContent = `${(totalBytes / (1024 * 1024)).toFixed(2)} MB / ${MAX_STORE_MB} MB`;
      }
      if (sizeBar) {
        sizeBar.style.width = `${pct.toFixed(1)}%`;
        sizeBar.className =
          pct >= 95
            ? 'h-full bg-light-error transition-all duration-300'
            : pct >= 80
              ? 'h-full bg-light-secondary transition-all duration-300'
              : 'h-full bg-light-primary transition-all duration-300';
      }
    }

    function checkQuotaOrToast(addedBytes, replacedBytes = 0) {
      const projected = getTotalStoreBytes() - replacedBytes + addedBytes;
      if (projected > MAX_STORE_BYTES) {
        showToast(
          `Vượt giới hạn ${MAX_STORE_MB} MB của Kho Ảnh (${(projected / (1024 * 1024)).toFixed(2)} MB). Vui lòng xóa bớt ảnh hoặc tắt "Giữ nguyên ảnh gốc".`,
          'err'
        );
        return false;
      }
      return true;
    }

    async function processUploadFile(file, maxDim = 1440, quality = 0.82) {
      const localDataUrl = keepOrigCheckbox?.checked
        ? await readFileAsDataUrl(file)
        : await compressImageFile(file, maxDim, quality);
      return await uploadImageToCloud(localDataUrl, file?.name || 'natif-photo');
    }

    siteData.theme = siteData.theme || {
      bgMode: 'color',
      bgColor: '#F8FAF8',
      bgLabel: 'Giấy dó (Mặc định)',
      bgImage: ''
    };
    const theme = siteData.theme;
    const albums = ensureMediaAlbums(siteData);
    const store = ensureMediaStore(siteData);

    let activeStoreCat = 'all';
    let pickerCat = 'all';
    let pickerCallback = null;

    function getAlbumLabel(albumId) {
      const found = albums.find((a) => a.id === albumId);
      return found ? found.nameVi : 'Bìa & Chung';
    }

    function renderAlbumSelectOptions(selectedId, withPrefix = false) {
      return albums
        .map((a) => {
          const text = withPrefix ? `Nhóm: ${a.nameVi}` : a.nameVi;
          return `<option value="${escapeHtml(a.id)}" ${a.id === selectedId ? 'selected' : ''}>${escapeHtml(text)}</option>`;
        })
        .join('');
    }

    // ─── 1. Background Customizer ───────────────────────────────────────────
    const cBtn = document.getElementById('bg-mode-color');
    const iBtn = document.getElementById('bg-mode-image');
    const cCtrl = document.getElementById('bg-color-controls');
    const iCtrl = document.getElementById('bg-image-controls');
    const previewBox = document.getElementById('bg-preview-box');
    const previewLabel = document.getElementById('bg-preview-label');
    const colorInput = document.getElementById('custom-bg-color');
    const hexSpan = document.getElementById('custom-bg-hex');

    function syncPreview() {
      const activeCls =
        'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

      if (theme.bgMode === 'image') {
        iBtn.className = activeCls;
        cBtn.className = inactiveCls;
        iCtrl.classList.remove('hidden');
        cCtrl.classList.add('hidden');
        previewBox.style.backgroundImage = theme.bgImage ? `url("${theme.bgImage}")` : 'none';
        previewLabel.textContent = theme.bgImage ? 'Ảnh nền đã chọn' : 'Chưa chọn ảnh nền';
      } else {
        cBtn.className = activeCls;
        iBtn.className = inactiveCls;
        cCtrl.classList.remove('hidden');
        iCtrl.classList.add('hidden');
        const hex = (theme.bgColor || '#F8FAF8').toUpperCase();
        previewBox.style.backgroundImage = 'none';
        previewBox.style.backgroundColor = hex;
        colorInput.value = hex;
        hexSpan.textContent = hex;
        previewLabel.textContent = `Màu nền: ${theme.bgLabel || 'Tùy chọn'} (${hex})`;
      }
    }

    cBtn?.addEventListener('click', () => {
      theme.bgMode = 'color';
      syncPreview();
    });
    iBtn?.addEventListener('click', () => {
      theme.bgMode = 'image';
      syncPreview();
    });

    mainEl.querySelectorAll('[data-bg-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theme.bgMode = 'color';
        theme.bgColor = btn.getAttribute('data-bg-preset');
        theme.bgLabel = btn.getAttribute('data-bg-label');
        syncPreview();
      });
    });

    colorInput?.addEventListener('input', () => {
      theme.bgMode = 'color';
      theme.bgColor = colorInput.value;
      theme.bgLabel = 'Màu tùy chọn';
      syncPreview();
    });

    document.getElementById('btn-pick-bg-from-store')?.addEventListener('click', () => {
      openPicker('Chọn ảnh nền Website từ Kho Ảnh', async (item) => {
        theme.bgMode = 'image';
        theme.bgImage = item.dataUrl;
        syncPreview();
        await persist(siteData, 'Đã cập nhật ảnh nền website!');
      });
    });

    document.getElementById('input-bg-upload')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await processUploadFile(file, 1440, 0.82);
        if (!checkQuotaOrToast(getDataUrlBytes(dataUrl))) return;
        store.unshift({
          id: 'bg-' + Date.now(),
          name: file.name.replace(/\.[^.]+$/, '') || 'Ảnh nền website',
          category: 'general',
          dataUrl,
          createdAt: new Date().toISOString()
        });
        theme.bgMode = 'image';
        theme.bgImage = dataUrl;
        syncPreview();
        renderStore();
        await persist(siteData, 'Đã tải & đặt làm ảnh nền website!');
      } catch (err) {
        showToast(err.message, 'err');
      } finally {
        e.target.value = '';
      }
    });

    syncPreview();

    // ─── 2. 4 Featured Cover Slots ──────────────────────────────────────────
    const setImg = (id, src) => {
      const el = document.getElementById(id);
      if (el && src) el.src = src;
    };

    function syncFeaturedSlots() {
      setImg('img-1br', siteData.apartments?.['1br']?.photo);
      setImg('img-2br', siteData.apartments?.['2br']?.photo);
      setImg('img-cafe', siteData.cafe?.photo);
      setImg('img-facade', siteData.info?.heroPhoto);
    }

    function applySlotPhoto(target, dataUrl) {
      if (target === '1br' && siteData.apartments?.['1br']) {
        siteData.apartments['1br'].photo = dataUrl;
      } else if (target === '2br' && siteData.apartments?.['2br']) {
        siteData.apartments['2br'].photo = dataUrl;
      } else if (target === 'cafe' && siteData.cafe) {
        siteData.cafe.photo = dataUrl;
      } else if (target === 'facade' && siteData.info) {
        siteData.info.heroPhoto = dataUrl;
      }
      syncFeaturedSlots();
    }

    syncFeaturedSlots();

    // ─── 2b. Unified Per-Section Slide & Cover Photo Manager ────────────────
    const SLIDE_SECTIONS = {
      facade: {
        id: 'facade',
        label: 'Mặt tiền (Hero)',
        defaultCat: 'all',
        fallbackNote: 'Album Bìa & Chung',
        getIds: () => (Array.isArray(siteData.info?.heroPhotoIds) ? siteData.info.heroPhotoIds : []),
        setIds: (ids) => {
          siteData.info = siteData.info || {};
          siteData.info.heroPhotoIds = ids;
        },
        getCover: () => siteData.info?.heroPhoto || '',
        setCover: (url) => applySlotPhoto('facade', url)
      },
      '1br': {
        id: '1br',
        label: 'Căn hộ 1PN (30m²)',
        defaultCat: 'apt1br',
        fallbackNote: 'Album Căn 1 ngủ',
        getIds: () =>
          Array.isArray(siteData.apartments?.['1br']?.slidePhotoIds)
            ? siteData.apartments['1br'].slidePhotoIds
            : [],
        setIds: (ids) => {
          siteData.apartments = siteData.apartments || {};
          siteData.apartments['1br'] = siteData.apartments['1br'] || {};
          siteData.apartments['1br'].slidePhotoIds = ids;
        },
        getCover: () => siteData.apartments?.['1br']?.photo || '',
        setCover: (url) => applySlotPhoto('1br', url)
      },
      '2br': {
        id: '2br',
        label: 'Căn hộ 2PN (50m²)',
        defaultCat: 'apt2br',
        fallbackNote: 'Album Căn 2 ngủ',
        getIds: () =>
          Array.isArray(siteData.apartments?.['2br']?.slidePhotoIds)
            ? siteData.apartments['2br'].slidePhotoIds
            : [],
        setIds: (ids) => {
          siteData.apartments = siteData.apartments || {};
          siteData.apartments['2br'] = siteData.apartments['2br'] || {};
          siteData.apartments['2br'].slidePhotoIds = ids;
        },
        getCover: () => siteData.apartments?.['2br']?.photo || '',
        setCover: (url) => applySlotPhoto('2br', url)
      },
      cafe: {
        id: 'cafe',
        label: 'NATIF Café',
        defaultCat: 'coffeeSpace',
        fallbackNote: 'Album Không gian Café',
        getIds: () => (Array.isArray(siteData.cafe?.slidePhotoIds) ? siteData.cafe.slidePhotoIds : []),
        setIds: (ids) => {
          siteData.cafe = siteData.cafe || {};
          siteData.cafe.slidePhotoIds = ids;
        },
        getCover: () => siteData.cafe?.photo || '',
        setCover: (url) => applySlotPhoto('cafe', url)
      }
    };

    const SECTION_ORDER = ['facade', '1br', '2br', 'cafe'];
    let activeSlideSection = 'facade';

    function syncSlotSlideBadges() {
      const byId = new Map(store.map((item) => [item.id, item]));
      SECTION_ORDER.forEach((key) => {
        const sec = SLIDE_SECTIONS[key];
        const rawIds = sec.getIds();
        const validIds = rawIds.filter((id) => byId.has(id));
        if (rawIds.length !== validIds.length) sec.setIds(validIds);
        const badge = document.getElementById(`slot-badge-${key}`);
        if (badge) {
          badge.textContent = validIds.length > 0 ? `${validIds.length} ảnh slide` : 'Mặc định';
        }
      });
      const bulkAssignLbl = document.getElementById('btn-media-set-covers-label');
      const curSec = SLIDE_SECTIONS[activeSlideSection] || SLIDE_SECTIONS.facade;
      if (bulkAssignLbl) bulkAssignLbl.textContent = `Gán slide: ${curSec.label}`;
    }

    async function saveSectionSlideIds(sectionKey, ids, coverId = null) {
      const sec = SLIDE_SECTIONS[sectionKey] || SLIDE_SECTIONS.facade;
      sec.setIds(ids);
      if (ids.length > 0) {
        const chosenCoverItem =
          (coverId && ids.includes(coverId) ? store.find((x) => x.id === coverId) : null) ||
          store.find((x) => x.id === ids[0]);
        if (chosenCoverItem) sec.setCover(chosenCoverItem.dataUrl);
      }
      syncSlotSlideBadges();
      await persist(
        siteData,
        ids.length > 0
          ? `Đã lưu ${ids.length} ảnh slide cho "${sec.label}"!`
          : `Đã đưa slide "${sec.label}" về mặc định!`
      );
    }

    function openSectionSlidePicker(sectionKey) {
      activeSlideSection = sectionKey;
      syncSlotSlideBadges();
      const sec = SLIDE_SECTIONS[sectionKey] || SLIDE_SECTIONS.facade;
      const curCoverUrl = sec.getCover();
      const curCoverItem = store.find((x) => x.dataUrl === curCoverUrl);
      openPicker(
        `Quản lý Slide & Ảnh Bìa — ${sec.label}`,
        async (result) => {
          await saveSectionSlideIds(sectionKey, result.ids, result.coverId);
        },
        sec.defaultCat,
        {
          initialIds: sec.getIds(),
          initialCoverId: curCoverItem?.id || null
        }
      );
    }

    syncSlotSlideBadges();

    mainEl.querySelectorAll('[data-pick-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const slot = el.getAttribute('data-pick-slot') || 'facade';
        openSectionSlidePicker(slot);
      });
    });

    mainEl.querySelectorAll('[data-photo-target]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const target = input.getAttribute('data-photo-target');
        const catMap = { '1br': 'apt1br', '2br': 'apt2br', cafe: 'coffeeSpace', facade: 'general' };
        try {
          const dataUrl = await processUploadFile(file, 1440, 0.82);
          if (!checkQuotaOrToast(getDataUrlBytes(dataUrl))) return;
          store.unshift({
            id: 'img-' + Date.now(),
            name: file.name.replace(/\.[^.]+$/, '') || `Ảnh ${target}`,
            category: catMap[target] || 'general',
            dataUrl,
            createdAt: new Date().toISOString()
          });
          applySlotPhoto(target, dataUrl);
          renderStore();
          await persist(siteData, 'Đã lưu ảnh mới vào Kho & cập nhật web!');
        } catch (err) {
          showToast(err.message, 'err');
        } finally {
          e.target.value = '';
        }
      });
    });

    // ─── 3. Custom Album Creator ────────────────────────────────────────────
    const albumForm = document.getElementById('form-create-album');
    const albumViInput = document.getElementById('input-new-album-vi');
    const albumEnInput = document.getElementById('input-new-album-en');

    document.getElementById('btn-toggle-create-album')?.addEventListener('click', () => {
      albumForm?.classList.toggle('hidden');
      if (albumForm && !albumForm.classList.contains('hidden')) {
        albumViInput?.focus();
      }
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

      const newAlbum = {
        id: 'album-' + Date.now(),
        nameVi,
        nameEn,
        system: false
      };
      // Insert custom albums before 'general'
      const genIdx = albums.findIndex((a) => a.id === 'general');
      if (genIdx >= 0) albums.splice(genIdx, 0, newAlbum);
      else albums.push(newAlbum);

      activeStoreCat = newAlbum.id;
      albumForm.reset();
      albumForm.classList.add('hidden');
      renderStore();
      await persist(siteData, `Đã tạo album "${nameVi}"!`);
    });

    // ─── 4. Firebase Media Store (Dynamic Albums + Multi-Select + Sort + View) ─
    const VIEW_MODE_KEY = 'natif_media_view_mode';
    let viewMode = localStorage.getItem(VIEW_MODE_KEY) === 'list' ? 'list' : 'grid';
    let sortBy = 'default';
    let sortDir = 'desc';
    const selectedIds = new Set();
    let lastSelectedId = null;

    function syncSortSelectUI() {
      const sel = document.getElementById('select-store-sort');
      if (!sel) return;
      const val = `${sortBy}:${sortDir}`;
      if (Array.from(sel.options).some((o) => o.value === val)) {
        sel.value = val;
      }
    }

    function syncViewToggleUI() {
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

      applyState(listBtn, viewMode === 'list');
      applyState(gridBtn, viewMode === 'grid');
    }

    function getFilteredStore() {
      const base = activeStoreCat === 'all' ? [...store] : store.filter((item) => item.category === activeStoreCat);
      if (sortBy === 'default') return base;
      const mul = sortDir === 'asc' ? 1 : -1;
      return base.sort((a, b) => {
        if (sortBy === 'size') {
          return (getDataUrlBytes(a.dataUrl) - getDataUrlBytes(b.dataUrl)) * mul;
        }
        if (sortBy === 'name') {
          return String(a.name || a.id || '').localeCompare(String(b.name || b.id || ''), 'vi', { numeric: true }) * mul;
        }
        if (sortBy === 'album') {
          return getAlbumLabel(a.category).localeCompare(getAlbumLabel(b.category), 'vi') * mul;
        }
        return 0;
      });
    }

    function updateBulkBar() {
      // Remove any stale ids no longer in store
      const validIds = new Set(store.map((x) => x.id));
      Array.from(selectedIds).forEach((id) => {
        if (!validIds.has(id)) selectedIds.delete(id);
      });
      if (lastSelectedId && !validIds.has(lastSelectedId)) lastSelectedId = null;

      const filtered = getFilteredStore();
      const allFilteredSelected =
        filtered.length > 0 && filtered.every((item) => selectedIds.has(item.id));

      const selectAllLbl = document.getElementById('btn-media-select-all-label');
      if (selectAllLbl) {
        selectAllLbl.textContent = allFilteredSelected
          ? `Bỏ chọn nhóm này (${filtered.length})`
          : `Chọn tất cả (${filtered.length})`;
      }

      const countEl = document.getElementById('store-selected-count');
      const actionsEl = document.getElementById('store-bulk-actions');
      const delLbl = document.getElementById('btn-media-delete-sel-label');

      if (selectedIds.size > 0) {
        if (countEl) {
          countEl.textContent = `Đã chọn ${selectedIds.size} ảnh (giữ Shift để chọn khoảng)`;
          countEl.classList.add('text-light-primary', 'font-semibold');
          countEl.classList.remove('text-light-on-surface-variant');
        }
        if (delLbl) delLbl.textContent = `Xóa đã chọn (${selectedIds.size})`;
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

    function syncSelectionUI() {
      const grid = document.getElementById('media-store-grid');
      if (grid) {
        const isList = viewMode === 'list';
        grid.querySelectorAll('[data-card-id]').forEach((card) => {
          const id = card.getAttribute('data-card-id');
          const isSel = selectedIds.has(id);
          const chk = card.querySelector('[data-select-media]');
          if (chk) chk.checked = isSel;

          if (isList) {
            card.classList.toggle('ring-2', isSel);
            card.classList.toggle('ring-light-primary', isSel);
            card.classList.toggle('border-light-primary', isSel);
            card.classList.toggle('bg-light-surface-variant/35', isSel);
            card.classList.toggle('border-light-outline-variant/50', !isSel);
            card.classList.toggle('bg-light-surface-container-low/45', !isSel);
          } else {
            card.classList.toggle('ring-2', isSel);
            card.classList.toggle('ring-light-primary', isSel);
            card.classList.toggle('border-light-primary', isSel);
            card.classList.toggle('bg-light-surface-variant/30', isSel);
            card.classList.toggle('border-light-outline-variant/50', !isSel);
            card.classList.toggle('bg-light-surface-container-low/50', !isSel);
            const img = card.querySelector('img');
            img?.classList.toggle('opacity-90', isSel);
          }
        });
      }
      updateBulkBar();
    }

    function syncUploadSelect() {
      const sel = document.getElementById('store-upload-cat');
      if (sel) {
        const prev = sel.value || (activeStoreCat !== 'all' ? activeStoreCat : 'apt1br');
        const validPrev = albums.some((a) => a.id === prev) ? prev : albums[0]?.id || 'apt1br';
        sel.innerHTML = renderAlbumSelectOptions(validPrev, true);
      }

      const bulkMoveSel = document.getElementById('select-bulk-move-album');
      if (bulkMoveSel) {
        const prevMove = bulkMoveSel.value;
        const fallbackMove =
          albums.find((a) => a.id !== activeStoreCat)?.id || albums[0]?.id || 'general';
        const validMove = albums.some((a) => a.id === prevMove) ? prevMove : fallbackMove;
        bulkMoveSel.innerHTML = renderAlbumSelectOptions(validMove, false);
      }
    }

    function renderStoreFilterTabs() {
      const badgeEl = document.getElementById('store-total-badge');
      if (badgeEl) badgeEl.textContent = `${store.length} ảnh`;
      updateStorageMeter();

      const tabsEl = document.getElementById('store-filter-tabs');
      if (!tabsEl) return;

      const activeCls =
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';

      const allBtn = `<button type="button" data-store-cat="all" class="${activeStoreCat === 'all' ? activeCls : inactiveCls}"><span>Tất cả (${store.length})</span></button>`;

      const albumBtns = albums
        .map((a) => {
          const count = store.filter((x) => x.category === a.id).length;
          const isCur = activeStoreCat === a.id;
          const delBtn = !a.system
            ? `<span role="button" tabindex="0" data-delete-album="${escapeHtml(a.id)}" title="Xóa album" class="ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-black/20 text-[13px] leading-none">×</span>`
            : '';
          return `<button type="button" data-store-cat="${escapeHtml(a.id)}" class="${isCur ? activeCls : inactiveCls}"><span>${escapeHtml(a.nameVi)} (${count})</span>${delBtn}</button>`;
        })
        .join('');

      tabsEl.innerHTML = allBtn + albumBtns;

      tabsEl.querySelectorAll('[data-store-cat]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (e.target.closest('[data-delete-album]')) return;
          activeStoreCat = btn.getAttribute('data-store-cat') || 'all';
          const uploadSel = document.getElementById('store-upload-cat');
          if (uploadSel && activeStoreCat !== 'all') uploadSel.value = activeStoreCat;
          renderStore();
        });
      });

      tabsEl.querySelectorAll('[data-delete-album]').forEach((delEl) => {
        delEl.addEventListener('click', async (e) => {
          e.stopPropagation();
          const albumId = delEl.getAttribute('data-delete-album');
          const idx = albums.findIndex((a) => a.id === albumId && !a.system);
          if (idx === -1) return;
          const removed = albums[idx];
          // Move any photos from deleted custom album safely to 'general'
          store.forEach((item) => {
            if (item.category === albumId) item.category = 'general';
          });
          albums.splice(idx, 1);
          if (activeStoreCat === albumId) activeStoreCat = 'all';
          renderStore();
          await persist(siteData, `Đã xóa album "${removed.nameVi}" (ảnh được chuyển về Bìa & Chung).`);
        });
      });
    }

    function renderStore() {
      syncUploadSelect();
      renderStoreFilterTabs();
      syncViewToggleUI();
      syncSortSelectUI();

      const grid = document.getElementById('media-store-grid');
      if (!grid) return;

      const filtered = getFilteredStore();
      updateBulkBar();

      if (viewMode === 'list') {
        grid.className = 'flex flex-col gap-2';
      } else {
        grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4';
      }

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong album này. Bấm "Thêm ảnh vào kho" để tải lên.</div>`;
        return;
      }

      if (viewMode === 'list') {
        const sortArrow = (col) => {
          if (sortBy !== col) return '<span class="opacity-40 text-[12px]">↕</span>';
          return sortDir === 'asc'
            ? '<span class="text-light-primary text-[12px]">↑</span>'
            : '<span class="text-light-primary text-[12px]">↓</span>';
        };
        const colCls = (col) =>
          sortBy === col
            ? 'text-light-primary font-semibold'
            : 'text-light-on-surface-variant hover:text-light-on-surface';

        const headerRow = `
          <div class="hidden md:flex items-center gap-3 px-3 py-2 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 font-label text-label-sm select-none">
            <span class="w-[84px] shrink-0 text-light-on-surface-variant">Ảnh</span>
            <button type="button" data-sort-col="name" class="flex-1 min-w-[180px] inline-flex items-center gap-1 text-left transition-colors ${colCls('name')}">
              <span>Tên ảnh</span>${sortArrow('name')}
            </button>
            <button type="button" data-sort-col="album" class="w-40 shrink-0 inline-flex items-center gap-1 text-left transition-colors ${colCls('album')}">
              <span>Album</span>${sortArrow('album')}
            </button>
            <button type="button" data-sort-col="size" class="w-24 shrink-0 inline-flex items-center justify-end gap-1 text-right transition-colors ${colCls('size')}">
              <span>Dung lượng</span>${sortArrow('size')}
            </button>
            <span class="w-[152px] shrink-0 text-right text-light-on-surface-variant">Thao tác</span>
          </div>`;

        grid.innerHTML =
          headerRow +
          filtered
            .map((item) => {
              const isSel = selectedIds.has(item.id);
              const rowCls = isSel
                ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/35'
                : 'border-light-outline-variant/50 bg-light-surface-container-low/45 hover:bg-light-surface-container-low';
              return `
          <article data-card-id="${escapeHtml(item.id)}" class="${rowCls} rounded-lg border px-3 py-2 flex flex-wrap md:flex-nowrap items-center gap-3 transition-all">
            <div class="flex items-center gap-3 shrink-0 select-none">
              <input type="checkbox" data-select-media="${escapeHtml(item.id)}" ${isSel ? 'checked' : ''} title="Chọn ảnh (giữ Shift để chọn khoảng)" class="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" data-preview-media="${escapeHtml(item.id)}" loading="lazy" title="Nhấn để xem chi tiết & phóng to ảnh" class="w-16 h-12 rounded-md object-cover bg-light-surface-container border border-light-outline-variant/40 cursor-zoom-in hover:ring-2 hover:ring-light-primary/60 transition-all">
            </div>

            <div class="flex-1 min-w-[180px]">
              <input
                type="text"
                data-edit-name="${escapeHtml(item.id)}"
                value="${escapeHtml(item.name || '')}"
                placeholder="Tên / Chú thích ảnh..."
                class="w-full px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            <select
              data-edit-cat="${escapeHtml(item.id)}"
              class="w-40 shrink-0 px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              ${renderAlbumSelectOptions(item.category, false)}
            </select>

            <span class="w-24 text-right font-mono text-label-sm text-light-on-surface-variant tabular-nums shrink-0">${escapeHtml(formatBytes(getDataUrlBytes(item.dataUrl)))}</span>

            <div class="flex items-center justify-end gap-1.5 w-[152px] shrink-0">
              <label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span>
                <span>Đổi ảnh</span>
                <input type="file" accept="image/*" class="hidden" data-replace-id="${escapeHtml(item.id)}">
              </label>
              <button
                type="button"
                data-delete-id="${escapeHtml(item.id)}"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-light-error hover:bg-light-error-container/40 font-label text-label-sm"
              >
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                <span>Xóa</span>
              </button>
            </div>
          </article>`;
            })
            .join('');

        grid.querySelectorAll('[data-sort-col]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const col = btn.getAttribute('data-sort-col');
            if (sortBy === col) {
              sortDir = sortDir === 'asc' ? 'desc' : 'asc';
            } else {
              sortBy = col;
              sortDir = col === 'size' ? 'desc' : 'asc';
            }
            renderStore();
          });
        });
      } else {
        grid.innerHTML = filtered
          .map((item) => {
            const isSel = selectedIds.has(item.id);
            const cardCls = isSel
              ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/30'
              : 'border-light-outline-variant/50 bg-light-surface-container-low/50';
            return `
          <article data-card-id="${escapeHtml(item.id)}" class="${cardCls} rounded-lg overflow-hidden border flex flex-col justify-between transition-all">
            <div class="relative h-40 bg-light-surface-container select-none group">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" data-preview-media="${escapeHtml(item.id)}" loading="lazy" title="Nhấn để xem chi tiết & phóng to ảnh" class="w-full h-full object-cover cursor-zoom-in ${isSel ? 'opacity-90' : ''}">
              <label class="absolute top-2 left-2 z-10 inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/95 shadow border border-light-outline-variant cursor-pointer" title="Chọn ảnh (giữ Shift để chọn khoảng)">
                <input type="checkbox" data-select-media="${escapeHtml(item.id)}" ${isSel ? 'checked' : ''} class="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer">
              </label>
              <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(getAlbumLabel(item.category))}</span>
              <span class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-mono text-[11px] tabular-nums backdrop-blur-sm">${escapeHtml(formatBytes(getDataUrlBytes(item.dataUrl)))}</span>
            </div>

            <div class="p-3.5 flex flex-col gap-2.5">
              <input
                type="text"
                data-edit-name="${escapeHtml(item.id)}"
                value="${escapeHtml(item.name || '')}"
                placeholder="Tên / Chú thích ảnh..."
                class="w-full px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <select
                data-edit-cat="${escapeHtml(item.id)}"
                class="w-full px-2.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                ${renderAlbumSelectOptions(item.category, false)}
              </select>

              <div class="flex items-center justify-between gap-2 pt-1">
                <label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer">
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span>
                  <span>Đổi ảnh</span>
                  <input type="file" accept="image/*" class="hidden" data-replace-id="${escapeHtml(item.id)}">
                </label>
                <button
                  type="button"
                  data-delete-id="${escapeHtml(item.id)}"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-light-error hover:bg-light-error-container/40 font-label text-label-sm"
                >
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </article>`;
          })
          .join('');
      }

      const handleSelect = (id, shiftKey) => {
        if (shiftKey && lastSelectedId) {
          const startIdx = filtered.findIndex((x) => x.id === lastSelectedId);
          const endIdx = filtered.findIndex((x) => x.id === id);
          if (startIdx !== -1 && endIdx !== -1) {
            const from = Math.min(startIdx, endIdx);
            const to = Math.max(startIdx, endIdx);
            for (let i = from; i <= to; i++) {
              selectedIds.add(filtered[i].id);
            }
            lastSelectedId = id;
            syncSelectionUI();
            return;
          }
        }
        if (selectedIds.has(id)) selectedIds.delete(id);
        else selectedIds.add(id);
        lastSelectedId = id;
        syncSelectionUI();
      };

      grid.querySelectorAll('[data-select-media]').forEach((chk) => {
        chk.addEventListener('click', (e) => {
          e.stopPropagation();
          handleSelect(chk.getAttribute('data-select-media'), e.shiftKey);
        });
      });

      grid.querySelectorAll('[data-preview-media]').forEach((imgEl) => {
        imgEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = imgEl.getAttribute('data-preview-media');
          if (e.shiftKey) {
            handleSelect(id, true);
            return;
          }
          openMediaDetail(id);
        });
      });

      grid.querySelectorAll('[data-edit-name]').forEach((input) => {
        input.addEventListener('change', async () => {
          const id = input.getAttribute('data-edit-name');
          const target = store.find((x) => x.id === id);
          if (target) {
            target.name = input.value.trim();
            await persist(siteData, 'Đã cập nhật tên ảnh!');
          }
        });
      });

      grid.querySelectorAll('[data-edit-cat]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          const id = sel.getAttribute('data-edit-cat');
          const target = store.find((x) => x.id === id);
          if (target) {
            target.category = sel.value;
            renderStore();
            await persist(siteData, 'Đã chuyển album ảnh!');
          }
        });
      });

      grid.querySelectorAll('[data-replace-id]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const id = input.getAttribute('data-replace-id');
          const target = store.find((x) => x.id === id);
          if (!target) return;
          try {
            const isMenu = target.category === 'coffeeMenu';
            const nextUrl = await processUploadFile(file, isMenu ? 2200 : 1440, isMenu ? 0.86 : 0.82);
            if (!checkQuotaOrToast(getDataUrlBytes(nextUrl), getDataUrlBytes(target.dataUrl))) return;
            target.dataUrl = nextUrl;
            renderStore();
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
          selectedIds.delete(id);
          renderStore();
          await persist(siteData, 'Đã xóa ảnh khỏi Kho Firebase!');
        });
      });
    }

    // Sort dropdown & List / Grid layout switcher
    document.getElementById('select-store-sort')?.addEventListener('change', (e) => {
      const [col, dir] = String(e.target.value || 'default:desc').split(':');
      sortBy = col || 'default';
      sortDir = dir === 'asc' ? 'asc' : 'desc';
      renderStore();
    });

    document.getElementById('btn-view-list')?.addEventListener('click', () => {
      viewMode = 'list';
      localStorage.setItem(VIEW_MODE_KEY, 'list');
      renderStore();
    });
    document.getElementById('btn-view-grid')?.addEventListener('click', () => {
      viewMode = 'grid';
      localStorage.setItem(VIEW_MODE_KEY, 'grid');
      renderStore();
    });

    // Bulk multi-select toolbar events
    document.getElementById('btn-media-select-all')?.addEventListener('click', () => {
      const filtered = getFilteredStore();
      if (filtered.length === 0) return;
      const allSelected = filtered.every((item) => selectedIds.has(item.id));
      filtered.forEach((item) => {
        if (allSelected) selectedIds.delete(item.id);
        else selectedIds.add(item.id);
      });
      lastSelectedId = null;
      syncSelectionUI();
    });

    document.getElementById('btn-media-clear-sel')?.addEventListener('click', () => {
      selectedIds.clear();
      lastSelectedId = null;
      syncSelectionUI();
    });

    document.getElementById('btn-media-move-sel')?.addEventListener('click', async () => {
      const count = selectedIds.size;
      if (count === 0) return;
      const targetCat = document.getElementById('select-bulk-move-album')?.value;
      if (!targetCat) return;
      let moved = 0;
      store.forEach((item) => {
        if (selectedIds.has(item.id) && item.category !== targetCat) {
          item.category = targetCat;
          moved++;
        }
      });
      selectedIds.clear();
      lastSelectedId = null;
      renderStore();
      if (moved > 0) {
        await persist(siteData, `Đã chuyển ${moved} ảnh sang album "${getAlbumLabel(targetCat)}"!`);
      } else {
        showToast(`Các ảnh đã chọn đều đang ở trong "${getAlbumLabel(targetCat)}".`, 'ok');
      }
    });

    document.getElementById('btn-media-set-covers')?.addEventListener('click', async () => {
      if (selectedIds.size === 0) return;
      // Preserve current visible sorted order of selected photos
      const ordered = getFilteredStore().filter((item) => selectedIds.has(item.id)).map((item) => item.id);
      selectedIds.clear();
      lastSelectedId = null;
      syncSelectionUI();
      await saveSectionSlideIds(activeSlideSection, ordered);
    });

    document.getElementById('btn-media-delete-sel')?.addEventListener('click', async () => {
      const count = selectedIds.size;
      if (count === 0) return;
      if (!window.confirm(`Bạn có chắc muốn xóa ${count} ảnh đã chọn khỏi Kho Firebase không?`)) return;
      for (let i = store.length - 1; i >= 0; i--) {
        if (selectedIds.has(store[i].id)) store.splice(i, 1);
      }
      selectedIds.clear();
      renderStore();
      await persist(siteData, `Đã xóa ${count} ảnh khỏi Kho Firebase!`);
    });

    // Multi-file upload into Media Store
    document.getElementById('input-store-upload')?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      const cat = document.getElementById('store-upload-cat')?.value || 'apt1br';
      showToast(`Đang nén & tải ${files.length} ảnh lên Firebase...`, 'ok');
      try {
        let addedCount = 0;
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const isMenu = cat === 'coffeeMenu';
          const dataUrl = await processUploadFile(f, isMenu ? 2200 : 1440, isMenu ? 0.86 : 0.82);
          if (!checkQuotaOrToast(getDataUrlBytes(dataUrl))) break;
          store.unshift({
            id: `media-${Date.now()}-${i}`,
            name: f.name.replace(/\.[^.]+$/, '') || `${getAlbumLabel(cat)} mới`,
            category: cat,
            dataUrl,
            createdAt: new Date().toISOString()
          });
          addedCount++;
        }
        if (addedCount > 0) {
          activeStoreCat = cat;
          renderStore();
          await persist(siteData, `Đã thêm ${addedCount} ảnh vào "${getAlbumLabel(cat)}"!`);
        }
      } catch (err) {
        showToast(err.message || 'Lỗi khi tải ảnh lên.', 'err');
      } finally {
        e.target.value = '';
      }
    });

    renderStore();

    // ─── 5. Media Picker Modal (Single & Multi-Select + List/Grid + Shift) ──
    const modal = document.getElementById('media-picker-modal');
    const pickerTitleEl = document.getElementById('picker-modal-title');
    const pickerSubEl = document.getElementById('picker-modal-sub');
    const pickerTabsEl = document.getElementById('picker-filter-tabs');
    const pickerGrid = document.getElementById('picker-grid');
    const pickerFooter = document.getElementById('picker-multi-footer');
    const pickerTools = document.getElementById('picker-multi-tools');
    const pickerSelectedWrap = document.getElementById('picker-selected-wrap');
    const pickerSelectedStrip = document.getElementById('picker-selected-strip');
    const pickerSelectedStripCount = document.getElementById('picker-selected-strip-count');
    const pickerMultiCount = document.getElementById('picker-multi-count');
    const PICKER_VIEW_KEY = 'natif_picker_view_mode';
    let pickerViewMode = localStorage.getItem(PICKER_VIEW_KEY) === 'list' ? 'list' : 'grid';
    let pickerMultiMode = false;
    let pickerSelectedIds = [];
    let pickerCoverId = null;
    let pickerLastId = null;

    function getPickerList() {
      return pickerCat === 'all' ? store : store.filter((x) => x.category === pickerCat);
    }

    function syncPickerViewToggleUI() {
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

      applyState(listBtn, pickerViewMode === 'list');
      applyState(gridBtn, pickerViewMode === 'grid');
    }

    function closePicker() {
      modal?.classList.add('hidden');
      pickerCallback = null;
      pickerMultiMode = false;
      pickerSelectedIds = [];
      pickerCoverId = null;
      pickerLastId = null;
      pickerFooter?.classList.add('hidden');
      pickerTools?.classList.add('hidden');
      pickerSelectedWrap?.classList.add('hidden');
    }

    function renderPickerSelectedStrip() {
      if (!pickerMultiMode || !pickerSelectedWrap || !pickerSelectedStrip) return;
      const byId = new Map(store.map((x) => [x.id, x]));
      pickerSelectedIds = pickerSelectedIds.filter((id) => byId.has(id));
      if (pickerSelectedIds.length > 0 && !pickerSelectedIds.includes(pickerCoverId)) {
        pickerCoverId = pickerSelectedIds[0];
      }
      if (pickerSelectedIds.length === 0) {
        pickerCoverId = null;
        pickerSelectedWrap.classList.add('hidden');
        pickerSelectedStrip.innerHTML = '';
        return;
      }

      pickerSelectedWrap.classList.remove('hidden');
      if (pickerSelectedStripCount) pickerSelectedStripCount.textContent = `${pickerSelectedIds.length} ảnh`;

      pickerSelectedStrip.innerHTML = pickerSelectedIds
        .map((id, idx) => {
          const item = byId.get(id);
          const isCover = id === pickerCoverId;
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
            <button type="button" data-pstrip-move="${idx}" data-dir="1" ${idx === pickerSelectedIds.length - 1 ? 'disabled' : ''} title="Sang phải" class="text-light-on-surface-variant hover:text-light-primary disabled:opacity-30"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">chevron_right</span></button>
          </div>
        </div>`;
        })
        .join('');

      pickerSelectedStrip.querySelectorAll('[data-pstrip-zoom]').forEach((imgEl) => {
        imgEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const zid = imgEl.getAttribute('data-pstrip-zoom');
          const stripItems = pickerSelectedIds.map((id) => byId.get(id)).filter(Boolean);
          openMediaDetail(zid, stripItems);
        });
      });

      pickerSelectedStrip.querySelectorAll('[data-pstrip-cover]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pickerCoverId = btn.getAttribute('data-pstrip-cover');
          renderPickerSelectedStrip();
        });
      });

      pickerSelectedStrip.querySelectorAll('[data-pstrip-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rid = btn.getAttribute('data-pstrip-remove');
          pickerSelectedIds = pickerSelectedIds.filter((x) => x !== rid);
          syncPickerSelectionUI();
        });
      });

      pickerSelectedStrip.querySelectorAll('[data-pstrip-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-pstrip-move'));
          const dir = Number(btn.getAttribute('data-dir'));
          const next = idx + dir;
          if (next < 0 || next >= pickerSelectedIds.length) return;
          [pickerSelectedIds[idx], pickerSelectedIds[next]] = [pickerSelectedIds[next], pickerSelectedIds[idx]];
          syncPickerSelectionUI();
        });
      });
    }

    function syncPickerSelectionUI() {
      if (!pickerMultiMode) return;
      renderPickerSelectedStrip();
      if (pickerMultiCount) pickerMultiCount.textContent = `Đã chọn ${pickerSelectedIds.length} ảnh`;
      const confirmBtn = document.getElementById('btn-picker-confirm');
      if (confirmBtn) confirmBtn.textContent = `Lưu danh sách (${pickerSelectedIds.length} ảnh)`;

      const list = getPickerList();
      const allInTabSelected = list.length > 0 && list.every((x) => pickerSelectedIds.includes(x.id));
      const selAllLbl = document.getElementById('btn-picker-select-all-label');
      if (selAllLbl) {
        selAllLbl.textContent = allInTabSelected
          ? `Bỏ chọn nhóm này (${list.length})`
          : `Chọn tất cả (${list.length})`;
      }

      pickerGrid?.querySelectorAll('[data-pick-item]').forEach((btn) => {
        const id = btn.getAttribute('data-pick-item');
        const orderIdx = pickerSelectedIds.indexOf(id);
        const isSel = orderIdx !== -1;
        btn.classList.toggle('ring-2', isSel);
        btn.classList.toggle('ring-light-primary', isSel);
        btn.classList.toggle('border-light-primary', isSel);
        btn.classList.toggle('bg-light-surface-variant/35', isSel && pickerViewMode === 'list');
        const badge = btn.querySelector('[data-pick-order]');
        if (badge) {
          badge.textContent = isSel ? `#${orderIdx + 1}` : '';
          badge.classList.toggle('hidden', !isSel);
        }
        const chk = btn.querySelector('[data-pick-chk]');
        if (chk) chk.checked = isSel;
      });
    }

    function renderPickerGrid() {
      if (!pickerGrid) return;
      syncPickerViewToggleUI();

      const activeCls = 'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';

      if (pickerTabsEl) {
        const allTab = `<button type="button" data-picker-cat="all" class="${pickerCat === 'all' ? activeCls : inactiveCls}">Tất cả (${store.length})</button>`;
        const albumTabs = albums
          .map((a) => {
            const cnt = store.filter((x) => x.category === a.id).length;
            return `<button type="button" data-picker-cat="${escapeHtml(a.id)}" class="${pickerCat === a.id ? activeCls : inactiveCls}">${escapeHtml(a.nameVi)} (${cnt})</button>`;
          })
          .join('');
        pickerTabsEl.innerHTML = allTab + albumTabs;
        pickerTabsEl.querySelectorAll('[data-picker-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            pickerCat = btn.getAttribute('data-picker-cat') || 'all';
            pickerLastId = null;
            renderPickerGrid();
          });
        });
      }

      const list = getPickerList();
      pickerGrid.className =
        pickerViewMode === 'list'
          ? 'flex flex-col gap-2'
          : 'grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4';

      if (list.length === 0) {
        pickerGrid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong album này.</div>`;
        syncPickerSelectionUI();
        return;
      }

      if (pickerViewMode === 'list') {
        pickerGrid.innerHTML = list
          .map((item) => {
            const orderIdx = pickerMultiMode ? pickerSelectedIds.indexOf(item.id) : -1;
            const isSel = orderIdx !== -1;
            return `
          <button type="button" data-pick-item="${escapeHtml(item.id)}" class="w-full px-3 py-2 rounded-lg border ${isSel ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/35' : 'border-light-outline-variant/60 bg-light-surface-container-low/50 hover:bg-light-surface-container-low'} flex items-center justify-between gap-3 text-left transition-all select-none">
            <div class="flex items-center gap-3 min-w-0">
              ${pickerMultiMode ? `<input type="checkbox" data-pick-chk ${isSel ? 'checked' : ''} tabindex="-1" class="w-4 h-4 rounded border-light-outline text-light-primary pointer-events-none shrink-0">` : ''}
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-16 h-12 rounded-md object-cover bg-light-surface-container border border-light-outline-variant/40 shrink-0">
              <div class="flex flex-col min-w-0">
                <span class="font-label text-label-sm text-light-on-surface truncate">${escapeHtml(item.name || item.id)}</span>
                <span class="font-label text-[11px] text-light-on-surface-variant">${escapeHtml(getAlbumLabel(item.category))}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="font-mono text-[11px] text-light-on-surface-variant tabular-nums">${escapeHtml(formatBytes(getDataUrlBytes(item.dataUrl)))}</span>
              <span role="button" tabindex="0" data-picker-zoom="${escapeHtml(item.id)}" title="Phóng to ảnh" class="p-1 rounded-md hover:bg-black/10 text-light-on-surface-variant hover:text-light-primary inline-flex items-center justify-center"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">zoom_in</span></span>
              <span data-pick-order class="${isSel ? '' : 'hidden'} px-2 py-0.5 rounded-full bg-light-primary text-white font-mono text-label-sm font-semibold">${isSel ? '#' + (orderIdx + 1) : ''}</span>
            </div>
          </button>`;
          })
          .join('');
      } else {
        pickerGrid.innerHTML = list
          .map((item) => {
            const orderIdx = pickerMultiMode ? pickerSelectedIds.indexOf(item.id) : -1;
            const isSel = orderIdx !== -1;
            return `
          <button type="button" data-pick-item="${escapeHtml(item.id)}" class="group block w-full text-left rounded-lg overflow-hidden border ${isSel ? 'ring-2 ring-light-primary border-light-primary' : 'border-light-outline-variant/60'} hover:border-light-primary hover:ring-2 hover:ring-light-primary/30 transition-all bg-light-surface-container-low shadow-sm select-none">
            <div class="relative w-full h-32 sm:h-44 lg:h-48 overflow-hidden bg-light-surface-container">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
              <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(getAlbumLabel(item.category))}</span>
              <span role="button" tabindex="0" data-picker-zoom="${escapeHtml(item.id)}" title="Phóng to ảnh" class="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/65 hover:bg-light-primary text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">zoom_in</span></span>
              <span data-pick-order class="${isSel ? '' : 'hidden'} absolute top-2 right-2 px-2 py-0.5 rounded-full bg-light-primary text-white font-mono text-label-sm font-semibold shadow">${isSel ? '#' + (orderIdx + 1) : ''}</span>
            </div>
            <div class="px-3 py-2.5 truncate font-label text-label-sm text-light-on-surface bg-light-surface-container-lowest border-t border-light-outline-variant/40">${escapeHtml(item.name || item.id)}</div>
          </button>`;
          })
          .join('');
      }

      pickerGrid.querySelectorAll('[data-picker-zoom]').forEach((zBtn) => {
        zBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          openMediaDetail(zBtn.getAttribute('data-picker-zoom'), list);
        });
      });

      pickerGrid.querySelectorAll('[data-pick-item]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          const id = btn.getAttribute('data-pick-item');
          if (pickerMultiMode) {
            if (e.shiftKey && pickerLastId) {
              const startIdx = list.findIndex((x) => x.id === pickerLastId);
              const endIdx = list.findIndex((x) => x.id === id);
              if (startIdx !== -1 && endIdx !== -1) {
                const from = Math.min(startIdx, endIdx);
                const to = Math.max(startIdx, endIdx);
                for (let i = from; i <= to; i++) {
                  if (!pickerSelectedIds.includes(list[i].id)) {
                    pickerSelectedIds.push(list[i].id);
                  }
                }
                pickerLastId = id;
                syncPickerSelectionUI();
                return;
              }
            }
            const pos = pickerSelectedIds.indexOf(id);
            if (pos === -1) pickerSelectedIds.push(id);
            else pickerSelectedIds.splice(pos, 1);
            pickerLastId = id;
            syncPickerSelectionUI();
            return;
          }
          const picked = store.find((x) => x.id === id);
          const cb = pickerCallback;
          closePicker();
          if (picked && typeof cb === 'function') {
            await cb(picked);
          }
        });
      });

      syncPickerSelectionUI();
    }

    function openPicker(title, onSelect, defaultCat = 'all', multiOpts = null) {
      pickerCallback = onSelect;
      pickerCat = defaultCat;
      pickerMultiMode = Boolean(multiOpts);
      pickerSelectedIds = pickerMultiMode && Array.isArray(multiOpts.initialIds) ? [...multiOpts.initialIds] : [];
      pickerCoverId = pickerMultiMode ? multiOpts.initialCoverId || pickerSelectedIds[0] || null : null;
      pickerLastId = null;
      if (pickerTitleEl) pickerTitleEl.textContent = title;
      if (pickerSubEl) {
        pickerSubEl.textContent = pickerMultiMode
          ? 'Chọn nhiều ảnh (giữ Shift để chọn liên tiếp), bấm ★ để chọn 1 Ảnh bìa rồi bấm Lưu'
          : 'Nhấn vào ảnh bất kỳ để áp dụng ngay';
      }
      pickerFooter?.classList.toggle('hidden', !pickerMultiMode);
      pickerTools?.classList.toggle('hidden', !pickerMultiMode);
      modal?.classList.remove('hidden');
      renderPickerGrid();
    }

    document.getElementById('btn-picker-reset')?.addEventListener('click', async () => {
      const cb = pickerCallback;
      closePicker();
      if (typeof cb === 'function') await cb({ ids: [], coverId: null });
    });

    document.getElementById('btn-picker-confirm')?.addEventListener('click', async () => {
      const cb = pickerCallback;
      const result = { ids: [...pickerSelectedIds], coverId: pickerCoverId };
      closePicker();
      if (typeof cb === 'function') await cb(result);
    });

    document.getElementById('btn-picker-view-list')?.addEventListener('click', () => {
      pickerViewMode = 'list';
      localStorage.setItem(PICKER_VIEW_KEY, 'list');
      renderPickerGrid();
    });
    document.getElementById('btn-picker-view-grid')?.addEventListener('click', () => {
      pickerViewMode = 'grid';
      localStorage.setItem(PICKER_VIEW_KEY, 'grid');
      renderPickerGrid();
    });
    document.getElementById('btn-picker-select-all')?.addEventListener('click', () => {
      if (!pickerMultiMode) return;
      const list = getPickerList();
      if (list.length === 0) return;
      const allSelected = list.every((x) => pickerSelectedIds.includes(x.id));
      if (allSelected) {
        const tabIds = new Set(list.map((x) => x.id));
        pickerSelectedIds = pickerSelectedIds.filter((id) => !tabIds.has(id));
      } else {
        list.forEach((x) => {
          if (!pickerSelectedIds.includes(x.id)) pickerSelectedIds.push(x.id);
        });
      }
      pickerLastId = null;
      syncPickerSelectionUI();
    });
    document.getElementById('btn-picker-deselect-all')?.addEventListener('click', () => {
      if (!pickerMultiMode) return;
      pickerSelectedIds = [];
      pickerLastId = null;
      syncPickerSelectionUI();
    });

    document.getElementById('btn-picker-cancel')?.addEventListener('click', closePicker);
    document.getElementById('btn-close-picker')?.addEventListener('click', closePicker);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closePicker();
    });

    // ─── 6. Media Detail & Zoom Modal ───────────────────────────────────────
    const mdModal = document.getElementById('media-detail-modal');
    const mdImg = document.getElementById('md-img');
    const mdStage = document.getElementById('md-stage');
    const mdZoomResetBtn = document.getElementById('md-zoom-reset');
    const mdSelectChk = document.getElementById('md-select-chk');
    let mdList = [];
    let mdIdx = 0;
    let mdZoom = 1;
    let mdPanX = 0;
    let mdPanY = 0;
    let mdDragging = false;
    let mdDragMoved = false;
    let mdStartX = 0;
    let mdStartY = 0;

    function updateMdTransform() {
      if (!mdImg) return;
      mdImg.style.transform = `translate(${mdPanX}px, ${mdPanY}px) scale(${mdZoom})`;
      mdImg.classList.toggle('cursor-grab', mdZoom > 1 && !mdDragging);
      mdImg.classList.toggle('cursor-grabbing', mdZoom > 1 && mdDragging);
      mdImg.classList.toggle('cursor-zoom-in', mdZoom <= 1);
      mdImg.classList.toggle('transition-none', mdDragging);
      mdImg.classList.toggle('transition-transform', !mdDragging);
    }

    function applyMdZoom(nextZoom) {
      mdZoom = Math.max(0.5, Math.min(3, Math.round(nextZoom * 100) / 100));
      if (mdZoom <= 1) {
        mdPanX = 0;
        mdPanY = 0;
      }
      updateMdTransform();
      if (mdZoomResetBtn) mdZoomResetBtn.textContent = `${Math.round(mdZoom * 100)}%`;
    }

    function detectImageFormat(dataUrl) {
      const m = String(dataUrl || '').match(/^data:image\/([a-z0-9+.-]+);/i);
      if (m) return m[1].toUpperCase().replace('JPEG', 'JPG');
      const ext = String(dataUrl || '').split('?')[0].split('.').pop();
      return ext && ext.length <= 5 ? ext.toUpperCase() : 'IMAGE';
    }

    function renderMediaDetail() {
      const item = mdList[mdIdx];
      if (!item || !mdImg) return;

      applyMdZoom(1);
      mdImg.src = item.dataUrl;
      mdImg.alt = item.name || item.id;

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      const setSpan = (id, val) => {
        const el = document.querySelector(`#${id} span:last-child`);
        if (el) el.textContent = val;
      };

      setTxt('md-album', getAlbumLabel(item.category));
      setTxt('md-name', item.name || item.id);
      setTxt('md-counter', `${mdIdx + 1} / ${mdList.length}`);
      setSpan('md-size', formatBytes(getDataUrlBytes(item.dataUrl)));
      setSpan('md-format', detectImageFormat(item.dataUrl));
      setSpan('md-date', item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : 'Ảnh hệ thống');
      setSpan('md-dims', 'Đang đọc...');

      mdImg.onload = () => {
        setSpan('md-dims', `${mdImg.naturalWidth} × ${mdImg.naturalHeight} px`);
      };
      if (mdImg.complete && mdImg.naturalWidth) {
        setSpan('md-dims', `${mdImg.naturalWidth} × ${mdImg.naturalHeight} px`);
      }

      if (mdSelectChk) mdSelectChk.checked = selectedIds.has(item.id);
    }

    function openMediaDetail(id, customList = null) {
      mdList = Array.isArray(customList) && customList.length > 0 ? customList : getFilteredStore();
      const idx = mdList.findIndex((x) => x.id === id);
      if (idx === -1) return;
      mdIdx = idx;
      mdModal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      renderMediaDetail();
    }

    function closeMediaDetail() {
      mdModal?.classList.add('hidden');
      if (!modal || modal.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
    }

    function stepMediaDetail(delta) {
      if (mdList.length === 0) return;
      mdIdx = (mdIdx + delta + mdList.length) % mdList.length;
      renderMediaDetail();
    }

    document.getElementById('md-close')?.addEventListener('click', closeMediaDetail);
    document.getElementById('md-prev')?.addEventListener('click', () => stepMediaDetail(-1));
    document.getElementById('md-next')?.addEventListener('click', () => stepMediaDetail(1));
    document.getElementById('md-zoom-in')?.addEventListener('click', () => applyMdZoom(mdZoom + 0.25));
    document.getElementById('md-zoom-out')?.addEventListener('click', () => applyMdZoom(mdZoom - 0.25));
    mdZoomResetBtn?.addEventListener('click', () => applyMdZoom(1));
    mdImg?.addEventListener('mousedown', (e) => {
      if (mdZoom <= 1 || e.button !== 0) return;
      e.preventDefault();
      mdDragging = true;
      mdDragMoved = false;
      mdStartX = e.clientX - mdPanX;
      mdStartY = e.clientY - mdPanY;
      updateMdTransform();
    });
    window.addEventListener('mousemove', (e) => {
      if (!mdDragging) return;
      const nextX = e.clientX - mdStartX;
      const nextY = e.clientY - mdStartY;
      if (Math.abs(nextX - mdPanX) > 2 || Math.abs(nextY - mdPanY) > 2) mdDragMoved = true;
      mdPanX = nextX;
      mdPanY = nextY;
      updateMdTransform();
    });
    window.addEventListener('mouseup', () => {
      if (!mdDragging) return;
      mdDragging = false;
      updateMdTransform();
    });
    mdImg?.addEventListener('click', () => {
      if (mdDragMoved) {
        mdDragMoved = false;
        return;
      }
      applyMdZoom(mdZoom > 1 ? 1 : 2);
    });
    mdStage?.addEventListener('click', (e) => {
      if (e.target === mdStage) closeMediaDetail();
    });
    mdStage?.addEventListener(
      'wheel',
      (e) => {
        if (!mdModal || mdModal.classList.contains('hidden')) return;
        e.preventDefault();
        applyMdZoom(mdZoom + (e.deltaY < 0 ? 0.2 : -0.2));
      },
      { passive: false }
    );
    mdSelectChk?.addEventListener('change', () => {
      const item = mdList[mdIdx];
      if (!item) return;
      if (mdSelectChk.checked) selectedIds.add(item.id);
      else selectedIds.delete(item.id);
      lastSelectedId = item.id;
      syncSelectionUI();
    });

    const onDetailKeyDown = (e) => {
      if (!mdModal || mdModal.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeMediaDetail();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepMediaDetail(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepMediaDetail(1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyMdZoom(mdZoom + 0.25);
      } else if (e.key === '-') {
        e.preventDefault();
        applyMdZoom(mdZoom - 0.25);
      } else if (e.key === '0') {
        e.preventDefault();
        applyMdZoom(1);
      }
    };
    document.addEventListener('keydown', onDetailKeyDown);
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
