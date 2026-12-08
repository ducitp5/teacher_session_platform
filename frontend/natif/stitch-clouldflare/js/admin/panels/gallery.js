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
      return typeof dataUrl === 'string' ? dataUrl.length : 0;
    }

    function getTotalStoreBytes() {
      return store.reduce((sum, item) => sum + getDataUrlBytes(item?.dataUrl), 0);
    }

    function formatBytes(bytes) {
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

    async function processUploadFile(file, maxDim = 1920, quality = 0.92) {
      if (keepOrigCheckbox?.checked) {
        return await readFileAsDataUrl(file);
      }
      return await compressImageFile(file, maxDim, quality);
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
        const dataUrl = await processUploadFile(file, 1920, 0.92);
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

    mainEl.querySelectorAll('[data-pick-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.getAttribute('data-pick-slot');
        const slotTitles = {
          '1br': 'Chọn ảnh đại diện Căn hộ 1PN (30m²)',
          '2br': 'Chọn ảnh đại diện Căn hộ 2PN (50m²)',
          cafe: 'Chọn ảnh đại diện NATIF Café',
          facade: 'Chọn ảnh bìa Mặt tiền Hàng Bún'
        };
        const slotCats = { '1br': 'apt1br', '2br': 'apt2br', cafe: 'coffeeSpace', facade: 'all' };
        openPicker(
          slotTitles[slot] || 'Chọn ảnh từ Kho',
          async (item) => {
            applySlotPhoto(slot, item.dataUrl);
            await persist(siteData, 'Đã cập nhật ảnh đại diện từ Kho Ảnh!');
          },
          slotCats[slot] || 'all'
        );
      });
    });

    mainEl.querySelectorAll('[data-photo-target]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const target = input.getAttribute('data-photo-target');
        const catMap = { '1br': 'apt1br', '2br': 'apt2br', cafe: 'coffeeSpace', facade: 'general' };
        try {
          const dataUrl = await processUploadFile(file, 1920, 0.92);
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

    // ─── 4. Firebase Media Store (Dynamic Albums + Multi-Select + List/Grid) ─
    const VIEW_MODE_KEY = 'natif_media_view_mode';
    let viewMode = localStorage.getItem(VIEW_MODE_KEY) === 'list' ? 'list' : 'grid';
    const selectedIds = new Set();
    let lastSelectedId = null;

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
      return activeStoreCat === 'all' ? store : store.filter((item) => item.category === activeStoreCat);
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
        grid.innerHTML = filtered
          .map((item) => {
            const isSel = selectedIds.has(item.id);
            const rowCls = isSel
              ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/35'
              : 'border-light-outline-variant/50 bg-light-surface-container-low/45 hover:bg-light-surface-container-low';
            return `
          <article data-card-id="${escapeHtml(item.id)}" class="${rowCls} rounded-lg border px-3 py-2 flex flex-wrap md:flex-nowrap items-center gap-3 transition-all">
            <div class="flex items-center gap-3 shrink-0 select-none cursor-pointer" data-toggle-card="${escapeHtml(item.id)}" title="Nhấn chọn (giữ Shift để chọn khoảng)">
              <input type="checkbox" data-select-media="${escapeHtml(item.id)}" ${isSel ? 'checked' : ''} class="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-16 h-12 rounded-md object-cover bg-light-surface-container border border-light-outline-variant/40">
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

            <span class="w-20 text-right font-mono text-label-sm text-light-on-surface-variant tabular-nums shrink-0">${escapeHtml(formatBytes(getDataUrlBytes(item.dataUrl)))}</span>

            <div class="flex items-center gap-1.5 shrink-0">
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
      } else {
        grid.innerHTML = filtered
          .map((item) => {
            const isSel = selectedIds.has(item.id);
            const cardCls = isSel
              ? 'ring-2 ring-light-primary border-light-primary bg-light-surface-variant/30'
              : 'border-light-outline-variant/50 bg-light-surface-container-low/50';
            return `
          <article data-card-id="${escapeHtml(item.id)}" class="${cardCls} rounded-lg overflow-hidden border flex flex-col justify-between transition-all">
            <div class="relative h-40 bg-light-surface-container cursor-pointer select-none group" data-toggle-card="${escapeHtml(item.id)}" title="Nhấn chọn (giữ Shift để chọn khoảng)">
              <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover ${isSel ? 'opacity-90' : ''}">
              <label class="absolute top-2 left-2 z-10 inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/95 shadow border border-light-outline-variant cursor-pointer">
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

      grid.querySelectorAll('[data-toggle-card]').forEach((box) => {
        box.addEventListener('click', (e) => {
          if (e.target.closest('input[type="checkbox"]')) return;
          handleSelect(box.getAttribute('data-toggle-card'), e.shiftKey);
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
            const nextUrl = await processUploadFile(file, isMenu ? 2560 : 1920, isMenu ? 0.95 : 0.92);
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

    // List / Grid layout switcher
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
          const dataUrl = await processUploadFile(f, isMenu ? 2560 : 1920, isMenu ? 0.95 : 0.92);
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

    // ─── 5. Media Picker Modal (Dynamic Album Tabs) ─────────────────────────
    const modal = document.getElementById('media-picker-modal');
    const pickerTitleEl = document.getElementById('picker-modal-title');
    const pickerTabsEl = document.getElementById('picker-filter-tabs');
    const pickerGrid = document.getElementById('picker-grid');

    function closePicker() {
      modal?.classList.add('hidden');
      pickerCallback = null;
    }

    function renderPickerGrid() {
      if (!pickerGrid) return;
      const activeCls = 'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';

      if (pickerTabsEl) {
        const allTab = `<button type="button" data-picker-cat="all" class="${pickerCat === 'all' ? activeCls : inactiveCls}">Tất cả</button>`;
        const albumTabs = albums
          .map(
            (a) =>
              `<button type="button" data-picker-cat="${escapeHtml(a.id)}" class="${pickerCat === a.id ? activeCls : inactiveCls}">${escapeHtml(a.nameVi)}</button>`
          )
          .join('');
        pickerTabsEl.innerHTML = allTab + albumTabs;
        pickerTabsEl.querySelectorAll('[data-picker-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            pickerCat = btn.getAttribute('data-picker-cat') || 'all';
            renderPickerGrid();
          });
        });
      }

      const list = pickerCat === 'all' ? store : store.filter((x) => x.category === pickerCat);
      if (list.length === 0) {
        pickerGrid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong album này.</div>`;
        return;
      }

      pickerGrid.innerHTML = list
        .map(
          (item) => `
        <button type="button" data-pick-item="${escapeHtml(item.id)}" class="group block w-full text-left rounded-lg overflow-hidden border border-light-outline-variant/60 hover:border-light-primary hover:ring-2 hover:ring-light-primary/30 transition-all bg-light-surface-container-low shadow-sm">
          <div class="relative w-full h-32 sm:h-44 lg:h-48 overflow-hidden bg-light-surface-container">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(getAlbumLabel(item.category))}</span>
          </div>
          <div class="px-3 py-2.5 truncate font-label text-label-sm text-light-on-surface bg-light-surface-container-lowest border-t border-light-outline-variant/40">${escapeHtml(item.name || item.id)}</div>
        </button>`
        )
        .join('');

      pickerGrid.querySelectorAll('[data-pick-item]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-pick-item');
          const picked = store.find((x) => x.id === id);
          const cb = pickerCallback;
          closePicker();
          if (picked && typeof cb === 'function') {
            await cb(picked);
          }
        });
      });
    }

    function openPicker(title, onSelect, defaultCat = 'all') {
      pickerCallback = onSelect;
      pickerCat = defaultCat;
      if (pickerTitleEl) pickerTitleEl.textContent = title;
      modal?.classList.remove('hidden');
      renderPickerGrid();
    }

    document.getElementById('btn-close-picker')?.addEventListener('click', closePicker);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closePicker();
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
