/**
 * OOP Apartment Domain Models (js/models/apartment.js)
 *
 * Base class: `Apartment`
 * Subclasses: `OneBedroomApartment extends Apartment`
 *             `TwoBedroomApartment extends Apartment`
 * Factory:    `ApartmentFactory.create(type, raw)` / `ApartmentFactory.createMap(data)`
 */
(function () {
  'use strict';

  class Apartment {
    constructor(config = {}) {
      this.id = config.id || 'unit';
      this.albumId = config.albumId || this.id;
      this.bedrooms = config.bedrooms ?? 1;
      this.area = config.area || '';
      this.totalUnits = config.totalUnits ?? 0;
      this.floors = config.floors || 'Tầng 3–6';
      this.floorsEn = config.floorsEn || 'Floors 3–6';
      this.priceNight = config.priceNight || '';
      this.priceMonth = config.priceMonth || '';
      this.photo = config.photo || '';
      this.vi = config.vi || {};
      this.en = config.en || {};
      this.amenities = Array.isArray(config.amenities) ? config.amenities : [];
    }

    getCopy(lang = 'vi') {
      return lang === 'en' ? this.en || this.vi : this.vi || this.en;
    }

    getFloors(lang = 'vi') {
      return lang === 'en' ? this.floorsEn || this.floors : this.floors;
    }

    getFormattedNightRate(lang = 'vi') {
      return window.NatifWebUtils.formatVnd(this.priceNight, lang);
    }

    getFormattedMonthRate(lang = 'vi') {
      return window.NatifWebUtils.formatVnd(this.priceMonth, lang);
    }

    getAvailableCount(units) {
      const list = Array.isArray(units) ? units : [];
      return list.filter((u) => u.type === this.id && u.status === 'avail').length;
    }

    getAvailabilityLabel(units, lang = 'vi') {
      const avail = this.getAvailableCount(units);
      if (lang === 'en') {
        return avail > 0 ? `${avail} available` : 'Fully booked';
      }
      return avail > 0 ? `Còn ${avail} căn trống` : 'Tạm hết phòng';
    }

    getAlbumPhotos(data) {
      return window.NatifWebUtils.getGalleryPhotos(data, this.albumId);
    }

    getSlidePhotos(data) {
      const albumPhotos = this.getAlbumPhotos(data);
      if (!this.photo) return albumPhotos;
      const rest = albumPhotos.filter((src) => src !== this.photo);
      return [this.photo, ...rest];
    }

    getGalleryButtonLabel(data, lang = 'vi') {
      const count = this.getAlbumPhotos(data).length;
      return lang === 'en' ? `${count} photos` : `${count} ảnh thực tế`;
    }

    getLightboxTitle(lang = 'vi') {
      const copy = this.getCopy(lang);
      return copy.title || `NATIF ${this.area}`;
    }

    getDetailUrl() {
      return `./detail.html?unit=${encodeURIComponent(this.id)}`;
    }
  }

  class OneBedroomApartment extends Apartment {
    constructor(raw = {}) {
      super({
        id: '1br',
        albumId: 'apt1br',
        bedrooms: 1,
        area: '30m²',
        totalUnits: 8,
        amenities: ['amWifi', 'amKitchen', 'amWasher', 'amClean'],
        ...raw
      });
    }
  }

  class TwoBedroomApartment extends Apartment {
    constructor(raw = {}) {
      super({
        id: '2br',
        albumId: 'apt2br',
        bedrooms: 2,
        area: '50m²',
        totalUnits: 4,
        amenities: ['am2Bed', 'amBalcony', 'amLiving', 'amElevator'],
        ...raw
      });
    }
  }

  const ApartmentFactory = {
    create(type, raw = {}) {
      if (type === '1br') return new OneBedroomApartment(raw);
      if (type === '2br') return new TwoBedroomApartment(raw);
      return new Apartment({ id: type, ...raw });
    },

    createMap(data) {
      const rawMap = data?.apartments || {};
      return {
        '1br': this.create('1br', rawMap['1br'] || {}),
        '2br': this.create('2br', rawMap['2br'] || {})
      };
    },

    createList(data) {
      const map = this.createMap(data);
      return [map['1br'], map['2br']];
    }
  };

  window.NatifModels = {
    Apartment,
    OneBedroomApartment,
    TwoBedroomApartment,
    ApartmentFactory
  };
})();
