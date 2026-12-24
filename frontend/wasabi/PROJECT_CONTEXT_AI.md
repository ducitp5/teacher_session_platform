# WASABI Hospitality Group — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document completely before modifying any code inside `/frontend/wasabi/`. It summarizes the 3-venue business domain, Agrie-inspired Japanese editorial layout, single-line centralized loader framework, Firebase/Cloudinary cloud setup, data schema, Admin CMS (Modal CRUD, 50 MB quota, SHA-256 auth), and Cloudflare deployment rules.

---

## 1. Business Overview & 3 Unified Venues

**WASABI Hospitality Group** brings together three complementary Japanese-style dining and nightlife destinations in Hanoi's Ba Đình Japanese Quarter:

| Key | Venue Name | Category | Facebook / Social & Contact |
| :--- | :--- | :--- | :--- |
| `anko` *(legacy alias: `sushi`)* | **Nhà hàng Anko** | Authentic Japanese Sushi & Omakase Restaurant | https://www.facebook.com/profile.php?id=100063579602690 <br> Per-store phone, Google Maps & LINE configurable in CMS |
| `echo` | **Echo Wine Bar** | Curated Fine Wine Bar & Bistro (79 Kim Mã Thượng, Ba Đình) | https://www.facebook.com/wine.echos <br> Per-store phone, Google Maps & LINE configurable in CMS |
| `hibiki` | **Hibiki Karaoke Girl Bar** | Japanese Karaoke & Hostess Lounge (Ngõ 36 Phan Kế Bính, Ba Đình) | https://www.facebook.com/hanoi.hibiki <br> https://www.facebook.com/Hibiki.Hanoi <br> Per-store phone, Google Maps & LINE configurable in CMS |

- **Production Static Root**: `/frontend/wasabi/wasabi-clouldflare/` *(keep exact folder spelling — upload directly to Cloudflare Pages / Workers Static Assets)*.
- **Design Reference**: Visual aesthetic modeled after `https://www.agriehomeclinic.com/vi/`, zero-build static architecture and split-list menu modeled after `/frontend/natif/`.

---

## 2. Technology Stack & Live Cloud Configuration

| Layer | Technology | Live Configuration / Details |
| :--- | :--- | :--- |
| **Frontend** | Zero-build Vanilla **HTML5, CSS3, Tailwind CSS CDN, ES6+ JS** | Unminified, zero bundler. Centralized via `js/core/head.js` (single `<head>` include) and `js/web/client-core.js` (`data-page="home\|venue\|event"`). |
| **Component Engine** | Blade-style HTML Loader (`js/core/components.js`) | Supports `data-extends`, `data-yield="content"`, and nested `data-component` includes. |
| **Cloud Database & Analytics** | **Firebase** (`wasabi-firebase`) | Realtime DB: `https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json`.<br>Analytics: Firebase JS SDK v13.5.1 (`js/config/firebase-analytics.js`, `measurementId: G-3D78XWX34P`).<br>Fallback chain: Firebase → Cloudflare KV → IndexedDB (`wasabi_cache_idb`) → `./api/site.json`. |
| **Image CDN & Quota** | **Cloudinary** (`ystd9hg4`) | Unsigned upload preset: `wasabi_unsigned`, folder: `wasabi` (`js/config/config.js`). Uploaded via `uploadImageToCloudWithMeta()` with client-side WebP/JPEG compression, `f_auto,q_auto` CDN URLs, CDN/size tracking, and a **50 MB total gallery quota** (`MAX_MEDIA_TOTAL_BYTES`). **Never** store API Secret in frontend JS. |
| **Theme & i18n** | `js/core/theme.js` + `js/core/i18n.js` | Light/Dark mode (`wasabi_color_mode`, zero `MutationObserver`) + Trilingual **Vietnamese (`vi`) / English (`en`) / Japanese (`ja`)** switcher. |
| **Admin CMS & Auth** | `admin.html` + `js/admin.js` + `js/admin/auth.js` | SHA-256 auth (`wasabi_admin_session`, 180-day session, default password `admin`, **Đổi mật khẩu** modal syncs `site.adminAuth.passwordHash` to Firebase + `localStorage`).<br>Tabs: `#info` (default) → `#venues` → `#news` → `#gallery` → `#guide`. (`#database` is temporarily hidden in `admin.html` & `guide.html`, handler preserved.) |

---

## 3. Single-Line Page Entrypoint Pattern (Framework Rule)

To avoid duplicating `<head>` tags and `<script>` lists across pages:
- **In `<head>`** (all pages: `index.html`, `venue.html`, `event.html`, `admin.html`):
  ```html
  <script src="./js/core/head.js"></script>
  ```
- **In `<body>`** (visitor pages):
  ```html
  <script src="./js/web/client-core.js" data-page="home"></script>
  <!-- or data-page="venue" | data-page="event" -->
  ```
When adding a new visitor page, register its scripts under `PAGE_SCRIPTS` in `js/web/client-core.js` and reference `data-page="<name>"`.

---

## 4. Visitor Features & Page Routes

1. **Homepage (`index.html`, `data-page="home"`)** — ordered to match nav (**Trang chủ · Cửa hàng ⌄ · Dịch vụ · Sự kiện · Liên hệ**):
   - **Header**: 2-tier fixed shrinking header, `"Cửa hàng"` link (`#venues`) with fixed non-clipping dropdown `#nav-venues-dropdown` (hover opens on desktop, click scrolls to `#venues`), theme toggle, VN/EN/JP pills, edge-to-edge right CTA.
   - **Hero (`#hero`)**: Multi-photo slider (`info.heroPhotos[]`), explicit `#hero-headline { line-height: 1.5 !important; }`, click-to-zoom fullscreen with info, overlapping circular contact badge.
   - **Cửa hàng (`#venues`)**: 3 framed portrait cards (Nhà hàng Anko, Echo Wine Bar, Hibiki Karaoke) with per-store phone, Facebook, LINE, Google Maps badges, and overlapping pill CTAs.
   - **Dịch vụ & Trải nghiệm (`#experiences`)**: 3 store columns inside a framed scrollable box (`#experiences-frame` / `#experiences-scroll-box`) with sticky store headers and progressive **Hiển thị thêm / Thu gọn** height expansion (`380px` → `720px` → `1060px`, still scrollable if more items exist). Every circle opens the structured Detail Modal (`#experiences/<id>`).
   - **Sự kiện (`#news`)**: Unified vertical timeline (`Tất cả` items only appear under the `Tất cả` filter tab), frozen store filter pills on scroll, compact scrollable box (`max-h-[420px]`), `#news/all` expands full, `#news/<id>` opens Detail Modal, plus link to dedicated `event.html`.
   - **Liên hệ (`#contact`)**: 4-column `#F3F3F3` footer with each store's opening hours displayed on its own line (`/` or `\n` split), white rounded social banner card, Admin CMS link, and floating `#pagetop`.
2. **Venue Detail Page (`venue.html`, `data-page="venue"`)**:
   - Supports `#anko` (default, `#sushi` legacy alias), `#echo`, `#hibiki`, and deep links `/service/<id>`, `/menu/<id>`, `/gallery/<n>`, `/news/<id>`.
   - Sticky frozen store tabs bar (`#venue-switcher-bar`) below `#site-header`.
   - Top-to-bottom layout: Venue Info card (per-store phone, Google Maps directions + embedded map iframe, LINE + Facebook buttons, click-to-zoom cover) → **Dịch vụ & Trải nghiệm** (above Menu) → **Thực đơn** with **Grid | List** switcher (`List` uses NATIF Café's 2-column scrollable list + live sticky preview card at `lg:top-44` with `↑/↓` keys & fullscreen zoom) → **Thư viện ảnh riêng** (per-photo captions) → **Sự kiện riêng** (`n.venueId === venue.id`).
3. **Dedicated Events Page (`event.html`, `data-page="event"`)**:
   - Sticky frozen store filter tabs (`#event-switcher-bar`), keyword search, 2-column layout (scrollable timeline list on left + sticky full detail panel on right at `lg:top-44`), direct shareable URL display (`event.html#<id>`) + 1-click Copy Link button, multi-photo slider with captions, fullscreen zoom with metadata, store link, reserve call CTA, and Prev/Next event buttons.
4. **Fullscreen Lightbox (`#wasabi-fullscreen-lightbox`)**:
   - Responsive 2-column layout (zoomed image + thumbnails on left, companion info panel `#fs-lb-info` on right showing category, venue, title, subtitle, price, description, photo caption, and prev/next navigation synced via `onChange`).

---

## 5. Admin CMS Capabilities (`admin.html`)

- **Modal CRUD everywhere**: All add/edit/delete operations use `#admin-crud-modal` + custom `openConfirmModal()` (zero native `confirm()` / `prompt()`).
- **Sticky Tab Bars**: Store/album filter bars freeze cleanly below `#admin-header` (`--wasabi-admin-header-h` via `ResizeObserver`) on `#venues`, `#news`, and `#gallery`.
- **Tabs (matching website order)**:
  1. **`#info` (Thông tin chung & Hero, default)**: Trilingual VN/EN/JP general info modal + Hero multi-photo slides CRUD with per-photo captions.
  2. **`#venues` (Cửa hàng & Menu)**: Per-store basic info (3 languages, per-store phone, Google Maps URL/embed, LINE URL, Facebook links), per-store gallery (multi-photo + captions), per-store services (price + icon + multi-photo slides + captions + live circle preview), and per-store menu (dynamic dropdown categories + add new category).
  3. **`#news` (Sự kiện)**: Filterable/searchable timeline + Modal CRUD with multi-photo slides and per-photo captions.
  4. **`#gallery` (Kho ảnh & Album)**: **Select Multiple** (checkboxes, `Shift+Click`, Select All, sticky bulk move album / copy CDN URLs / bulk delete), CDN host & file size badges per card (auto-probes legacy photos), **50 MB total quota** progress bar & upload enforcement, modal album creation, default `default` album fallback. Also powers `multiple: true` in `js/admin/media-picker.js`.
  5. **`#guide` (Hướng dẫn)**: Live operations handbook (`components/admin/panels/guide.html`) including `#hash` share-link directory.
  6. **`#database` (temporarily hidden)**: Commented out in `admin.html` & `hidden` in `guide.html`; Firebase/KV/Cloudinary & JSON Backup code remains intact in `js/admin.js`.
- **Header Controls**: Theme toggle, `Xem Web ↗`, **Đổi mật khẩu** modal (SHA-256 synced to Firebase), `Đăng xuất`.

---

## 6. Directory & File Structure

```text
frontend/wasabi/
├── AGENTS.md                             <-- Dedicated AI agent rules & constraints
├── PROJECT_CONTEXT_AI.md                 <-- This AI handoff & architecture document
└── wasabi-clouldflare/                   <-- PRODUCTION STATIC WEB ROOT (upload this folder to Cloudflare)
    ├── index.html                        <-- Public Homepage (@extends ./components/web/layout.html, data-page="home")
    ├── venue.html                        <-- Venue Detail Page (#anko | #echo | #hibiki, data-page="venue")
    ├── event.html                        <-- Dedicated Events Page (list + detail + shareable event.html#<id>, data-page="event")
    ├── admin.html                        <-- Visual CMS Admin Dashboard (#info | #venues | #news | #gallery | #guide)
    ├── api/
    │   └── site.json                     <-- Seed & fallback JSON for all 3 venues, news, experiences, media & info
    ├── css/
    │   └── style.css                     <-- Agrie-inspired editorial styles, pastel hero, pill buttons, sticky tabs, dark mode
    ├── img/
    │   ├── hero-wasabi.jpg               <-- Fallback hero photograph
    │   ├── venue-sushi.jpg               <-- Fallback Anko photograph
    │   ├── venue-echo.jpg                <-- Fallback Echo photograph
    │   └── venue-hibiki.jpg              <-- Fallback Hibiki photograph
    ├── components/
    │   ├── admin/
    │   │   └── panels/
    │   │       └── guide.html            <-- Admin CMS User Guide panel (#guide)
    │   └── web/
    │       ├── layout.html               <-- Master layout (header + <main> + footer + #pagetop + detail modal + 2-col fullscreen lightbox)
    │       ├── header.html               <-- 2-tier fixed header + "Cửa hàng" dropdown (#nav-venues-trigger / #nav-venues-dropdown)
    │       ├── hero.html                 <-- Watercolor wash + multi-photo hero slider + circular contact badge
    │       ├── venues.html               <-- Warm-cream 3-venue portrait showcase with overlapping "Xem thêm →" pills
    │       ├── experiences.html          <-- Framed scrollable 3-column store services + progressive expand/collapse controls
    │       ├── news.html                 <-- Asymmetric 2-column Events timeline + frozen filters + link to event.html
    │       ├── footer.html               <-- 4-column #F3F3F3 footer (multi-line per-store hours) + white rounded social card
    │       ├── venue/
    │       │   └── content.html          <-- Frozen store tabs, venue card + map, services (above menu), Grid/List menu, gallery, events
    │       └── event/
    │           └── content.html          <-- Frozen store filter tabs, search, 2-column event list & live detail panel with share link
    └── js/
        ├── main.js                       <-- Homepage orchestrator (`WasabiClientApp.boot`)
        ├── venue.js                      <-- Venue detail page orchestrator
        ├── event.js                      <-- Dedicated Events page orchestrator
        ├── admin.js                      <-- Admin CMS orchestrator (Modal CRUD, sticky tabs, Select Multiple gallery, change password)
        ├── config/                       <-- System config, DB, MCP & API keys ONLY
        │   ├── config.js                 <-- Firebase (`wasabi-firebase`) & Cloudinary (`ystd9hg4` / `wasabi_unsigned`) config
        │   ├── firebase-analytics.js     <-- ES Module initializing Firebase SDK v13.5.1 App & Analytics
        │   ├── tailwind-config.js        <-- Wasabi Editorial Tailwind tokens
        │   ├── storage.js                <-- Unified `window.SiteStorage` ES module facade
        │   └── storage/{cache,settings,providers,file-io}.js
        ├── core/                         <-- Shared app runtime, loaders & UI engines
        │   ├── head.js                   <-- Single shared <head> loader (preconnects, Tailwind CDN, fonts, icons, style.css)
        │   ├── core.js                   <-- Shared bootstrap loader (config, theme, components, i18n, storage, firebase-analytics)
        │   ├── theme.js                  <-- Light/Dark controller (`wasabi_color_mode`)
        │   ├── components.js             <-- Recursive HTML layout & component loader
        │   ├── i18n.js                   <-- Trilingual VI / EN / JA engine (`window.WasabiI18n`)
        │   └── i18n/{vi,en,ja}.js        <-- Language dictionaries
        ├── web/
        │   ├── client-core.js            <-- Single visitor entrypoint (`data-page`), hash scrolling, header shrink & sticky tabs sync
        │   ├── utils.js                  <-- Helpers, structured Detail Modal, 2-col Fullscreen Lightbox with companion info
        │   └── header.js, hero.js, venues.js, experiences.js, news.js, footer.js, venue-detail.js, event-page.js
        └── admin/
            ├── auth.js                   <-- SHA-256 auth (default `admin`, 180-day session, Firebase-synced changePassword)
            ├── media-picker.js           <-- Album state, 50 MB quota enforcement, size probing, Single & Multi-Select Media Picker
            └── utils.js                  <-- `compressImageFile`, `uploadImageToCloudWithMeta`, `formatBytes`, `detectCdnInfo`, `probeImageSize`, `persist`
```

---

## 7. Data Schema (`api/site.json` & Firebase `/site.json`)

- `updatedAt`: ISO timestamp for lightweight Firebase cache validation (`/site/updatedAt.json`).
- `adminAuth`: `{ passwordHash, updatedAt }` — SHA-256 hash synced when admin changes password.
- `info`: Brand tagline, top utility notice, hotline, Zalo URL, area address, hero headline, `heroPhoto`, `heroPhotos[]` (`{ url, caption }`), hours summary (split by `/` or `\n` per store in footer), legal note (`*Vi`, `*En`, `*Ja`).
- `venues`: Array of 3 venue objects (`id: 'anko' | 'echo' | 'hibiki'`), each containing localized `name`, `category`, `shortDesc`, `story`, `address`, `hours`, `phone`, `mapUrl`, `lineUrl`, `photo`, `photos[]` (`{ url, caption }`), `facebookLinks[]` (`{ label, url }`), `menuCategories[]`, and `menu[]` (`{ id, category, nameVi/En/Ja, price, descVi/En/Ja, photo }`).
- `experiences`: Array of store services (`{ id, icon, venueId, price, titleVi/En/Ja, noteVi/En/Ja, descVi/En/Ja, photos[] }`).
- `news`: Array of announcements/events (`{ id, date, type, venueId, titleVi/En/Ja, bodyVi/En/Ja, photos[] }`).
- `mediaAlbums`: Array of albums (`default`, `anko`, `echo`, `hibiki`, plus custom albums).
- `mediaStore`: Array of media records (`{ id, url, albumId, title, bytes, width, height, cdn, createdAt }`) governed by the **50 MB** total quota.
