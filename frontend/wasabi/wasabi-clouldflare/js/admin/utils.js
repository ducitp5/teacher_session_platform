/**
 * Shared Admin Utilities & Cloudinary Upload Pipeline (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;
  const MAX_MEDIA_TOTAL_BYTES = 50 * 1024 * 1024; // 50 MB total gallery quota
  const probedSizeCache = new Map();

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

  function formatBytes(bytes, zeroText = '0 B') {
    const n = Number(bytes) || 0;
    if (n <= 0) return zeroText;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function estimateDataUrlBytes(dataUrl) {
    if (typeof dataUrl !== 'string' || !dataUrl.includes(',')) return 0;
    const base64 = dataUrl.split(',', 2)[1] || '';
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
  }

  function detectCdnInfo(url) {
    const raw = String(url || '').trim();
    if (!raw) return { label: 'Unknown', short: 'N/A', host: '' };
    if (/^https?:\/\//i.test(raw)) {
      try {
        const u = new URL(raw);
        const host = u.hostname.toLowerCase();
        if (host.includes('cloudinary.com')) {
          return { label: 'Cloudinary CDN', short: 'Cloudinary', host };
        }
        if (host.includes('ibb.co')) {
          return { label: 'ImgBB CDN', short: 'ImgBB', host };
        }
        if (host.includes('firebasestorage.googleapis.com')) {
          return { label: 'Firebase Storage', short: 'Firebase', host };
        }
        return { label: host, short: host.replace(/^www\./, ''), host };
      } catch (_) {
        return { label: 'External URL', short: 'External', host: '' };
      }
    }
    return { label: 'Local Static', short: 'Local', host: 'local' };
  }

  async function probeImageSize(url) {
    const clean = String(url || '').trim();
    if (!clean) return 0;
    if (probedSizeCache.has(clean)) return probedSizeCache.get(clean);
    if (clean.startsWith('data:image/')) {
      const est = estimateDataUrlBytes(clean);
      probedSizeCache.set(clean, est);
      return est;
    }
    try {
      const headRes = await fetch(clean, { method: 'HEAD' });
      if (headRes.ok) {
        const len = Number(headRes.headers.get('content-length') || 0);
        if (len > 0) {
          probedSizeCache.set(clean, len);
          return len;
        }
      }
    } catch (_) {}
    try {
      const getRes = await fetch(clean);
      if (getRes.ok) {
        const blob = await getRes.blob();
        const size = Number(blob.size) || 0;
        if (size > 0) {
          probedSizeCache.set(clean, size);
          return size;
        }
      }
    } catch (_) {}
    probedSizeCache.set(clean, 0);
    return 0;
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
   * and returns `{ url, bytes, width, height, format, cdn }`.
   */
  async function uploadImageToCloudWithMeta(fileOrDataUrl, fileName = 'wasabi-photo') {
    const dataUrl =
      typeof fileOrDataUrl === 'string'
        ? fileOrDataUrl
        : await compressImageFile(fileOrDataUrl);

    if (!isDataUrl(dataUrl)) {
      return {
        url: dataUrl,
        bytes: 0,
        width: 0,
        height: 0,
        format: '',
        cdn: detectCdnInfo(dataUrl).label
      };
    }

    const estimatedBytes = estimateDataUrlBytes(dataUrl);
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
      const cdnUrl = json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
      const bytes = Number(json.bytes) || estimatedBytes;
      probedSizeCache.set(cdnUrl, bytes);
      return {
        url: cdnUrl,
        bytes,
        width: Number(json.width) || 0,
        height: Number(json.height) || 0,
        format: String(json.format || ''),
        cdn: 'Cloudinary CDN'
      };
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
      const bytes = Number(json.data.size) || estimatedBytes;
      probedSizeCache.set(json.data.url, bytes);
      return {
        url: json.data.url,
        bytes,
        width: Number(json.data.width) || 0,
        height: Number(json.data.height) || 0,
        format: '',
        cdn: 'ImgBB CDN'
      };
    }

    throw new Error('Chưa cấu hình Cloudinary Upload Preset trong tab Cloud DB & JSON.');
  }

  /**
   * Backward-compatible wrapper returning only the CDN URL string.
   */
  async function uploadImageToCloud(fileOrDataUrl, fileName = 'wasabi-photo') {
    const meta = await uploadImageToCloudWithMeta(fileOrDataUrl, fileName);
    return meta.url;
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
    MAX_MEDIA_TOTAL_BYTES,
    escapeHtml,
    showToast,
    formatBytes,
    estimateDataUrlBytes,
    detectCdnInfo,
    probeImageSize,
    readFileAsDataUrl,
    compressImageFile,
    uploadImageToCloudWithMeta,
    uploadImageToCloud,
    hasExternalImageHost,
    persist
  };
})();
