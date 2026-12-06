/**
 * Shared Admin State & Helpers (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;
  const templateCache = {};

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function showToast(message, tone = 'ok') {
    const toastEl = document.getElementById('admin-toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `natif-toast ${tone}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3500);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Resizes & compresses an uploaded image File via <canvas> so Firebase RTDB stays fast & lightweight.
   */
  function compressImageFile(file, maxDim = 1200, quality = 0.78) {
    return new Promise((resolve, reject) => {
      readFileAsDataUrl(file)
        .then((rawUrl) => {
          const img = new Image();
          img.onload = () => {
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              } else {
                w = Math.round((w * maxDim) / h);
                h = maxDim;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const isPngLogo = file.type === 'image/png' && w <= 320 && h <= 320;
            const mime = isPngLogo ? 'image/png' : 'image/jpeg';
            resolve(canvas.toDataURL(mime, quality));
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        })
        .catch(reject);
    });
  }

  function ensureMediaStore(siteData) {
    if (!Array.isArray(siteData.mediaStore)) {
      siteData.mediaStore = [];
    }
    return siteData.mediaStore;
  }

  let onPersistHook = null;

  function setOnPersist(fn) {
    onPersistHook = typeof fn === 'function' ? fn : null;
  }

  async function persist(siteData, message = 'Đã lưu thay đổi & đồng bộ lên web!') {
    try {
      const result = await window.SiteStorage.saveSiteDataToHost(siteData);
      if (onPersistHook) onPersistHook(siteData);
      showToast(`${message} (${result.path})`, 'ok');
    } catch (err) {
      showToast(err.message || 'Không thể lưu dữ liệu.', 'err');
    }
  }

  async function loadPanelTemplate(targetEl, path) {
    if (!templateCache[path]) {
      const res = await fetch(path);
      if (res.ok) {
        templateCache[path] = await res.text();
      }
    }
    targetEl.innerHTML = templateCache[path] || '';
    window.NatifI18n.applyTranslations();
  }

  window.NatifAdminUtils = {
    escapeHtml,
    showToast,
    readFileAsDataUrl,
    compressImageFile,
    ensureMediaStore,
    setOnPersist,
    persist,
    loadPanelTemplate
  };
})();
