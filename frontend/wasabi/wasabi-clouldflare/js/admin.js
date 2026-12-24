/**
 * WASABI Admin CMS Orchestrator (js/admin.js)
 *
 * Tabs:
 *  - #venues   : Per-venue Info, Private Photo Gallery & Private Menu CRUD (pick from Media Store or upload)
 *  - #gallery  : Media Store & Albums (uploads without selecting an album default to `default`)
 *  - #news     : Announcements & Events Creator (per-venue or all-venues timeline)
 *  - #info     : General Info & Hero Banner
 *  - #database : Firebase, Cloudflare KV, Cloudinary CDN & JSON Backup
 *  - #guide    : Operations User Guide
 */
(function () {
  'use strict';

  let siteData = null;
  let guideHtmlCache = '';
  let activeVenueIdx = 0;
  let activeGalleryAlbum = 'all';
  const selectedMediaIds = new Set();
  let lastClickedMediaId = null;
  let activeInfoLang = 'vi';
  let newsFilterVenue = 'all';
  let newsSearchQuery = '';

  const SERVICE_ICONS = [
    { id: 'set_meal', label: 'Sushi / Set Meal' },
    { id: 'ramen_dining', label: 'Sashimi / Sake' },
    { id: 'wine_bar', label: 'Wine Bar' },
    { id: 'local_bar', label: 'Cocktail / Bar' },
    { id: 'mic_external_on', label: 'Karaoke' },
    { id: 'nightlife', label: 'Lounge / VIP' },
    { id: 'liquor', label: 'Whisky / Bottle Keep' },
    { id: 'celebration', label: 'Tiệc riêng / Party' },
    { id: 'music_note', label: 'Âm nhạc / Live' },
    { id: 'restaurant', label: 'Ẩm thực' },
    { id: 'room_service', label: 'Phục vụ VIP' },
    { id: 'star', label: 'Đặc biệt' }
  ];

  function openCrudModal(innerHtml) {
    const modal = document.getElementById('admin-crud-modal');
    if (!modal) return null;
    modal.innerHTML = innerHtml;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.onclick = (e) => {
      if (e.target === modal) closeCrudModal();
    };
    modal.querySelectorAll('[data-close-crud-modal]').forEach((btn) => {
      btn.onclick = closeCrudModal;
    });
    return modal;
  }

  function closeCrudModal() {
    const modal = document.getElementById('admin-crud-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.innerHTML = '';
  }

  function openConfirmModal({ title, message, confirmLabel = 'Xác nhận xóa', onConfirm, onCancel }) {
    const { escapeHtml } = window.WasabiAdminUtils;
    const modal = openCrudModal(`
      <div class="w-full max-w-md rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 shadow-2xl border border-black/10 dark:border-white/10">
        <div class="flex items-start gap-3 mb-4">
          <span class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined">delete_forever</span>
          </span>
          <div>
            <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">${escapeHtml(title || 'Xác nhận xóa')}</h3>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-wasabi-dark-muted mt-1 leading-relaxed">${escapeHtml(message || '')}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
          <button id="confirm-modal-cancel" type="button" class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
          <button id="confirm-modal-ok" type="button" class="px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:opacity-90">${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    `);
    if (!modal) return;
    modal.querySelector('#confirm-modal-cancel').onclick = () => {
      if (typeof onCancel === 'function') onCancel();
      else closeCrudModal();
    };
    modal.querySelector('#confirm-modal-ok').onclick = async () => {
      closeCrudModal();
      if (typeof onConfirm === 'function') await onConfirm();
    };
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const picker = document.getElementById('admin-media-picker-modal');
      if (picker && !picker.classList.contains('hidden')) return;
      closeCrudModal();
    }
  });

  function activeTab() {
    const h = String(window.location.hash || '').replace(/^#/, '').trim();
    return ['info', 'venues', 'news', 'gallery', 'database', 'guide'].includes(h) ? h : 'info';
  }

  function highlightTab(tab) {
    document.querySelectorAll('.admin-tab').forEach((a) => {
      const isAct = a.getAttribute('data-tab') === tab;
      a.className = `admin-tab px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
        isAct
          ? 'bg-wasabi-primary text-white'
          : 'text-slate-600 dark:text-wasabi-dark-muted hover:bg-wasabi-cream dark:hover:bg-wasabi-dark-surface'
      }`;
    });
  }

  /**
   * Normalizes a photo list (legacy `string[]` or `{ url, caption }[]`) into
   * a de-duplicated `{ url, caption }[]` so every photo can carry its own comment.
   */
  function normalizePhotoList(list) {
    const out = [];
    const seen = new Set();
    (Array.isArray(list) ? list : []).forEach((raw) => {
      if (!raw) return;
      const url = typeof raw === 'string' ? raw.trim() : String(raw.url || '').trim();
      if (!url || seen.has(url)) return;
      seen.add(url);
      out.push({ url, caption: typeof raw === 'string' ? '' : String(raw.caption || '').trim() });
    });
    return out;
  }

  function formatIsoToDisplay(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso || '';
    return `${m[3]}.${m[2]}.${m[1]}`;
  }

  function formatDisplayToIso(dateStr) {
    const m = String(dateStr || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!m) return '';
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /* ========================================================================
     TAB 1: VENUES (Info + Per-Venue Photos + Per-Venue Menu)
     ======================================================================== */
  function renderVenuesPanel(root) {
    const { escapeHtml, persist, showToast } = window.WasabiAdminUtils;
    const media = window.WasabiMediaHelper;
    media.ensureMediaState(siteData);

    const venues = siteData.venues || [];
    if (!venues.length) return;
    if (activeVenueIdx >= venues.length) activeVenueIdx = 0;

    const v = venues[activeVenueIdx];
    v.photos = normalizePhotoList(v.photos);
    if (!Array.isArray(v.menu)) v.menu = [];
    if (!Array.isArray(siteData.experiences)) siteData.experiences = [];

    const storeServices = siteData.experiences.filter((e) => e.venueId === v.id);

    root.innerHTML = `
      <div class="space-y-6">
        <!-- Venue Switcher (freezes below admin navbar on scroll) -->
        <div id="admin-venues-sticky-bar" data-sticky-tabs class="wasabi-sticky-tabs wasabi-admin-sticky-tabs -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Quản lý Cửa hàng, Ảnh riêng &amp; Menu</h2>
          <div class="flex flex-wrap gap-2">
            ${venues
              .map((item, idx) => {
                const act = idx === activeVenueIdx;
                const cls = act
                  ? 'bg-wasabi-primary text-white shadow-sm'
                  : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text border border-black/10 dark:border-white/10';
                return `<button type="button" data-select-venue="${idx}" class="px-4 py-2 rounded-full text-xs font-extrabold transition-colors ${cls}">${escapeHtml(item.nameVi)}</button>`;
              })
              .join('')}
          </div>
        </div>

        <!-- 1. Basic Venue Info (Read-Only Summary Card + Edit Modal) -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 class="text-base font-extrabold text-wasabi-primary">Thông tin cơ bản — ${escapeHtml(v.nameVi)}</h3>
              <p class="text-xs text-slate-500">SĐT riêng, giờ mở cửa, định vị Google Maps &amp; kết nối LINE.</p>
            </div>
            <button id="open-edit-venue-info" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Chỉnh sửa thông tin</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div class="md:col-span-3">
              <div class="rounded-2xl overflow-hidden aspect-[4/3] bg-wasabi-ink border border-black/10">
                <img src="${escapeHtml(v.photo || './img/hero-wasabi.jpg')}" alt="${escapeHtml(v.nameVi)}" class="w-full h-full object-cover" />
              </div>
            </div>
            <div class="md:col-span-9 space-y-3 text-sm">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3">
                  <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Tên (VN / EN / JP)</span>
                  <p class="font-bold text-wasabi-navy dark:text-white mt-0.5 truncate">${escapeHtml(v.nameVi)}</p>
                  <p class="text-xs text-slate-500 truncate">${escapeHtml(v.nameEn || '')} · ${escapeHtml(v.nameJa || '')}</p>
                </div>
                <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3">
                  <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Hotline riêng &amp; Giờ mở cửa</span>
                  <p class="font-extrabold text-wasabi-primary dark:text-emerald-300 mt-0.5">${escapeHtml(v.phone || siteData.info?.phone || 'Chưa đặt')}</p>
                  <p class="text-xs text-slate-500 truncate">${escapeHtml(v.hours || '')}</p>
                </div>
                <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3">
                  <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Google Maps &amp; LINE</span>
                  <div class="flex flex-wrap gap-1.5 mt-1">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${v.mapUrl || v.mapCoords ? 'bg-wasabi-primary/15 text-wasabi-primary' : 'bg-slate-200 dark:bg-white/10 text-slate-500'}">
                      ${v.mapCoords ? `Maps: ${escapeHtml(v.mapCoords)}` : v.mapUrl ? 'Google Maps ✓' : 'Chưa đặt Maps'}
                    </span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${v.lineUrl ? 'bg-[#06C755]/20 text-[#06C755]' : 'bg-slate-200 dark:bg-white/10 text-slate-500'}">
                      ${v.lineUrl ? 'LINE ✓' : 'Chưa đặt LINE'}
                    </span>
                  </div>
                </div>
              </div>
              <p class="text-xs text-slate-600 dark:text-wasabi-dark-muted"><strong class="text-wasabi-navy dark:text-white">Địa chỉ:</strong> ${escapeHtml(v.addressVi || '')}</p>
              <p class="text-xs text-slate-600 dark:text-wasabi-dark-muted line-clamp-2"><strong class="text-wasabi-navy dark:text-white">Mô tả:</strong> ${escapeHtml(v.shortDescVi || '')}</p>
            </div>
          </div>
        </div>

        <!-- 2. Per-Venue Photo Gallery -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Ảnh riêng của ${escapeHtml(v.nameVi)} (${v.photos.length})</h3>
              <p class="text-xs text-slate-500">Hiển thị tại Thư viện ảnh trên trang chi tiết cửa hàng.</p>
            </div>
            <button id="open-add-vphoto-modal" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">+ Thêm ảnh</button>
          </div>
          ${
            v.photos.length
              ? `<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  ${v.photos
                    .map(
                      (p, pIdx) => `
                    <button type="button" data-open-vphoto="${pIdx}" class="group text-left rounded-xl overflow-hidden border ${p.url === v.photo ? 'border-wasabi-primary ring-2 ring-wasabi-primary/30' : 'border-black/10 dark:border-white/10'} bg-wasabi-cream/40 dark:bg-wasabi-dark-surface hover:border-wasabi-primary transition-colors">
                      <div class="relative aspect-[4/3] bg-wasabi-ink overflow-hidden">
                        <img src="${escapeHtml(p.url)}" alt="Photo ${pIdx + 1}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ${p.url === v.photo ? '<span class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-wasabi-primary text-white text-[10px] font-extrabold">Ảnh bìa</span>' : ''}
                        <span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Sửa</span>
                      </div>
                      <p class="px-2.5 py-2 text-[11px] truncate ${p.caption ? 'text-slate-600 dark:text-wasabi-dark-text' : 'text-slate-400 italic'}">
                        ${p.caption ? escapeHtml(p.caption) : 'Chưa có bình luận'}
                      </p>
                    </button>
                  `
                    )
                    .join('')}
                </div>`
              : `<p class="text-xs text-slate-500 py-4 text-center">Chưa có ảnh riêng. Bấm <strong>+ Thêm ảnh</strong> để chọn từ kho hoặc tải từ máy.</p>`
          }
        </div>

        <!-- 3. Per-Venue Menu CRUD (Modal) -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Menu riêng — ${escapeHtml(v.nameVi)} (${v.menu.length} món)</h3>
            <button id="open-add-menu-modal" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">+ Thêm món Menu</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${
              v.menu.length
                ? v.menu
                    .map(
                      (m, mIdx) => `
                  <button type="button" data-edit-menu="${mIdx}" class="group text-left flex items-center gap-3 p-3 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-wasabi-dark-surface/40 hover:border-wasabi-primary transition-colors">
                    ${m.photo ? `<img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.titleVi)}" class="w-16 h-16 rounded-xl object-cover shrink-0" />` : '<div class="w-16 h-16 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface flex items-center justify-center shrink-0 text-slate-400"><span class="material-symbols-outlined">restaurant</span></div>'}
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        ${m.category ? `<span class="text-[10px] font-extrabold uppercase text-wasabi-primary">${escapeHtml(m.category)}</span>` : ''}
                        ${m.price ? `<span class="text-[11px] font-bold text-amber-700 dark:text-amber-300">${escapeHtml(m.price)}</span>` : ''}
                      </div>
                      <p class="text-sm font-extrabold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary truncate">${escapeHtml(m.titleVi)}</p>
                      <p class="text-xs text-slate-500 truncate">${escapeHtml(m.descVi || '')}</p>
                    </div>
                    <span class="shrink-0 px-2.5 py-1 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs font-bold text-wasabi-primary group-hover:bg-wasabi-primary group-hover:text-white transition-colors">Sửa</span>
                  </button>
                `
                    )
                    .join('')
                : '<p class="text-xs text-slate-500 py-4 text-center md:col-span-2">Chưa có món trong Menu. Bấm <strong>+ Thêm món Menu</strong>.</p>'
            }
          </div>
        </div>

        <!-- 4. Per-Venue Services / Experiences CRUD (Modal) -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Dịch vụ &amp; Trải nghiệm — ${escapeHtml(v.nameVi)} (${storeServices.length})</h3>
              <p class="text-xs text-slate-500">Bấm vào từng thẻ để xem, sửa hoặc xóa trong Modal.</p>
            </div>
            <button id="open-add-svc-modal" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">+ Thêm dịch vụ</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            ${
              storeServices.length
                ? storeServices
                    .map((svc) => {
                      const svcPhotos = normalizePhotoList(svc.photos?.length ? svc.photos : (svc.photo ? [svc.photo] : []));
                      return `
                  <button type="button" data-edit-svc="${escapeHtml(svc.id)}" class="group text-left flex items-center gap-3 p-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-wasabi-dark-surface/40 hover:border-wasabi-primary transition-colors">
                    ${
                      svcPhotos[0]?.url
                        ? `<img src="${escapeHtml(svcPhotos[0].url)}" alt="" class="w-12 h-12 rounded-xl object-cover shrink-0 border border-black/10" />`
                        : `<span class="w-12 h-12 rounded-xl bg-wasabi-primary/10 text-wasabi-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined">${escapeHtml(svc.icon || 'star')}</span></span>`
                    }
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
                        ${svc.price ? `<span class="text-[11px] font-bold text-amber-700 dark:text-amber-300">${escapeHtml(svc.price)}</span>` : ''}
                        ${svcPhotos.length ? `<span class="px-1.5 py-0.5 rounded bg-wasabi-primary/10 text-wasabi-primary text-[10px] font-bold">${svcPhotos.length} ảnh</span>` : ''}
                      </div>
                      <p class="text-sm font-extrabold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary truncate">${escapeHtml(svc.titleVi)}</p>
                      <p class="text-xs text-slate-500 truncate">${escapeHtml(svc.noteVi || '')}</p>
                    </div>
                    <span class="shrink-0 px-2.5 py-1 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs font-bold text-wasabi-primary group-hover:bg-wasabi-primary group-hover:text-white transition-colors">Sửa</span>
                  </button>
                `;
                    })
                    .join('')
                : '<p class="text-xs text-slate-500 py-4 text-center sm:col-span-2 md:col-span-3">Chưa có dịch vụ. Bấm <strong>+ Thêm dịch vụ</strong>.</p>'
            }
          </div>
        </div>
      </div>
    `;

    // Switch venue
    root.querySelectorAll('[data-select-venue]').forEach((btn) => {
      btn.onclick = () => {
        activeVenueIdx = Number(btn.getAttribute('data-select-venue'));
        renderCurrentTab();
      };
    });

    // Edit Venue Basic Info Modal (with per-store Phone, Google Maps & LINE)
    function openVenueInfoModal() {
      const modal = openCrudModal(`
        <div class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">Chỉnh sửa thông tin — ${escapeHtml(v.nameVi)}</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <form id="modal-venue-info-form" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Tên (VN)*<input name="nameVi" required value="${escapeHtml(v.nameVi)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Name (EN)<input name="nameEn" value="${escapeHtml(v.nameEn)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">店舗名 (JP)<input name="nameJa" value="${escapeHtml(v.nameJa)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Số điện thoại riêng<input name="phone" type="tel" value="${escapeHtml(v.phone || '')}" placeholder="VD: 0867-076-680" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Giờ mở cửa<input name="hours" value="${escapeHtml(v.hours || '')}" placeholder="18:00 – 01:00" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <div class="text-xs font-bold">
                <span>Ảnh bìa cửa hàng</span>
                <div class="mt-1 flex items-center gap-1.5">
                  <input id="modal-venue-cover" name="photo" value="${escapeHtml(v.photo || '')}" class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                  <button id="modal-venue-cover-pick" type="button" class="shrink-0 px-2.5 py-2 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary">Kho</button>
                  <label class="shrink-0 px-2.5 py-2 rounded-lg bg-wasabi-primary text-white cursor-pointer">
                    Up
                    <input id="modal-venue-cover-upload" type="file" accept="image/*" class="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <label class="block text-xs font-bold">Địa chỉ (VN)<input name="addressVi" value="${escapeHtml(v.addressVi || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>

            <!-- Google Maps & LINE -->
            <div class="rounded-2xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-4 space-y-3 border border-black/5 dark:border-white/10">
              <span class="text-xs font-extrabold uppercase tracking-wider text-wasabi-primary block">Định vị Google Maps &amp; Kết nối LINE</span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="text-xs font-bold">Link Google Maps<input name="mapUrl" type="url" value="${escapeHtml(v.mapUrl || '')}" placeholder="https://maps.google.com/?q=..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-card text-sm" /></label>
                <label class="text-xs font-bold">Tọa độ Google Maps (lat, lng)<input name="mapCoords" value="${escapeHtml(v.mapCoords || '')}" placeholder="VD: 21.0338, 105.8115" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-card text-sm" /></label>
              </div>
              <label class="block text-xs font-bold">Link kết nối LINE (LINE Official / Add Friend)<input name="lineUrl" type="url" value="${escapeHtml(v.lineUrl || '')}" placeholder="https://line.me/ti/p/..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-card text-sm" /></label>
            </div>

            <label class="block text-xs font-bold">Mô tả ngắn (VN)<textarea name="shortDescVi" rows="2" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(v.shortDescVi || '')}</textarea></label>
            <label class="block text-xs font-bold">Câu chuyện chi tiết (VN)<textarea name="storyVi" rows="3" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(v.storyVi || '')}</textarea></label>

            <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu thông tin</button>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      const coverInp = modal.querySelector('#modal-venue-cover');
      modal.querySelector('#modal-venue-cover-pick').onclick = () => {
        media.openPicker(siteData, {
          defaultAlbum: v.id,
          onSelect: (url) => {
            if (coverInp) coverInp.value = url;
          }
        });
      };
      modal.querySelector('#modal-venue-cover-upload').onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          showToast('Đang tải ảnh bìa lên Cloudinary...');
          const entry = await media.uploadAndRegister(siteData, file, v.id);
          if (coverInp) coverInp.value = entry.url;
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };

      modal.querySelector('#modal-venue-info-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        Object.assign(v, {
          nameVi: String(fd.get('nameVi') || '').trim(),
          nameEn: String(fd.get('nameEn') || '').trim(),
          nameJa: String(fd.get('nameJa') || '').trim(),
          phone: String(fd.get('phone') || '').trim(),
          hours: String(fd.get('hours') || '').trim(),
          photo: String(fd.get('photo') || '').trim(),
          addressVi: String(fd.get('addressVi') || '').trim(),
          mapUrl: String(fd.get('mapUrl') || '').trim(),
          mapCoords: String(fd.get('mapCoords') || '').trim(),
          lineUrl: String(fd.get('lineUrl') || '').trim(),
          shortDescVi: String(fd.get('shortDescVi') || '').trim(),
          storyVi: String(fd.get('storyVi') || '').trim()
        });
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    document.getElementById('open-edit-venue-info').onclick = () => openVenueInfoModal();

    // Venue Photo Gallery — CREATE (Modal: pick from Media Store / upload / URL, each with its own comment)
    function openVenuePhotoAddModal() {
      const drafts = [];
      const modal = openCrudModal(`
        <div class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">+ Thêm ảnh — ${escapeHtml(v.nameVi)}</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <button id="vphoto-add-pick" type="button" class="px-3.5 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold">+ Chọn từ kho</button>
              <label class="px-3.5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold cursor-pointer">
                + Up nhiều ảnh từ máy
                <input id="vphoto-add-upload" type="file" accept="image/*" multiple class="hidden" />
              </label>
            </div>
            <div class="flex items-center gap-1.5">
              <input id="vphoto-add-url" type="url" placeholder="Hoặc dán URL ảnh rồi bấm Thêm..." class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
              <button id="vphoto-add-url-btn" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Thêm URL</button>
            </div>
            <div id="vphoto-add-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
            <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
              <button id="vphoto-add-save" type="button" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90 disabled:opacity-40" disabled>Thêm vào thư viện</button>
            </div>
          </div>
        </div>
      `);
      if (!modal) return;

      const pushDraft = (url) => {
        const clean = String(url || '').trim();
        if (!clean) return;
        if (drafts.some((d) => d.url === clean) || v.photos.some((p) => p.url === clean)) return;
        drafts.push({ url: clean, caption: '' });
      };

      function renderDrafts() {
        const grid = modal.querySelector('#vphoto-add-grid');
        const saveBtn = modal.querySelector('#vphoto-add-save');
        if (saveBtn) {
          saveBtn.disabled = drafts.length === 0;
          saveBtn.textContent = drafts.length ? `Thêm ${drafts.length} ảnh vào thư viện` : 'Thêm vào thư viện';
        }
        if (!grid) return;
        if (!drafts.length) {
          grid.innerHTML = '<p class="sm:col-span-2 text-xs text-slate-500 py-6 text-center">Chưa chọn ảnh nào. Mỗi ảnh có thể kèm bình luận riêng.</p>';
          return;
        }
        grid.innerHTML = drafts
          .map(
            (d, idx) => `
            <div class="rounded-xl overflow-hidden bg-wasabi-cream/50 dark:bg-wasabi-dark-surface border border-black/10 dark:border-white/10">
              <div class="relative aspect-[16/10] bg-wasabi-ink">
                <img src="${escapeHtml(d.url)}" alt="" class="w-full h-full object-cover" />
                <button type="button" data-del-draft="${idx}" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">×</button>
              </div>
              <div class="p-2">
                <input type="text" data-cap-draft="${idx}" value="${escapeHtml(d.caption)}" placeholder="Bình luận cho ảnh #${idx + 1}..." class="w-full rounded-lg border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-card text-xs py-1.5 px-2.5" />
              </div>
            </div>
          `
          )
          .join('');
        grid.querySelectorAll('[data-cap-draft]').forEach((inp) => {
          inp.oninput = () => {
            const i = Number(inp.getAttribute('data-cap-draft'));
            if (drafts[i]) drafts[i].caption = inp.value;
          };
        });
        grid.querySelectorAll('[data-del-draft]').forEach((b) => {
          b.onclick = () => {
            drafts.splice(Number(b.getAttribute('data-del-draft')), 1);
            renderDrafts();
          };
        });
      }
      renderDrafts();

      modal.querySelector('#vphoto-add-pick').onclick = () => {
        media.openPicker(siteData, {
          defaultAlbum: v.id,
          multiple: true,
          onSelectMultiple: (urls) => {
            urls.forEach((u) => pushDraft(u));
            renderDrafts();
          },
          onSelect: (url) => {
            pushDraft(url);
            renderDrafts();
          }
        });
      };
      modal.querySelector('#vphoto-add-url-btn').onclick = () => {
        const inp = modal.querySelector('#vphoto-add-url');
        pushDraft(inp?.value);
        if (inp) inp.value = '';
        renderDrafts();
      };
      modal.querySelector('#vphoto-add-upload').onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          showToast(`Đang tải ${files.length} ảnh lên Cloudinary...`);
          for (const f of files) {
            const entry = await media.uploadAndRegister(siteData, f, v.id);
            pushDraft(entry.url);
          }
          renderDrafts();
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };
      modal.querySelector('#vphoto-add-save').onclick = async () => {
        if (!drafts.length) return;
        const cleaned = drafts.map((d) => ({ url: d.url, caption: String(d.caption || '').trim() }));
        v.photos = normalizePhotoList([...cleaned, ...v.photos]);
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    // Venue Photo Gallery — READ / UPDATE / DELETE (Modal per photo)
    function openVenuePhotoEditModal(pIdx) {
      const original = v.photos[pIdx];
      if (!original) return;
      const draft = { url: original.url, caption: original.caption || '' };
      const total = v.photos.length;

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">Ảnh #${pIdx + 1} / ${total}</h3>
              ${original.url === v.photo ? '<span class="px-2 py-0.5 rounded-full bg-wasabi-primary text-white text-[10px] font-extrabold">Ảnh bìa</span>' : ''}
            </div>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>

          <div class="relative rounded-2xl overflow-hidden aspect-[16/10] bg-wasabi-ink mb-4">
            <img id="vphoto-edit-img" src="${escapeHtml(draft.url)}" alt="" class="w-full h-full object-contain" />
            ${pIdx > 0 ? '<button id="vphoto-nav-prev" type="button" title="Ảnh trước" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_left</span></button>' : ''}
            ${pIdx < total - 1 ? '<button id="vphoto-nav-next" type="button" title="Ảnh sau" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_right</span></button>' : ''}
          </div>

          <form id="vphoto-edit-form" class="space-y-4">
            <label class="block text-xs font-bold">Bình luận / Chú thích ảnh
              <textarea name="caption" rows="2" placeholder="VD: Quầy Omakase với cá ngừ Otoro tươi trong ngày..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(draft.caption)}</textarea>
            </label>

            <div class="text-xs font-bold space-y-1.5">
              <span>Thay ảnh khác</span>
              <div class="flex items-center gap-1.5">
                <input id="vphoto-edit-url" name="url" value="${escapeHtml(draft.url)}" class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
                <button id="vphoto-edit-pick" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary">Kho</button>
                <label class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-primary text-white cursor-pointer">
                  Up
                  <input id="vphoto-edit-upload" type="file" accept="image/*" class="hidden" />
                </label>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button id="vphoto-set-cover" type="button" ${original.url === v.photo ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold disabled:opacity-40">Đặt làm ảnh bìa cửa hàng</button>
              <button id="vphoto-move-left" type="button" ${pIdx === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold disabled:opacity-40">← Lên trước</button>
              <button id="vphoto-move-right" type="button" ${pIdx === total - 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold disabled:opacity-40">Ra sau →</button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button id="vphoto-delete" type="button" class="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa ảnh</button>
              <div class="flex gap-2">
                <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu thay đổi</button>
              </div>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      const urlInp = modal.querySelector('#vphoto-edit-url');
      const capInp = modal.querySelector('textarea[name="caption"]');
      const previewImg = modal.querySelector('#vphoto-edit-img');
      const setDraftUrl = (url) => {
        draft.url = String(url || '').trim();
        if (urlInp) urlInp.value = draft.url;
        if (previewImg && draft.url) previewImg.src = draft.url;
      };
      if (urlInp) urlInp.oninput = () => setDraftUrl(urlInp.value);
      if (capInp) capInp.oninput = () => { draft.caption = capInp.value; };

      // Applies unsaved edits (caption / replaced URL) before navigating or reordering
      const commitDraft = () => {
        const wasCover = v.photo === original.url;
        const cleanUrl = draft.url || original.url;
        v.photos[pIdx] = { url: cleanUrl, caption: String(draft.caption || '').trim() };
        if (wasCover) v.photo = cleanUrl;
        v.photos = normalizePhotoList(v.photos);
      };

      const navTo = async (nextIdx) => {
        commitDraft();
        await persist(siteData);
        renderCurrentTab();
        openVenuePhotoEditModal(nextIdx);
      };
      const prevNav = modal.querySelector('#vphoto-nav-prev');
      const nextNav = modal.querySelector('#vphoto-nav-next');
      if (prevNav) prevNav.onclick = () => navTo(pIdx - 1);
      if (nextNav) nextNav.onclick = () => navTo(pIdx + 1);

      modal.querySelector('#vphoto-edit-pick').onclick = () => {
        media.openPicker(siteData, { defaultAlbum: v.id, onSelect: (url) => setDraftUrl(url) });
      };
      modal.querySelector('#vphoto-edit-upload').onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          showToast('Đang tải ảnh lên Cloudinary...');
          const entry = await media.uploadAndRegister(siteData, file, v.id);
          setDraftUrl(entry.url);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };

      modal.querySelector('#vphoto-set-cover').onclick = async () => {
        commitDraft();
        v.photo = v.photos[pIdx]?.url || v.photo;
        await persist(siteData);
        renderCurrentTab();
        openVenuePhotoEditModal(pIdx);
      };

      const move = async (delta) => {
        commitDraft();
        const target = pIdx + delta;
        if (target < 0 || target >= v.photos.length) return;
        const [picked] = v.photos.splice(pIdx, 1);
        v.photos.splice(target, 0, picked);
        await persist(siteData);
        renderCurrentTab();
        openVenuePhotoEditModal(target);
      };
      modal.querySelector('#vphoto-move-left').onclick = () => move(-1);
      modal.querySelector('#vphoto-move-right').onclick = () => move(1);

      modal.querySelector('#vphoto-delete').onclick = () => {
        openConfirmModal({
          title: 'Xóa ảnh khỏi thư viện cửa hàng?',
          message: 'Ảnh sẽ được gỡ khỏi cửa hàng này nhưng vẫn giữ nguyên trong Kho ảnh.',
          confirmLabel: 'Xóa ảnh',
          onCancel: () => openVenuePhotoEditModal(pIdx),
          onConfirm: async () => {
            v.photos.splice(pIdx, 1);
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };

      modal.querySelector('#vphoto-edit-form').onsubmit = async (e) => {
        e.preventDefault();
        commitDraft();
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    document.getElementById('open-add-vphoto-modal').onclick = () => openVenuePhotoAddModal();
    root.querySelectorAll('[data-open-vphoto]').forEach((btn) => {
      btn.onclick = () => openVenuePhotoEditModal(Number(btn.getAttribute('data-open-vphoto')));
    });

    // Collects per-venue categories from `v.menuCategories[]` + existing `v.menu[].category`
    function getVenueMenuCategories() {
      const set = new Set();
      (Array.isArray(v.menuCategories) ? v.menuCategories : []).forEach((c) => {
        const clean = String(c || '').trim();
        if (clean) set.add(clean);
      });
      (Array.isArray(v.menu) ? v.menu : []).forEach((m) => {
        const clean = String(m?.category || '').trim();
        if (clean) set.add(clean);
      });
      return Array.from(set);
    }

    // Menu Modal CRUD (Create / Read / Update / Delete inside Modal with live photo preview)
    function openMenuModal(mIdx = -1) {
      const item = mIdx >= 0 && v.menu[mIdx] ? v.menu[mIdx] : null;
      const categories = getVenueMenuCategories();
      const selectedCat = String(item?.category || '').trim();
      if (selectedCat && !categories.includes(selectedCat)) categories.push(selectedCat);

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">${item ? 'Chi tiết / Sửa món Menu' : '+ Thêm món mới vào Menu'} — ${escapeHtml(v.nameVi)}</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <form id="modal-menu-form" class="space-y-4">
            <div class="rounded-2xl overflow-hidden aspect-[16/8] bg-wasabi-ink ${item?.photo ? '' : 'hidden'}" id="modal-menu-preview-wrap">
              <img id="modal-menu-preview" src="${escapeHtml(item?.photo || '')}" alt="" class="w-full h-full object-cover" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Tên món (VN)*<input name="titleVi" required value="${escapeHtml(item?.titleVi || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Name (EN)<input name="titleEn" value="${escapeHtml(item?.titleEn || '')}" placeholder="Tự lấy theo VN nếu trống" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">料理名 (JP)<input name="titleJa" value="${escapeHtml(item?.titleJa || '')}" placeholder="Tự lấy theo VN nếu trống" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="text-xs font-bold">
                <span>Danh mục</span>
                <div class="mt-1 flex items-center gap-1.5">
                  <select id="modal-menu-category" name="category" class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">
                    <option value="">-- Chọn danh mục --</option>
                    ${categories.map((c) => `<option value="${escapeHtml(c)}" ${c === selectedCat ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
                    <option value="__new__">+ Thêm danh mục mới...</option>
                  </select>
                  <button id="modal-menu-newcat-toggle" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary hover:bg-wasabi-primary hover:text-white transition-colors" title="Thêm danh mục mới">+ Mới</button>
                </div>
                <div id="modal-menu-newcat-row" class="hidden mt-2 flex items-center gap-1.5">
                  <input id="modal-menu-newcat-input" type="text" placeholder="Nhập tên danh mục mới (VD: Nigiri, Sake...)" class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
                  <button id="modal-menu-newcat-add" type="button" class="shrink-0 px-3 py-1.5 rounded-lg bg-wasabi-primary text-white text-xs font-bold">Thêm</button>
                </div>
              </div>
              <label class="text-xs font-bold">Giá<input name="price" value="${escapeHtml(item?.price || '')}" placeholder="250.000đ" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>

            <div class="text-xs font-bold">
              <span>Ảnh món</span>
              <div class="mt-1 flex items-center gap-1.5">
                <input id="modal-menu-photo" name="photo" value="${escapeHtml(item?.photo || '')}" placeholder="URL hoặc chọn từ kho" class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                <button id="modal-menu-pick" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary">Kho</button>
                <label class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-primary text-white cursor-pointer">
                  Up
                  <input id="modal-menu-upload" type="file" accept="image/*" class="hidden" />
                </label>
              </div>
            </div>

            <label class="block text-xs font-bold">Mô tả ngắn<textarea name="descVi" rows="2" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(item?.descVi || '')}</textarea></label>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              ${item ? '<button id="modal-menu-delete" type="button" class="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa món</button>' : '<span></span>'}
              <div class="flex gap-2">
                <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">${item ? 'Lưu thay đổi' : 'Thêm vào Menu'}</button>
              </div>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      const catSelect = modal.querySelector('#modal-menu-category');
      const newCatToggle = modal.querySelector('#modal-menu-newcat-toggle');
      const newCatRow = modal.querySelector('#modal-menu-newcat-row');
      const newCatInput = modal.querySelector('#modal-menu-newcat-input');
      const newCatAddBtn = modal.querySelector('#modal-menu-newcat-add');

      const showNewCatRow = () => {
        if (!newCatRow) return;
        newCatRow.classList.remove('hidden');
        newCatInput?.focus();
      };

      const addNewCategory = async () => {
        const name = String(newCatInput?.value || '').trim();
        if (!name) return;
        if (!Array.isArray(v.menuCategories)) v.menuCategories = getVenueMenuCategories();
        if (!v.menuCategories.includes(name)) {
          v.menuCategories.push(name);
          await persist(siteData);
        }
        if (catSelect) {
          let opt = Array.from(catSelect.options).find((o) => o.value === name);
          if (!opt) {
            opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            const addOpt = catSelect.querySelector('option[value="__new__"]');
            catSelect.insertBefore(opt, addOpt || null);
          }
          catSelect.value = name;
        }
        if (newCatInput) newCatInput.value = '';
        if (newCatRow) newCatRow.classList.add('hidden');
      };

      if (catSelect) {
        catSelect.onchange = () => {
          if (catSelect.value === '__new__') {
            catSelect.value = '';
            showNewCatRow();
          }
        };
      }
      if (newCatToggle) {
        newCatToggle.onclick = () => {
          if (newCatRow?.classList.contains('hidden')) showNewCatRow();
          else newCatRow?.classList.add('hidden');
        };
      }
      if (newCatAddBtn) newCatAddBtn.onclick = addNewCategory;
      if (newCatInput) {
        newCatInput.onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addNewCategory();
          }
        };
      }

      const photoInp = modal.querySelector('#modal-menu-photo');
      const syncPreview = (url) => {
        const wrap = modal.querySelector('#modal-menu-preview-wrap');
        const img = modal.querySelector('#modal-menu-preview');
        const clean = String(url || '').trim();
        if (!wrap || !img) return;
        if (clean) {
          img.src = clean;
          wrap.classList.remove('hidden');
        } else {
          wrap.classList.add('hidden');
        }
      };
      if (photoInp) photoInp.oninput = () => syncPreview(photoInp.value);

      modal.querySelector('#modal-menu-pick').onclick = () => {
        media.openPicker(siteData, {
          defaultAlbum: v.id,
          onSelect: (url) => {
            if (photoInp) photoInp.value = url;
            syncPreview(url);
          }
        });
      };
      modal.querySelector('#modal-menu-upload').onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          showToast('Đang tải ảnh món lên Cloudinary...');
          const entry = await media.uploadAndRegister(siteData, file, v.id);
          if (photoInp) photoInp.value = entry.url;
          syncPreview(entry.url);
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };

      const delBtn = modal.querySelector('#modal-menu-delete');
      if (delBtn) {
        delBtn.onclick = () => {
          openConfirmModal({
            title: `Xóa "${item.titleVi}" khỏi Menu?`,
            message: 'Món này sẽ bị gỡ khỏi thực đơn hiển thị trên trang chi tiết cửa hàng.',
            confirmLabel: 'Xóa món',
            onCancel: () => openMenuModal(mIdx),
            onConfirm: async () => {
              v.menu.splice(mIdx, 1);
              await persist(siteData);
              renderCurrentTab();
            }
          });
        };
      }

      modal.querySelector('#modal-menu-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const titleVi = String(fd.get('titleVi') || '').trim();
        const titleEn = String(fd.get('titleEn') || '').trim() || titleVi;
        const titleJa = String(fd.get('titleJa') || '').trim() || titleVi;
        const rawCat = String(fd.get('category') || '').trim();
        const category = rawCat === '__new__' ? '' : rawCat;
        if (category) {
          if (!Array.isArray(v.menuCategories)) v.menuCategories = getVenueMenuCategories();
          if (!v.menuCategories.includes(category)) v.menuCategories.push(category);
        }
        const descVi = String(fd.get('descVi') || '').trim();
        const payload = {
          id: item?.id || `${v.id}-m-${Date.now()}`,
          category,
          titleVi,
          titleEn,
          titleJa,
          price: String(fd.get('price') || '').trim(),
          photo: String(fd.get('photo') || '').trim(),
          descVi,
          descEn: item?.descEn && item.descEn !== item.descVi ? item.descEn : descVi,
          descJa: item?.descJa && item.descJa !== item.descVi ? item.descJa : descVi
        };
        if (mIdx >= 0 && v.menu[mIdx]) v.menu[mIdx] = payload;
        else v.menu.unshift(payload);
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    document.getElementById('open-add-menu-modal').onclick = () => openMenuModal(-1);
    root.querySelectorAll('[data-edit-menu]').forEach((btn) => {
      btn.onclick = () => openMenuModal(Number(btn.getAttribute('data-edit-menu')));
    });

    // Per-venue Services Modal CRUD (Create / Read / Update / Delete with price, multi-photos & live circular preview)
    function openServiceModal(svcId = '') {
      const svc = svcId ? siteData.experiences.find((s) => s.id === svcId && s.venueId === v.id) : null;
      const initIcon = svc?.icon || 'star';
      const draftPhotos = normalizePhotoList(svc?.photos?.length ? svc.photos : (svc?.photo ? [svc.photo] : []));

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">${svc ? 'Chi tiết / Sửa dịch vụ' : '+ Thêm dịch vụ'} — ${escapeHtml(v.nameVi)}</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>

          <!-- Live Homepage Circle Preview -->
          <div class="flex justify-center mb-5">
            <div class="w-48 h-48 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface border border-wasabi-primary/15 flex flex-col items-center justify-center text-center p-4 shadow-soft">
              <span class="w-11 h-11 rounded-2xl bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 flex items-center justify-center mb-2">
                <span id="svc-prev-icon" class="material-symbols-outlined text-[26px]">${escapeHtml(initIcon)}</span>
              </span>
              <span id="svc-prev-title" class="text-xs font-extrabold text-wasabi-navy dark:text-white leading-snug line-clamp-2">${escapeHtml(svc?.titleVi || 'Tên dịch vụ')}</span>
              <span id="svc-prev-price" class="${svc?.price ? '' : 'hidden '}mt-1 px-2 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 text-[10px] font-extrabold">${escapeHtml(svc?.price || '')}</span>
              <span id="svc-prev-note" class="text-[11px] text-slate-500 dark:text-wasabi-dark-muted mt-1 line-clamp-1">${escapeHtml(svc?.noteVi || v.nameVi)}</span>
            </div>
          </div>

          <form id="modal-svc-form" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Tên dịch vụ (VN)*<input name="titleVi" required value="${escapeHtml(svc?.titleVi || '')}" placeholder="VD: Phòng VIP..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Name (EN)<input name="titleEn" value="${escapeHtml(svc?.titleEn || '')}" placeholder="Tự lấy theo VN" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">サービス名 (JP)<input name="titleJa" value="${escapeHtml(svc?.titleJa || '')}" placeholder="Tự lấy theo VN" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Giá dịch vụ<input name="price" value="${escapeHtml(svc?.price || '')}" placeholder="VD: 500.000đ / giờ" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Ghi chú ngắn<input name="noteVi" value="${escapeHtml(svc?.noteVi || '')}" placeholder="VD: Đặt trước 2 giờ" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Biểu tượng (Icon)
                <select name="icon" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">
                  ${SERVICE_ICONS.map((ic) => `<option value="${ic.id}" ${initIcon === ic.id ? 'selected' : ''}>${escapeHtml(ic.label)}</option>`).join('')}
                </select>
              </label>
            </div>

            <label class="block text-xs font-bold">Mô tả chi tiết dịch vụ (tùy chọn)
              <textarea name="descVi" rows="2" placeholder="Mô tả chi tiết khi khách bấm xem dịch vụ..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(svc?.descVi || '')}</textarea>
            </label>

            <!-- Multi-Photo Slides Manager for Service -->
            <div class="text-xs font-bold space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span>Album ảnh dịch vụ (nhiều ảnh chạy slides + bình luận riêng)</span>
                <div class="flex items-center gap-1.5">
                  <button id="modal-svc-pick" type="button" class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary">+ Chọn từ kho</button>
                  <label class="px-3 py-1.5 rounded-lg bg-wasabi-primary text-white cursor-pointer">
                    + Up nhiều ảnh
                    <input id="modal-svc-upload" type="file" accept="image/*" multiple class="hidden" />
                  </label>
                </div>
              </div>
              <div class="flex items-center gap-1.5">
                <input id="modal-svc-url-input" type="url" placeholder="Hoặc dán URL ảnh rồi bấm Thêm..." class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
                <button id="modal-svc-add-url" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Thêm URL</button>
              </div>
              <div id="modal-svc-photos-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              ${svc ? '<button id="modal-svc-delete" type="button" class="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa dịch vụ</button>' : '<span></span>'}
              <div class="flex gap-2">
                <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">${svc ? 'Lưu thay đổi' : 'Thêm dịch vụ'}</button>
              </div>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      const form = modal.querySelector('#modal-svc-form');
      const syncCircle = () => {
        const iconEl = modal.querySelector('#svc-prev-icon');
        const titleEl = modal.querySelector('#svc-prev-title');
        const priceEl = modal.querySelector('#svc-prev-price');
        const noteEl = modal.querySelector('#svc-prev-note');
        const priceVal = form.querySelector('input[name="price"]')?.value.trim() || '';
        if (iconEl) iconEl.textContent = form.querySelector('select[name="icon"]')?.value || 'star';
        if (titleEl) titleEl.textContent = form.querySelector('input[name="titleVi"]')?.value.trim() || 'Tên dịch vụ';
        if (priceEl) {
          priceEl.textContent = priceVal;
          priceEl.classList.toggle('hidden', !priceVal);
        }
        if (noteEl) noteEl.textContent = form.querySelector('input[name="noteVi"]')?.value.trim() || v.nameVi;
      };
      form.addEventListener('input', syncCircle);
      form.addEventListener('change', syncCircle);

      function renderSvcDraftPhotos() {
        const grid = modal.querySelector('#modal-svc-photos-grid');
        if (!grid) return;
        if (!draftPhotos.length) {
          grid.innerHTML = '<p class="col-span-full text-[11px] font-normal text-slate-500 py-2">Chưa có ảnh nào. Có thể thêm nhiều ảnh để khách xem dạng slides khi bấm vào dịch vụ.</p>';
          return;
        }
        grid.innerHTML = draftPhotos
          .map(
            (entry, idx) => `
            <div class="rounded-xl overflow-hidden bg-wasabi-cream/50 dark:bg-wasabi-dark-surface border ${idx === 0 ? 'border-wasabi-primary ring-2 ring-wasabi-primary/30' : 'border-black/10 dark:border-white/10'} flex flex-col">
              <div class="relative aspect-[16/10] bg-wasabi-ink">
                <img src="${escapeHtml(entry.url)}" alt="" class="w-full h-full object-cover" />
                ${idx === 0 ? '<span class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-wasabi-primary text-white text-[10px] font-extrabold">Ảnh bìa</span>' : `<button type="button" data-cover-sphoto="${idx}" class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-bold hover:bg-wasabi-primary">Đặt bìa</button>`}
                <button type="button" data-del-sphoto="${idx}" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">×</button>
              </div>
              <div class="p-2">
                <input
                  type="text"
                  data-cap-sphoto="${idx}"
                  value="${escapeHtml(entry.caption || '')}"
                  placeholder="Bình luận cho ảnh #${idx + 1}..."
                  class="w-full rounded-lg border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-card text-xs font-normal py-1.5 px-2.5"
                />
              </div>
            </div>
          `
          )
          .join('');
        grid.querySelectorAll('[data-cap-sphoto]').forEach((inp) => {
          inp.oninput = () => {
            const i = Number(inp.getAttribute('data-cap-sphoto'));
            if (draftPhotos[i]) draftPhotos[i].caption = inp.value;
          };
        });
        grid.querySelectorAll('[data-del-sphoto]').forEach((b) => {
          b.onclick = () => {
            draftPhotos.splice(Number(b.getAttribute('data-del-sphoto')), 1);
            renderSvcDraftPhotos();
          };
        });
        grid.querySelectorAll('[data-cover-sphoto]').forEach((b) => {
          b.onclick = () => {
            const i = Number(b.getAttribute('data-cover-sphoto'));
            const [picked] = draftPhotos.splice(i, 1);
            if (picked) draftPhotos.unshift(picked);
            renderSvcDraftPhotos();
          };
        });
      }
      renderSvcDraftPhotos();

      modal.querySelector('#modal-svc-add-url').onclick = () => {
        const inp = modal.querySelector('#modal-svc-url-input');
        const val = String(inp?.value || '').trim();
        if (!val) return;
        if (!draftPhotos.some((p) => p.url === val)) draftPhotos.push({ url: val, caption: '' });
        inp.value = '';
        renderSvcDraftPhotos();
      };
      modal.querySelector('#modal-svc-pick').onclick = () => {
        media.openPicker(siteData, {
          defaultAlbum: v.id,
          multiple: true,
          onSelectMultiple: (urls) => {
            urls.forEach((url) => {
              if (url && !draftPhotos.some((p) => p.url === url)) {
                draftPhotos.push({ url, caption: '' });
              }
            });
            renderSvcDraftPhotos();
          },
          onSelect: (url) => {
            if (url && !draftPhotos.some((p) => p.url === url)) {
              draftPhotos.push({ url, caption: '' });
              renderSvcDraftPhotos();
            }
          }
        });
      };
      modal.querySelector('#modal-svc-upload').onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          showToast(`Đang tải ${files.length} ảnh dịch vụ lên Cloudinary...`);
          for (const f of files) {
            const entry = await media.uploadAndRegister(siteData, f, v.id);
            if (!draftPhotos.some((p) => p.url === entry.url)) {
              draftPhotos.push({ url: entry.url, caption: '' });
            }
          }
          renderSvcDraftPhotos();
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };

      const delBtn = modal.querySelector('#modal-svc-delete');
      if (delBtn) {
        delBtn.onclick = () => {
          openConfirmModal({
            title: `Xóa dịch vụ "${svc.titleVi}"?`,
            message: 'Dịch vụ này sẽ bị gỡ khỏi cột Dịch vụ & Trải nghiệm trên trang chủ.',
            confirmLabel: 'Xóa dịch vụ',
            onCancel: () => openServiceModal(svc.id),
            onConfirm: async () => {
              siteData.experiences = siteData.experiences.filter((s) => s.id !== svc.id);
              await persist(siteData);
              renderCurrentTab();
            }
          });
        };
      }

      form.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const titleVi = String(fd.get('titleVi') || '').trim();
        const titleEn = String(fd.get('titleEn') || '').trim() || titleVi;
        const titleJa = String(fd.get('titleJa') || '').trim() || titleVi;
        const price = String(fd.get('price') || '').trim();
        const noteVi = String(fd.get('noteVi') || '').trim();
        const descVi = String(fd.get('descVi') || '').trim();
        const icon = String(fd.get('icon') || 'star').trim();
        const normalizedPhotos = draftPhotos
          .map((p) => ({ url: String(p.url || '').trim(), caption: String(p.caption || '').trim() }))
          .filter((p) => p.url);

        if (svc) {
          Object.assign(svc, {
            titleVi,
            titleEn,
            titleJa,
            price,
            noteVi,
            noteEn: svc.noteEn && svc.noteEn !== svc.noteVi ? svc.noteEn : noteVi,
            noteJa: svc.noteJa && svc.noteJa !== svc.noteVi ? svc.noteJa : noteVi,
            descVi,
            descEn: svc.descEn && svc.descEn !== svc.descVi ? svc.descEn : descVi,
            descJa: svc.descJa && svc.descJa !== svc.descVi ? svc.descJa : descVi,
            icon,
            photo: normalizedPhotos[0]?.url || '',
            photos: normalizedPhotos
          });
        } else {
          siteData.experiences.push({
            id: `exp-${Date.now()}`,
            icon,
            venueId: v.id,
            titleVi,
            titleEn,
            titleJa,
            price,
            noteVi,
            noteEn: noteVi,
            noteJa: noteVi,
            descVi,
            descEn: descVi,
            descJa: descVi,
            photo: normalizedPhotos[0]?.url || '',
            photos: normalizedPhotos
          });
        }
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    document.getElementById('open-add-svc-modal').onclick = () => openServiceModal('');
    root.querySelectorAll('[data-edit-svc]').forEach((btn) => {
      btn.onclick = () => openServiceModal(btn.getAttribute('data-edit-svc') || '');
    });
  }

  /* ========================================================================
     TAB 2: MEDIA STORE & ALBUMS (#gallery)
     ======================================================================== */
  function renderGalleryPanel(root) {
    const { escapeHtml, persist, showToast, formatBytes, detectCdnInfo } = window.WasabiAdminUtils;
    const media = window.WasabiMediaHelper;
    media.ensureMediaState(siteData);

    const albums = siteData.mediaAlbums;
    const allItems = siteData.mediaStore;
    const allIdSet = new Set(allItems.map((m) => m.id));
    Array.from(selectedMediaIds).forEach((id) => {
      if (!allIdSet.has(id)) selectedMediaIds.delete(id);
    });

    const items =
      activeGalleryAlbum === 'all'
        ? allItems
        : allItems.filter((m) => (m.albumId || 'default') === activeGalleryAlbum);

    const stats = media.getMediaStats(siteData);
    const cloudCfg = window.SiteStorage?.getCloudConfig?.() || {};
    const cdnProviderTitle =
      cloudCfg.imageHostProvider === 'imgbb'
        ? 'ImgBB CDN'
        : `Cloudinary CDN (${cloudCfg.cloudinaryCloudName || 'chưa cấu hình'}${cloudCfg.cloudinaryFolder ? ` / ${cloudCfg.cloudinaryFolder}` : ''})`;
    const quotaBarTone =
      stats.percent >= 90 ? 'bg-red-500' : stats.percent >= 75 ? 'bg-amber-500' : 'bg-wasabi-primary';

    const visibleIds = items.map((m) => m.id);
    const allVisibleSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedMediaIds.has(id));
    const selectedItems = allItems.filter((m) => selectedMediaIds.has(m.id));
    const selectedBytes = selectedItems.reduce((sum, m) => sum + (Number(m.bytes) || 0), 0);

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Kho ảnh &amp; Album (${allItems.length} ảnh)</h2>
            <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted">Hỗ trợ chọn nhiều ảnh (Select Multiple), hiển thị CDN &amp; dung lượng từng ảnh, giới hạn tổng <strong>50 MB</strong>.</p>
          </div>
          <button id="create-album-btn" type="button" class="px-4 py-2 rounded-xl bg-wasabi-navy text-white text-xs font-bold hover:opacity-90">+ Tạo album mới</button>
        </div>

        <!-- CDN Info + 50 MB Quota + Upload Bar -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-5 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <!-- CDN & Quota Progress -->
            <div class="lg:col-span-7 space-y-2">
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 font-extrabold">
                  <span class="material-symbols-outlined text-[15px]">cloud_done</span>
                  <span>${escapeHtml(cdnProviderTitle)}</span>
                </span>
                <span class="px-2.5 py-1 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-[11px] font-mono font-bold text-slate-600 dark:text-wasabi-dark-muted">
                  f_auto,q_auto
                </span>
                <span id="gallery-quota-pending" class="${stats.pendingCount ? '' : 'hidden'} text-[11px] text-amber-600 dark:text-amber-300 font-semibold">
                  Đang đo size ${stats.pendingCount} ảnh...
                </span>
              </div>

              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-bold text-wasabi-navy dark:text-white">
                  Dung lượng đã dùng: <span id="gallery-quota-used" class="font-mono text-wasabi-primary dark:text-emerald-300">${formatBytes(stats.totalBytes)}</span> / <span class="font-mono">50.00 MB</span>
                  <span id="gallery-quota-pct" class="text-slate-500 dark:text-wasabi-dark-muted font-normal">(${stats.percent.toFixed(1)}%)</span>
                </span>
                <span id="gallery-quota-rem" class="text-[11px] font-semibold text-slate-500 dark:text-wasabi-dark-muted">
                  Còn lại: ${formatBytes(stats.remainingBytes)}
                </span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div id="gallery-quota-bar" class="h-full ${quotaBarTone} transition-all duration-300" style="width:${stats.percent.toFixed(1)}%"></div>
              </div>
            </div>

            <!-- Multi-File Upload Controls -->
            <div class="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/10 lg:pl-4">
              <label class="text-xs font-bold flex items-center gap-2">
                <span class="text-slate-600 dark:text-wasabi-dark-muted">Album đích:</span>
                <select id="gallery-upload-album" class="rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-xs font-bold">
                  <option value="">-- Default --</option>
                  ${albums.map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === activeGalleryAlbum ? 'selected' : ''}>${escapeHtml(a.name)}</option>`).join('')}
                </select>
              </label>
              <label class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold cursor-pointer hover:opacity-90 inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px]">cloud_upload</span>
                <span>+ Upload ảnh lên CDN</span>
                <input id="gallery-upload-input" type="file" accept="image/*" multiple class="hidden" />
              </label>
            </div>
          </div>
        </div>

        <!-- Sticky Album Tabs + Multi-Select Bulk Action Toolbar -->
        <div id="admin-gallery-sticky-bar" data-sticky-tabs class="wasabi-sticky-tabs wasabi-admin-sticky-tabs -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 space-y-3">
          <!-- Album Filter Pills -->
          <div class="flex flex-wrap items-center gap-2">
            ${[{ id: 'all', name: `Tất cả (${allItems.length})`, system: true }, ...albums]
              .map((a) => {
                const count = a.id === 'all' ? allItems.length : allItems.filter((m) => m.albumId === a.id).length;
                const act = a.id === activeGalleryAlbum;
                const cls = act
                  ? 'bg-wasabi-primary text-white'
                  : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text border border-black/10 dark:border-white/10';
                return `
                  <div class="inline-flex items-center gap-1">
                    <button type="button" data-filter-album="${escapeHtml(a.id)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${cls}">
                      ${escapeHtml(a.id === 'all' ? a.name : `${a.name} (${count})`)}
                    </button>
                    ${!a.system ? `<button type="button" data-del-album="${escapeHtml(a.id)}" class="w-6 h-6 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 text-xs font-bold" title="Xóa album">×</button>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>

          <!-- Multi-Select Action Bar -->
          <div class="rounded-xl bg-white dark:bg-wasabi-dark-card border border-black/10 dark:border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-3">
              <label class="inline-flex items-center gap-2 text-xs font-bold text-wasabi-navy dark:text-white cursor-pointer select-none">
                <input id="gallery-select-all" type="checkbox" ${allVisibleSelected ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-wasabi-primary focus:ring-wasabi-primary" />
                <span>Chọn tất cả (${items.length})</span>
              </label>
              <span class="text-xs text-slate-500 dark:text-wasabi-dark-muted">
                ${
                  selectedItems.length
                    ? `Đã chọn <strong class="text-wasabi-primary dark:text-emerald-300">${selectedItems.length}</strong> ảnh (<span id="gallery-selected-size" class="font-mono font-bold">${formatBytes(selectedBytes)}</span>)`
                    : 'Bấm vào ảnh hoặc ô tích để chọn nhiều (giữ Shift để chọn nhanh theo dải).'
                }
              </span>
            </div>

            ${
              selectedItems.length
                ? `<div class="flex flex-wrap items-center gap-2">
                    <select id="gallery-bulk-album" class="rounded-lg border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-xs font-bold py-1.5">
                      ${albums.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`).join('')}
                    </select>
                    <button id="gallery-bulk-move" type="button" class="px-3 py-1.5 rounded-lg bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">
                      Chuyển album (${selectedItems.length})
                    </button>
                    <button id="gallery-bulk-copy-cdn" type="button" class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary dark:text-emerald-300 border border-wasabi-primary/20 text-xs font-bold hover:bg-wasabi-primary hover:text-white transition-colors">
                      Copy CDN
                    </button>
                    <button id="gallery-bulk-delete" type="button" class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:opacity-90">
                      Xóa (${selectedItems.length})
                    </button>
                    <button id="gallery-clear-select" type="button" class="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-wasabi-dark-muted">
                      Bỏ chọn
                    </button>
                  </div>`
                : ''
            }
          </div>
        </div>

        <!-- Photo Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          ${items
            .map((m) => {
              const isSel = selectedMediaIds.has(m.id);
              const cdn = detectCdnInfo(m.url);
              const sizeTxt = Number(m.bytes) > 0 ? formatBytes(m.bytes) : 'Đang đo...';
              const shortUrl = String(m.url || '').replace(/^https?:\/\//i, '');
              return `
                <div data-media-card="${escapeHtml(m.id)}" class="rounded-2xl overflow-hidden bg-white dark:bg-wasabi-dark-card shadow-soft border transition-all flex flex-col ${isSel ? 'border-wasabi-primary ring-2 ring-wasabi-primary' : 'border-black/5 dark:border-white/10'}">
                  <div data-toggle-select-media="${escapeHtml(m.id)}" class="relative aspect-[4/3] bg-wasabi-ink overflow-hidden cursor-pointer group">
                    <img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.title)}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />

                    <!-- Multi-select Checkbox -->
                    <span class="absolute top-2.5 left-2.5 z-10 w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ${isSel ? 'bg-wasabi-primary text-white border-wasabi-primary shadow' : 'bg-black/45 text-transparent border-white/60 group-hover:border-white'}">
                      <span class="material-symbols-outlined text-[16px]">check</span>
                    </span>

                    <!-- CDN & Size Badges -->
                    <div class="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                      <span class="px-1.5 py-0.5 rounded bg-black/70 text-emerald-300 text-[10px] font-bold backdrop-blur-sm">${escapeHtml(cdn.short)}</span>
                      <span data-media-size-badge="${escapeHtml(m.id)}" class="px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono font-bold backdrop-blur-sm">${escapeHtml(sizeTxt)}</span>
                    </div>
                  </div>

                  <div class="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div class="space-y-1">
                      <p class="text-xs font-bold text-wasabi-navy dark:text-white truncate" title="${escapeHtml(m.title || 'Photo')}">${escapeHtml(m.title || 'Photo')}</p>
                      <div class="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-wasabi-dark-muted">
                        <span class="truncate font-mono flex-1" title="${escapeHtml(m.url)}">${escapeHtml(shortUrl)}</span>
                        <button type="button" data-copy-cdn="${escapeHtml(m.url)}" class="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary dark:text-emerald-300 font-bold hover:bg-wasabi-primary hover:text-white transition-colors" title="Copy CDN URL">
                          <span class="material-symbols-outlined text-[12px]">content_copy</span>
                          <span>CDN</span>
                        </button>
                      </div>
                    </div>

                    <div class="flex items-center gap-1.5 pt-1">
                      <select data-move-media="${escapeHtml(m.id)}" class="flex-1 min-w-0 rounded-lg border-slate-200 dark:border-white/15 dark:bg-wasabi-dark-surface text-[11px] py-1">
                        ${albums.map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === m.albumId ? 'selected' : ''}>${escapeHtml(a.name)}</option>`).join('')}
                      </select>
                      <button type="button" data-del-media="${escapeHtml(m.id)}" class="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 text-[11px] font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    // Live update quota & card sizes after background size probe without losing UI state
    function refreshQuotaAndSizeBadges() {
      const liveStats = media.getMediaStats(siteData);
      const usedEl = document.getElementById('gallery-quota-used');
      const pctEl = document.getElementById('gallery-quota-pct');
      const remEl = document.getElementById('gallery-quota-rem');
      const barEl = document.getElementById('gallery-quota-bar');
      const pendEl = document.getElementById('gallery-quota-pending');
      if (usedEl) usedEl.textContent = formatBytes(liveStats.totalBytes);
      if (pctEl) pctEl.textContent = `(${liveStats.percent.toFixed(1)}%)`;
      if (remEl) remEl.textContent = `Còn lại: ${formatBytes(liveStats.remainingBytes)}`;
      if (barEl) {
        barEl.style.width = `${liveStats.percent.toFixed(1)}%`;
        barEl.classList.remove('bg-wasabi-primary', 'bg-amber-500', 'bg-red-500');
        barEl.classList.add(
          liveStats.percent >= 90 ? 'bg-red-500' : liveStats.percent >= 75 ? 'bg-amber-500' : 'bg-wasabi-primary'
        );
      }
      if (pendEl) {
        pendEl.textContent = `Đang đo size ${liveStats.pendingCount} ảnh...`;
        pendEl.classList.toggle('hidden', !liveStats.pendingCount);
      }
      allItems.forEach((m) => {
        const badge = root.querySelector(`[data-media-size-badge="${CSS.escape(m.id)}"]`);
        if (badge) {
          badge.textContent = Number(m.bytes) > 0 ? formatBytes(m.bytes) : '—';
        }
      });
      const selSizeEl = document.getElementById('gallery-selected-size');
      if (selSizeEl) {
        const selBytes = allItems
          .filter((m) => selectedMediaIds.has(m.id))
          .reduce((s, m) => s + (Number(m.bytes) || 0), 0);
        selSizeEl.textContent = formatBytes(selBytes);
      }
    }

    if (stats.pendingCount > 0) {
      media.probeMissingMediaSizes(siteData, refreshQuotaAndSizeBadges);
    }

    // Create Album Modal
    document.getElementById('create-album-btn').onclick = () => {
      const modal = openCrudModal(`
        <div class="w-full max-w-md rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Tạo album ảnh mới</h3>
            <button type="button" data-close-crud-modal class="w-8 h-8 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined text-base">close</span></button>
          </div>
          <form id="create-album-form" class="space-y-4">
            <div>
              <label class="text-xs font-bold block mb-1">Tên album *</label>
              <input name="albumName" required placeholder="VD: Hibiki Birthday, Tiệc cuối năm..." class="w-full rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-sm" />
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">Tạo album</button>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;
      modal.querySelector('#create-album-form').onsubmit = async (ev) => {
        ev.preventDefault();
        const name = (ev.target.elements.albumName?.value || '').trim();
        if (!name) return;
        const slug =
          name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `album-${Date.now()}`;
        if (!siteData.mediaAlbums.some((a) => a.id === slug)) {
          siteData.mediaAlbums.push({ id: slug, name, system: false });
          await persist(siteData);
        }
        closeCrudModal();
        renderCurrentTab();
      };
    };

    // Multi-file Upload with 50 MB quota check
    document.getElementById('gallery-upload-input').onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const selectedAlb = document.getElementById('gallery-upload-album')?.value || '';
      let uploaded = 0;
      try {
        for (let i = 0; i < files.length; i += 1) {
          showToast(`Đang tải ảnh ${i + 1}/${files.length} lên CDN...`);
          await media.uploadAndRegister(siteData, files[i], selectedAlb);
          uploaded += 1;
        }
        await persist(siteData);
        renderCurrentTab();
      } catch (err) {
        if (uploaded > 0) await persist(siteData);
        showToast(err?.message || 'Lỗi tải ảnh lên CDN', true);
        renderCurrentTab();
      } finally {
        e.target.value = '';
      }
    };

    // Album filters
    root.querySelectorAll('[data-filter-album]').forEach((btn) => {
      btn.onclick = () => {
        activeGalleryAlbum = btn.getAttribute('data-filter-album') || 'all';
        renderCurrentTab();
      };
    });

    root.querySelectorAll('[data-del-album]').forEach((btn) => {
      btn.onclick = () => {
        const albId = btn.getAttribute('data-del-album');
        const alb = albums.find((a) => a.id === albId);
        openConfirmModal({
          title: `Xóa album "${alb?.name || albId}"?`,
          message: 'Ảnh trong album này sẽ được chuyển về album Default (Mặc định) chứ không bị xóa.',
          confirmText: 'Xóa album',
          onConfirm: async () => {
            siteData.mediaStore.forEach((m) => {
              if (m.albumId === albId) m.albumId = 'default';
            });
            siteData.mediaAlbums = siteData.mediaAlbums.filter((a) => a.id !== albId);
            if (activeGalleryAlbum === albId) activeGalleryAlbum = 'all';
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };
    });

    // Multi-Select: Select All visible
    const selectAllChk = document.getElementById('gallery-select-all');
    if (selectAllChk) {
      selectAllChk.onchange = () => {
        if (selectAllChk.checked) {
          visibleIds.forEach((id) => selectedMediaIds.add(id));
        } else {
          visibleIds.forEach((id) => selectedMediaIds.delete(id));
        }
        renderCurrentTab();
      };
    }

    // Multi-Select: Toggle card (supports Shift+Click range select)
    root.querySelectorAll('[data-toggle-select-media]').forEach((el) => {
      el.onclick = (ev) => {
        const id = el.getAttribute('data-toggle-select-media');
        if (!id) return;
        if (ev.shiftKey && lastClickedMediaId && visibleIds.includes(lastClickedMediaId)) {
          const from = visibleIds.indexOf(lastClickedMediaId);
          const to = visibleIds.indexOf(id);
          const [start, end] = from < to ? [from, to] : [to, from];
          const shouldSelect = !selectedMediaIds.has(id);
          for (let i = start; i <= end; i += 1) {
            if (shouldSelect) selectedMediaIds.add(visibleIds[i]);
            else selectedMediaIds.delete(visibleIds[i]);
          }
        } else if (selectedMediaIds.has(id)) {
          selectedMediaIds.delete(id);
        } else {
          selectedMediaIds.add(id);
        }
        lastClickedMediaId = id;
        renderCurrentTab();
      };
    });

    // Bulk Actions
    const bulkMoveBtn = document.getElementById('gallery-bulk-move');
    if (bulkMoveBtn) {
      bulkMoveBtn.onclick = async () => {
        const targetAlb = document.getElementById('gallery-bulk-album')?.value || 'default';
        const count = selectedMediaIds.size;
        if (!count) return;
        siteData.mediaStore.forEach((m) => {
          if (selectedMediaIds.has(m.id)) m.albumId = targetAlb;
        });
        selectedMediaIds.clear();
        await persist(siteData);
        const albObj = albums.find((a) => a.id === targetAlb);
        showToast(`Đã chuyển ${count} ảnh sang "${albObj?.name || targetAlb}"`);
        renderCurrentTab();
      };
    }

    const bulkCopyBtn = document.getElementById('gallery-bulk-copy-cdn');
    if (bulkCopyBtn) {
      bulkCopyBtn.onclick = async () => {
        const urls = allItems.filter((m) => selectedMediaIds.has(m.id)).map((m) => m.url);
        if (!urls.length) return;
        try {
          await navigator.clipboard.writeText(urls.join('\n'));
          showToast(`Đã sao chép ${urls.length} link CDN!`);
        } catch (_) {
          showToast('Không thể sao chép vào clipboard', true);
        }
      };
    }

    const bulkDeleteBtn = document.getElementById('gallery-bulk-delete');
    if (bulkDeleteBtn) {
      bulkDeleteBtn.onclick = () => {
        const count = selectedMediaIds.size;
        if (!count) return;
        openConfirmModal({
          title: `Xóa ${count} ảnh đã chọn?`,
          message: `Giải phóng ${formatBytes(selectedBytes)} trong hạn mức tổng 50 MB của Kho ảnh.`,
          confirmText: `Xóa ${count} ảnh`,
          onConfirm: async () => {
            siteData.mediaStore = siteData.mediaStore.filter((m) => !selectedMediaIds.has(m.id));
            selectedMediaIds.clear();
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };
    }

    const clearSelBtn = document.getElementById('gallery-clear-select');
    if (clearSelBtn) {
      clearSelBtn.onclick = () => {
        selectedMediaIds.clear();
        renderCurrentTab();
      };
    }

    // Copy single CDN URL
    root.querySelectorAll('[data-copy-cdn]').forEach((btn) => {
      btn.onclick = async (ev) => {
        ev.stopPropagation();
        const url = btn.getAttribute('data-copy-cdn') || '';
        if (!url) return;
        try {
          await navigator.clipboard.writeText(url);
          showToast('Đã sao chép link CDN!');
        } catch (_) {
          showToast('Không thể sao chép link CDN', true);
        }
      };
    });

    root.querySelectorAll('[data-move-media]').forEach((sel) => {
      sel.onchange = async () => {
        const id = sel.getAttribute('data-move-media');
        const found = siteData.mediaStore.find((m) => m.id === id);
        if (found) {
          found.albumId = sel.value || 'default';
          await persist(siteData);
          renderCurrentTab();
        }
      };
    });

    root.querySelectorAll('[data-del-media]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-del-media');
        const found = siteData.mediaStore.find((m) => m.id === id);
        openConfirmModal({
          title: `Xóa ảnh "${found?.title || 'Photo'}"?`,
          message: 'Ảnh sẽ được gỡ khỏi Kho ảnh và giải phóng dung lượng trong hạn mức 50 MB.',
          confirmText: 'Xóa ảnh',
          onConfirm: async () => {
            siteData.mediaStore = siteData.mediaStore.filter((m) => m.id !== id);
            selectedMediaIds.delete(id);
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };
    });
  }

  /* ========================================================================
     TAB 3: NEWS & EVENTS MODAL CRUD (#news)
     ======================================================================== */
  function renderNewsPanel(root) {
    const { escapeHtml, persist, showToast } = window.WasabiAdminUtils;
    const media = window.WasabiMediaHelper;
    media.ensureMediaState(siteData);

    const venues = siteData.venues || [];
    const news = Array.isArray(siteData.news) ? siteData.news : [];

    const q = newsSearchQuery.trim().toLowerCase();
    const filteredNews = news.filter((n) => {
      const matchVenue = newsFilterVenue === 'all' || n.venueId === newsFilterVenue;
      const matchQuery =
        !q ||
        String(n.titleVi || '').toLowerCase().includes(q) ||
        String(n.bodyVi || '').toLowerCase().includes(q) ||
        String(n.date || '').toLowerCase().includes(q);
      return matchVenue && matchQuery;
    });

    function getItemPhotos(item) {
      if (!item) return [];
      const list = [];
      const seen = new Set();
      const pushEntry = (raw) => {
        if (!raw) return;
        const url = typeof raw === 'string' ? raw.trim() : String(raw.url || '').trim();
        const caption = typeof raw === 'string' ? '' : String(raw.caption || '').trim();
        if (!url || seen.has(url)) return;
        seen.add(url);
        list.push({ url, caption });
      };
      if (Array.isArray(item.photos)) {
        item.photos.forEach(pushEntry);
      }
      const single = String(item.photo || '').trim();
      if (single && !seen.has(single)) {
        seen.add(single);
        list.unshift({ url: single, caption: '' });
      }
      return list;
    }

    function openNewsDetailModal(newsId) {
      const item = news.find((n) => n.id === newsId);
      if (!item) return;
      const vObj = venues.find((v) => v.id === item.venueId);
      const vName = vObj ? vObj.nameVi : 'Tất cả cửa hàng';
      const photos = getItemPhotos(item);
      let slideIdx = 0;

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between gap-3 mb-4">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-mono font-bold text-wasabi-primary bg-wasabi-cream dark:bg-wasabi-dark-surface px-3 py-1 rounded-full">${escapeHtml(item.date)}</span>
              <span class="px-2.5 py-1 rounded-full bg-wasabi-primary/10 text-wasabi-primary text-[10px] font-extrabold uppercase">${escapeHtml(item.type || 'news')}</span>
              <span class="px-2.5 py-1 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs font-bold text-slate-600 dark:text-wasabi-dark-muted">${escapeHtml(vName)}</span>
            </div>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>

          ${
            photos.length
              ? `
            <div class="mb-5">
              <div class="relative rounded-2xl overflow-hidden aspect-[16/10] bg-wasabi-ink">
                <img id="adm-slide-img" src="${escapeHtml(photos[0].url)}" alt="" class="w-full h-full object-cover" />
                ${
                  photos.length > 1
                    ? `
                  <button id="adm-slide-prev" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_left</span></button>
                  <button id="adm-slide-next" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_right</span></button>
                  <span id="adm-slide-counter" class="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-mono font-bold">1 / ${photos.length}</span>
                `
                    : ''
                }
              </div>
              <p id="adm-slide-caption" class="${photos[0].caption ? '' : 'hidden '}mt-2.5 px-3.5 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs sm:text-sm text-wasabi-ink dark:text-wasabi-dark-text italic border border-black/5 dark:border-white/5">${escapeHtml(photos[0].caption || '')}</p>
              ${
                photos.length > 1
                  ? `<div id="adm-slide-thumbs" class="flex items-center gap-2 mt-2.5 overflow-x-auto pb-1"></div>`
                  : ''
              }
            </div>
          `
              : ''
          }

          <h3 class="text-xl font-extrabold text-wasabi-navy dark:text-white mb-3">${escapeHtml(item.titleVi)}</h3>
          <p class="text-sm text-slate-600 dark:text-wasabi-dark-muted leading-relaxed whitespace-pre-line mb-6">${escapeHtml(item.bodyVi || '')}</p>

          <div class="flex items-center justify-end gap-2 pt-4 border-t border-black/10 dark:border-white/10">
            <button id="adm-detail-edit" type="button" class="px-4 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold">Chỉnh sửa</button>
            <button type="button" data-close-crud-modal class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">Đóng</button>
          </div>
        </div>
      `);
      if (!modal) return;

      function syncSlide() {
        const img = modal.querySelector('#adm-slide-img');
        const counter = modal.querySelector('#adm-slide-counter');
        const capEl = modal.querySelector('#adm-slide-caption');
        const thumbs = modal.querySelector('#adm-slide-thumbs');
        const cur = photos[slideIdx];
        if (img) img.src = cur.url;
        if (counter) counter.textContent = `${slideIdx + 1} / ${photos.length}`;
        if (capEl) {
          if (cur.caption) {
            capEl.textContent = cur.caption;
            capEl.classList.remove('hidden');
          } else {
            capEl.textContent = '';
            capEl.classList.add('hidden');
          }
        }
        if (thumbs) {
          thumbs.innerHTML = photos
            .map(
              (entry, idx) => `
              <button type="button" data-adm-thumb="${idx}" title="${escapeHtml(entry.caption || '')}" class="shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 ${idx === slideIdx ? 'border-wasabi-primary' : 'border-transparent opacity-60 hover:opacity-100'}">
                <img src="${escapeHtml(entry.url)}" alt="" class="w-full h-full object-cover" />
              </button>
            `
            )
            .join('');
          thumbs.querySelectorAll('[data-adm-thumb]').forEach((b) => {
            b.onclick = () => {
              slideIdx = Number(b.getAttribute('data-adm-thumb'));
              syncSlide();
            };
          });
        }
      }

      if (photos.length > 1) {
        syncSlide();
        modal.querySelector('#adm-slide-prev').onclick = () => {
          slideIdx = (slideIdx - 1 + photos.length) % photos.length;
          syncSlide();
        };
        modal.querySelector('#adm-slide-next').onclick = () => {
          slideIdx = (slideIdx + 1) % photos.length;
          syncSlide();
        };
      }

      modal.querySelector('#adm-detail-edit').onclick = () => openNewsCrudModal(item.id);
    }

    function openNewsCrudModal(newsId = '') {
      const editItem = newsId ? news.find((n) => n.id === newsId) : null;
      const editDateIso = editItem
        ? editItem.dateIso || formatDisplayToIso(editItem.date) || todayIso()
        : todayIso();
      let draftPhotos = getItemPhotos(editItem);

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">
              ${editItem ? 'Sửa Sự kiện / Thông báo' : '+ Tạo Sự kiện / Thông báo mới'}
            </h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form id="modal-event-form" class="space-y-4">
            <label class="block text-xs font-bold">Tiêu đề (VN)*
              <input name="titleVi" required value="${escapeHtml(editItem?.titleVi || '')}" placeholder="VD: Đêm Jazz & Vang Pháp tại Echo..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
            </label>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label class="text-xs font-bold">Cửa hàng
                <select name="venueId" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">
                  <option value="all" ${(editItem?.venueId || 'all') === 'all' ? 'selected' : ''}>Tất cả cửa hàng</option>
                  ${venues.map((v) => `<option value="${escapeHtml(v.id)}" ${editItem?.venueId === v.id ? 'selected' : ''}>${escapeHtml(v.nameVi)}</option>`).join('')}
                </select>
              </label>
              <label class="text-xs font-bold">Loại
                <select name="type" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">
                  <option value="event" ${(editItem?.type || 'event') === 'event' ? 'selected' : ''}>Event (Sự kiện)</option>
                  <option value="news" ${editItem?.type === 'news' ? 'selected' : ''}>News (Thông báo)</option>
                </select>
              </label>
              <label class="text-xs font-bold">Ngày diễn ra
                <input name="dateIso" type="date" value="${escapeHtml(editDateIso)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
              </label>
            </div>

            <label class="block text-xs font-bold">Nội dung chi tiết (VN)*
              <textarea name="bodyVi" required rows="4" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(editItem?.bodyVi || '')}</textarea>
            </label>

            <!-- Multi-Photo Slides Manager -->
            <div class="text-xs font-bold space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span>Album ảnh sự kiện (hỗ trợ nhiều ảnh chạy slides)</span>
                <div class="flex items-center gap-1.5">
                  <button id="modal-event-pick" type="button" class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary">+ Chọn từ kho</button>
                  <label class="px-3 py-1.5 rounded-lg bg-wasabi-primary text-white cursor-pointer">
                    + Up nhiều ảnh
                    <input id="modal-event-upload" type="file" accept="image/*" multiple class="hidden" />
                  </label>
                </div>
              </div>
              <div class="flex items-center gap-1.5">
                <input id="modal-event-url-input" type="url" placeholder="Hoặc dán URL ảnh rồi bấm Thêm..." class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
                <button id="modal-event-add-url" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Thêm URL</button>
              </div>
              <div id="modal-event-photos-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">
                ${editItem ? 'Cập nhật Timeline' : 'Đăng lên Timeline'}
              </button>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      function renderDraftPhotos() {
        const grid = modal.querySelector('#modal-event-photos-grid');
        if (!grid) return;
        if (!draftPhotos.length) {
          grid.innerHTML = '<p class="col-span-full text-[11px] font-normal text-slate-500 py-2">Chưa có ảnh nào. Bạn có thể thêm nhiều ảnh kèm bình luận riêng cho từng ảnh.</p>';
          return;
        }
        grid.innerHTML = draftPhotos
          .map(
            (entry, idx) => `
            <div class="rounded-xl overflow-hidden bg-wasabi-cream/50 dark:bg-wasabi-dark-surface border ${idx === 0 ? 'border-wasabi-primary ring-2 ring-wasabi-primary/30' : 'border-black/10 dark:border-white/10'} flex flex-col">
              <div class="relative aspect-[16/10] bg-wasabi-ink">
                <img src="${escapeHtml(entry.url)}" alt="" class="w-full h-full object-cover" />
                ${idx === 0 ? '<span class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-wasabi-primary text-white text-[10px] font-extrabold">Ảnh bìa</span>' : `<button type="button" data-cover-dphoto="${idx}" class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-bold hover:bg-wasabi-primary">Đặt bìa</button>`}
                <button type="button" data-del-dphoto="${idx}" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">×</button>
              </div>
              <div class="p-2">
                <input
                  type="text"
                  data-caption-dphoto="${idx}"
                  value="${escapeHtml(entry.caption || '')}"
                  placeholder="Bình luận cho ảnh #${idx + 1}..."
                  class="w-full rounded-lg border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-card text-xs font-normal py-1.5 px-2.5"
                />
              </div>
            </div>
          `
          )
          .join('');
        grid.querySelectorAll('[data-caption-dphoto]').forEach((inp) => {
          inp.oninput = () => {
            const idx = Number(inp.getAttribute('data-caption-dphoto'));
            if (draftPhotos[idx]) draftPhotos[idx].caption = inp.value;
          };
        });
        grid.querySelectorAll('[data-del-dphoto]').forEach((b) => {
          b.onclick = () => {
            draftPhotos.splice(Number(b.getAttribute('data-del-dphoto')), 1);
            renderDraftPhotos();
          };
        });
        grid.querySelectorAll('[data-cover-dphoto]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.getAttribute('data-cover-dphoto'));
            const [picked] = draftPhotos.splice(idx, 1);
            if (picked) draftPhotos.unshift(picked);
            renderDraftPhotos();
          };
        });
      }
      renderDraftPhotos();

      modal.querySelector('#modal-event-add-url').onclick = () => {
        const inp = modal.querySelector('#modal-event-url-input');
        const val = String(inp?.value || '').trim();
        if (!val) return;
        if (!draftPhotos.some((p) => p.url === val)) draftPhotos.push({ url: val, caption: '' });
        inp.value = '';
        renderDraftPhotos();
      };

      modal.querySelector('#modal-event-pick').onclick = () => {
        const selectedVenue = modal.querySelector('select[name="venueId"]')?.value || '';
        media.openPicker(siteData, {
          defaultAlbum: selectedVenue && selectedVenue !== 'all' ? selectedVenue : 'all',
          multiple: true,
          onSelectMultiple: (urls) => {
            urls.forEach((url) => {
              if (url && !draftPhotos.some((p) => p.url === url)) {
                draftPhotos.push({ url, caption: '' });
              }
            });
            renderDraftPhotos();
          },
          onSelect: (url) => {
            if (url && !draftPhotos.some((p) => p.url === url)) {
              draftPhotos.push({ url, caption: '' });
              renderDraftPhotos();
            }
          }
        });
      };

      modal.querySelector('#modal-event-upload').onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          showToast(`Đang tải ${files.length} ảnh sự kiện lên Cloudinary...`);
          const selectedVenue = modal.querySelector('select[name="venueId"]')?.value || '';
          const targetAlb = selectedVenue && selectedVenue !== 'all' ? selectedVenue : 'default';
          for (const f of files) {
            const entry = await media.uploadAndRegister(siteData, f, targetAlb);
            if (!draftPhotos.some((p) => p.url === entry.url)) {
              draftPhotos.push({ url: entry.url, caption: '' });
            }
          }
          renderDraftPhotos();
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };

      modal.querySelector('#modal-event-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const titleVi = String(fd.get('titleVi') || '').trim();
        const bodyVi = String(fd.get('bodyVi') || '').trim();
        const dateIso = String(fd.get('dateIso') || todayIso());
        const normalizedPhotos = draftPhotos.map((p) => ({
          url: String(p.url || '').trim(),
          caption: String(p.caption || '').trim()
        })).filter((p) => p.url);
        const payload = {
          date: formatIsoToDisplay(dateIso),
          dateIso,
          type: String(fd.get('type') || 'event'),
          venueId: String(fd.get('venueId') || 'all'),
          photo: normalizedPhotos[0]?.url || '',
          photos: normalizedPhotos,
          titleVi,
          bodyVi
        };

        if (editItem) {
          Object.assign(editItem, {
            ...payload,
            titleEn: editItem.titleEn === editItem.titleVi ? titleVi : editItem.titleEn || titleVi,
            titleJa: editItem.titleJa === editItem.titleVi ? titleVi : editItem.titleJa || titleVi,
            bodyEn: editItem.bodyEn === editItem.bodyVi ? bodyVi : editItem.bodyEn || bodyVi,
            bodyJa: editItem.bodyJa === editItem.bodyVi ? bodyVi : editItem.bodyJa || bodyVi
          });
        } else {
          siteData.news.unshift({
            id: `news-${Date.now()}`,
            ...payload,
            titleEn: titleVi,
            titleJa: titleVi,
            bodyEn: bodyVi,
            bodyJa: bodyVi
          });
        }
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    root.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Quản lý Thông báo &amp; Sự kiện (${news.length})</h2>
            <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted">Bấm vào từng sự kiện để xem chi tiết &amp; chạy slides ảnh.</p>
          </div>
          <button id="open-add-news-modal" type="button" class="px-4 py-2.5 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">+ Tạo Event / Thông báo</button>
        </div>

        <!-- Read / Filter Bar (freezes below admin navbar on scroll) -->
        <div id="admin-news-sticky-bar" data-sticky-tabs class="wasabi-sticky-tabs wasabi-admin-sticky-tabs -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            ${[{ id: 'all', label: 'Tất cả' }, ...venues.map((v) => ({ id: v.id, label: v.nameVi }))]
              .map((opt) => {
                const act = opt.id === newsFilterVenue;
                const cls = act
                  ? 'bg-wasabi-primary text-white'
                  : 'bg-white dark:bg-wasabi-dark-card text-wasabi-navy dark:text-wasabi-dark-text border border-black/10 dark:border-white/10';
                return `<button type="button" data-admin-news-filter="${escapeHtml(opt.id)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${cls}">${escapeHtml(opt.label)}</button>`;
              })
              .join('')}
          </div>
          <input
            id="admin-news-search"
            type="search"
            value="${escapeHtml(newsSearchQuery)}"
            placeholder="Tìm theo tiêu đề, ngày..."
            class="w-full sm:w-64 rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-card text-xs"
          />
        </div>

        <!-- Existing Timeline List -->
        <div class="space-y-3">
          ${
            filteredNews.length
              ? filteredNews
                  .map((n) => {
                    const vObj = venues.find((v) => v.id === n.venueId);
                    const vName = vObj ? vObj.nameVi : 'Tất cả cửa hàng';
                    const itemPhotos = getItemPhotos(n);
                    const cover = itemPhotos[0]?.url || '';
                    return `
                      <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-4 shadow-soft border border-black/5 dark:border-white/10 hover:border-wasabi-primary/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <button type="button" data-view-news="${escapeHtml(n.id)}" class="flex items-start gap-3 min-w-0 flex-1 text-left group">
                          ${cover ? `<img src="${escapeHtml(cover)}" alt="" class="w-20 h-14 rounded-xl object-cover shrink-0" />` : ''}
                          <div class="min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                              <span class="text-xs font-mono font-bold text-wasabi-primary">${escapeHtml(n.date)}</span>
                              <span class="px-2 py-0.5 rounded-full bg-wasabi-primary/10 text-wasabi-primary text-[10px] font-extrabold uppercase">${escapeHtml(n.type || 'news')}</span>
                              <span class="px-2 py-0.5 rounded-full bg-wasabi-cream dark:bg-wasabi-dark-surface text-[11px] font-bold text-slate-600 dark:text-wasabi-dark-muted">${escapeHtml(vName)}</span>
                              ${itemPhotos.length > 1 ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">${itemPhotos.length} ảnh</span>` : ''}
                            </div>
                            <h3 class="text-sm font-bold text-wasabi-navy dark:text-white group-hover:text-wasabi-primary mt-1">${escapeHtml(n.titleVi)}</h3>
                            <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted line-clamp-1 mt-0.5">${escapeHtml(n.bodyVi || '')}</p>
                          </div>
                        </button>
                        <div class="flex items-center gap-2 shrink-0">
                          <button type="button" data-edit-news="${escapeHtml(n.id)}" class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold hover:bg-wasabi-primary hover:text-white transition-colors">Sửa</button>
                          <button type="button" data-del-news="${escapeHtml(n.id)}" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
              : `<p class="text-center text-sm text-slate-500 py-8">Không có thông báo hoặc sự kiện phù hợp.</p>`
          }
        </div>
      </div>
    `;

    document.getElementById('open-add-news-modal').onclick = () => openNewsCrudModal('');

    root.querySelectorAll('[data-view-news]').forEach((btn) => {
      btn.onclick = () => openNewsDetailModal(btn.getAttribute('data-view-news') || '');
    });

    root.querySelectorAll('[data-admin-news-filter]').forEach((btn) => {
      btn.onclick = () => {
        newsFilterVenue = btn.getAttribute('data-admin-news-filter') || 'all';
        renderCurrentTab();
      };
    });

    const searchInp = document.getElementById('admin-news-search');
    if (searchInp) {
      searchInp.oninput = () => {
        newsSearchQuery = searchInp.value;
        renderCurrentTab();
        const nextInp = document.getElementById('admin-news-search');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      };
    }

    root.querySelectorAll('[data-edit-news]').forEach((btn) => {
      btn.onclick = () => openNewsCrudModal(btn.getAttribute('data-edit-news') || '');
    });

    root.querySelectorAll('[data-del-news]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-del-news');
        const item = siteData.news.find((n) => n.id === id);
        openConfirmModal({
          title: 'Xóa thông báo / sự kiện?',
          message: item ? `Bạn chắc chắn muốn xóa "${item.titleVi}" khỏi Timeline?` : 'Xóa mục này khỏi Timeline?',
          confirmLabel: 'Xóa',
          onConfirm: async () => {
            siteData.news = siteData.news.filter((n) => n.id !== id);
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };
    });
  }

  /* ========================================================================
     TAB 1: GENERAL INFO & HERO SLIDES (Modal CRUD) (#info)
     ======================================================================== */
  function renderInfoPanel(root) {
    const { escapeHtml, persist, showToast } = window.WasabiAdminUtils;
    const media = window.WasabiMediaHelper;
    media.ensureMediaState(siteData);
    const info = siteData.info || {};

    // Normalize heroPhotos[] (backward-compatible with legacy single `info.heroPhoto`)
    info.heroPhotos = normalizePhotoList(
      Array.isArray(info.heroPhotos) && info.heroPhotos.length
        ? info.heroPhotos
        : info.heroPhoto
          ? [info.heroPhoto]
          : []
    );
    if (info.heroPhotos[0]?.url) info.heroPhoto = info.heroPhotos[0].url;

    let previewIdx = 0;
    const langCap = activeInfoLang.charAt(0).toUpperCase() + activeInfoLang.slice(1);
    const infoField = (base) => info[`${base}${langCap}`] || info[`${base}Vi`] || '';
    const langLabels = { vi: 'Tiếng Việt (VN)', en: 'English (EN)', ja: '日本語 (JP)' };

    root.innerHTML = `
      <div class="space-y-6">
        <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Thông tin chung &amp; Ảnh Hero (Slides)</h2>

        <!-- 1. Read-Only Summary Card (3 Languages Preview) + Edit Content Modal -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-wasabi-primary">Nội dung đầu trang &amp; Liên hệ chung</h3>
              <p class="text-xs text-slate-500">Hỗ trợ đầy đủ 3 ngôn ngữ <strong>VN · EN · JP</strong> — đồng bộ Header, Hero và Footer.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex items-center gap-0.5 bg-wasabi-cream dark:bg-wasabi-dark-surface rounded-xl p-1 border border-black/10 dark:border-white/10">
                ${['vi', 'en', 'ja']
                  .map(
                    (code) =>
                      `<button type="button" data-info-lang="${code}" class="px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                        code === activeInfoLang
                          ? 'bg-wasabi-primary text-white'
                          : 'text-slate-600 dark:text-wasabi-dark-muted hover:text-wasabi-primary'
                      }">${code === 'ja' ? 'JP' : code.toUpperCase()}</button>`
                  )
                  .join('')}
              </div>
              <button id="open-edit-info-modal" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Chỉnh sửa nội dung</button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3.5">
              <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Hotline chung</span>
              <p class="font-extrabold text-wasabi-primary dark:text-emerald-300 mt-0.5">${escapeHtml(info.phone || 'Chưa đặt')}</p>
            </div>
            <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3.5">
              <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Khu vực hiển thị (${activeInfoLang === 'ja' ? 'JP' : activeInfoLang.toUpperCase()})</span>
              <p class="font-bold text-wasabi-navy dark:text-white mt-0.5 truncate">${escapeHtml(infoField('areaAddress'))}</p>
            </div>
            <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3.5">
              <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Zalo URL</span>
              <p class="text-xs font-semibold text-wasabi-primary truncate mt-1">${escapeHtml(info.zaloUrl || 'Chưa đặt')}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3.5 space-y-2.5">
              <div>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 block mb-1">Tiêu đề Hero — ${langLabels[activeInfoLang]}</span>
                <p class="font-bold text-wasabi-navy dark:text-white whitespace-pre-line leading-snug">${escapeHtml(infoField('heroHeadline'))}</p>
              </div>
              <div>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Tóm tắt giờ mở cửa</span>
                <p class="text-xs text-slate-600 dark:text-wasabi-dark-text mt-0.5">${escapeHtml(infoField('hoursSummary'))}</p>
              </div>
            </div>
            <div class="rounded-xl bg-wasabi-cream/60 dark:bg-wasabi-dark-surface p-3.5 space-y-2.5">
              <div>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Thanh thông báo trên cùng</span>
                <p class="text-xs text-slate-600 dark:text-wasabi-dark-text mt-0.5">${escapeHtml(infoField('notice'))}</p>
              </div>
              <div>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Khẩu hiệu Footer</span>
                <p class="text-xs text-slate-600 dark:text-wasabi-dark-text mt-0.5">${escapeHtml(infoField('tagline'))}</p>
              </div>
              <div>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 block">Ghi chú đặt bàn liên kết</span>
                <p class="text-xs text-slate-600 dark:text-wasabi-dark-text mt-0.5">${escapeHtml(infoField('legalNote'))}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Hero Multi-Photo Slider Manager (Modal CRUD) -->
        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Album ảnh Hero chạy Slides (${info.heroPhotos.length} ảnh)</h3>
              <p class="text-xs text-slate-500">Tải nhiều ảnh để khung Hero trang chủ tự chạy slides. Bấm từng ảnh để sửa bình luận, đổi thứ tự hoặc xóa.</p>
            </div>
            <button id="open-add-hero-photo-modal" type="button" class="px-4 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">+ Thêm ảnh Hero</button>
          </div>

          ${
            info.heroPhotos.length
              ? `
            <!-- Live Slide Preview -->
            <div class="relative rounded-2xl overflow-hidden aspect-[16/7.5] bg-wasabi-ink border border-black/10">
              <img id="adm-hero-slide-img" src="${escapeHtml(info.heroPhotos[0].url)}" alt="Hero preview" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent pointer-events-none"></div>
              <div class="absolute inset-y-0 left-0 flex flex-col justify-center px-6 sm:px-10 max-w-lg pointer-events-none">
                <p class="text-lg sm:text-2xl font-extrabold text-white leading-[1.48] whitespace-pre-line drop-shadow">${escapeHtml(info.heroHeadlineVi || '')}</p>
                <p id="adm-hero-slide-cap" class="${info.heroPhotos[0].caption ? '' : 'hidden '}mt-2 text-xs text-white/90 bg-black/45 px-3 py-1 rounded-full w-fit">${escapeHtml(info.heroPhotos[0].caption || '')}</p>
              </div>
              ${
                info.heroPhotos.length > 1
                  ? `
                <button id="adm-hero-prev" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_left</span></button>
                <button id="adm-hero-next" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-wasabi-primary flex items-center justify-center"><span class="material-symbols-outlined">chevron_right</span></button>
                <span id="adm-hero-counter" class="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-mono font-bold">1 / ${info.heroPhotos.length}</span>
              `
                  : ''
              }
            </div>

            <!-- Hero Photo Cards Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              ${info.heroPhotos
                .map(
                  (p, pIdx) => `
                <button type="button" data-open-hphoto="${pIdx}" class="group text-left rounded-xl overflow-hidden border ${pIdx === 0 ? 'border-wasabi-primary ring-2 ring-wasabi-primary/30' : 'border-black/10 dark:border-white/10'} bg-wasabi-cream/40 dark:bg-wasabi-dark-surface hover:border-wasabi-primary transition-colors">
                  <div class="relative aspect-[16/10] bg-wasabi-ink overflow-hidden">
                    <img src="${escapeHtml(p.url)}" alt="Hero #${pIdx + 1}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ${pIdx === 0 ? '<span class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-wasabi-primary text-white text-[10px] font-extrabold">Ảnh #1</span>' : ''}
                    <span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Sửa</span>
                  </div>
                  <p class="px-2.5 py-2 text-[11px] truncate ${p.caption ? 'text-slate-600 dark:text-wasabi-dark-text' : 'text-slate-400 italic'}">
                    ${p.caption ? escapeHtml(p.caption) : 'Chưa có chú thích'}
                  </p>
                </button>
              `
                )
                .join('')}
            </div>
          `
              : '<p class="text-xs text-slate-500 py-6 text-center">Chưa có ảnh Hero. Bấm <strong>+ Thêm ảnh Hero</strong> để thêm ảnh chạy slides.</p>'
          }
        </div>
      </div>
    `;

    // Wire live slide preview arrows
    if (info.heroPhotos.length > 1) {
      const syncPreview = () => {
        const cur = info.heroPhotos[previewIdx];
        const img = document.getElementById('adm-hero-slide-img');
        const cap = document.getElementById('adm-hero-slide-cap');
        const ctr = document.getElementById('adm-hero-counter');
        if (img) img.src = cur.url;
        if (ctr) ctr.textContent = `${previewIdx + 1} / ${info.heroPhotos.length}`;
        if (cap) {
          cap.textContent = cur.caption || '';
          cap.classList.toggle('hidden', !cur.caption);
        }
      };
      document.getElementById('adm-hero-prev').onclick = () => {
        previewIdx = (previewIdx - 1 + info.heroPhotos.length) % info.heroPhotos.length;
        syncPreview();
      };
      document.getElementById('adm-hero-next').onclick = () => {
        previewIdx = (previewIdx + 1) % info.heroPhotos.length;
        syncPreview();
      };
    }

    // Modal 1: Edit General Info & Hero Text (Full 3 Languages: VN / EN / JP)
    function openEditInfoModal() {
      let modalLang = activeInfoLang;
      const langTabs = [
        { code: 'vi', cap: 'Vi', label: 'Tiếng Việt (VN)' },
        { code: 'en', cap: 'En', label: 'English (EN)' },
        { code: 'ja', cap: 'Ja', label: '日本語 (JP)' }
      ];

      const modal = openCrudModal(`
        <div class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">Chỉnh sửa Thông tin chung (3 ngôn ngữ)</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <form id="modal-info-form" class="space-y-4">
            <!-- Shared Non-Language Contact Fields -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="text-xs font-bold">Hotline chung<input name="phone" value="${escapeHtml(info.phone || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Zalo URL<input name="zaloUrl" value="${escapeHtml(info.zaloUrl || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
              <label class="text-xs font-bold">Link Google Maps chung<input name="mapUrl" value="${escapeHtml(info.mapUrl || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            </div>

            <!-- 3-Language Tabs -->
            <div class="pt-2 border-t border-black/10 dark:border-white/10">
              <div class="flex flex-wrap items-center gap-2 mb-4">
                ${langTabs
                  .map(
                    (lt) =>
                      `<button type="button" data-modal-info-lang="${lt.code}" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                        lt.code === modalLang
                          ? 'bg-wasabi-primary text-white'
                          : 'bg-wasabi-cream dark:bg-wasabi-dark-surface text-slate-600 dark:text-wasabi-dark-muted'
                      }">${lt.label}</button>`
                  )
                  .join('')}
              </div>

              ${langTabs
                .map(
                  (lt) => `
                <div data-modal-info-pane="${lt.code}" class="${lt.code === modalLang ? '' : 'hidden '}space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label class="text-xs font-bold">Khu vực hiển thị (${lt.label})
                      <input name="areaAddress${lt.cap}" value="${escapeHtml(info[`areaAddress${lt.cap}`] || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                    </label>
                    <label class="text-xs font-bold">Thanh thông báo trên cùng (${lt.label})
                      <input name="notice${lt.cap}" value="${escapeHtml(info[`notice${lt.cap}`] || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                    </label>
                  </div>
                  <label class="block text-xs font-bold">Tiêu đề Hero — nhấn Enter để xuống dòng (${lt.label})
                    <textarea name="heroHeadline${lt.cap}" rows="3" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(info[`heroHeadline${lt.cap}`] || '')}</textarea>
                  </label>
                  <label class="block text-xs font-bold">Khẩu hiệu Footer (${lt.label})
                    <input name="tagline${lt.cap}" value="${escapeHtml(info[`tagline${lt.cap}`] || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                  </label>
                  <label class="block text-xs font-bold">Tóm tắt giờ mở cửa Footer (${lt.label})
                    <input name="hoursSummary${lt.cap}" value="${escapeHtml(info[`hoursSummary${lt.cap}`] || '')}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
                  </label>
                  <label class="block text-xs font-bold">Ghi chú đặt bàn liên kết Footer (${lt.label})
                    <textarea name="legalNote${lt.cap}" rows="2" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm">${escapeHtml(info[`legalNote${lt.cap}`] || '')}</textarea>
                  </label>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu cả 3 ngôn ngữ</button>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      modal.querySelectorAll('[data-modal-info-lang]').forEach((btn) => {
        btn.onclick = () => {
          modalLang = btn.getAttribute('data-modal-info-lang') || 'vi';
          modal.querySelectorAll('[data-modal-info-lang]').forEach((b) => {
            const act = b.getAttribute('data-modal-info-lang') === modalLang;
            b.className = `px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
              act
                ? 'bg-wasabi-primary text-white'
                : 'bg-wasabi-cream dark:bg-wasabi-dark-surface text-slate-600 dark:text-wasabi-dark-muted'
            }`;
          });
          modal.querySelectorAll('[data-modal-info-pane]').forEach((pane) => {
            pane.classList.toggle('hidden', pane.getAttribute('data-modal-info-pane') !== modalLang);
          });
        };
      });

      modal.querySelector('#modal-info-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const val = (k) => String(fd.get(k) || '').trim();
        Object.assign(siteData.info, {
          phone: val('phone'),
          zaloUrl: val('zaloUrl'),
          mapUrl: val('mapUrl'),
          areaAddressVi: val('areaAddressVi'),
          areaAddressEn: val('areaAddressEn') || val('areaAddressVi'),
          areaAddressJa: val('areaAddressJa') || val('areaAddressVi'),
          noticeVi: val('noticeVi'),
          noticeEn: val('noticeEn') || val('noticeVi'),
          noticeJa: val('noticeJa') || val('noticeVi'),
          heroHeadlineVi: val('heroHeadlineVi'),
          heroHeadlineEn: val('heroHeadlineEn') || val('heroHeadlineVi'),
          heroHeadlineJa: val('heroHeadlineJa') || val('heroHeadlineVi'),
          taglineVi: val('taglineVi'),
          taglineEn: val('taglineEn') || val('taglineVi'),
          taglineJa: val('taglineJa') || val('taglineVi'),
          hoursSummaryVi: val('hoursSummaryVi'),
          hoursSummaryEn: val('hoursSummaryEn') || val('hoursSummaryVi'),
          hoursSummaryJa: val('hoursSummaryJa') || val('hoursSummaryVi'),
          legalNoteVi: val('legalNoteVi'),
          legalNoteEn: val('legalNoteEn') || val('legalNoteVi'),
          legalNoteJa: val('legalNoteJa') || val('legalNoteVi')
        });
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    // Modal 2: Add Multiple Hero Photos
    function openAddHeroPhotosModal() {
      const drafts = [];
      const modal = openCrudModal(`
        <div class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">+ Thêm ảnh Hero chạy Slides</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <button id="hphoto-add-pick" type="button" class="px-3.5 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold">+ Chọn từ kho</button>
              <label class="px-3.5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold cursor-pointer">
                + Up nhiều ảnh từ máy
                <input id="hphoto-add-upload" type="file" accept="image/*" multiple class="hidden" />
              </label>
            </div>
            <div class="flex items-center gap-1.5">
              <input id="hphoto-add-url" type="url" placeholder="Hoặc dán URL ảnh rồi bấm Thêm..." class="flex-1 min-w-0 rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-xs" />
              <button id="hphoto-add-url-btn" type="button" class="shrink-0 px-3 py-2 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Thêm URL</button>
            </div>
            <div id="hphoto-add-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
            <div class="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
              <button id="hphoto-add-save" type="button" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90 disabled:opacity-40" disabled>Thêm vào Hero Slides</button>
            </div>
          </div>
        </div>
      `);
      if (!modal) return;

      const pushDraft = (url) => {
        const clean = String(url || '').trim();
        if (!clean) return;
        if (drafts.some((d) => d.url === clean) || info.heroPhotos.some((p) => p.url === clean)) return;
        drafts.push({ url: clean, caption: '' });
      };

      function renderDrafts() {
        const grid = modal.querySelector('#hphoto-add-grid');
        const saveBtn = modal.querySelector('#hphoto-add-save');
        if (saveBtn) {
          saveBtn.disabled = drafts.length === 0;
          saveBtn.textContent = drafts.length ? `Thêm ${drafts.length} ảnh vào Hero` : 'Thêm vào Hero Slides';
        }
        if (!grid) return;
        if (!drafts.length) {
          grid.innerHTML = '<p class="sm:col-span-2 text-xs text-slate-500 py-6 text-center">Chưa chọn ảnh nào. Bạn có thể chọn nhiều ảnh để chạy slides trên Hero.</p>';
          return;
        }
        grid.innerHTML = drafts
          .map(
            (d, idx) => `
            <div class="rounded-xl overflow-hidden bg-wasabi-cream/50 dark:bg-wasabi-dark-surface border border-black/10 dark:border-white/10">
              <div class="relative aspect-[16/10] bg-wasabi-ink">
                <img src="${escapeHtml(d.url)}" alt="" class="w-full h-full object-cover" />
                <button type="button" data-del-hdraft="${idx}" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">×</button>
              </div>
              <div class="p-2">
                <input type="text" data-cap-hdraft="${idx}" value="${escapeHtml(d.caption)}" placeholder="Chú thích cho ảnh #${idx + 1} (tùy chọn)..." class="w-full rounded-lg border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-card text-xs py-1.5 px-2.5" />
              </div>
            </div>
          `
          )
          .join('');
        grid.querySelectorAll('[data-cap-hdraft]').forEach((inp) => {
          inp.oninput = () => {
            const i = Number(inp.getAttribute('data-cap-hdraft'));
            if (drafts[i]) drafts[i].caption = inp.value;
          };
        });
        grid.querySelectorAll('[data-del-hdraft]').forEach((b) => {
          b.onclick = () => {
            drafts.splice(Number(b.getAttribute('data-del-hdraft')), 1);
            renderDrafts();
          };
        });
      }
      renderDrafts();

      modal.querySelector('#hphoto-add-pick').onclick = () => {
        media.openPicker(siteData, {
          defaultAlbum: 'default',
          multiple: true,
          onSelectMultiple: (urls) => {
            urls.forEach((u) => pushDraft(u));
            renderDrafts();
          },
          onSelect: (url) => {
            pushDraft(url);
            renderDrafts();
          }
        });
      };
      modal.querySelector('#hphoto-add-url-btn').onclick = () => {
        const inp = modal.querySelector('#hphoto-add-url');
        pushDraft(inp?.value);
        if (inp) inp.value = '';
        renderDrafts();
      };
      modal.querySelector('#hphoto-add-upload').onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          showToast(`Đang tải ${files.length} ảnh Hero lên Cloudinary...`);
          for (const f of files) {
            const entry = await media.uploadAndRegister(siteData, f, 'default');
            pushDraft(entry.url);
          }
          renderDrafts();
          await persist(siteData);
        } catch (err) {
          showToast(err?.message || 'Lỗi tải ảnh', true);
        } finally {
          e.target.value = '';
        }
      };
      modal.querySelector('#hphoto-add-save').onclick = async () => {
        if (!drafts.length) return;
        const cleaned = drafts.map((d) => ({ url: d.url, caption: String(d.caption || '').trim() }));
        info.heroPhotos = normalizePhotoList([...info.heroPhotos, ...cleaned]);
        info.heroPhoto = info.heroPhotos[0]?.url || '';
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    // Modal 3: Edit / Reorder / Delete Individual Hero Photo
    function openEditHeroPhotoModal(pIdx) {
      const original = info.heroPhotos[pIdx];
      if (!original) return;
      const draft = { url: original.url, caption: original.caption || '' };
      const total = info.heroPhotos.length;

      const modal = openCrudModal(`
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-extrabold text-wasabi-navy dark:text-white">Ảnh Hero #${pIdx + 1} / ${total}</h3>
            <button type="button" data-close-crud-modal class="w-9 h-9 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="relative rounded-2xl overflow-hidden aspect-[16/9] bg-wasabi-ink mb-4">
            <img id="hphoto-edit-img" src="${escapeHtml(draft.url)}" alt="" class="w-full h-full object-cover" />
          </div>
          <form id="hphoto-edit-form" class="space-y-4">
            <label class="block text-xs font-bold">Chú thích ảnh (tùy chọn)
              <input name="caption" value="${escapeHtml(draft.caption)}" placeholder="VD: Không gian ấm cúng tại khu phố Nhật Ba Đình..." class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" />
            </label>
            <div class="flex flex-wrap items-center gap-2">
              <button id="hphoto-set-first" type="button" ${pIdx === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-cream dark:bg-wasabi-dark-surface text-wasabi-primary text-xs font-bold disabled:opacity-40">Đưa lên ảnh đầu (#1)</button>
              <button id="hphoto-move-left" type="button" ${pIdx === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold disabled:opacity-40">← Lên trước</button>
              <button id="hphoto-move-right" type="button" ${pIdx === total - 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold disabled:opacity-40">Ra sau →</button>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button id="hphoto-delete" type="button" class="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">Xóa ảnh</button>
              <div class="flex gap-2">
                <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface text-xs font-bold">Hủy</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu thay đổi</button>
              </div>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;

      const capInp = modal.querySelector('input[name="caption"]');
      const syncHeroCover = () => {
        info.heroPhotos[pIdx].caption = String(capInp?.value || '').trim();
        info.heroPhoto = info.heroPhotos[0]?.url || '';
      };

      modal.querySelector('#hphoto-set-first').onclick = async () => {
        syncHeroCover();
        const [picked] = info.heroPhotos.splice(pIdx, 1);
        if (picked) info.heroPhotos.unshift(picked);
        info.heroPhoto = info.heroPhotos[0]?.url || '';
        await persist(siteData);
        renderCurrentTab();
        openEditHeroPhotoModal(0);
      };

      const move = async (delta) => {
        syncHeroCover();
        const target = pIdx + delta;
        if (target < 0 || target >= info.heroPhotos.length) return;
        const [picked] = info.heroPhotos.splice(pIdx, 1);
        info.heroPhotos.splice(target, 0, picked);
        info.heroPhoto = info.heroPhotos[0]?.url || '';
        await persist(siteData);
        renderCurrentTab();
        openEditHeroPhotoModal(target);
      };
      modal.querySelector('#hphoto-move-left').onclick = () => move(-1);
      modal.querySelector('#hphoto-move-right').onclick = () => move(1);

      modal.querySelector('#hphoto-delete').onclick = () => {
        openConfirmModal({
          title: 'Xóa ảnh khỏi Hero Slides?',
          message: 'Ảnh sẽ được gỡ khỏi slider Hero nhưng vẫn còn trong Kho ảnh.',
          confirmLabel: 'Xóa ảnh',
          onCancel: () => openEditHeroPhotoModal(pIdx),
          onConfirm: async () => {
            info.heroPhotos.splice(pIdx, 1);
            info.heroPhoto = info.heroPhotos[0]?.url || '';
            await persist(siteData);
            renderCurrentTab();
          }
        });
      };

      modal.querySelector('#hphoto-edit-form').onsubmit = async (e) => {
        e.preventDefault();
        syncHeroCover();
        closeCrudModal();
        await persist(siteData);
        renderCurrentTab();
      };
    }

    root.querySelectorAll('[data-info-lang]').forEach((btn) => {
      btn.onclick = () => {
        activeInfoLang = btn.getAttribute('data-info-lang') || 'vi';
        renderCurrentTab();
      };
    });

    document.getElementById('open-edit-info-modal').onclick = () => openEditInfoModal();
    document.getElementById('open-add-hero-photo-modal').onclick = () => openAddHeroPhotosModal();
    root.querySelectorAll('[data-open-hphoto]').forEach((btn) => {
      btn.onclick = () => openEditHeroPhotoModal(Number(btn.getAttribute('data-open-hphoto')));
    });
  }

  /* ========================================================================
     TAB 5: CLOUD DB & JSON (#database)
     ======================================================================== */
  function renderDatabasePanel(root) {
    const { escapeHtml, showToast } = window.WasabiAdminUtils;
    const cfg = window.SiteStorage.getCloudConfig();
    root.innerHTML = `
      <div class="space-y-6">
        <form id="db-form" class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 space-y-4">
          <h2 class="text-xl font-extrabold text-wasabi-navy dark:text-white">Cấu hình Firebase &amp; Cloudinary CDN</h2>
          <label class="block text-xs font-bold">Firebase Realtime Database URL<input name="firebaseDatabaseUrl" value="${escapeHtml(cfg.firebaseDatabaseUrl)}" placeholder="https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <label class="block text-xs font-bold">Cloudflare KV Worker API URL (tùy chọn)<input name="cloudflareWorkerApiUrl" value="${escapeHtml(cfg.cloudflareWorkerApiUrl)}" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-black/10 dark:border-white/10">
            <label class="block text-xs font-bold">Cloudinary Cloud Name<input name="cloudinaryCloudName" value="${escapeHtml(cfg.cloudinaryCloudName)}" placeholder="ystd9hg4" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            <label class="block text-xs font-bold">Unsigned Upload Preset<input name="cloudinaryUploadPreset" value="${escapeHtml(cfg.cloudinaryUploadPreset)}" placeholder="wasabi_unsigned" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
            <label class="block text-xs font-bold">Cloudinary Folder<input name="cloudinaryFolder" value="${escapeHtml(cfg.cloudinaryFolder)}" placeholder="wasabi" class="mt-1 w-full rounded-lg border-slate-300 dark:bg-wasabi-dark-surface text-sm" /></label>
          </div>
          <p class="text-xs text-slate-500 dark:text-wasabi-dark-muted">
            Lưu ý bảo mật: Upload từ trình duyệt chỉ dùng <strong>Unsigned Upload Preset</strong>, không nhập API Secret vào frontend.
          </p>
          <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold">Lưu cấu hình Cloud</button>
        </form>

        <div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 shadow-soft border border-black/5 dark:border-white/10 flex flex-wrap items-center gap-3">
          <button id="export-json-btn" type="button" class="px-4 py-2 rounded-xl bg-wasabi-navy text-white text-xs font-bold">Tải xuống site.json</button>
          <label class="px-4 py-2 rounded-xl bg-wasabi-cream dark:bg-wasabi-dark-surface text-xs font-bold text-wasabi-primary cursor-pointer">
            Nhập file site.json
            <input id="import-json-input" type="file" accept="application/json" class="hidden" />
          </label>
        </div>
      </div>
    `;

    document.getElementById('db-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.SiteStorage.saveCloudConfigOverride({
        firebaseDatabaseUrl: fd.get('firebaseDatabaseUrl'),
        cloudflareWorkerApiUrl: fd.get('cloudflareWorkerApiUrl'),
        imageHostProvider: 'cloudinary',
        cloudinaryCloudName: fd.get('cloudinaryCloudName'),
        cloudinaryUploadPreset: fd.get('cloudinaryUploadPreset'),
        cloudinaryFolder: fd.get('cloudinaryFolder')
      });
      showToast('Đã lưu cấu hình Cloud DB');
    };

    document.getElementById('export-json-btn').onclick = () => {
      window.SiteStorage.downloadFile(siteData, 'site.json');
    };

    document.getElementById('import-json-input').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const imported = await window.SiteStorage.importDataFromFile(file);
        if (imported && imported.info) {
          siteData = imported;
          await window.WasabiAdminUtils.persist(siteData);
          renderCurrentTab();
        }
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  /* ========================================================================
     TAB 6: USER GUIDE (#guide)
     ======================================================================== */
  async function renderGuidePanel(root) {
    if (!guideHtmlCache) {
      try {
        const res = await fetch('./components/admin/panels/guide.html');
        if (res.ok) guideHtmlCache = await res.text();
      } catch (err) {
        console.error('Failed to load guide panel:', err);
      }
    }
    root.innerHTML =
      guideHtmlCache ||
      '<div class="rounded-2xl bg-white dark:bg-wasabi-dark-card p-6 text-sm text-red-600">Không thể tải nội dung hướng dẫn.</div>';
  }

  function syncAdminHeaderHeight() {
    const hdr = document.getElementById('admin-header');
    if (!hdr) return;
    const h = Math.round(hdr.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--wasabi-admin-header-h', `${h}px`);
  }

  function updateAdminStickyTabs() {
    document.querySelectorAll('[data-sticky-tabs]').forEach((el) => {
      const stickyTop = parseFloat(getComputedStyle(el).top) || 0;
      const rect = el.getBoundingClientRect();
      el.classList.toggle('is-stuck', rect.top <= stickyTop + 2);
    });
  }

  let adminStickyBound = false;
  function initAdminStickySync() {
    syncAdminHeaderHeight();
    updateAdminStickyTabs();
    if (adminStickyBound) return;
    adminStickyBound = true;

    const hdr = document.getElementById('admin-header');
    if (hdr && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        syncAdminHeaderHeight();
        updateAdminStickyTabs();
      });
      ro.observe(hdr);
    }

    let rafId = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            updateAdminStickyTabs();
          });
        }
      },
      { passive: true }
    );
    window.addEventListener(
      'resize',
      () => {
        syncAdminHeaderHeight();
        updateAdminStickyTabs();
      },
      { passive: true }
    );
  }

  function renderCurrentTab() {
    const root = document.getElementById('admin-panel-root');
    if (!root || !siteData) return;
    const tab = activeTab();
    highlightTab(tab);
    if (tab === 'gallery') renderGalleryPanel(root);
    else if (tab === 'news') renderNewsPanel(root);
    else if (tab === 'info') renderInfoPanel(root);
    else if (tab === 'database') renderDatabasePanel(root);
    else if (tab === 'guide') renderGuidePanel(root);
    else renderVenuesPanel(root);
    requestAnimationFrame(() => {
      syncAdminHeaderHeight();
      updateAdminStickyTabs();
    });
  }

  async function bootDashboard() {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    window.WasabiTheme.syncButtons();
    initAdminStickySync();
    siteData = await window.SiteStorage.loadSiteData();
    if (siteData) window.WasabiMediaHelper.ensureMediaState(siteData);
    renderCurrentTab();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('admin-login-form');
    const errEl = document.getElementById('admin-login-err');

    if (window.WasabiAdminAuth.isAuthenticated()) {
      bootDashboard();
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pw = document.getElementById('admin-password')?.value || '';
        const ok = await window.WasabiAdminAuth.login(pw);
        if (ok) {
          errEl?.classList.add('hidden');
          bootDashboard();
        } else if (errEl) {
          errEl.textContent = 'Sai mật khẩu quản trị. Vui lòng thử lại.';
          errEl.classList.remove('hidden');
        }
      });
    }

    document.getElementById('admin-change-pw-btn')?.addEventListener('click', () => {
      const { showToast, persist } = window.WasabiAdminUtils;
      const modal = openCrudModal(`
        <div class="w-full max-w-md rounded-3xl bg-white dark:bg-wasabi-dark-card p-6 shadow-2xl border border-black/10 dark:border-white/10">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <span class="w-9 h-9 rounded-xl bg-wasabi-primary/10 text-wasabi-primary dark:text-emerald-300 flex items-center justify-center">
                <span class="material-symbols-outlined text-lg">key</span>
              </span>
              <div>
                <h3 class="text-base font-extrabold text-wasabi-navy dark:text-white">Đổi mật khẩu quản trị</h3>
                <p class="text-[11px] text-slate-500 dark:text-wasabi-dark-muted">Mã hóa SHA-256 &amp; đồng bộ lên Firebase</p>
              </div>
            </div>
            <button type="button" data-close-crud-modal class="w-8 h-8 rounded-xl bg-wasabi-gray dark:bg-wasabi-dark-surface flex items-center justify-center">
              <span class="material-symbols-outlined text-base">close</span>
            </button>
          </div>
          <form id="admin-change-pw-form" class="space-y-3.5">
            <div>
              <label class="text-xs font-bold block mb-1">Mật khẩu hiện tại *</label>
              <input name="currentPassword" type="password" required autocomplete="current-password" class="w-full rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-sm" />
            </div>
            <div>
              <label class="text-xs font-bold block mb-1">Mật khẩu mới * (tối thiểu 4 ký tự)</label>
              <input name="newPassword" type="password" required minlength="4" autocomplete="new-password" class="w-full rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-sm" />
            </div>
            <div>
              <label class="text-xs font-bold block mb-1">Nhập lại mật khẩu mới *</label>
              <input name="confirmPassword" type="password" required minlength="4" autocomplete="new-password" class="w-full rounded-xl border-slate-300 dark:border-white/15 dark:bg-wasabi-dark-surface text-sm" />
            </div>
            <p id="admin-change-pw-err" class="hidden text-xs font-bold text-red-600"></p>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-close-crud-modal class="px-4 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold">Hủy</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-wasabi-primary text-white text-xs font-bold hover:opacity-90">Lưu mật khẩu mới</button>
            </div>
          </form>
        </div>
      `);
      if (!modal) return;
      const form = modal.querySelector('#admin-change-pw-form');
      const pwErr = modal.querySelector('#admin-change-pw-err');
      form.onsubmit = async (ev) => {
        ev.preventDefault();
        const cur = form.elements.currentPassword?.value || '';
        const next = form.elements.newPassword?.value || '';
        const confirm = form.elements.confirmPassword?.value || '';
        if (next !== confirm) {
          pwErr.textContent = 'Mật khẩu nhập lại không khớp.';
          pwErr.classList.remove('hidden');
          return;
        }
        try {
          pwErr.classList.add('hidden');
          await window.WasabiAdminAuth.changePassword(cur, next, siteData);
          if (siteData) {
            await persist(siteData);
          }
          closeCrudModal();
          showToast('Đã đổi mật khẩu quản trị thành công!');
        } catch (err) {
          pwErr.textContent = err?.message || 'Không thể đổi mật khẩu.';
          pwErr.classList.remove('hidden');
        }
      };
    });

    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
      window.WasabiAdminAuth.logout();
      window.location.reload();
    });

    window.addEventListener('hashchange', renderCurrentTab);
  });
})();
