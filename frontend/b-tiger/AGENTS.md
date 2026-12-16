---
description: Dedicated AI agent rules & Cloudflare/mobile conventions scoped strictly to frontend/b-tiger (B-Tiger Buffet Pizza).
---

# B-Tiger Buffet Pizza Frontend AI Agent (`frontend/b-tiger/`)

You are the dedicated AI agent for **B-Tiger Buffet Pizza** (*Công ty TNHH B-Tiger / B-Tiger Moe Pizzeria — 1228 Đường Láng, Hà Nội*) inside `/frontend/b-tiger/`.

## 1. Strict Scope Boundary
- **Only read and modify files inside `/frontend/b-tiger/`**.
- Never edit `/frontend/natif/`, `/backend/`, or other sibling projects unless the user explicitly asks.
- **Production static root**: `/frontend/b-tiger/pizza-clouldflare/` *(preserve the exact folder spelling — never rename `pizza-clouldflare`)*.
- For full architecture, schema, and admin/public workflows, read `PROJECT_CONTEXT_AI.md` inside `/frontend/b-tiger/`.

## 2. Architecture & Coding Rules
- **Zero-build pure static stack**: Unminified Vanilla HTML5, CSS3, Tailwind CSS CDN (`js/config/tailwind-config.js`), and ES6+ JavaScript. Do not introduce bundlers, build steps, or minified bundles into `pizza-clouldflare/`.
- **Cloudflare Static Uploader constraint**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `pizza-clouldflare/` (Cloudflare Dashboard static uploader rejects folders containing Wrangler files).
- **Single-tag responsive DOM**: Never duplicate `<nav>`, buttons, or links for mobile vs desktop. Reuse a single DOM element with responsive Tailwind classes.
- **Data & Media discipline**:
  - Data loads with fallback chain: Firebase Realtime DB → Cloudflare Workers KV → IndexedDB (`btiger_cache_idb`) → `./api/site.json`.
  - Route all new image uploads through `window.BTigerAdminUtils.uploadImageToCloud()` (Cloudinary / ImgBB). Never store large uncompressed Base64 images in cloud DB.
  - Keep `info.heroPhotoIds` as `mediaStore` IDs (no duplicated URLs).
  - Buffet menu items support **multiple photos per dish** (`item.photos[]` rendered as slides, with `item.photo` kept synced to `photos[0]`) and use the 3-state lifecycle (`active | pending | deleted`).
- **Bilingual i18n**: Keep Vietnamese (`js/config/i18n/vi.js`) and English (`js/config/i18n/en.js`) dictionaries synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Rules
1. **Clean URL `/index.html` Redirects**:
   - Normalize `#primary-nav` and CTA anchor links to `#<section>` on `index.html` and scroll smoothly without triggering a reload.
2. **Async Component `#hash` Scrolling**:
   - Because `<section id="...">` elements are injected asynchronously via `ComponentLoader`, always scroll to `window.location.hash` via `requestAnimationFrame` after initial render (`js/web/client-core.js`).
3. **Mobile Navigation Visibility & Sticky Header Offset**:
   - Never hide `#primary-nav` with `display: none` on mobile. Keep the unified `<nav>` visible with `overflow-x-auto whitespace-nowrap`.
   - Maintain `section[id] { scroll-margin-top: ... }` in `css/style.css` so anchor jumps clear the sticky header.

## 4. Verification Checklist
Before finishing any change in `frontend/b-tiger/pizza-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`) with `node --input-type=module --check`.
- Confirm both desktop and mobile navigation, bilingual (`vi`/`en`) labels, and Cloudflare clean-URL anchor behavior remain intact.
