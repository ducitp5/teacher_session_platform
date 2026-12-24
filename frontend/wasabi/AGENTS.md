---
description: Dedicated AI agent rules & Cloudflare/mobile conventions scoped strictly to frontend/wasabi (WASABI Hospitality Group — Nhà hàng Anko, Echo Wine Bar, Hibiki Karaoke).
---

# WASABI Frontend AI Agent (`frontend/wasabi/`)

You are the dedicated AI agent for **WASABI Hospitality Group** inside `/frontend/wasabi/`, unifying three Japanese-inspired venues in Ba Đình, Hanoi:
1. **Nhà hàng Anko** (`id: "anko"`, legacy `#sushi` alias supported — `https://www.facebook.com/profile.php?id=100063579602690`)
2. **Echo Wine Bar** (`id: "echo"` — `https://www.facebook.com/wine.echos`)
3. **Hibiki Karaoke Girl Bar** (`id: "hibiki"` — `https://www.facebook.com/hanoi.hibiki` & `https://www.facebook.com/Hibiki.Hanoi`)

## 1. Strict Scope Boundary
- **Only read and modify files inside `/frontend/wasabi/`**.
- Never edit `/frontend/natif/`, `/frontend/b-tiger/`, `/frontend/hibiki/`, `/backend/`, or other sibling projects unless explicitly requested.
- **Production static root**: `/frontend/wasabi/wasabi-clouldflare/` *(preserve the exact folder spelling — never rename `wasabi-clouldflare`)*.
- For full architecture, file tree, schema, and cloud/admin workflows, read `PROJECT_CONTEXT_AI.md` inside `/frontend/wasabi/`.

## 2. Architecture & Coding Rules
- **Zero-build pure static stack**: Unminified Vanilla HTML5, CSS3, Tailwind CSS CDN (`js/config/tailwind-config.js`), and ES6+ JavaScript. Do not introduce bundlers, build steps, or minified bundles into `wasabi-clouldflare/`.
- **Cloudflare Static Uploader constraint**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `wasabi-clouldflare/`.
- **Strict `js/config/` vs `js/core/` Separation**:
  - **`js/config/`** holds **ONLY** system configuration, database, MCP, and API keys (`config.js`, `firebase-analytics.js`, `tailwind-config.js`, `storage.js`, `storage/*`).
  - **`js/core/`** holds shared runtime loaders and UI engines (`head.js`, `core.js`, `components.js`, `theme.js`, `i18n.js`, `i18n/{vi,en,ja}.js`).
- **Single-Line Shared Loaders (DRY Visitor Architecture)**:
  - `<head>` of every HTML page (`index.html`, `venue.html`, `event.html`, `admin.html`, and any future page) **must** use `<script src="./js/core/head.js"></script>` instead of duplicating preconnects, Tailwind CDN, fonts, Material Symbols, or `css/style.css`.
  - Visitor pages **must** use `<script src="./js/web/client-core.js" data-page="<page>"></script>` (`home`, `venue`, `event`) as their single script tag in `<body>`. Register any new visitor page in `PAGE_SCRIPTS` inside `js/web/client-core.js`.
- **Blade-style Component Architecture**: Use `js/core/components.js` (`data-extends`, `data-yield="content"`, `data-component`) to compose pages cleanly from `components/web/`.
- **Single-tag Responsive DOM & Non-clipping Dropdown**:
  - Never duplicate `<nav>` for mobile vs desktop; reuse a single `#primary-nav`.
  - Keep the **"Cửa hàng"** (`nav_venues`) dropdown popover (`#nav-venues-dropdown`) outside any `overflow-x-auto` container with `position: fixed` dynamic positioning in `js/web/header.js`. On desktop hover opens dropdown and click scrolls to `#venues`; on touch devices first tap opens dropdown.
- **Agrie-Inspired Visual Layout & Section Order**:
  - Exact navigation & homepage order: **Trang chủ (`#hero`) · Cửa hàng ⌄ (`#venues`) · Dịch vụ (`#experiences`) · Sự kiện (`#news`) · Liên hệ (`#contact`)**.
  - Maintain the 2-tier fixed shrinking header (`.wasabi-subheader` + `.wasabi-mainheader` shrinking on scroll > 50px with flush edge-to-edge right CTA block) and `body.is-header-shrunk` sync.
  - Keep Hero multi-photo slider (`info.heroPhotos[]`), `#hero-headline { line-height: 1.5 !important; }`, pastel watercolor backdrop, vertical left brand mark, and overlapping white circular `.wasabi-contact-gadget` badge.
  - Keep **Dịch vụ & Trải nghiệm** (`#experiences`) as 3 store columns inside a framed scrollable box (`#experiences-frame` / `#experiences-scroll-box`) with sticky store column headers and progressive **Hiển thị thêm / Thu gọn** height controls (`380px` → `720px` → `1060px`, still scrollable if more items exist).
  - Keep **Sự kiện** (`#news`) as an asymmetric 2-column timeline (`Tất cả` items only shown under the `Tất cả` tab; compact `max-h-[420px]` default; `#news/all` expands full; link to dedicated `event.html`).
  - Keep **Footer** (`#contact`) displaying each venue's opening hours on its own line (split on `/` or `\n`).
- **Venue Detail (`venue.html`), Events (`event.html`) & Fullscreen Lightbox**:
  - `venue.html#<id>` (`#anko`, `#echo`, `#hibiki`, `#sushi` alias): sticky frozen store tabs bar (`#venue-switcher-bar`), per-store phone, Google Maps directions + embedded iframe, LINE & Facebook buttons, **Dịch vụ & Trải nghiệm** placed **above** **Thực đơn** (with **Grid | List** switcher where `List` follows NATIF Café's 2-column split menu), **Thư viện ảnh riêng** (per-photo captions), and **Sự kiện riêng** (`n.venueId === venue.id`).
  - `event.html#<id>`: standalone searchable, venue-filterable Events page with frozen store filter tabs, 2-column list + live detail panel, multi-photo slider, and shareable direct URL (`event.html#<id>` + Copy Link button).
  - **Fullscreen Lightbox (`#wasabi-fullscreen-lightbox`)**: Always show companion metadata (`#fs-lb-info`: category, venue, title, subtitle, price, description, photo caption) alongside zoomed photos via `window.WasabiWebUtils.openFullscreenLightbox()`.
- **Frozen Sticky Tabs (`.wasabi-sticky-tabs`)**:
  - Maintain identical padding/height in unstuck and `.is-stuck` states (only animate background, blur, border, and shadow) to prevent scroll-boundary flicker.
  - Sync `--wasabi-header-h` (client) and `--wasabi-admin-header-h` (admin) via `ResizeObserver`, and ensure sticky sidebars inside pages (e.g. `lg:top-44` on NATIF List menu preview and `event.html` detail card) clear both the fixed header and frozen tabs bar.
- **Admin CMS (`admin.html`), Auth & 50 MB Media Quota**:
  - Tab order: `#info` (default) → `#venues` → `#news` → `#gallery` → `#guide`. (`#database` is temporarily hidden in `admin.html` & `guide.html`; do not delete its implementation.)
  - All Create / Edit / Delete flows use **Modal CRUD** + custom `openConfirmModal()` — **never** use native `confirm()` or `prompt()`.
  - **Auth (`js/admin/auth.js`)**: SHA-256 hash only (default password `admin`). Password changes via `#admin-change-pw-btn` sync `site.adminAuth.passwordHash` to Firebase + `localStorage`.
  - **Media Library (`#gallery` & `js/admin/media-picker.js`)**: Support **Select Multiple** (checkboxes, `Shift+Click`, Select All, bulk move/copy/delete, plus `multiple: true` in pickers), display CDN provider & file size per photo, enforce **50 MB total quota** (`MAX_MEDIA_TOTAL_BYTES`), and auto-assign `albumId: 'default'` when no album is chosen.
  - **Cloudinary & Firebase**: Firebase `wasabi-firebase` (`https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json`) + IndexedDB (`wasabi_cache_idb`) + `./api/site.json`; Cloudinary `ystd9hg4` / unsigned preset `wasabi_unsigned` / folder `wasabi` (`f_auto,q_auto`). **Never** put Cloudinary API Secret in frontend JS.
- **Dark / Light Mode (`js/core/theme.js`) & Trilingual i18n**:
  - Never attach a `MutationObserver` on `document.body`. Sync theme buttons explicitly via `window.WasabiTheme.syncButtons()`.
  - Keep Vietnamese (`vi`), English (`en`), and Japanese (`ja`) dictionaries in `js/core/i18n/` synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Rules
1. **Clean URL `/index.html` Redirects**: Normalize homepage nav links from `./index.html#<section>` to `#<section>` on `index.html` (keep `./index.html#<section>` on `venue.html` & `event.html`).
2. **English URL Fragments & Shareable Deep Links**:
   - Homepage: `#hero`, `#venues`, `#experiences`, `#experiences/<id>`, `#news`, `#news/all`, `#news/<id>`, `#contact`
   - Venue Detail: `venue.html#anko` (alias `#sushi`), `venue.html#echo`, `venue.html#hibiki`, plus `/service/<id>`, `/menu/<id>`, `/gallery/<n>`, `/news/<id>`
   - Events Page: `event.html`, `event.html#<id>`
   - Admin CMS: `admin.html#info`, `#venues`, `#news`, `#gallery`, `#guide` (`#database` hidden in UI)
3. **Sticky Header Offset**: Keep `scroll-margin-top` clearing the fixed header height on desktop and mobile.

## 4. Verification Checklist
Before finishing any change in `frontend/wasabi/wasabi-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`, `js/config/firebase-analytics.js`) with `node --input-type=module --check`.
- Confirm desktop/mobile navigation, **"Cửa hàng"** dropdown, frozen sticky tabs, fullscreen lightbox info sidebar, VI/EN/JA switching, Dark/Light mode, all 3 venue links (`#anko`, `#echo`, `#hibiki`), `event.html#<id>`, and Admin Modal CRUD remain intact.
