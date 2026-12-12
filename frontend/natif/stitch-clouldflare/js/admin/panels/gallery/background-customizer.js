/**
 * OOP Controller: Website Background Color & Image Customizer
 * (js/admin/panels/gallery/background-customizer.js)
 * Template: components/admin/panels/gallery/background-customizer.html
 */
(function () {
  'use strict';

  class BackgroundCustomizer {
    constructor(ctx) {
      this.ctx = ctx;
      this.theme = ctx.siteData.theme;
      this.cBtn = document.getElementById('bg-mode-color');
      this.iBtn = document.getElementById('bg-mode-image');
      this.cCtrl = document.getElementById('bg-color-controls');
      this.iCtrl = document.getElementById('bg-image-controls');
      this.previewBox = document.getElementById('bg-preview-box');
      this.previewLabel = document.getElementById('bg-preview-label');
      this.colorInput = document.getElementById('custom-bg-color');
      this.hexSpan = document.getElementById('custom-bg-hex');
    }

    init() {
      this.bindEvents();
      this.syncPreview();
    }

    syncPreview() {
      const activeCls =
        'px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
      const inactiveCls =
        'px-3.5 py-1.5 rounded-md text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

      if (this.theme.bgMode === 'image') {
        if (this.iBtn) this.iBtn.className = activeCls;
        if (this.cBtn) this.cBtn.className = inactiveCls;
        this.iCtrl?.classList.remove('hidden');
        this.cCtrl?.classList.add('hidden');
        if (this.previewBox) {
          this.previewBox.style.backgroundImage = this.theme.bgImage ? `url("${this.theme.bgImage}")` : 'none';
        }
        if (this.previewLabel) {
          this.previewLabel.textContent = this.theme.bgImage ? 'Ảnh nền đã chọn' : 'Chưa chọn ảnh nền';
        }
      } else {
        if (this.cBtn) this.cBtn.className = activeCls;
        if (this.iBtn) this.iBtn.className = inactiveCls;
        this.cCtrl?.classList.remove('hidden');
        this.iCtrl?.classList.add('hidden');
        const hex = (this.theme.bgColor || '#F8FAF8').toUpperCase();
        if (this.previewBox) {
          this.previewBox.style.backgroundImage = 'none';
          this.previewBox.style.backgroundColor = hex;
        }
        if (this.colorInput) this.colorInput.value = hex;
        if (this.hexSpan) this.hexSpan.textContent = hex;
        if (this.previewLabel) {
          this.previewLabel.textContent = `Màu nền: ${this.theme.bgLabel || 'Tùy chọn'} (${hex})`;
        }
      }
    }

    bindEvents() {
      const { mainEl, siteData, store, persist, showToast } = this.ctx;

      this.cBtn?.addEventListener('click', () => {
        this.theme.bgMode = 'color';
        this.syncPreview();
      });
      this.iBtn?.addEventListener('click', () => {
        this.theme.bgMode = 'image';
        this.syncPreview();
      });

      mainEl.querySelectorAll('[data-bg-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.theme.bgMode = 'color';
          this.theme.bgColor = btn.getAttribute('data-bg-preset');
          this.theme.bgLabel = btn.getAttribute('data-bg-label');
          this.syncPreview();
        });
      });

      this.colorInput?.addEventListener('input', () => {
        this.theme.bgMode = 'color';
        this.theme.bgColor = this.colorInput.value;
        this.theme.bgLabel = 'Màu tùy chọn';
        this.syncPreview();
      });

      document.getElementById('btn-pick-bg-from-store')?.addEventListener('click', () => {
        this.ctx.openPicker('Chọn ảnh nền Website từ Kho Ảnh', async (item) => {
          this.theme.bgMode = 'image';
          this.theme.bgImage = item.dataUrl;
          this.syncPreview();
          await persist(siteData, 'Đã cập nhật ảnh nền website!');
        });
      });

      document.getElementById('input-bg-upload')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await this.ctx.processUploadFile(file, 1440, 0.82);
          if (!this.ctx.checkQuotaOrToast(this.ctx.getDataUrlBytes(dataUrl))) return;
          store.unshift({
            id: 'bg-' + Date.now(),
            name: file.name.replace(/\.[^.]+$/, '') || 'Ảnh nền website',
            category: 'general',
            dataUrl,
            createdAt: new Date().toISOString()
          });
          this.theme.bgMode = 'image';
          this.theme.bgImage = dataUrl;
          this.syncPreview();
          this.ctx.renderStore();
          await persist(siteData, 'Đã tải & đặt làm ảnh nền website!');
        } catch (err) {
          showToast(err.message, 'err');
        } finally {
          e.target.value = '';
        }
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.BackgroundCustomizer = BackgroundCustomizer;
})();
