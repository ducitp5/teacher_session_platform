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
  - Live data lives in Firebase Realtime DB (`natif-firebase`) with IndexedDB (`natif_cache_idb`) caching and `./api/site.json` fallback.
  - Route all new image uploads through `window.NatifAdminUtils.uploadImageToCloud()` (Cloudinary `dxr3fz1s`, preset `w47wuqhx`, folder `natif`). Never store uncompressed Base64 images in Firebase.
  - Keep `info.heroPhotoIds`, `apartments['1br'].slidePhotoIds`, `apartments['2br'].slidePhotoIds`, and `cafe.slidePhotoIds` as `mediaStore` IDs (no duplicated URLs).
  - Café menu items allow **strictly 1 photo per drink** (`item.photo`) and use the 3-state lifecycle (`active | pending | deleted`).
- **Booking policy**: Direct Phone / Zalo / WhatsApp only (`093 305 1007`). Keep online booking forms & quick-book CTAs commented out unless explicitly requested.
- **Bilingual i18n**: Keep Vietnamese (`js/config/i18n/vi.js`) and English (`js/config/i18n/en.js`) dictionaries synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Lessons (From Project History)
Because `stitch-clouldflare/` loads HTML sections asynchronously via `data-extends` / `data-component` (`js/config/components.js`) and is deployed to Cloudflare Workers Static Assets (`https://natif.vn-jp.workers.dev`):
1. **Clean URL `/index.html` Redirects**:
   - Local IntelliJ previews serve `.../index.html`, whereas Cloudflare strips `index.html` via redirect (`/`).
   - Shared header anchor links (`./index.html#<section>`) **must** be normalized to same-page `#<section>` on the homepage (while staying `./index.html#<section>` on `detail.html`), and same-page clicks should smoothly scroll without triggering a full reload.
2. **Async Component `#hash` Scrolling**:
   - Because `<section id="...">` elements are injected asynchronously after initial HTML parse, the browser's native initial hash scroll fires too early.
   - Always ensure direct hash URLs (e.g., `/#thu-vien`, `/#cafe`, or links coming from `detail.html`) scroll to the target element via `requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }))` once components and initial data render.
3. **Mobile Navigation Visibility & Sticky Header Offset**:
   - Never hide `#primary-nav` with `display: none` on mobile (`<= 820px`). Keep the unified `<nav>` visible across all viewports (compact horizontal row below the brand on mobile, inline on desktop) with `overflow-x-auto whitespace-nowrap`.
   - Ensure section `scroll-margin-top` accounts for the full sticky header height on both desktop and two-row mobile layouts so anchor jumps never hide section headings under the sticky header.

## 4. Verification Checklist
Before finishing any change in `frontend/natif/stitch-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`) with `node --input-type=module --check`.
- Confirm both desktop and mobile (`<= 820px`) navigation, bilingual (`vi`/`en`) labels, and Cloudflare clean-URL anchor behavior remain intact.
