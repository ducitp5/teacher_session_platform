# NATIF Café & Residences — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document completely before modifying any code inside `/frontend/natif/`. It summarizes the business domain, system architecture, live cloud configuration, data schema, UX workflows, and strict constraints of the **NATIF Café & Residences (Số 3 Ngõ Hàng Bún, Hà Nội)** web platform.

---

## 1. Business Overview & Domain Rules

- **Property**: **NATIF Café & Residences** — Số 3 Ngõ Hàng Bún, Phố Cổ, Ba Đình, Hà Nội (`145m²` footprint).
  - **Floor 1 + Mezzanine**: **NATIF Café** — specialty coffee, cold brew, fruit tea, matcha, juice, milk tea, and quiet workspace/guest reception (`07:00 – 22:30`, **15% discount** for apartment residents).
  - **Floors 3–6**: **12 fully furnished luxury serviced apartments** for nightly & monthly stays:
    - **8× 1-Bedroom (`30m²`)** — units `P.301, P.302, P.401, P.402, P.501, P.502, P.601, P.602` (`1.450.000đ/đêm`, `17.000.000đ/tháng`).
    - **4× 2-Bedroom (`50m²`)** — units `P.303, P.403, P.503, P.603` (`2.250.000đ/đêm`, `21.000.000đ/tháng`).
- **Booking Channel Policy**:
  - **Direct Phone / Zalo / WhatsApp only**: Hotline `093 305 1007` (`https://zalo.me/0933051007`, `https://wa.me/84933051007`).
  - Online booking forms & quick-book CTAs are **intentionally commented out** (re-enableable without rewriting) in `header.html`, `hero.html`, `apartments.html`, `contact.html` (`contact/booking-form.html`), and `detail/content.html`.
- **Production URLs & Hosting**:
  - **Static Production Root**: `/frontend/natif/stitch-clouldflare/` *(keep exact folder spelling — do not rename)*.
  - **Live Cloudflare Workers Static Assets**: `https://natif.vn-jp.workers.dev`
  - **Local Dev Preview**: Any static server or IntelliJ built-in server (`http://localhost:63342/.../frontend/natif/stitch-clouldflare/index.html`).

---

## 2. Technology Stack & Cloud Configuration

| Layer | Technology | Live Configuration / Details |
| :--- | :--- | :--- |
| **Frontend** | Zero-build Vanilla **HTML5, CSS3, Tailwind CSS CDN, ES6+ JS** | Unminified, no bundler/Webpack/Vite. Hanoi Jade design tokens in `js/config/tailwind-config.js`. |
| **Cloud Database** | **Firebase Realtime Database** (Spark Free — 1 GB storage, 10 GB/mo downloads) | Project `natif-firebase` (`asia-southeast1`): `https://natif-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json`. Currently **~87 KB** (all images hosted on Cloudinary CDN). Optional Cloudflare Workers KV also supported. |
| **Image CDN** | **Cloudinary** (Free — 25 GB/mo, auto WebP/AVIF via `f_auto,q_auto`) | Pre-configured in `js/config/config.js`: `cloudName: 'dxr3fz1s'`, unsigned `uploadPreset: 'w47wuqhx'`, `folder: 'natif'`. **ImgBB** API also supported as an alternative in Admin. |
| **Client Cache** | **IndexedDB** (`natif_cache_idb` → `site_cache`) | Single key `site` mirroring Firebase `/site` 1-to-1 (`~87 KB`), with `objStore.clear()` before write, `db.close()`, `onversionchange`, `onblocked`, and timeout guards (`2s` open / `3s` read). Actual Cloudinary images are cached automatically by browser HTTP Disk Cache (`max-age=31536000, immutable`). |
| **i18n** | Custom bilingual engine (`js/config/i18n.js`) | Full **Vietnamese (`vi`) / English (`en`)** switcher synced across `index.html`, `detail.html`, and `admin.html`. |

---

## 3. Directory & File Structure

```text
frontend/natif/
├── PROJECT_CONTEXT_AI.md                 <-- This AI handoff & architecture document
├── stich-html/                           <-- Original Stitch raw HTML exports (reference only)
└── stitch-clouldflare/                   <-- PRODUCTION STATIC WEB ROOT (upload this folder to Cloudflare)
    ├── index.html                        <-- Public Homepage shell (@extends ./components/web/layout.html)
    ├── detail.html                       <-- Apartment Detail shell (?unit=1br | ?unit=2br)
    ├── admin.html                        <-- Visual CMS Admin Dashboard (6 tabs)
    ├── api/
    │   ├── site.json                     <-- Seed & fallback JSON (currently synced with Cloudinary CDN links)
    │   ├── site-cloudinary-backup.json   <-- Full Cloudinary CDN backup JSON (importable via Admin)
    │   └── site-local-img-backup.json    <-- Local ./img/<album>/ backup JSON (1-click failover if needed)
    ├── css/
    │   └── style.css                     <-- Responsive root rem scale (13px desktop / 14.5px mobile), Material Symbols, toast, scrollbars
    ├── img/
    │   ├── logo.png, hero_hang_bun.jpg, apt_1br_30m2.jpg, apt_2br_50m2.jpg, natif_cafe_mezzanine.jpg
    │   ├── apt1br/ (10), apt2br/ (10), coffeeSpace/ (21), coffeeMenu/ (5), caphe-t1-2-anh-that/ (26), general/ (1)
    │   └── menu/01.jpg .. 37.jpg         <-- Local deduplicated backup of all album & drink photos (organized by album)
    ├── components/
    │   ├── web/
    │   │   ├── layout.html               <-- Master layout (header + <main data-yield="content"> + footer + lightbox)
    │   │   ├── header.html               <-- Unified single-tag responsive nav (no duplicate mobile/desktop DOM)
    │   │   ├── hero.html                 <-- Split editorial hero + Cover Photo Slider + Zoom Lightbox
    │   │   ├── apartments.html           <-- 1BR (30m²) & 2BR (50m²) cards + album lightbox shortcuts
    │   │   ├── cafe.html                 <-- Row 1: Café space slider + story | Row 2: 2-column split drink menu
    │   │   ├── gallery.html              <-- Dynamic album-filtered photo grid (5 cols on xl:)
    │   │   ├── pricing.html              <-- Transparent nightly/monthly pricing & building overview table
    │   │   ├── contact.html              <-- Composes contact/channels.html + contact/visit.html (booking-form commented out)
    │   │   ├── contact/
    │   │   │   ├── channels.html         <-- Direct Hotline, Zalo, WhatsApp & address card
    │   │   │   ├── visit.html            <-- Hibiki-style "Ghé thăm NATIF / Visit Us" card
    │   │   │   └── booking-form.html     <-- Optional online booking form (currently commented out in contact.html)
    │   │   ├── footer.html               <-- Footer + Admin CMS link
    │   │   ├── lightbox.html             <-- Full-screen Lightbox with optional drink menu sidebar (#lb-sidebar)
    │   │   └── detail/
    │   │       └── content.html          <-- 1BR/2BR switcher, tall object-contain album slider, specs & direct contact card
    │   └── admin/
    │       ├── header.html               <-- Clickable NATIF Admin logo (-> index.html), VN/EN toggle, Cancel/Revert, Save & Publish
    │       ├── dashboard.html            <-- Composes dashboard/kpi-summary.html + dashboard/tab-navigation.html
    │       ├── dashboard/
    │       │   ├── kpi-summary.html      <-- 4 live KPI cards (2x2 mobile, 4-col desktop)
    │       │   └── tab-navigation.html   <-- 6-tab nav bar + site.json Export/Import
    │       └── panels/
    │           ├── rooms.html            <-- Tab 1: Nightly/Monthly rates + 12-unit (P.301–P.603) status table
    │           ├── info.html             <-- Tab 2: Hotline + 1-click Zalo/WhatsApp generator, Hero & Apartment VN/EN copy
    │           ├── cafe.html             <-- Tab 3: Café hours/discount/desc + 42-item Menu CRUD (in-header sort/filter, active/pending/deleted)
    │           ├── gallery.html          <-- Tab 4: Shell composing 5 child components under panels/gallery/
    │           ├── gallery/
    │           │   ├── background-customizer.html <-- Theme bg color/image & overlay customizer
    │           │   ├── featured-slots.html        <-- 4 Featured Slots (Hero -> 1BR -> 2BR -> NATIF Café) with Slide/Cover CRUD
    │           │   ├── media-store.html           <-- Media Store manager (Upload, Albums, Grid/List, Sort, Multi-Select, 50MB meter)
    │           │   ├── media-picker-modal.html    <-- Unified Slide & Cover Picker Modal (★ Cover, Grid/List, Shift+Click, Select All)
    │           │   └── media-detail-modal.html    <-- Media Detail & Zoom/Pan Modal (50–300%, drag-to-pan, keyboard nav)
    │           ├── inquiries.html        <-- Tab 5: Booking inquiries list (Confirm / Delete)
    │           └── database.html         <-- Tab 6: Firebase/KV config + Cloudinary/ImgBB config + 1-click Base64→Cloud migration
    └── js/
        ├── main.js                       <-- Homepage orchestrator (boots via NatifClientApp.boot)
        ├── detail.js                     <-- Detail page orchestrator
        ├── admin.js                      <-- Admin orchestrator (loading state, savedSnapshot Cancel/Revert via structuredClone)
        ├── models/
        │   └── apartment.js              <-- OOP models: Apartment, OneBedroomApartment, TwoBedroomApartment, ApartmentFactory
        ├── config/
        │   ├── core.js                   <-- Shared loader injecting config.js, components.js, i18n/{vi,en}.js, i18n.js & storage.js (module)
        │   ├── tailwind-config.js        <-- Hanoi Jade colors & rem-based typography/spacing/radius tokens
        │   ├── config.js                 <-- Firebase (`natif-firebase`) & Cloudinary (`dxr3fz1s` / `w47wuqhx`) credentials
        │   ├── components.js             <-- Recursive layout inheritance (`data-extends`, `data-yield`, `data-component`)
        │   ├── i18n.js                   <-- Bilingual VI/EN engine (`window.NatifI18n`), reads `window.NatifI18nDicts`
        │   ├── i18n/
        │   │   ├── vi.js                 <-- Vietnamese UI dictionary (`window.NatifI18nDicts.vi`)
        │   │   └── en.js                 <-- English UI dictionary (`window.NatifI18nDicts.en`)
        │   ├── storage.js                <-- Unified data loader (`bindCachedData`, `loadSiteData`, `saveSiteDataToHost`, hard-reload detection)
        │   └── storage/
        │       ├── cache.js              <-- Single-key IndexedDB cache (`site` in `natif_cache_idb`) with timeout/unlock safety
        │       ├── settings.js           <-- Data source (`firebase`|`local`) + cloud & imageHost config overrides
        │       ├── providers.js          <-- Firebase (`updatedAt` check + `forceRefresh`), Cloudflare KV & local `api/site.json` I/O
        │       └── file-io.js            <-- JSON Export/Import utilities
        ├── web/
        │   ├── client-core.js            <-- Shared public bootstrap (`NatifClientApp.boot(renderPage)`)
        │   ├── utils.js                  <-- `escapeHtml`, `formatVnd`, `getGalleryPhotos`, `resolveSlidePhotos`, `applySiteTheme`
        │   ├── lightbox.js               <-- Full-screen Lightbox (`←/→/↑/↓`, zoom/pan, dynamic captions, optional `#lb-sidebar`, `onChange` sync)
        │   ├── cafe.js                   <-- Thin orchestrator composing `CafeSpaceSlider` & `CafeDrinkMenu` (`window.NatifCafeWebModules`)
        │   ├── cafe/
        │   │   ├── space-slider.js       <-- `class CafeSpaceSlider` (Row 1: Café space slider, thumbs, hours/discount, menu photos button)
        │   │   └── drink-menu.js         <-- `class CafeDrinkMenu` (Row 2: 2-col split menu, -15% calc, Up/Down keys, Lightbox sidebar)
        │   └── header.js, hero.js, apartments.js, gallery.js, pricing.js, contact.js, footer.js, detail.js
        └── admin/
            ├── utils.js                  <-- `loadPanelTemplate` (resolves nested `[data-component]`), `compressImageFile`, `uploadImageToCloud`, `persist`, `showToast`
            ├── header.js                 <-- KPIs, Tab switcher, Cancel/Publish & JSON Export/Import
            └── panels/
                ├── rooms.js, info.js, inquiries.js, database.js
                ├── cafe.js               <-- Thin orchestrator composing `CafeInfoForm` & `CafeMenuTable` (`window.NatifCafeAdminModules`)
                ├── cafe/
                │   ├── cafe-info-form.js        <-- `class CafeInfoForm` (hours, discount, VI/EN descriptions)
                │   └── cafe-menu-table.js       <-- `class CafeMenuTable` (42-item CRUD, in-header sort/filter, 3-state status, 1-photo/drink)
                ├── gallery.js            <-- Thin mediator/orchestrator instantiating the 5 OOP classes in `window.NatifGalleryModules`
                └── gallery/
                    ├── background-customizer.js <-- `class BackgroundCustomizer`
                    ├── featured-slots.js        <-- `class FeaturedSlotsManager`
                    ├── media-store.js           <-- `class MediaStoreManager` (Grid/List render, sort, single-item CRUD)
                    ├── media-store-albums.js    <-- `class MediaStoreAlbums` (album filter tabs, create/delete custom albums, batch upload)
                    ├── media-store-bulk.js      <-- `class MediaStoreBulkActions` (Shift+Click, instant selection UI, bulk move/cover/delete)
                    ├── media-picker-modal.js    <-- `class MediaPickerModal`
                    └── media-detail-modal.js    <-- `class MediaDetailModal`
```

---

## 4. Data Flow, Caching & Persistence Mechanics

### A. Public Page Boot Flow (`index.html`, `detail.html`)
1. `js/web/client-core.js` loads `core.js` → `config.js`, `components.js`, `i18n.js`, `storage.js` (ES module), plus `utils.js`, `models/apartment.js`, `lightbox.js`, `header.js`, `footer.js`.
2. `NatifClientApp.boot(renderPage)` calls `window.SiteStorage.bindCachedData()`:
   - Resolves `data-extends` / `data-component` HTML templates and reads IndexedDB cache in parallel.
   - Immediately renders cached data (0ms first paint) if present.
   - **Normal Navigation (`type === 'navigate'`)**: Checks lightweight `/site/updatedAt.json` on Firebase first; skips downloading `/site.json` if unchanged.
   - **Reload / Hard Reload (`F5`, `Ctrl+F5`, `Ctrl+Shift+R`, or `?refresh=1`)**: `isPageReload()` sets `forceRefresh = true`, bypassing `updatedAt` check and **always** fetching fresh `/site.json` from Firebase (`cache: 'no-store'`), updating IndexedDB asynchronously (non-blocking), and re-rendering the UI.
   - **Fallback Chain**: Firebase Realtime DB → Cloudflare KV → IndexedDB Cache → `./api/site.json`.

### B. Firebase `/site.json` Schema (~87 KB)
```json
{
  "updatedAt": "2026-12-08T14:46:49.000Z",
  "info": {
    "phone": "093 305 1007",
    "zaloUrl": "https://zalo.me/0933051007",
    "whatsappUrl": "https://wa.me/84933051007",
    "heroPhoto": "https://res.cloudinary.com/dxr3fz1s/image/upload/f_auto,q_auto/...",
    "heroPhotoIds": ["media-...", "space-18"],
    "heroDescVi": "...", "heroDescEn": "...",
    "aptSubVi": "...", "aptSubEn": "..."
  },
  "theme": { "bgMode": "color|image", "bgColor": "#F8FAF8", "bgLabel": "...", "bgImage": "" },
  "apartments": { "1br": { "nightly", "monthly", "photo", "slidePhotoIds": ["..."], "descVi", "descEn" }, "2br": { ... } },
  "units": [ { "code": "P.301", "floor": 3, "type": "1br|2br", "status": "available|occupied|maintenance", "note": "" } ],
  "cafe": {
    "hours": "07:00 – 22:30", "hoursTextVi": "...", "discountVi": "...", "descVi": "...", "descEn": "...", "photo": "https://...", "slidePhotoIds": ["..."],
    "menu": [ { "id": "m-1", "name": "...", "nameEn": "...", "category": "Signature", "price": "65.000", "descVi": "...", "descEn": "...", "status": "active|pending|deleted", "photo": "https://..." } ]
  },
  "mediaAlbums": [ { "id": "apt1br", "nameVi": "Căn 1 ngủ", "nameEn": "1-Bedroom", "system": true }, ... ],
  "mediaStore": [ { "id": "media-...", "name": "...", "category": "apt1br", "dataUrl": "https://res.cloudinary.com/...", "createdAt": "..." } ],
  "inquiries": [ { "id": "...", "name": "...", "phone": "...", "roomType": "1br", "status": "new|confirmed" } ]
}
```
- **Important**: `info.heroPhotoIds`, `apartments['1br'].slidePhotoIds`, `apartments['2br'].slidePhotoIds`, and `cafe.slidePhotoIds` store **IDs** referencing `mediaStore` items (resolved dynamically via `resolveSlidePhotos()` in `js/web/utils.js`) so section slides never duplicate URLs or bytes.
- **Café Menu Status Lifecycle**: `active` (Đang bán — shown on public site), `pending` (Tạm ngừng — shown as sold out on public site), `deleted` (Đã xóa — soft-deleted and hidden from public site; restorable or permanently deletable in Admin). Legacy `available`/`soldout` values are normalized automatically.

### C. Image Upload & Migration Pipeline
1. When an admin uploads an image (in **Gallery** or **Café Menu**):
   - If **"Giữ nguyên ảnh gốc"** (`localStorage: natif_keep_original_img`) is OFF (default), `compressImageFile()` compresses files `> 150 KB` to WebP (`1440px @ 0.82`; `2200px @ 0.86` for `coffeeMenu`).
   - `uploadImageToCloud()` automatically uploads to **Cloudinary** (`POST https://api.cloudinary.com/v1_1/dxr3fz1s/image/upload` with unsigned preset `w47wuqhx`, folder `natif`) and returns the `https://res.cloudinary.com/.../upload/f_auto,q_auto/...` CDN URL.
   - Only the short CDN URL is saved in Firebase (`0 KB` toward the 50 MB Firebase quota bar; displayed as `Cloud CDN`).
2. In **Admin → Cơ sở dữ liệu (Cloud)**, a **1-click Base64 → Cloud Migration** tool deduplicates and migrates any remaining `data:image/...` strings to Cloudinary/ImgBB and saves the updated `/site.json` to Firebase.

---

## 5. Key UI/UX Features & Workflows

### Public Client (`index.html`, `detail.html`)
- **Responsive Wide-View Scale**: `css/style.css` sets `html { font-size: 14.5px }` on mobile, `13px` on `>= 1024px`, `14px` on `>= 1680px`. All containers use `max-w-[78rem]` and all `tailwind-config.js` typography/spacing/radius tokens are `rem`-based so 100% browser zoom renders with crisp `14–15px` body text, tight line-heights (`1.16–1.42`), and generous side margins.
- **Hero Cover Slider (`hero.js`)**: Renders `info.heroPhotoIds` in chosen order (fallback: `info.heroPhoto` + `general` album), auto-slides every 5s (pauses on hover), subtle hover zoom, prev/next arrows, and full-screen Lightbox.
- **Apartment Detail (`detail.js`)**: Shows **only** the selected apartment's album (`apt1br` or `apt2br`) in a tall full-view slider (`h-[340px] sm:h-[520px] lg:h-[680px] xl:h-[76vh] object-contain`), thumbnail strip, and Lightbox.
- **NATIF Café Split Menu (`web/cafe.js` → `CafeSpaceSlider` + `CafeDrinkMenu`, `lightbox.js`)**:
  - 42 drinks across 10 categories (`Signature`, `Cà phê phin`, `Cold Brew`, `Cà phê máy`, `Đồ nóng`, `Trà hoa quả`, `Matcha`, `Nước ép`, `Trà sữa`, `Topping`).
  - Left scrollable drink list + Right sticky live photo & details card with auto-calculated `-15%` resident price.
  - Supports **`↑ / ↓`** keyboard navigation in the menu list AND inside the zoomed Lightbox, where `#lb-sidebar` displays the synchronized drink list beside the zoomed image.
- **Public Lightbox Zoom & Pan (`lightbox.html` + `lightbox.js`)**:
  - Full-screen dark backdrop (`bg-black/90`) with high-contrast top bar (`bg-black/60`), **Zoom (`50%–300%`)** via `-`/`100%`/`+` buttons, scroll wheel, click toggle (`100% ↔ 200%`), or `+`/`-`/`0` keys.
  - **Drag-to-pan hand cursor (`cursor-grab` / `cursor-grabbing`)** whenever zoomed `> 100%`, resetting cleanly on slide change (`←/→/↑/↓`).
- **Photo Gallery (`gallery.js`)**: Dynamic album tabs from `mediaAlbums`, `xl:grid-cols-5` grid, `INITIAL_VISIBLE = 10` with "Xem thêm" button.

### Admin CMS (`admin.html` — 6 Tabs)
- **Header & Dashboard (`components/admin/header.html`, `dashboard.html` → `dashboard/kpi-summary.html` + `dashboard/tab-navigation.html`)**: Clickable NATIF Admin logo returns to `./index.html`. Global **Hủy / Cancel** restores `savedSnapshot`; **Lưu & Cập nhật web** persists to Firebase. `loadPanelTemplate()` in `js/admin/utils.js` resolves nested `[data-component]` children automatically before caching panel HTML.
- **Café Menu CRUD (`panels/cafe.html` + `panels/cafe.js` → `CafeInfoForm` + `CafeMenuTable`)**:
  - Strictly **1 photo per drink** (`item.photo`, never an array) with click-to-replace and `×` remove button.
  - **In-Header Column Sorting & Filtering**: Sort (`↕`) by Name, Category, Price, or Status; filter directly inside column headers (`Tên món` search, `Nhóm` select, `Giá` select, `Trạng thái` select) plus a `Xóa lọc` reset button.
  - **3-State Status Lifecycle**: `active` (`Đang bán`), `pending` (`Tạm ngừng`), `deleted` (`Đã xóa`, with soft-delete, restore, and permanent delete actions).
- **Gallery & Media Store OOP Architecture (`panels/gallery.js` + `panels/gallery/*.js`)**:
  - Orchestrator `gallery.js` wires 5 OOP classes (`BackgroundCustomizer`, `FeaturedSlotsManager`, `MediaStoreManager`, `MediaPickerModal`, `MediaDetailModal`) via a shared mediator `ctx`.
  - **4 Featured Slots (`featured-slots.js`)**: Ordered **Mặt tiền Hàng Bún → Căn hộ 1PN → Căn hộ 2PN → NATIF Café**. Clicking any slot opens the unified **Slide & Cover Picker Modal** directly (no separate bottom strip).
  - **Unified Slide & Cover Picker Modal (`media-picker-modal.js`)**: Multi-select slides from any album (`Shift + Click`, Select/Deselect All, Grid/List toggle), pick 1 **`★ Ảnh bìa`** cover photo, reorder left/right, remove, reset to default, and click any thumbnail to zoom in `MediaDetailModal`.
  - **Media Store (`media-store.js` + `media-store-albums.js` + `media-store-bulk.js`)**: Dynamic custom albums & batch upload (`MediaStoreAlbums`), **List / Grid Segmented Switcher** (`localStorage: natif_media_view_mode`), **Column Sorting** (`Default`, `Name`, `Album`, `Size` asc/desc), instant `< 1ms` multi-select via `syncSelectionUI()` (`MediaStoreBulkActions`: `Shift + Click`, bulk move album, bulk set cover, bulk delete), and 50 MB quota bar.
  - **Media Detail & Zoom Modal (`media-detail-modal.js`)**: Inspect resolution (`naturalWidth × naturalHeight`), file size, format, and timestamp; zoom `50%–300%` (buttons, scroll wheel, click, `+`/`-`/`0`), **drag-to-pan hand cursor (`cursor-grab` / `cursor-grabbing`)** when zoomed `> 100%`, `←/→/↑/↓` navigation with synced selection checkbox, and automatic global listener cleanup on tab switch.

---

## 6. Operations, Backup & Failover Runbook

### Daily Operations (No Redeploy Needed)
- **Content / Pricing / Availability / Menu / Photos**: Edit directly in `admin.html` and click **Lưu & Cập nhật web** → writes `/site.json` (`~87 KB`) to Firebase with a new `updatedAt`. New images automatically upload to Cloudinary CDN (`dxr3fz1s`, folder `natif`).
- **Verify Latest Live Data**: Press **Reload / Hard Reload (`F5` / `Ctrl+F5`)** or append `?refresh=1` to bypass the `updatedAt` cache check and force a fresh Firebase fetch.
- **Static Code / UI Changes**: Upload `/frontend/natif/stitch-clouldflare/` to **Cloudflare Dashboard → Workers & Pages → `natif` → Upload static files**.

### Backup & Disaster Recovery
- **Active Production Mode**: Firebase Realtime DB (`~87 KB` JSON) + Cloudinary CDN (`https://res.cloudinary.com/dxr3fz1s/image/upload/f_auto,q_auto/...`, Free 25 Credits/30 days).
- **Local Backup (Ready for Instant Failover)**:
  - All album & drink photos are stored locally and deduplicated by SHA-256 inside `stitch-clouldflare/img/<album>/`.
  - To switch from Cloudinary to local Cloudflare static images (`./img/...`) at any time: open `admin.html` → click **Import** → select `api/site-local-img-backup.json` → click **Lưu & Cập nhật web**.
  - To switch back to Cloudinary: import `api/site-cloudinary-backup.json` → click **Lưu & Cập nhật web**.
- **Cloudinary Hardening (Recommended)**: In Cloudinary Console → *Settings → Upload → Upload Presets (`w47wuqhx`)*, restrict allowed formats (`jpg, jpeg, png, webp`) and asset folder (`natif`); optionally restrict allowed domains in *Settings → Security* to `natif.vn-jp.workers.dev`.

---

## 7. Strict Constraints for AI Maintainers

1. **Cloudflare Static Uploader Rule**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `/frontend/natif/stitch-clouldflare/` (Cloudflare Dashboard's static file uploader rejects folders containing Wrangler files).
2. **Preserve Folder Name**: Keep exact path `/frontend/natif/stitch-clouldflare/` (do not fix the typo `clouldflare`).
3. **Single-Tag Responsive Rule**: Never duplicate DOM elements (`<nav>`, buttons, links) for mobile vs desktop — always reuse 1 element with responsive Tailwind classes.
4. **Zero-Build Pure Static**: Keep all HTML, CSS, and JS unminified and runnable directly without any build step.
5. **Firebase Bandwidth Discipline**: Never store uncompressed Base64 images in Firebase when Cloudinary is configured; always route new uploads through `window.NatifAdminUtils.uploadImageToCloud()`.
6. **Syntax Verification**: After editing JS files, verify plain scripts with `node --check <file>` and ES modules (`storage.js`, `storage/*.js`) with `node --input-type=module --check`.
