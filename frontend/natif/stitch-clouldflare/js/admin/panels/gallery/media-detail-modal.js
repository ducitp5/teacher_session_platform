/**
 * OOP Controller: Media Detail, Zoom (50%–300%) & Drag-to-Pan Modal
 * (js/admin/panels/gallery/media-detail-modal.js)
 * Template: components/admin/panels/gallery/media-detail-modal.html
 */
(function () {
  'use strict';

  class MediaDetailModal {
    constructor(ctx) {
      this.ctx = ctx;
      this.modal = document.getElementById('media-detail-modal');
      this.imgEl = document.getElementById('md-img');
      this.stage = document.getElementById('md-stage');
      this.zoomResetBtn = document.getElementById('md-zoom-reset');
      this.selectChk = document.getElementById('md-select-chk');
      this.list = [];
      this.idx = 0;
      this.zoom = 1;
      this.panX = 0;
      this.panY = 0;
      this.dragging = false;
      this.dragMoved = false;
      this.startX = 0;
      this.startY = 0;
    }

    init() {
      this.bindEvents();
    }

    detectFormat(dataUrl) {
      const m = String(dataUrl || '').match(/^data:image\/([a-z0-9+.-]+);/i);
      if (m) return m[1].toUpperCase().replace('JPEG', 'JPG');
      const ext = String(dataUrl || '').split('?')[0].split('.').pop();
      return ext && ext.length <= 5 ? ext.toUpperCase() : 'IMAGE';
    }

    updateTransform() {
      if (!this.imgEl) return;
      this.imgEl.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`;
      this.imgEl.classList.toggle('cursor-grab', this.zoom > 1 && !this.dragging);
      this.imgEl.classList.toggle('cursor-grabbing', this.zoom > 1 && this.dragging);
      this.imgEl.classList.toggle('cursor-zoom-in', this.zoom <= 1);
      this.imgEl.classList.toggle('transition-none', this.dragging);
      this.imgEl.classList.toggle('transition-transform', !this.dragging);
    }

    applyZoom(nextZoom) {
      this.zoom = Math.max(0.5, Math.min(3, Math.round(nextZoom * 100) / 100));
      if (this.zoom <= 1) {
        this.panX = 0;
        this.panY = 0;
      }
      this.updateTransform();
      if (this.zoomResetBtn) this.zoomResetBtn.textContent = `${Math.round(this.zoom * 100)}%`;
    }

    render() {
      const item = this.list[this.idx];
      if (!item || !this.imgEl) return;

      this.applyZoom(1);
      this.imgEl.src = item.dataUrl;
      this.imgEl.alt = item.name || item.id;

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      const setSpan = (id, val) => {
        const el = document.querySelector(`#${id} span:last-child`);
        if (el) el.textContent = val;
      };

      setTxt('md-album', this.ctx.getAlbumLabel(item.category));
      setTxt('md-name', item.name || item.id);
      setTxt('md-counter', `${this.idx + 1} / ${this.list.length}`);
      setSpan('md-size', this.ctx.formatBytes(this.ctx.getDataUrlBytes(item.dataUrl)));
      setSpan('md-format', this.detectFormat(item.dataUrl));
      setSpan('md-date', item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : 'Ảnh hệ thống');
      setSpan('md-dims', 'Đang đọc...');

      this.imgEl.onload = () => {
        setSpan('md-dims', `${this.imgEl.naturalWidth} × ${this.imgEl.naturalHeight} px`);
      };
      if (this.imgEl.complete && this.imgEl.naturalWidth) {
        setSpan('md-dims', `${this.imgEl.naturalWidth} × ${this.imgEl.naturalHeight} px`);
      }

      if (this.selectChk) this.selectChk.checked = this.ctx.isMediaSelected(item.id);
    }

    open(id, customList = null) {
      this.list = Array.isArray(customList) && customList.length > 0 ? customList : this.ctx.getFilteredStore();
      const idx = this.list.findIndex((x) => x.id === id);
      if (idx === -1) return;
      this.idx = idx;
      this.modal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      this.render();
    }

    close() {
      this.modal?.classList.add('hidden');
      const pickerModal = document.getElementById('media-picker-modal');
      if (!pickerModal || pickerModal.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
    }

    step(delta) {
      if (this.list.length === 0) return;
      this.idx = (this.idx + delta + this.list.length) % this.list.length;
      this.render();
    }

    bindEvents() {
      document.getElementById('md-close')?.addEventListener('click', () => this.close());
      document.getElementById('md-prev')?.addEventListener('click', () => this.step(-1));
      document.getElementById('md-next')?.addEventListener('click', () => this.step(1));
      document.getElementById('md-zoom-in')?.addEventListener('click', () => this.applyZoom(this.zoom + 0.25));
      document.getElementById('md-zoom-out')?.addEventListener('click', () => this.applyZoom(this.zoom - 0.25));
      this.zoomResetBtn?.addEventListener('click', () => this.applyZoom(1));

      this.imgEl?.addEventListener('mousedown', (e) => {
        if (this.zoom <= 1 || e.button !== 0) return;
        e.preventDefault();
        this.dragging = true;
        this.dragMoved = false;
        this.startX = e.clientX - this.panX;
        this.startY = e.clientY - this.panY;
        this.updateTransform();
      });

      this.imgEl?.addEventListener('click', () => {
        if (this.dragMoved) {
          this.dragMoved = false;
          return;
        }
        this.applyZoom(this.zoom > 1 ? 1 : 2);
      });

      this.stage?.addEventListener('click', (e) => {
        if (e.target === this.stage) this.close();
      });

      this.stage?.addEventListener(
        'wheel',
        (e) => {
          if (!this.modal || this.modal.classList.contains('hidden')) return;
          e.preventDefault();
          this.applyZoom(this.zoom + (e.deltaY < 0 ? 0.2 : -0.2));
        },
        { passive: false }
      );

      this.selectChk?.addEventListener('change', () => {
        const item = this.list[this.idx];
        if (!item) return;
        this.ctx.setMediaSelected(item.id, this.selectChk.checked);
      });

      // Replace previous tab-render global handlers cleanly (prevents listener leaks across tab switches)
      if (MediaDetailModal._activeMouseMove) window.removeEventListener('mousemove', MediaDetailModal._activeMouseMove);
      if (MediaDetailModal._activeMouseUp) window.removeEventListener('mouseup', MediaDetailModal._activeMouseUp);
      if (MediaDetailModal._activeKeyDown) document.removeEventListener('keydown', MediaDetailModal._activeKeyDown);

      MediaDetailModal._activeMouseMove = (e) => {
        if (!this.dragging) return;
        const nextX = e.clientX - this.startX;
        const nextY = e.clientY - this.startY;
        if (Math.abs(nextX - this.panX) > 2 || Math.abs(nextY - this.panY) > 2) this.dragMoved = true;
        this.panX = nextX;
        this.panY = nextY;
        this.updateTransform();
      };
      MediaDetailModal._activeMouseUp = () => {
        if (!this.dragging) return;
        this.dragging = false;
        this.updateTransform();
      };
      MediaDetailModal._activeKeyDown = (e) => {
        if (!this.modal || this.modal.classList.contains('hidden')) return;
        if (e.key === 'Escape') this.close();
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.step(-1);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          this.step(1);
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          this.applyZoom(this.zoom + 0.25);
        } else if (e.key === '-') {
          e.preventDefault();
          this.applyZoom(this.zoom - 0.25);
        } else if (e.key === '0') {
          e.preventDefault();
          this.applyZoom(1);
        }
      };

      window.addEventListener('mousemove', MediaDetailModal._activeMouseMove);
      window.addEventListener('mouseup', MediaDetailModal._activeMouseUp);
      document.addEventListener('keydown', MediaDetailModal._activeKeyDown);
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.MediaDetailModal = MediaDetailModal;
})();
