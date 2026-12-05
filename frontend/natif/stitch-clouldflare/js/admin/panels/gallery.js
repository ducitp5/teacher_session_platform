/**
 * Admin Panel Controller: Photo Gallery, Firebase Media Store & Background Customizer
 * (js/admin/panels/gallery.js)
 * Template: components/admin/panels/gallery.html
 */
(function () {
  'use strict';

  const CAT_LABELS = {
    apartment: 'Căn hộ',
    coffeeSpace: 'Không gian Café',
    coffeeMenu: 'Thực đơn Café',
    general: 'Bìa & Chung'
  };

  async function panelRenderer(mainEl, siteData) {
    const {
      escapeHtml,
      loadPanelTemplate,
      compressImageFile,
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
    const theme = siteData.theme;
    const store = ensureMediaStore(siteData);

    let activeStoreCat = 'all';
    let pickerCat = 'all';
    let pickerCallback = null;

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
        const dataUrl = await compressImageFile(file, 1280, 0.78);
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
        const slotCats = { '1br': 'apartment', '2br': 'apartment', cafe: 'coffeeSpace', facade: 'all' };
        openPicker(slotTitles[slot] || 'Chọn ảnh từ Kho', async (item) => {
          applySlotPhoto(slot, item.dataUrl);
          await persist(siteData, 'Đã cập nhật ảnh đại diện từ Kho Ảnh!');
        }, slotCats[slot] || 'all');
      });
    });

    mainEl.querySelectorAll('[data-photo-target]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const target = input.getAttribute('data-photo-target');
        const catMap = { '1br': 'apartment', '2br': 'apartment', cafe: 'coffeeSpace', facade: 'general' };
        try {
          const dataUrl = await compressImageFile(file, 1280, 0.78);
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

    // ─── 3. Firebase Media Store (Add, Edit, Delete, Filter) ────────────────
    function updateStoreCounts() {
      const setTxt = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };
      setTxt('store-total-badge', `${store.length} ảnh`);
      setTxt('st-cnt-all', store.length);
      setTxt('st-cnt-apt', store.filter((x) => x.category === 'apartment').length);
      setTxt('st-cnt-space', store.filter((x) => x.category === 'coffeeSpace').length);
      setTxt('st-cnt-menu', store.filter((x) => x.category === 'coffeeMenu').length);
      setTxt('st-cnt-gen', store.filter((x) => x.category === 'general').length);
    }

    function updateStoreFilterButtons() {
      const activeCls = 'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';
      mainEl.querySelectorAll('#store-filter-tabs [data-store-cat]').forEach((btn) => {
        btn.className = btn.getAttribute('data-store-cat') === activeStoreCat ? activeCls : inactiveCls;
      });
    }

    function renderStore() {
      updateStoreCounts();
      updateStoreFilterButtons();

      const grid = document.getElementById('media-store-grid');
      if (!grid) return;

      const filtered =
        activeStoreCat === 'all' ? store : store.filter((item) => item.category === activeStoreCat);

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong nhóm này. Bấm "Thêm ảnh vào kho" để tải lên.</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (item) => `
        <article class="bg-light-surface-container-low/50 rounded-lg overflow-hidden border border-light-outline-variant/50 flex flex-col justify-between">
          <div class="relative h-40 bg-light-surface-container">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover">
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(CAT_LABELS[item.category] || 'Chung')}</span>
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
              <option value="apartment" ${item.category === 'apartment' ? 'selected' : ''}>Căn hộ</option>
              <option value="coffeeSpace" ${item.category === 'coffeeSpace' ? 'selected' : ''}>Không gian Café</option>
              <option value="coffeeMenu" ${item.category === 'coffeeMenu' ? 'selected' : ''}>Thực đơn Café</option>
              <option value="general" ${item.category === 'general' ? 'selected' : ''}>Bìa &amp; Chung</option>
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
        </article>`
        )
        .join('');

      // Edit title on blur/change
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

      // Edit category
      grid.querySelectorAll('[data-edit-cat]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          const id = sel.getAttribute('data-edit-cat');
          const target = store.find((x) => x.id === id);
          if (target) {
            target.category = sel.value;
            renderStore();
            await persist(siteData, 'Đã đổi nhóm ảnh!');
          }
        });
      });

      // Replace photo file
      grid.querySelectorAll('[data-replace-id]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const id = input.getAttribute('data-replace-id');
          const target = store.find((x) => x.id === id);
          if (!target) return;
          try {
            target.dataUrl = await compressImageFile(file, 1200, 0.78);
            renderStore();
            await persist(siteData, 'Đã thay ảnh mới lên Firebase!');
          } catch (err) {
            showToast(err.message, 'err');
          } finally {
            e.target.value = '';
          }
        });
      });

      // Delete photo
      grid.querySelectorAll('[data-delete-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-delete-id');
          const idx = store.findIndex((x) => x.id === id);
          if (idx === -1) return;
          store.splice(idx, 1);
          renderStore();
          await persist(siteData, 'Đã xóa ảnh khỏi Kho Firebase!');
        });
      });
    }

    mainEl.querySelectorAll('#store-filter-tabs [data-store-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStoreCat = btn.getAttribute('data-store-cat') || 'all';
        renderStore();
      });
    });

    // Multi-file upload into Media Store
    document.getElementById('input-store-upload')?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      const cat = document.getElementById('store-upload-cat')?.value || 'apartment';
      showToast(`Đang nén & tải ${files.length} ảnh lên Firebase...`, 'ok');
      try {
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const dataUrl = await compressImageFile(f, 1200, 0.76);
          store.unshift({
            id: `media-${Date.now()}-${i}`,
            name: f.name.replace(/\.[^.]+$/, '') || `${CAT_LABELS[cat]} mới`,
            category: cat,
            dataUrl,
            createdAt: new Date().toISOString()
          });
        }
        activeStoreCat = cat;
        renderStore();
        await persist(siteData, `Đã thêm ${files.length} ảnh vào Kho Firebase!`);
      } catch (err) {
        showToast(err.message || 'Lỗi khi tải ảnh lên.', 'err');
      } finally {
        e.target.value = '';
      }
    });

    renderStore();

    // ─── 4. Media Picker Modal ──────────────────────────────────────────────
    const modal = document.getElementById('media-picker-modal');
    const pickerTitleEl = document.getElementById('picker-modal-title');
    const pickerGrid = document.getElementById('picker-grid');

    function closePicker() {
      modal?.classList.add('hidden');
      pickerCallback = null;
    }

    function renderPickerGrid() {
      if (!pickerGrid) return;
      const activeCls = 'px-3 py-1 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm';
      const inactiveCls =
        'px-3 py-1 rounded-md bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-variant';
      mainEl.querySelectorAll('#picker-filter-tabs [data-picker-cat]').forEach((btn) => {
        btn.className = btn.getAttribute('data-picker-cat') === pickerCat ? activeCls : inactiveCls;
      });

      const list = pickerCat === 'all' ? store : store.filter((x) => x.category === pickerCat);
      if (list.length === 0) {
        pickerGrid.innerHTML = `<div class="col-span-full py-10 text-center text-body-md text-light-on-surface-variant">Chưa có ảnh trong nhóm này.</div>`;
        return;
      }

      pickerGrid.innerHTML = list
        .map(
          (item) => `
        <button type="button" data-pick-item="${escapeHtml(item.id)}" class="group block w-full text-left rounded-lg overflow-hidden border border-light-outline-variant/60 hover:border-light-primary hover:ring-2 hover:ring-light-primary/30 transition-all bg-light-surface-container-low shadow-sm">
          <div class="relative w-full h-32 sm:h-44 lg:h-48 overflow-hidden bg-light-surface-container">
            <img src="${escapeHtml(item.dataUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-label text-[11px] backdrop-blur-sm">${escapeHtml(CAT_LABELS[item.category] || 'Chung')}</span>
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
    mainEl.querySelectorAll('#picker-filter-tabs [data-picker-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickerCat = btn.getAttribute('data-picker-cat') || 'all';
        renderPickerGrid();
      });
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
