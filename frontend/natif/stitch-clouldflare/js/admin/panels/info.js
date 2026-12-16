/**
 * Admin Panel Controller: Contact Info, Address & Content Copy — Modal CRUD
 * (js/admin/panels/info.js)
 * Template: components/admin/panels/info.html
 */
(function () {
  'use strict';

  const DEFAULT_COORDS = '21.04190556050422, 105.84521633022892';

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

  function extractCoords(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const bang = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (bang) return `${bang[1]}, ${bang[2]}`;
    const pair = s.match(/(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    if (pair) return `${pair[1]}, ${pair[2]}`;
    return s;
  }

  let activeKeyHandler = null;

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate, persist, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/info.html');

    if (activeKeyHandler) {
      document.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }

    siteData.info = siteData.info || {};
    siteData.apartments = siteData.apartments || {};
    siteData.apartments['1br'] = siteData.apartments['1br'] || { vi: {}, en: {} };
    siteData.apartments['2br'] = siteData.apartments['2br'] || { vi: {}, en: {} };
    siteData.apartments['1br'].vi = siteData.apartments['1br'].vi || {};
    siteData.apartments['1br'].en = siteData.apartments['1br'].en || {};
    siteData.apartments['2br'].vi = siteData.apartments['2br'].vi || {};
    siteData.apartments['2br'].en = siteData.apartments['2br'].en || {};

    let editingAptKey = '';

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || '—';
    };

    const setMapSrc = (iframeId, coords) => {
      const iframe = document.getElementById(iframeId);
      if (!iframe) return;
      const q = (coords || '').trim() || DEFAULT_COORDS;
      iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;
    };

    const renderSummary = () => {
      const info = siteData.info;
      setText('view-info-phone', info.phone);
      setText('view-info-coords', info.mapCoords || DEFAULT_COORDS);
      setText('view-info-zalo', info.zaloUrl);
      setText('view-info-wa', info.whatsappUrl);
      setText('view-info-addr-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setText('view-info-addr-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setMapSrc('view-admin-map-iframe', info.mapCoords || DEFAULT_COORDS);

      setText('view-hero-vi', info.heroDescVi || window.NatifI18n.t('heroDesc', 'vi'));
      setText('view-hero-en', info.heroDescEn || window.NatifI18n.t('heroDesc', 'en'));
      setText('view-aptsub-vi', info.aptSubVi || window.NatifI18n.t('aptSub', 'vi'));
      setText('view-aptsub-en', info.aptSubEn || window.NatifI18n.t('aptSub', 'en'));

      setText('view-apt1-meta-vi', siteData.apartments['1br'].vi.meta);
      setText('view-apt1-desc-vi', siteData.apartments['1br'].vi.desc);
      setText('view-apt1-desc-en', siteData.apartments['1br'].en.desc);

      setText('view-apt2-meta-vi', siteData.apartments['2br'].vi.meta);
      setText('view-apt2-desc-vi', siteData.apartments['2br'].vi.desc);
      setText('view-apt2-desc-en', siteData.apartments['2br'].en.desc);

      const headerAddr = document.getElementById('admin-header-address');
      if (headerAddr) {
        const shortVi = (info.shortAddressVi || '').split('•')[0].trim();
        const fullVi = (info.addressVi || '').split(',')[0].trim();
        headerAddr.textContent = shortVi || fullVi || 'Số 3 Ngõ Hàng Bún';
      }
    };

    const closeModal = (id) => document.getElementById(id)?.classList.add('hidden');
    const modalIds = ['info-contact-modal', 'info-intro-modal', 'info-apt-modal'];

    document.querySelectorAll('[data-close-info-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-info-modal')));
    });
    modalIds.forEach((id) => {
      const m = document.getElementById(id);
      m?.addEventListener('click', (e) => {
        if (e.target === m) closeModal(id);
      });
    });

    activeKeyHandler = (e) => {
      if (e.key === 'Escape') modalIds.forEach((id) => closeModal(id));
    };
    document.addEventListener('keydown', activeKeyHandler);

    // 1. Contact, Address & Map Modal
    const mapInput = document.getElementById('info-map-coords');
    mapInput?.addEventListener('change', () => {
      const cleaned = extractCoords(mapInput.value);
      mapInput.value = cleaned;
      setMapSrc('admin-map-preview-iframe', cleaned);
    });

    document.getElementById('btn-sync-phone-links')?.addEventListener('click', () => {
      const phoneVal = document.getElementById('info-phone')?.value || '';
      const urls = buildContactUrls(phoneVal);
      if (!urls) {
        showToast('Vui lòng nhập số điện thoại trước.', 'err');
        return;
      }
      const zaloEl = document.getElementById('info-zalo');
      const waEl = document.getElementById('info-wa');
      if (zaloEl) zaloEl.value = urls.zaloUrl;
      if (waEl) waEl.value = urls.whatsappUrl;
      showToast('Đã tạo tự động link Zalo & WhatsApp theo SĐT!', 'ok');
    });

    document.getElementById('btn-edit-info-contact')?.addEventListener('click', () => {
      const info = siteData.info;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('info-phone', info.phone);
      setVal('info-zalo', info.zaloUrl);
      setVal('info-wa', info.whatsappUrl);
      setVal('info-address-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setVal('info-address-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setVal('info-short-address-vi', info.shortAddressVi || 'Số 3 Ngõ Hàng Bún • Hà Nội');
      setVal('info-short-address-en', info.shortAddressEn || '3 Ngo Hang Bun • Hanoi Old Quarter');
      setVal('info-map-coords', info.mapCoords || DEFAULT_COORDS);
      setMapSrc('admin-map-preview-iframe', info.mapCoords || DEFAULT_COORDS);
      document.getElementById('info-contact-modal')?.classList.remove('hidden');
    });

    document.getElementById('info-contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.phone = getVal('info-phone');
      siteData.info.zaloUrl = getVal('info-zalo');
      siteData.info.whatsappUrl = getVal('info-wa');
      siteData.info.addressVi = getVal('info-address-vi');
      siteData.info.addressEn = getVal('info-address-en');
      siteData.info.shortAddressVi = getVal('info-short-address-vi');
      siteData.info.shortAddressEn = getVal('info-short-address-en');
      siteData.info.mapCoords = extractCoords(getVal('info-map-coords'));

      closeModal('info-contact-modal');
      renderSummary();
      if (typeof onUpdate === 'function') onUpdate();
      await persist(siteData, 'Đã lưu thông tin liên hệ, địa chỉ & tọa độ lên Firebase!');
    });

    // 2. Hero & Intro Copy Modal
    document.getElementById('btn-edit-info-intro')?.addEventListener('click', () => {
      const info = siteData.info;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('info-hero-vi', info.heroDescVi || window.NatifI18n.t('heroDesc', 'vi'));
      setVal('info-hero-en', info.heroDescEn || window.NatifI18n.t('heroDesc', 'en'));
      setVal('info-aptsub-vi', info.aptSubVi || window.NatifI18n.t('aptSub', 'vi'));
      setVal('info-aptsub-en', info.aptSubEn || window.NatifI18n.t('aptSub', 'en'));
      document.getElementById('info-intro-modal')?.classList.remove('hidden');
    });

    document.getElementById('info-intro-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.heroDescVi = getVal('info-hero-vi');
      siteData.info.heroDescEn = getVal('info-hero-en');
      siteData.info.aptSubVi = getVal('info-aptsub-vi');
      siteData.info.aptSubEn = getVal('info-aptsub-en');

      closeModal('info-intro-modal');
      renderSummary();
      await persist(siteData, 'Đã lưu nội dung giới thiệu trang chủ lên Firebase!');
    });

    // 3. Apartment 1BR / 2BR Copy Modal
    document.querySelectorAll('[data-edit-apt-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingAptKey = btn.getAttribute('data-edit-apt-copy') || '1br';
        const apt = siteData.apartments[editingAptKey];
        const titleEl = document.getElementById('iam-title');
        if (titleEl) {
          titleEl.textContent =
            editingAptKey === '2br' ? 'Sửa mô tả Căn hộ 2 Phòng ngủ (50m²)' : 'Sửa mô tả Căn hộ 1 Phòng ngủ (30m²)';
        }
        const setVal = (id, val) => {
          const el = document.getElementById(id);
          if (el) el.value = val || '';
        };
        setVal('iam-meta-vi', apt.vi.meta);
        setVal('iam-meta-en', apt.en.meta);
        setVal('iam-desc-vi', apt.vi.desc);
        setVal('iam-desc-en', apt.en.desc);
        setVal('iam-detail-vi', apt.vi.detailDesc);
        setVal('iam-detail-en', apt.en.detailDesc);
        document.getElementById('info-apt-modal')?.classList.remove('hidden');
      });
    });

    document.getElementById('info-apt-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!editingAptKey || !siteData.apartments[editingAptKey]) return;
      const apt = siteData.apartments[editingAptKey];
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      apt.vi.meta = getVal('iam-meta-vi');
      apt.en.meta = getVal('iam-meta-en');
      apt.vi.desc = getVal('iam-desc-vi');
      apt.en.desc = getVal('iam-desc-en');
      apt.vi.detailDesc = getVal('iam-detail-vi');
      apt.en.detailDesc = getVal('iam-detail-en');

      closeModal('info-apt-modal');
      renderSummary();
      await persist(siteData, 'Đã lưu mô tả căn hộ lên Firebase!');
    });

    renderSummary();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.info = panelRenderer;
})();
