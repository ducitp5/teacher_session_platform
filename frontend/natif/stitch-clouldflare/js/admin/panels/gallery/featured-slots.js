/**
 * OOP Controller: 4 Featured Cover & Slide Slots Manager
 * (js/admin/panels/gallery/featured-slots.js)
 * Template: components/admin/panels/gallery/featured-slots.html
 */
(function () {
  'use strict';

  const SECTION_ORDER = ['facade', '1br', '2br', 'cafe'];

  class FeaturedSlotsManager {
    constructor(ctx) {
      this.ctx = ctx;
      this.activeSection = 'facade';
      this.sections = this.buildSectionDefs();
    }

    buildSectionDefs() {
      const { siteData } = this.ctx;
      return {
        facade: {
          id: 'facade',
          label: 'Mặt tiền (Hero)',
          defaultCat: 'all',
          getIds: () => (Array.isArray(siteData.info?.heroPhotoIds) ? siteData.info.heroPhotoIds : []),
          setIds: (ids) => {
            siteData.info = siteData.info || {};
            siteData.info.heroPhotoIds = ids;
          },
          getCover: () => siteData.info?.heroPhoto || '',
          setCover: (url) => this.applySlotPhoto('facade', url)
        },
        '1br': {
          id: '1br',
          label: 'Căn hộ 1PN (30m²)',
          defaultCat: 'apt1br',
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
          setCover: (url) => this.applySlotPhoto('1br', url)
        },
        '2br': {
          id: '2br',
          label: 'Căn hộ 2PN (50m²)',
          defaultCat: 'apt2br',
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
          setCover: (url) => this.applySlotPhoto('2br', url)
        },
        cafe: {
          id: 'cafe',
          label: 'NATIF Café',
          defaultCat: 'coffeeSpace',
          getIds: () => (Array.isArray(siteData.cafe?.slidePhotoIds) ? siteData.cafe.slidePhotoIds : []),
          setIds: (ids) => {
            siteData.cafe = siteData.cafe || {};
            siteData.cafe.slidePhotoIds = ids;
          },
          getCover: () => siteData.cafe?.photo || '',
          setCover: (url) => this.applySlotPhoto('cafe', url)
        }
      };
    }

    init() {
      this.syncFeaturedSlots();
      this.syncSlideBadges();
      this.bindEvents();
    }

    syncFeaturedSlots() {
      const { siteData } = this.ctx;
      const setImg = (id, src) => {
        const el = document.getElementById(id);
        if (el && src) el.src = src;
      };
      setImg('img-1br', siteData.apartments?.['1br']?.photo);
      setImg('img-2br', siteData.apartments?.['2br']?.photo);
      setImg('img-cafe', siteData.cafe?.photo);
      setImg('img-facade', siteData.info?.heroPhoto);
    }

    applySlotPhoto(target, dataUrl) {
      const { siteData } = this.ctx;
      if (target === '1br' && siteData.apartments?.['1br']) {
        siteData.apartments['1br'].photo = dataUrl;
      } else if (target === '2br' && siteData.apartments?.['2br']) {
        siteData.apartments['2br'].photo = dataUrl;
      } else if (target === 'cafe' && siteData.cafe) {
        siteData.cafe.photo = dataUrl;
      } else if (target === 'facade' && siteData.info) {
        siteData.info.heroPhoto = dataUrl;
      }
      this.syncFeaturedSlots();
    }

    syncSlideBadges() {
      const byId = new Map(this.ctx.store.map((item) => [item.id, item]));
      SECTION_ORDER.forEach((key) => {
        const sec = this.sections[key];
        const rawIds = sec.getIds();
        const validIds = rawIds.filter((id) => byId.has(id));
        if (rawIds.length !== validIds.length) sec.setIds(validIds);
        const badge = document.getElementById(`slot-badge-${key}`);
        if (badge) {
          badge.textContent = validIds.length > 0 ? `${validIds.length} ảnh slide` : 'Mặc định';
        }
      });
      const bulkAssignLbl = document.getElementById('btn-media-set-covers-label');
      const curSec = this.sections[this.activeSection] || this.sections.facade;
      if (bulkAssignLbl) bulkAssignLbl.textContent = `Gán slide: ${curSec.label}`;
    }

    async saveSlideIds(sectionKey, ids, coverId = null) {
      const { store, siteData, persist } = this.ctx;
      const sec = this.sections[sectionKey] || this.sections.facade;
      sec.setIds(ids);
      if (ids.length > 0) {
        const chosenCoverItem =
          (coverId && ids.includes(coverId) ? store.find((x) => x.id === coverId) : null) ||
          store.find((x) => x.id === ids[0]);
        if (chosenCoverItem) sec.setCover(chosenCoverItem.dataUrl);
      }
      this.syncSlideBadges();
      await persist(
        siteData,
        ids.length > 0
          ? `Đã lưu ${ids.length} ảnh slide cho "${sec.label}"!`
          : `Đã đưa slide "${sec.label}" về mặc định!`
      );
    }

    openSlidePicker(sectionKey) {
      this.activeSection = sectionKey;
      this.syncSlideBadges();
      const sec = this.sections[sectionKey] || this.sections.facade;
      const curCoverUrl = sec.getCover();
      const curCoverItem = this.ctx.store.find((x) => x.dataUrl === curCoverUrl);

      this.ctx.openPicker(
        `Quản lý Slide & Ảnh Bìa — ${sec.label}`,
        async (result) => {
          await this.saveSlideIds(sectionKey, result.ids, result.coverId);
        },
        sec.defaultCat,
        {
          initialIds: sec.getIds(),
          initialCoverId: curCoverItem?.id || null
        }
      );
    }

    bindEvents() {
      const { mainEl, store, siteData, persist, showToast } = this.ctx;
      const catMap = { '1br': 'apt1br', '2br': 'apt2br', cafe: 'coffeeSpace', facade: 'general' };

      mainEl.querySelectorAll('[data-pick-slot]').forEach((el) => {
        el.addEventListener('click', () => {
          const slot = el.getAttribute('data-pick-slot') || 'facade';
          this.openSlidePicker(slot);
        });
      });

      mainEl.querySelectorAll('[data-photo-target]').forEach((input) => {
        input.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const target = input.getAttribute('data-photo-target');
          try {
            const dataUrl = await this.ctx.processUploadFile(file, 1440, 0.82);
            if (!this.ctx.checkQuotaOrToast(this.ctx.getDataUrlBytes(dataUrl))) return;
            store.unshift({
              id: 'img-' + Date.now(),
              name: file.name.replace(/\.[^.]+$/, '') || `Ảnh ${target}`,
              category: catMap[target] || 'general',
              dataUrl,
              createdAt: new Date().toISOString()
            });
            this.applySlotPhoto(target, dataUrl);
            this.ctx.renderStore();
            await persist(siteData, 'Đã lưu ảnh mới vào Kho & cập nhật web!');
          } catch (err) {
            showToast(err.message, 'err');
          } finally {
            e.target.value = '';
          }
        });
      });
    }
  }

  window.NatifGalleryModules = window.NatifGalleryModules || {};
  window.NatifGalleryModules.FeaturedSlotsManager = FeaturedSlotsManager;
})();
