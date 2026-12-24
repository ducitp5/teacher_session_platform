/**
 * Shared Admin Utilities & Cloudinary Upload Pipeline (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, isError = false) {
    const el = document.getElementById('wasabi-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = `wasabi-toast ${isError ? 'err' : 'ok'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
      reader.readAsDataURL(file);
    });
  }

  function compressImageFile(file, maxDim = 1440, quality = 0.84) {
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
   * Uploads an image File or Data URL to Cloudinary (unsigned upload preset)
   * and returns an optimized `f_auto,q_auto` CDN URL.
   */
  async function uploadImageToCloud(fileOrDataUrl, fileName = 'wasabi-photo') {
    const dataUrl =
      typeof fileOrDataUrl === 'string'
        ? fileOrDataUrl
        : await compressImageFile(fileOrDataUrl);

    if (!isDataUrl(dataUrl)) return dataUrl;

    const cfg = window.SiteStorage?.getCloudConfig?.() || {};
    const provider = cfg.imageHostProvider || 'cloudinary';

    if (provider === 'cloudinary' && cfg.cloudinaryCloudName && cfg.cloudinaryUploadPreset) {
      const fd = new FormData();
      fd.append('file', dataUrl);
      fd.append('upload_preset', cfg.cloudinaryUploadPreset);
      if (cfg.cloudinaryFolder) fd.append('folder', cfg.cloudinaryFolder);

      const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudinaryCloudName)}/image/upload`;
      const res = await fetch(endpoint, { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.secure_url) {
        throw new Error(
          json?.error?.message ||
            `Cloudinary upload failed (${res.status}). Kiểm tra Unsigned Upload Preset trong Cloud DB.`
        );
      }
      return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
    }

    if (provider === 'imgbb' && cfg.imgbbApiKey) {
      const base64Only = dataUrl.includes(',') ? dataUrl.split(',', 2)[1] : dataUrl;
      const cleanName = String(fileName || 'wasabi-photo').replace(/\.[^.]+$/, '').slice(0, 60);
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

    throw new Error('Chưa cấu hình Cloudinary Upload Preset trong tab Cloud DB & JSON.');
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

  async function persist(data) {
    try {
      const res = await window.SiteStorage.saveSiteDataToHost(data);
      showToast(`Đã lưu thành công (${res?.path || 'Local'})`);
      return true;
    } catch (err) {
      showToast(err?.message || 'Lỗi khi lưu dữ liệu', true);
      return false;
    }
  }

  window.WasabiAdminUtils = {
    escapeHtml,
    showToast,
    readFileAsDataUrl,
    compressImageFile,
    uploadImageToCloud,
    hasExternalImageHost,
    persist
  };
})();
