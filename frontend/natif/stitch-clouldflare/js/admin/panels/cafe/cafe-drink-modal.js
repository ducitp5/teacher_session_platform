/**
 * Admin Café Sub-Controller: Create / Edit Drink Modal (1 Photo / Drink via Cloudinary)
 * (js/admin/panels/cafe/cafe-drink-modal.js)
 */
(function () {
  'use strict';

  const MENU_CATEGORIES = [
    'Signature',
    'Cà phê phin',
    'Cold Brew',
    'Cà phê máy',
    'Đồ nóng',
    'Trà hoa quả',
    'Matcha',
    'Nước ép',
    'Trà sữa',
    'Topping'
  ];

  let activeKeyHandler = null;

  class CafeDrinkModal {
    constructor(siteData, callbacks = {}) {
      this.siteData = siteData;
      this.onSaved = callbacks.onSaved;
      this.editingIdx = -1;
      this.draftPhoto = '';
    }

    init() {
      this.modalEl = document.getElementById('cafe-drink-modal');
      this.formEl = document.getElementById('cafe-drink-form');
      this.titleEl = document.getElementById('cdm-title');
      this.previewEl = document.getElementById('cdm-photo-preview');
      this.photoInputEl = document.getElementById('cdm-photo-input');
      this.photoRemoveBtn = document.getElementById('cdm-photo-remove');
      this.nameViEl = document.getElementById('cdm-name-vi');
      this.nameEnEl = document.getElementById('cdm-name-en');
      this.catEl = document.getElementById('cdm-category');
      this.priceEl = document.getElementById('cdm-price');
      this.statusEl = document.getElementById('cdm-status');
      this.descViEl = document.getElementById('cdm-desc-vi');
      this.descEnEl = document.getElementById('cdm-desc-en');

      if (activeKeyHandler) {
        document.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }

      document.getElementById('cdm-close')?.addEventListener('click', () => this.close());
      document.getElementById('cdm-cancel')?.addEventListener('click', () => this.close());
      this.modalEl?.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });

      activeKeyHandler = (e) => {
        if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) this.close();
      };
      document.addEventListener('keydown', activeKeyHandler);

      this.photoInputEl?.addEventListener('change', (e) => this.handlePhotoUpload(e));
      this.photoRemoveBtn?.addEventListener('click', () => {
        this.draftPhoto = '';
        this.renderPhotoPreview();
      });

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    renderPhotoPreview() {
      if (!this.previewEl) return;
      const { escapeHtml } = window.NatifAdminUtils;
      if (this.draftPhoto) {
        this.previewEl.innerHTML = `<img src="${escapeHtml(this.draftPhoto)}" alt="Drink preview" class="w-full h-full object-cover">`;
        this.photoRemoveBtn?.classList.remove('hidden');
      } else {
        this.previewEl.innerHTML =
          '<span class="material-symbols-outlined text-light-on-surface-variant text-headline-md" aria-hidden="true">local_cafe</span>';
        this.photoRemoveBtn?.classList.add('hidden');
      }
    }

    populateCategories(selected) {
      if (!this.catEl) return;
      const { escapeHtml } = window.NatifAdminUtils;
      const list = MENU_CATEGORIES.includes(selected) || !selected ? MENU_CATEGORIES : [selected, ...MENU_CATEGORIES];
      this.catEl.innerHTML = list
        .map((c) => `<option value="${escapeHtml(c)}" ${c === selected ? 'selected' : ''}>${escapeHtml(c)}</option>`)
        .join('');
    }

    open(idx = -1, defaultCategory = 'Signature') {
      if (!this.modalEl) return;
      const menu = Array.isArray(this.siteData.cafe?.menu) ? this.siteData.cafe.menu : [];
      this.editingIdx = idx;
      const isEdit = idx >= 0 && menu[idx];
      const item = isEdit ? menu[idx] : null;

      if (this.titleEl) this.titleEl.textContent = isEdit ? `Chỉnh sửa món — ${item.name || ''}` : 'Thêm đồ uống mới';
      this.draftPhoto = item?.photo || '';
      this.renderPhotoPreview();

      if (this.nameViEl) this.nameViEl.value = item?.name || '';
      if (this.nameEnEl) this.nameEnEl.value = item?.nameEn || '';
      this.populateCategories(item?.category || defaultCategory || 'Signature');
      if (this.priceEl) this.priceEl.value = item?.price || '';

      const rawSt = item?.status;
      const normSt = rawSt === 'deleted' ? 'deleted' : rawSt === 'pending' || rawSt === 'soldout' ? 'pending' : 'active';
      if (this.statusEl) this.statusEl.value = normSt;
      if (this.descViEl) this.descViEl.value = item?.descVi || '';
      if (this.descEnEl) this.descEnEl.value = item?.descEn || '';

      this.modalEl.classList.remove('hidden');
      this.nameViEl?.focus();
    }

    close() {
      this.editingIdx = -1;
      if (this.photoInputEl) this.photoInputEl.value = '';
      this.modalEl?.classList.add('hidden');
    }

    async handlePhotoUpload(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      const { compressImageFile, uploadImageToCloud, showToast } = window.NatifAdminUtils;
      try {
        showToast('Đang tải ảnh đồ uống lên Cloudinary...', 'ok');
        const processed = await compressImageFile(file, 1440, 0.82);
        const url = await uploadImageToCloud(processed, file.name);
        this.draftPhoto = url;
        this.renderPhotoPreview();
        showToast('Đã tải ảnh đồ uống thành công!', 'ok');
      } catch (err) {
        showToast(err.message || 'Lỗi tải ảnh đồ uống.', 'err');
      } finally {
        e.target.value = '';
      }
    }

    async handleSubmit(e) {
      e.preventDefault();
      const { persist, showToast } = window.NatifAdminUtils;
      const name = (this.nameViEl?.value || '').trim();
      const price = (this.priceEl?.value || '').trim();
      if (!name || !price) {
        showToast('Vui lòng nhập tên món và giá bán.', 'err');
        return;
      }

      const menu = this.siteData.cafe.menu;
      const isEdit = this.editingIdx >= 0 && menu[this.editingIdx];
      const nextItem = {
        id: isEdit ? menu[this.editingIdx].id || 'm-' + Date.now() : 'm-' + Date.now(),
        name,
        nameEn: (this.nameEnEl?.value || '').trim(),
        category: this.catEl?.value || 'Signature',
        price,
        descVi: (this.descViEl?.value || '').trim(),
        descEn: (this.descEnEl?.value || '').trim(),
        photo: this.draftPhoto || '',
        status: this.statusEl?.value || 'active'
      };

      if (isEdit) menu[this.editingIdx] = nextItem;
      else menu.unshift(nextItem);

      this.close();
      if (typeof this.onSaved === 'function') this.onSaved();
      await persist(this.siteData, isEdit ? `Đã cập nhật món "${name}" lên Firebase!` : `Đã thêm món "${name}" lên Firebase!`);
    }
  }

  window.NatifCafeAdminModules = window.NatifCafeAdminModules || {};
  window.NatifCafeAdminModules.CafeDrinkModal = CafeDrinkModal;
})();
