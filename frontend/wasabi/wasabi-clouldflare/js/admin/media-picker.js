/**
 * Shared Admin Media Store & Picker Helper (js/admin/media-picker.js)
 *
 * - Ensures `mediaAlbums` always has `default` + system venue albums.
 * - Uploading without selecting an album automatically assigns `albumId: 'default'`.
 * - Enforces the 50 MB total media quota and tracks CDN provider + file size per photo.
 * - Provides a reusable Single & Multi-Select Picker Modal so Venues, Menu items,
 *   Hero, and Events can pick 1 or many photos from Media Store or upload directly.
 */
(function () {
  'use strict';

  const MAX_TOTAL_BYTES = 50 * 1024 * 1024; // 50 MB
  const DEFAULT_ALBUMS = [
    { id: 'default', name: 'Default (Mặc định)', system: true },
    { id: 'anko', name: 'Nhà hàng Anko', system: true },
    { id: 'echo', name: 'Echo Wine Bar', system: true },
    { id: 'hibiki', name: 'Hibiki Karaoke', system: true }
  ];

  function ensureMediaState(siteData) {
    if (!Array.isArray(siteData.mediaAlbums)) siteData.mediaAlbums = [];
    DEFAULT_ALBUMS.forEach((sys) => {
      if (!siteData.mediaAlbums.some((a) => a.id === sys.id)) {
        siteData.mediaAlbums.push({ ...sys });
      }
    });
    if (!Array.isArray(siteData.mediaStore)) siteData.mediaStore = [];
    siteData.mediaStore.forEach((item) => {
      if (!item.albumId || !siteData.mediaAlbums.some((a) => a.id === item.albumId)) {
        item.albumId = 'default';
      }
      if (!item.cdn && item.url && window.WasabiAdminUtils?.detectCdnInfo) {
        item.cdn = window.WasabiAdminUtils.detectCdnInfo(item.url).label;
      }
    });
    return siteData;
  }

  function resolveAlbumId(siteData, requestedAlbumId) {
    ensureMediaState(siteData);
    const clean = String(requestedAlbumId || '').trim();
    if (!clean || clean === 'all') return 'default';
    return siteData.mediaAlbums.some((a) => a.id === clean) ? clean : 'default';
  }

  function getMediaStats(siteData) {
    ensureMediaState(siteData);
    const items = siteData.mediaStore || [];
    let totalBytes = 0;
    let measuredCount = 0;
    items.forEach((m) => {
      const b = Number(m.bytes) || 0;
      if (b > 0) {
        totalBytes += b;
        measuredCount += 1;
      }
    });
    const remainingBytes = Math.max(0, MAX_TOTAL_BYTES - totalBytes);
    const percent = Math.min(100, (totalBytes / MAX_TOTAL_BYTES) * 100);
    return {
      totalBytes,
      maxBytes: MAX_TOTAL_BYTES,
      remainingBytes,
      percent,
      count: items.length,
      measuredCount,
      pendingCount: Math.max(0, items.length - measuredCount)
    };
  }

  let activeProbeRun = 0;
  async function probeMissingMediaSizes(siteData, onUpdate) {
    ensureMediaState(siteData);
    const utils = window.WasabiAdminUtils;
    if (!utils?.probeImageSize) return;

    const missing = (siteData.mediaStore || []).filter((m) => m.url && !(Number(m.bytes) > 0) && !m._sizeProbed);
    if (!missing.length) return;

    const runId = ++activeProbeRun;
    const BATCH = 4;
    for (let i = 0; i < missing.length; i += BATCH) {
      if (runId !== activeProbeRun) return;
      const chunk = missing.slice(i, i + BATCH);
      await Promise.all(
        chunk.map(async (item) => {
          const size = await utils.probeImageSize(item.url);
          item._sizeProbed = true;
          if (size > 0) item.bytes = size;
          if (!item.cdn) item.cdn = utils.detectCdnInfo(item.url).label;
        })
      );
      if (runId === activeProbeRun && typeof onUpdate === 'function') {
        onUpdate(getMediaStats(siteData));
      }
    }
  }

  async function uploadAndRegister(siteData, file, requestedAlbumId = '') {
    ensureMediaState(siteData);
    const utils = window.WasabiAdminUtils;
    const albumId = resolveAlbumId(siteData, requestedAlbumId);

    const compressedDataUrl = await utils.compressImageFile(file);
    const incomingBytes = utils.estimateDataUrlBytes(compressedDataUrl) || Number(file?.size) || 0;
    const stats = getMediaStats(siteData);
    if (stats.totalBytes + incomingBytes > MAX_TOTAL_BYTES) {
      throw new Error(
        `Vượt giới hạn tổng 50 MB! Đang dùng ${utils.formatBytes(stats.totalBytes)}, ảnh mới ~${utils.formatBytes(incomingBytes)}, còn lại ${utils.formatBytes(stats.remainingBytes)}.`
      );
    }

    const meta = await utils.uploadImageToCloudWithMeta(compressedDataUrl, file.name);
    const finalBytes = Number(meta.bytes) || incomingBytes;
    if (stats.totalBytes + finalBytes > MAX_TOTAL_BYTES) {
      throw new Error(
        `Ảnh sau khi tải lên (${utils.formatBytes(finalBytes)}) vượt quá tổng giới hạn 50 MB của kho ảnh.`
      );
    }

    const entry = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: meta.url,
      albumId,
      title: String(file.name || 'photo').replace(/\.[^.]+$/, ''),
      bytes: finalBytes,
      width: meta.width || 0,
      height: meta.height || 0,
      cdn: meta.cdn || utils.detectCdnInfo(meta.url).label,
      createdAt: new Date().toISOString()
    };
    siteData.mediaStore.unshift(entry);
    return entry;
  }

  function openPicker(siteData, opts = {}) {
    ensureMediaState(siteData);
    const modal = document.getElementById('admin-media-picker-modal');
    if (!modal) return;

    const { escapeHtml, showToast, persist, formatBytes, detectCdnInfo } = window.WasabiAdminUtils;
    const isMultiple = Boolean(opts.multiple);
    const selectedUrls = new Set();
    let activeAlbum =
      opts.defaultAlbum && siteData.mediaAlbums.some((a) => a.id === opts.defaultAlbum)
        ? opts.defaultAlbum
        : 'all';

    function close() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function render() {
      const albums = siteData.mediaAlbums;
      const items =
        activeAlbum === 'all'
          ? siteData.mediaStore
          : siteData.mediaStore.filter((m) => (m.albumId || 'default') === activeAlbum);
      const stats = getMediaStats(siteData);
      const barTone =
        stats.percent >= 90 ? 'bg-red-500' : stats.percent >= 75 ? 'bg-amber-500' : 'bg-wasabi-primary';

      modal.innerHTML = `
        <div class="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-wasabi-dark-card shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden">
          <div class="px-6 py-4 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">
                ${isMultiple ? 'Chọn nhiều ảnh từ kho hoặc tải lên' : 'Chọn ảnh từ kho hoặc tải lên'}
              </h3>
              <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted">
                Dung lượng kho: <strong>${formatBytes(stats.totalBytes)} / 50 MB</strong> (${stats.percent.toFixed(1)}%) · Không chọn album sẽ tự lưu vào <strong>Default</strong>.
              </p>
              <div class="w-56 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mt-1.5">
                <div class="h-full ${barTone}" style="width:${stats.percent.toFixed(1)}%"></div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <label class="px-3.5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold cursor-pointer hover:opacity-90">
                ${isMultiple ? '+ Up nhiều ảnh' : '+ Up ảnh từ máy'}
                <input id="picker-upload-input" type="file" accept="image/*" ${isMultiple ? 'multiple' : ''} class="hidden" />
              </label>
              <button id="picker-close-btn" type="button" class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center">
                <span class="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          </div>

          <div class="px-6 py-3 bg-wasabi-cream/60 dark:bg-wasabi-dark-surface/60 border-b border-black/5 dark:border-white/5 flex flex-wrap gap-2">
            ${[{ id: 'all', name: 'Tất cả' }, ...albums]
              .map((a) => {
                const act = a.id === activeAlbum;
                const cls = act
                  ? 'bg-wasabi-primary text-white'
                  : 'bg-white dark:bg-wasabi-dark-card text-slate-700 dark:text-wasabi-dark-text border border-black/10 dark:border-white/10';
                return `<button type="button" data-picker-album="${escapeHtml(a.id)}" class="px-3 py-1 rounded-full text-xs font-bold ${cls}">${escapeHtml(a.name)}</button>`;
              })
              .join('')}
          </div>

          <div class="p-6 overflow-y-auto flex-1">
            ${
              items.length
                ? `<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    ${items
                      .map((m) => {
                        const alb = albums.find((a) => a.id === (m.albumId || 'default'));
                        const cdn = detectCdnInfo(m.url);
                        const sizeTxt = Number(m.bytes) > 0 ? formatBytes(m.bytes) : '—';
                        const checked = selectedUrls.has(m.url);
                        return `
                          <button type="button" data-pick-url="${escapeHtml(m.url)}" class="group relative text-left rounded-2xl overflow-hidden border transition-all ${checked ? 'border-wasabi-primary ring-2 ring-wasabi-primary bg-wasabi-primary/10' : 'border-black/10 dark:border-white/10 hover:border-wasabi-primary bg-wasabi-cream/40 dark:bg-wasabi-dark-surface'}">
                            ${
                              isMultiple
                                ? `<span class="absolute top-2 left-2 z-10 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold border ${checked ? 'bg-wasabi-primary text-white border-wasabi-primary' : 'bg-black/50 text-white/80 border-white/40'}">
                                    ${checked ? '<span class="material-symbols-outlined text-[16px]">check</span>' : ''}
                                  </span>`
                                : ''
                            }
                            <div class="absolute top-2 right-2 z-10 flex items-center gap-1">
                              <span class="px-1.5 py-0.5 rounded bg-black/65 text-emerald-300 text-[9px] font-bold backdrop-blur-sm">${escapeHtml(cdn.short)}</span>
                              <span class="px-1.5 py-0.5 rounded bg-black/65 text-white text-[9px] font-mono font-bold backdrop-blur-sm">${escapeHtml(sizeTxt)}</span>
                            </div>
                            <div class="aspect-[4/3] bg-wasabi-ink overflow-hidden">
                              <img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            </div>
                            <div class="p-2.5">
                              <p class="text-xs font-bold text-wasabi-navy dark:text-white truncate">${escapeHtml(m.title || 'Ảnh')}</p>
                              <span class="text-[10px] font-semibold text-wasabi-primary">${escapeHtml(alb?.name || 'Default')}</span>
                            </div>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>`
                : `<p class="text-center text-sm text-slate-500 py-12">Chưa có ảnh trong album này. Bấm <strong>+ Up ảnh từ máy</strong> để thêm ảnh mới.</p>`
            }
          </div>

          ${
            isMultiple
              ? `<div class="px-6 py-3.5 border-t border-black/10 dark:border-white/10 bg-wasabi-cream/50 dark:bg-wasabi-dark-surface flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-2 text-xs font-bold text-wasabi-navy dark:text-white">
                    <span>Đã chọn: <strong class="text-wasabi-primary">${selectedUrls.size}</strong> ảnh</span>
                    <button id="picker-select-all" type="button" class="px-2.5 py-1 rounded-lg bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 text-[11px] hover:border-wasabi-primary">Chọn tất cả</button>
                    ${selectedUrls.size ? `<button id="picker-clear-all" type="button" class="px-2.5 py-1 rounded-lg bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 text-[11px] text-red-600">Bỏ chọn</button>` : ''}
                  </div>
                  <button id="picker-confirm-multi" type="button" ${selectedUrls.size ? '' : 'disabled'} class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90 disabled:opacity-40">
                    Thêm ${selectedUrls.size} ảnh đã chọn
                  </button>
                </div>`
              : ''
          }
        </div>
      `;

      modal.querySelector('#picker-close-btn').onclick = close;
      modal.onclick = (e) => {
        if (e.target === modal) close();
      };

      modal.querySelectorAll('[data-picker-album]').forEach((btn) => {
        btn.onclick = () => {
          activeAlbum = btn.getAttribute('data-picker-album') || 'all';
          render();
        };
      });

      modal.querySelectorAll('[data-pick-url]').forEach((btn) => {
        btn.onclick = () => {
          const url = btn.getAttribute('data-pick-url');
          if (!url) return;
          if (isMultiple) {
            if (selectedUrls.has(url)) selectedUrls.delete(url);
            else selectedUrls.add(url);
            render();
          } else {
            close();
            if (typeof opts.onSelect === 'function') opts.onSelect(url);
          }
        };
      });

      if (isMultiple) {
        const selAllBtn = modal.querySelector('#picker-select-all');
        if (selAllBtn) {
          selAllBtn.onclick = () => {
            items.forEach((m) => selectedUrls.add(m.url));
            render();
          };
        }
        const clrBtn = modal.querySelector('#picker-clear-all');
        if (clrBtn) {
          clrBtn.onclick = () => {
            selectedUrls.clear();
            render();
          };
        }
        const confirmBtn = modal.querySelector('#picker-confirm-multi');
        if (confirmBtn) {
          confirmBtn.onclick = () => {
            const urls = Array.from(selectedUrls);
            if (!urls.length) return;
            close();
            if (typeof opts.onSelectMultiple === 'function') {
              opts.onSelectMultiple(urls);
            } else if (typeof opts.onSelect === 'function') {
              urls.forEach((u) => opts.onSelect(u));
            }
          };
        }
      }

      const upInput = modal.querySelector('#picker-upload-input');
      if (upInput) {
        upInput.onchange = async () => {
          const files = Array.from(upInput.files || []);
          if (!files.length) return;
          try {
            showToast(`Đang tải ${files.length} ảnh lên Cloudinary...`);
            const targetAlb = activeAlbum === 'all' ? 'default' : activeAlbum;
            const uploadedUrls = [];
            for (const f of files) {
              const entry = await uploadAndRegister(siteData, f, targetAlb);
              uploadedUrls.push(entry.url);
              if (isMultiple) selectedUrls.add(entry.url);
            }
            await persist(siteData);
            if (!isMultiple && uploadedUrls[0]) {
              close();
              if (typeof opts.onSelect === 'function') opts.onSelect(uploadedUrls[0]);
            } else {
              render();
            }
          } catch (err) {
            showToast(err?.message || 'Lỗi tải ảnh lên Cloudinary', true);
          } finally {
            upInput.value = '';
          }
        };
      }
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    render();
    probeMissingMediaSizes(siteData, () => {
      if (!modal.classList.contains('hidden')) render();
    });
  }

  window.WasabiMediaHelper = {
    MAX_TOTAL_BYTES,
    ensureMediaState,
    resolveAlbumId,
    getMediaStats,
    probeMissingMediaSizes,
    uploadAndRegister,
    openPicker
  };
})();
