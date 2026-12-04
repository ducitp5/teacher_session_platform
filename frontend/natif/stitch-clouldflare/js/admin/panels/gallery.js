/**
 * Admin Panel Controller: Photo Gallery & Background Customizer (js/admin/panels/gallery.js)
 * Template: components/admin/panels/gallery.html
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData) {
    const { loadPanelTemplate, readFileAsDataUrl, persist, showToast } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/gallery.html');

    siteData.theme = siteData.theme || { bgMode: 'color', bgColor: '#F8FAF8', bgLabel: 'Giấy dó (Mặc định)', bgImage: '' };
    const theme = siteData.theme;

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

    mainEl.querySelectorAll('[data-bg-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theme.bgMode = 'image';
        theme.bgImage = btn.getAttribute('data-bg-img');
        syncPreview();
      });
    });

    document.getElementById('input-bg-upload')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        theme.bgMode = 'image';
        theme.bgImage = await readFileAsDataUrl(file);
        syncPreview();
        await persist(siteData, 'Đã cập nhật ảnh nền website!');
      } catch (err) {
        showToast(err.message, 'err');
      }
    });

    syncPreview();

    // Populate 4 main property photos
    const setImg = (id, src) => {
      const el = document.getElementById(id);
      if (el && src) el.src = src;
    };
    setImg('img-1br', siteData.apartments?.['1br']?.photo);
    setImg('img-2br', siteData.apartments?.['2br']?.photo);
    setImg('img-cafe', siteData.cafe?.photo);
    setImg('img-facade', siteData.info?.heroPhoto);

    mainEl.querySelectorAll('[data-photo-target]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const target = input.getAttribute('data-photo-target');
        try {
          const dataUrl = await readFileAsDataUrl(file);
          if (target === '1br' && siteData.apartments?.['1br']) {
            siteData.apartments['1br'].photo = dataUrl;
            setImg('img-1br', dataUrl);
          } else if (target === '2br' && siteData.apartments?.['2br']) {
            siteData.apartments['2br'].photo = dataUrl;
            setImg('img-2br', dataUrl);
          } else if (target === 'cafe' && siteData.cafe) {
            siteData.cafe.photo = dataUrl;
            setImg('img-cafe', dataUrl);
          } else if (target === 'facade' && siteData.info) {
            siteData.info.heroPhoto = dataUrl;
            setImg('img-facade', dataUrl);
          }
          await persist(siteData, 'Đã cập nhật ảnh mới!');
        } catch (err) {
          showToast(err.message, 'err');
        }
      });
    });
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.gallery = panelRenderer;
})();
