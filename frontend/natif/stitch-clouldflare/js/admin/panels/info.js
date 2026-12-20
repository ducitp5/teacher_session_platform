/**
 * Admin Panel Controller: Contact Info, Address & Google Maps — Modal CRUD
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
      setText('view-info-fb', info.facebookUrl);
      setText('view-info-yt', info.youtubeUrl);
      setText('view-info-addr-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setText('view-info-addr-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setMapSrc('view-admin-map-iframe', info.mapCoords || DEFAULT_COORDS);

      const headerAddr = document.getElementById('admin-header-address');
      if (headerAddr) {
        const shortVi = (info.shortAddressVi || '').split('•')[0].trim();
        const fullVi = (info.addressVi || '').split(',')[0].trim();
        headerAddr.textContent = shortVi || fullVi || 'Số 3 Ngõ Hàng Bún';
      }
    };

    const modalEl = document.getElementById('info-contact-modal');
    const closeModal = () => modalEl?.classList.add('hidden');

    document.querySelectorAll('[data-close-info-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });

    activeKeyHandler = (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('hidden')) closeModal();
    };
    document.addEventListener('keydown', activeKeyHandler);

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
      setVal('info-fb', info.facebookUrl);
      setVal('info-yt', info.youtubeUrl);
      setVal('info-address-vi', info.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội');
      setVal('info-address-en', info.addressEn || 'No. 3 Ngo Hang Bun, Old Quarter, Hanoi');
      setVal('info-short-address-vi', info.shortAddressVi || 'Số 3 Ngõ Hàng Bún • Hà Nội');
      setVal('info-short-address-en', info.shortAddressEn || '3 Ngo Hang Bun • Hanoi Old Quarter');
      setVal('info-map-coords', info.mapCoords || DEFAULT_COORDS);
      setMapSrc('admin-map-preview-iframe', info.mapCoords || DEFAULT_COORDS);
      modalEl?.classList.remove('hidden');
    });

    document.getElementById('info-contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      siteData.info.phone = getVal('info-phone');
      siteData.info.zaloUrl = getVal('info-zalo');
      siteData.info.whatsappUrl = getVal('info-wa');
      siteData.info.facebookUrl = getVal('info-fb');
      siteData.info.youtubeUrl = getVal('info-yt');
      siteData.info.addressVi = getVal('info-address-vi');
      siteData.info.addressEn = getVal('info-address-en');
      siteData.info.shortAddressVi = getVal('info-short-address-vi');
      siteData.info.shortAddressEn = getVal('info-short-address-en');
      siteData.info.mapCoords = extractCoords(getVal('info-map-coords'));

      closeModal();
      renderSummary();
      if (typeof onUpdate === 'function') onUpdate();
      await persist(siteData, 'Đã lưu thông tin liên hệ, địa chỉ & tọa độ lên Firebase!');
    });

    renderSummary();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.info = panelRenderer;
})();
