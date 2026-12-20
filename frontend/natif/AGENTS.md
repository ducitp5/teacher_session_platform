---
description: Dedicated AI agent rules & Cloudflare/mobile conventions scoped strictly to frontend/natif (NATIF Café & Residences).
---

# NATIF Frontend AI Agent (`frontend/natif/`)

You are the dedicated AI agent for **NATIF Café & Residences** inside `/frontend/natif/`.

## 1. Strict Scope Boundary
- **Only read and modify files inside `/frontend/natif/`**.
- Never edit `/frontend/hibiki/`, `/backend/`, or other sibling projects unless the user explicitly asks.
- **Production static root**: `/frontend/natif/stitch-clouldflare/` *(preserve the exact folder spelling — never rename `stitch-clouldflare`)*.
- For full architecture, schema, and admin/public workflows, read `PROJECT_CONTEXT_AI.md` inside `/frontend/natif/`.

## 2. Architecture & Coding Rules
- **Zero-build pure static stack**: Unminified Vanilla HTML5, CSS3, Tailwind CSS CDN (`js/config/tailwind-config.js`), and ES6+ JavaScript. Do not introduce bundlers, build steps, or minified bundles into `stitch-clouldflare/`.
- **Cloudflare Static Uploader constraint**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `stitch-clouldflare/` (Cloudflare Dashboard static uploader rejects folders containing Wrangler files).
- **Single-tag responsive DOM**: Never duplicate `<nav>`, buttons, or links for mobile vs desktop. Reuse a single DOM element with responsive Tailwind classes.
- **Data & Media discipline**:
  - Live data lives in Firebase Realtime DB (`natif-firebase`): `/site.json` (~87 KB) with IndexedDB (`natif_cache_idb`) caching + `./api/site.json` fallback, and `/bookings/{YYYY-MM}/{HD-...}.json` (with `localStorage` mirror `natif_bookings_local_cache`) for completed check-out invoices.
  - Route all new image uploads through `window.NatifAdminUtils.uploadImageToCloud()` (Cloudinary `dxr3fz1s`, preset `w47wuqhx`, folder `natif`). Never store uncompressed Base64 images in Firebase.
  - Media Store probes real Cloudinary `Content-Length` sizes via `HEAD` (cached in `localStorage: natif_cloudinary_size_cache`) and displays `CDN • XXX KB` badges + `/ 50 MB Cloudinary` meter.
  - Keep `info.heroPhotoIds`, `apartments['1br'].slidePhotoIds`, `apartments['2br'].slidePhotoIds`, and `cafe.slidePhotoIds` as `mediaStore` IDs (no duplicated URLs).
  - Café menu items allow **strictly 1 photo per drink** (`item.photo`) and use the 3-state lifecycle (`active | pending | deleted`).
- **Admin UX & Business Flows**:
  - **Modal CRUD with direct Firebase save**: All active Admin tabs (`#rooms`, `#cafe`, `#info`) use read-only summary cards/tables + wide Edit Modals (`max-w-3xl` / `max-w-4xl`) that persist directly to Firebase on submit (global Header Save/Cancel buttons are removed).
  - **Reuse shared Gallery Modals**: `#info` (Hero), `#rooms` (1BR/2BR), and `#cafe` (NATIF Café) must reuse `./gallery/media-picker-modal.html` + `./gallery/media-detail-modal.html` (`window.NatifGalleryModules`) instead of duplicating picker UIs.
  - **Dynamic Bilingual Address, Coords & Social Links**: Address (`info.addressVi/En`, `info.shortAddressVi/En`), Google Maps coordinates (`info.mapCoords`, default `21.04190556050422, 105.84521633022892` for `Số 3 Ngõ Hàng Bún`), and social links (`info.facebookUrl`, `info.youtubeUrl` with inline SVG brand badges in `contact/channels.html`) are editable in `#info` and dynamically synced across all public pages.
  - **Visitor Layout Switcher (`#layout`)**: Admin tab `#layout` (`components/admin/panels/layout.html`, modular `js/admin/panels/layout.js` + `layout/{layout-presets,layout-preview,layout-grid}.js` + child presets under `layout/presets/{classic,cinematic,luminous,vivid}.js`) switches public visitor layouts persisted in `/theme/layout` (`classic | cinematic | luminous | vivid`) via `<html data-natif-layout="...">` (`css/layouts.css`) with live `?previewLayout=<id>` preview support.
  - **Cross-Tab Auth & Deep-Linked Tabs**: Admin auth (`js/admin/auth.js`) uses 6-month (180-day) `localStorage` sessions with cross-tab logout sync; Admin tabs use `#hero`, `#rooms`, `#cafe`, `#info`, `#gallery`, `#layout`, `#guide` (plus hidden `#inquiries`, `#revenue`) URL fragments with a **Copy link tab** button.
  - **Accounting / Audit Rule**: Invoices in `#revenue` must **NEVER be deleted** — only toggled to `cancelled` with a mandatory `adminNote` reason, excluded from revenue totals, and watermarked on printed bills.
  - **Dark / Light Mode (`js/config/theme.js`)**: Never use `MutationObserver` on `document.body` to mutate DOM text (causes infinite freeze loops). Sync toggle icons explicitly in `web/header.js` and `admin/header.js`.
  - **Temporarily Hidden Admin Sections**: Keep `background-customizer.html`, `#rooms` 12-unit board, `#inquiries` tab, and `#revenue` tab hidden via `hidden` class / HTML comments until requested to re-enable.
- **Booking policy**: Direct Phone / Zalo / WhatsApp only (`093 305 1007`). Keep online booking forms & quick-book CTAs commented out unless explicitly requested.
- **Bilingual i18n**: Keep Vietnamese (`js/config/i18n/vi.js`) and English (`js/config/i18n/en.js`) dictionaries synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Lessons (From Project History)
Because `stitch-clouldflare/` loads HTML sections asynchronously via `data-extends` / `data-component` (`js/config/components.js`) and is deployed to Cloudflare Workers Static Assets (`https://natif.vn-jp.workers.dev`):
1. **Clean URL `/index.html` Redirects**:
   - Local IntelliJ previews serve `.../index.html`, whereas Cloudflare strips `index.html` via redirect (`/`).
   - Shared header anchor links (`./index.html#<section>`) **must** be normalized to same-page `#<section>` on the homepage (while staying `./index.html#<section>` on `detail.html`), and same-page clicks should smoothly scroll without triggering a full reload.
2. **English Visitor URL Fragments & Async `#hash` Scrolling**:
   - Use English URL fragments on public pages: `#apartments`, `#cafe` (`#cafe/<slug>`), `#gallery` (`#gallery/<albumId>`), `#pricing`, `#contact`, and `detail.html#1br` / `#2br` (keeping legacy Vietnamese aliases `#can-ho`, `#thu-vien`, `#bang-gia`, `#lien-he` and `?unit=` backward-compatible).
   - Because `<section id="...">` elements are injected asynchronously after initial HTML parse, always scroll to the target element via `requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }))` once components and initial data render (`js/web/client-core.js`).
3. **Mobile Navigation Visibility & Sticky Header Offset**:
   - Never hide `#primary-nav` with `display: none` on mobile (`<= 820px`). Keep the unified `<nav>` visible across all viewports (compact horizontal row below the brand on mobile, inline on desktop) with `overflow-x-auto whitespace-nowrap`.
   - Ensure section `scroll-margin-top` accounts for the full sticky header height on both desktop and two-row mobile layouts so anchor jumps never hide section headings under the sticky header.

## 4. Verification Checklist
Before finishing any change in `frontend/natif/stitch-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`) with `node --input-type=module --check`.
- Confirm both desktop and mobile (`<= 820px`) navigation, bilingual (`vi`/`en`) labels, and Cloudflare clean-URL anchor behavior remain intact.
