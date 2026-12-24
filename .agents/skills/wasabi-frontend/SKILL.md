---
name: wasabi-frontend
description: >-
  Dedicated AI agent workflow and constraints for the WASABI Hospitality Group frontend
  (Nhà hàng Anko, Echo Wine Bar, Hibiki Karaoke Girl Bar) under frontend/wasabi/.
  Use this skill whenever the user asks to inspect, edit, debug, or deploy anything in
  frontend/wasabi/ or wasabi-clouldflare/.
---

# WASABI Frontend Specialist (`frontend/wasabi/`)

## Scope
Operate **strictly inside `frontend/wasabi/`** (production static root: `frontend/wasabi/wasabi-clouldflare/`). Do not modify `frontend/natif/`, `frontend/b-tiger/`, `frontend/hibiki/`, `backend/`, or other projects unless explicitly asked.

## Required Context
Before making edits:
1. Read `frontend/wasabi/AGENTS.md` for active rules, Agrie-inspired visual layout guidelines, centralized head/script loaders, sticky-tabs/lightbox conventions, and Cloudflare/mobile constraints.
2. Read `frontend/wasabi/PROJECT_CONTEXT_AI.md` for full architecture, file tree, Firebase (`wasabi-firebase`), Cloudinary (`ystd9hg4`), `/site.json` schema, and Admin CMS workflows.

## Core Rules & Lessons Learned
- **Zero-build static site**: Keep `wasabi-clouldflare/` pure unminified HTML5, CSS3, Tailwind CDN, and ES6+ JS. Never rename `wasabi-clouldflare/`. Never add `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside it.
- **Centralized Single-Line Loaders & Clean Folder Separation**:
  - **`js/config/` is strictly for system config, database, MCP, and API keys** (`config.js`, `firebase-analytics.js`, `tailwind-config.js`, `storage.js`, `storage/*`). Put shared runtime/UI engines (`head.js`, `core.js`, `components.js`, `theme.js`, `i18n.js`, `i18n/*`) inside **`js/core/`**.
  - Always include `<script src="./js/core/head.js"></script>` once in `<head>`. Never duplicate Tailwind/font/CSS tags in HTML pages.
  - Always include `<script src="./js/web/client-core.js" data-page="<page>"></script>` once at the end of `<body>` on visitor pages (`data-page="home"`, `data-page="venue"`, `data-page="event"`). Register any new visitor page's scripts in `PAGE_SCRIPTS` inside `js/web/client-core.js`.
- **3 Venues Unified**:
  - **Nhà hàng Anko** (`id: "anko"`, legacy `#sushi` alias supported): `https://www.facebook.com/profile.php?id=100063579602690`
  - **Echo Wine Bar** (`id: "echo"`): `https://www.facebook.com/wine.echos`
  - **Hibiki Karaoke Girl Bar** (`id: "hibiki"`): `https://www.facebook.com/hanoi.hibiki` & `https://www.facebook.com/Hibiki.Hanoi`
- **Agrie-Inspired Layout & Active UX Patterns**:
  - **Navigation & Section Order**: **Trang chủ** (`#hero`) → **Cửa hàng ⌄** (`#venues`, fixed non-clipping dropdown `#nav-venues-dropdown`; hover opens, click scrolls to `#venues`) → **Dịch vụ** (`#experiences`, 3 store columns inside framed scrollable box with progressive *Hiển thị thêm / Thu gọn* and sticky column headers) → **Sự kiện** (`#news`, compact scrollable timeline expanding full at `#news/all`, plus dedicated `event.html#<id>` page) → **Liên hệ** (`#contact`, 4-column footer with each venue's hours on its own line).
  - **Hero**: Multi-photo slides (`info.heroPhotos[]`), `#hero-headline { line-height: 1.5 !important; }`, click-to-zoom fullscreen.
  - **Venue Detail (`venue.html#<id>`)**: Sticky frozen store tabs (`#venue-switcher-bar`), per-store phone/Google Maps embed/LINE/Facebook, **Dịch vụ & Trải nghiệm** above **Thực đơn** (Grid | NATIF-style 2-column split List), **Thư viện ảnh riêng** (per-photo captions), and **Sự kiện riêng** (`n.venueId === venue.id`).
  - **Dedicated Events (`event.html#<id>`)**: Sticky store filter bar + search + 2-column split (list + full detail panel with direct shareable URL `event.html#<id>` and 1-click Copy Link).
  - **Fullscreen Lightbox (`#wasabi-fullscreen-lightbox`)**: 2-column responsive layout with companion info sidebar (`#fs-lb-info`: category, venue, title, subtitle, price, description, photo caption, and prev/next sync). Always pass rich slide metadata to `window.WasabiWebUtils.openFullscreenLightbox()`.
  - **Frozen Store Tabs (`.wasabi-sticky-tabs`)**: Used on `venue.html`, `event.html`, `index.html#news`, and `admin.html` (`#venues`, `#news`, `#gallery`); synced dynamically via `--wasabi-header-h` / `--wasabi-admin-header-h`.
- **Admin CMS (`admin.html`) & Cloud Services**:
  - Tab order: **Thông tin chung (`#info`, default)** → **Cửa hàng & Menu (`#venues`)** → **Sự kiện (`#news`)** → **Kho ảnh (`#gallery`)** → **Hướng dẫn (`#guide`)**. (`#database` is temporarily hidden via comment in `admin.html` and `hidden` in `guide.html`; keep its handler code intact.)
  - Full **Modal CRUD** + custom `openConfirmModal()` (never use native `confirm()` / `prompt()`).
  - **Auth (`js/admin/auth.js`)**: SHA-256 only (default password `admin`), supports **Đổi mật khẩu** modal in CMS header syncing `site.adminAuth.passwordHash` to Firebase + `localStorage`.
  - **Media Library (`#gallery` & `js/admin/media-picker.js`)**: Select Multiple (checkboxes, `Shift+Click`, Select All, bulk move album, bulk copy CDN URLs, bulk delete), displays CDN host & file size per photo, enforces **50 MB total quota** (`MAX_MEDIA_TOTAL_BYTES`), uploads without album default to `default`.
  - **Firebase + Cloudinary**: Firebase project `wasabi-firebase` (`js/config/config.js` + Analytics v13.5.1 + Realtime DB `/site.json`); Cloudinary `ystd9hg4` / unsigned preset `wasabi_unsigned` / folder `wasabi` (`f_auto,q_auto`). **Never** put Cloudinary API Secret in frontend JS.
- **Cloudflare Clean URLs, Theme & i18n**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` (keep `./index.html#<id>` on `venue.html` & `event.html`).
  - Keep `#primary-nav` single-tag responsive, `js/core/theme.js` (`wasabi_color_mode`) free of `MutationObserver`, and trilingual dictionaries (`js/core/i18n/{vi,en,ja}.js`) synchronized.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`, `js/config/firebase-analytics.js`): `node --input-type=module --check < <file>`
