/**
 * Admin Layout Module: Layout Cards Grid & Firebase Switcher (js/admin/panels/layout/layout-grid.js)
 */
(function () {
  'use strict';

  class LayoutGridManager {
    constructor(mainEl, siteData, options = {}) {
      this.mainEl = mainEl;
      this.siteData = siteData;
      this.onUpdate = options.onUpdate;
      this.previewRenderer = options.previewRenderer;
      this.presets = options.presets || [];
      this.escapeHtml = options.escapeHtml;
      this.isValidLayout = options.isValidLayout;
      this.getPresetById = options.getPresetById;
    }

    init() {
      this.render();
    }

    getCurrentLayout() {
      const id = String(this.siteData.theme?.layout || 'classic').toLowerCase();
      return this.isValidLayout(id) ? id : 'classic';
    }

    renderCard({ preset, activeId, heroPhoto, lang }) {
      const isActive = preset.id === activeId;
      const name = lang === 'en' ? preset.nameEn : preset.nameVi;
      const desc = lang === 'en' ? preset.descEn : preset.descVi;
      const badge = lang === 'en' ? preset.badgeEn : preset.badgeVi;

      const tagsHtml = preset.tags
        .map(
          (t) =>
            `<span class="px-2 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-[11px] text-light-on-surface-variant">${this.escapeHtml(t)}</span>`
        )
        .join('');

      return `
        <article class="rounded-xl p-4 sm:p-5 flex flex-col gap-4 border-2 transition-all ${
          isActive
            ? 'border-light-primary bg-light-surface-variant/30 shadow-md'
            : 'border-light-outline-variant/60 bg-light-surface-container-lowest hover:border-light-primary/60'
        }">
          ${this.previewRenderer.render(preset, heroPhoto)}

          <div class="flex flex-col gap-1.5 flex-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-title text-title-md text-light-on-surface">${this.escapeHtml(name)}</h3>
              <span class="px-2.5 py-0.5 rounded-full font-label text-[11px] shrink-0 ${
                isActive
                  ? 'bg-emerald-100 text-emerald-800 font-semibold'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }">${isActive ? 'Đang áp dụng' : this.escapeHtml(badge)}</span>
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant">${this.escapeHtml(desc)}</p>
            <div class="flex flex-wrap gap-1.5 pt-1">${tagsHtml}</div>
          </div>

          <div class="pt-3 border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-2">
            <a
              href="./index.html?previewLayout=${encodeURIComponent(preset.id)}"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary hover:text-light-primary font-label text-label-sm transition-colors"
            >
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">visibility</span>
              <span>Xem trước</span>
            </a>

            <button
              type="button"
              data-apply-layout="${this.escapeHtml(preset.id)}"
              ${isActive ? 'disabled' : ''}
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-label text-label-sm transition-colors ${
                isActive
                  ? 'bg-emerald-600/15 text-emerald-800 cursor-default'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }"
            >
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">${isActive ? 'check_circle' : 'cloud_upload'}</span>
              <span>${isActive ? 'Đang sử dụng' : 'Áp dụng & Lưu Firebase'}</span>
            </button>
          </div>
        </article>
      `;
    }

    render() {
      const activeId = this.getCurrentLayout();
      const lang = window.NatifI18n?.getLang?.() || 'vi';
      const activePreset = this.getPresetById(activeId);

      const activeNameEl = document.getElementById('active-layout-name');
      if (activeNameEl) {
        activeNameEl.textContent = lang === 'en' ? activePreset.nameEn : activePreset.nameVi;
      }

      const grid = document.getElementById('layout-cards-grid');
      if (!grid) return;

      const heroPhoto = this.siteData.info?.heroPhoto || './img/hero_hang_bun.jpg';
      grid.innerHTML = this.presets
        .map((preset) => this.renderCard({ preset, activeId, heroPhoto, lang }))
        .join('');

      grid.querySelectorAll('[data-apply-layout]').forEach((btn) => {
        btn.addEventListener('click', () => this.applyLayout(btn.getAttribute('data-apply-layout')));
      });
    }

    async applyLayout(nextId) {
      if (!nextId || !this.isValidLayout(nextId)) return;
      const { persist } = window.NatifAdminUtils;
      this.siteData.theme = this.siteData.theme || {};
      this.siteData.theme.layout = nextId;
      this.render();
      if (typeof this.onUpdate === 'function') this.onUpdate();
      const chosen = this.getPresetById(nextId);
      await persist(
        this.siteData,
        `Đã áp dụng giao diện "${chosen ? chosen.nameVi : nextId}" và lưu lên Firebase!`
      );
    }
  }

  window.NatifLayoutAdminModules = window.NatifLayoutAdminModules || {};
  window.NatifLayoutAdminModules.LayoutGridManager = LayoutGridManager;
})();
