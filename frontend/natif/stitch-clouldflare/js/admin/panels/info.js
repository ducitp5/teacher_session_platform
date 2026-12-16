/**
 * Admin Panel Controller: Contact Info & Content Copy (js/admin/panels/info.js)
 * Template: components/admin/panels/info.html
 */
(function () {
  'use strict';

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

  async function panelRenderer(mainEl, siteData) {
    const { loadPanelTemplate, persist, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/info.html');

    siteData.info = siteData.info || {};
    siteData.apartments = siteData.apartments || {};
    siteData.apartments['1br'] = siteData.apartments['1br'] || { vi: {}, en: {} };
    siteData.apartments['2br'] = siteData.apartments['2br'] || { vi: {}, en: {} };
    siteData.apartments['1br'].vi = siteData.apartments['1br'].vi || {};
    siteData.apartments['1br'].en = siteData.apartments['1br'].en || {};
    siteData.apartments['2br'].vi = siteData.apartments['2br'].vi || {};
    siteData.apartments['2br'].en = siteData.apartments['2br'].en || {};

    const bind = (id, targetObj, key, fallback = '') => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = targetObj[key] || fallback;
      el.addEventListener('input', () => {
        targetObj[key] = el.value;
      });
    };

    // 1. Contact Info & Address
    bind('info-phone', siteData.info, 'phone');
    bind('info-zalo', siteData.info, 'zaloUrl');
    bind('info-wa', siteData.info, 'whatsappUrl');
    bind('info-address-vi', siteData.info, 'addressVi', 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
    bind('info-address-en', siteData.info, 'addressEn', 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
    bind('info-short-address-vi', siteData.info, 'shortAddressVi', 'Số 3 Ngõ Hàng Bún • Hà Nội');
    bind('info-short-address-en', siteData.info, 'shortAddressEn', '3 Ngo Hang Bun • Hanoi Old Quarter');

    const syncAdminHeaderAddr = () => {
      const badge = document.getElementById('admin-header-address');
      if (!badge) return;
      const shortVi = (siteData.info.shortAddressVi || '').split('•')[0].trim();
      const fullVi = (siteData.info.addressVi || '').split(',')[0].trim();
      badge.textContent = shortVi || fullVi || 'Số 3 Ngõ Hàng Bún';
    };
    document.getElementById('info-address-vi')?.addEventListener('input', syncAdminHeaderAddr);
    document.getElementById('info-short-address-vi')?.addEventListener('input', syncAdminHeaderAddr);
    syncAdminHeaderAddr();

    // Google Maps Coordinates (auto-extracts lat, lng if a full Google Maps URL is pasted)
    const mapCoordsInput = document.getElementById('info-map-coords');
    const mapPreviewIframe = document.getElementById('admin-map-preview-iframe');
    const extractCoords = (raw) => {
      const s = String(raw || '').trim();
      if (!s) return '';
      const bang = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
      if (bang) return `${bang[1]}, ${bang[2]}`;
      const pair = s.match(/(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
      if (pair) return `${pair[1]}, ${pair[2]}`;
      return s;
    };
    const updateAdminMapPreview = (val) => {
      if (!mapPreviewIframe) return;
      const q = (val || '').trim() || '21.04190556050422,105.84521633022892';
      mapPreviewIframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;
    };
    if (mapCoordsInput) {
      mapCoordsInput.value = siteData.info.mapCoords || '21.04190556050422, 105.84521633022892';
      updateAdminMapPreview(mapCoordsInput.value);
      mapCoordsInput.addEventListener('change', () => {
        const cleaned = extractCoords(mapCoordsInput.value);
        mapCoordsInput.value = cleaned;
        siteData.info.mapCoords = cleaned;
        updateAdminMapPreview(cleaned);
      });
      mapCoordsInput.addEventListener('input', () => {
        siteData.info.mapCoords = mapCoordsInput.value.trim();
      });
    }

    document.getElementById('btn-sync-phone-links')?.addEventListener('click', () => {
      const urls = buildContactUrls(siteData.info.phone);
      if (!urls) {
        showToast('Vui lòng nhập số điện thoại trước.', 'err');
        return;
      }
      siteData.info.zaloUrl = urls.zaloUrl;
      siteData.info.whatsappUrl = urls.whatsappUrl;
      const zaloEl = document.getElementById('info-zalo');
      const waEl = document.getElementById('info-wa');
      if (zaloEl) zaloEl.value = urls.zaloUrl;
      if (waEl) waEl.value = urls.whatsappUrl;
      showToast('Đã tạo tự động link Zalo & WhatsApp theo SĐT!', 'ok');
    });

    // 2. Hero & Apartments Section Intro (with i18n fallback)
    bind('info-hero-vi', siteData.info, 'heroDescVi', window.NatifI18n.t('heroDesc', 'vi'));
    bind('info-hero-en', siteData.info, 'heroDescEn', window.NatifI18n.t('heroDesc', 'en'));
    bind('info-aptsub-vi', siteData.info, 'aptSubVi', window.NatifI18n.t('aptSub', 'vi'));
    bind('info-aptsub-en', siteData.info, 'aptSubEn', window.NatifI18n.t('aptSub', 'en'));

    // 3. 1BR & 2BR Descriptions
    const a1 = siteData.apartments['1br'];
    bind('apt1-meta-vi', a1.vi, 'meta');
    bind('apt1-meta-en', a1.en, 'meta');
    bind('apt1-desc-vi', a1.vi, 'desc');
    bind('apt1-desc-en', a1.en, 'desc');
    bind('apt1-detail-vi', a1.vi, 'detailDesc');
    bind('apt1-detail-en', a1.en, 'detailDesc');

    const a2 = siteData.apartments['2br'];
    bind('apt2-meta-vi', a2.vi, 'meta');
    bind('apt2-meta-en', a2.en, 'meta');
    bind('apt2-desc-vi', a2.vi, 'desc');
    bind('apt2-desc-en', a2.en, 'desc');
    bind('apt2-detail-vi', a2.vi, 'detailDesc');
    bind('apt2-detail-en', a2.en, 'detailDesc');

    document.getElementById('btn-cancel-info-panel')?.addEventListener('click', () => {
      document.getElementById('btn-admin-cancel')?.click();
    });

    document.getElementById('btn-save-info-panel')?.addEventListener('click', async () => {
      await persist(siteData, 'Đã lưu thông tin liên hệ & nội dung giới thiệu!');
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.info = panelRenderer;
})();
