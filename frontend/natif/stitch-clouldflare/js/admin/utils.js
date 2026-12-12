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
   * Optimizes uploaded images via <canvas> into crisp WebP (fallback JPEG)
   * to keep Firebase bandwidth low while preserving sharp visual detail.
   * Files <= 150 KB are kept as-is; users can still toggle "Giữ nguyên ảnh gốc" in Gallery.
   */
  function compressImageFile(file, maxDim = 1440, quality = 0.82) {
    const KEEP_SMALL_MAX_BYTES = 150 * 1024;
    return new Promise((resolve, reject) => {
      readFileAsDataUrl(file)
        .then((rawUrl) => {
          if (file.size && file.size <= KEEP_SMALL_MAX_BYTES) {
            resolve(rawUrl);
            return;
          }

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
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, w, h);

            // Prefer WebP for much sharper text & smaller size; fallback to JPEG
            const webpUrl = canvas.toDataURL('image/webp', quality);
            const candidate = webpUrl.startsWith('data:image/webp')
              ? webpUrl
              : canvas.toDataURL('image/jpeg', quality);
            resolve(candidate.length < rawUrl.length ? candidate : rawUrl);
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        })
        .catch(reject);
    });
  }

  function isDataUrl(str) {
    return typeof str === 'string' && str.startsWith('data:image/');
  }

  /**
   * Uploads a compressed/original Data URL to configured external image host
   * (Cloudinary unsigned preset or ImgBB API). Returns CDN https:// URL.
   * If no external image host is configured, returns the original Data URL.
   */
  async function uploadImageToCloud(dataUrl, fileName = 'natif-photo') {
    if (!isDataUrl(dataUrl)) return dataUrl;
    const cfg = window.SiteStorage?.getCloudConfig?.() || {};
    const provider = cfg.imageHostProvider;

    if (provider === 'cloudinary' && cfg.cloudinaryCloudName && cfg.cloudinaryUploadPreset) {
      const fd = new FormData();
      fd.append('file', dataUrl);
      fd.append('upload_preset', cfg.cloudinaryUploadPreset);
      if (cfg.cloudinaryFolder) fd.append('folder', cfg.cloudinaryFolder);

      const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudinaryCloudName)}/image/upload`;
      const res = await fetch(endpoint, { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.secure_url) {
        throw new Error(json?.error?.message || `Cloudinary upload failed (${res.status})`);
      }
      // Inject automatic format + quality optimization (f_auto,q_auto) for fastest CDN delivery
      return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
    }

    if (provider === 'imgbb' && cfg.imgbbApiKey) {
      const base64Only = dataUrl.includes(',') ? dataUrl.split(',', 2)[1] : dataUrl;
      const cleanName = String(fileName || 'natif-photo').replace(/\.[^.]+$/, '').slice(0, 60);
      const fd = new FormData();
      fd.append('image', base64Only);
      if (cleanName) fd.append('name', cleanName);

      const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(cfg.imgbbApiKey)}`;
      const res = await fetch(endpoint, { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.data?.url) {
        throw new Error(json?.error?.message || `ImgBB upload failed (${res.status})`);
      }
      return json.data.url;
    }

    return dataUrl;
  }

  function hasExternalImageHost() {
    const cfg = window.SiteStorage?.getCloudConfig?.() || {};
    if (cfg.imageHostProvider === 'cloudinary') {
      return Boolean(cfg.cloudinaryCloudName && cfg.cloudinaryUploadPreset);
    }
    if (cfg.imageHostProvider === 'imgbb') {
      return Boolean(cfg.imgbbApiKey);
    }
    return false;
  }

  const DEFAULT_ALBUMS = [
    { id: 'apt1br', nameVi: 'Căn 1 ngủ', nameEn: '1-Bedroom', system: true },
    { id: 'apt2br', nameVi: 'Căn 2 ngủ', nameEn: '2-Bedroom', system: true },
    { id: 'coffeeSpace', nameVi: 'Không gian Café', nameEn: 'Café Space', system: true },
    { id: 'coffeeMenu', nameVi: 'Thực đơn Café', nameEn: 'Café Menu', system: true },
    { id: 'general', nameVi: 'Bìa & Chung', nameEn: 'General', system: true }
  ];

  function ensureMediaAlbums(siteData) {
    if (!Array.isArray(siteData.mediaAlbums) || siteData.mediaAlbums.length === 0) {
      siteData.mediaAlbums = DEFAULT_ALBUMS.map((a) => ({ ...a }));
    }
    return siteData.mediaAlbums;
  }

  function ensureMediaStore(siteData) {
    if (!Array.isArray(siteData.mediaStore)) {
      siteData.mediaStore = [];
    }
    // Auto-migrate any legacy 'apartment' category items into 'apt1br' / 'apt2br'
    let legacyIdx = 0;
    siteData.mediaStore.forEach((item) => {
      if (item && item.category === 'apartment') {
        if (item.id === 'core-2br') {
          item.category = 'apt2br';
        } else if (item.id === 'core-1br') {
          item.category = 'apt1br';
        } else {
          item.category = legacyIdx < 9 ? 'apt1br' : 'apt2br';
          legacyIdx++;
        }
      }
    });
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
        targetEl.innerHTML = await res.text();
        if (window.ComponentLoader?.loadAllComponents) {
          const baseUrl = new URL(path, window.location.href).href;
          await window.ComponentLoader.loadAllComponents(targetEl, baseUrl);
        }
        templateCache[path] = targetEl.innerHTML;
      } else {
        targetEl.innerHTML = '';
      }
    } else {
      targetEl.innerHTML = templateCache[path];
    }
    window.NatifI18n.applyTranslations();
  }

  window.NatifAdminUtils = {
    escapeHtml,
    showToast,
    readFileAsDataUrl,
    compressImageFile,
    isDataUrl,
    uploadImageToCloud,
    hasExternalImageHost,
    ensureMediaAlbums,
    ensureMediaStore,
    setOnPersist,
    persist,
    loadPanelTemplate
  };
})();
