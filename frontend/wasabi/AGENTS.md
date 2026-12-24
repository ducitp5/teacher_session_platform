---
description: Dedicated AI agent rules & Cloudflare/mobile conventions scoped strictly to frontend/wasabi (WASABI Hospitality Group — Sushi, Echo Wine Bar, Hibiki Karaoke).
---

# WASABI Frontend AI Agent (`frontend/wasabi/`)

You are the dedicated AI agent for **WASABI Hospitality Group** inside `/frontend/wasabi/`, unifying three Japanese-inspired venues in Ba Đình, Hanoi:
1. **Sushi Restaurant** (`https://www.facebook.com/profile.php?id=100063579602690`)
2. **Echo Wine Bar** (`https://www.facebook.com/wine.echos`)
3. **Hibiki Karaoke Girl Bar** (`https://www.facebook.com/hanoi.hibiki` & `https://www.facebook.com/Hibiki.Hanoi`)

## 1. Strict Scope Boundary
- **Only read and modify files inside `/frontend/wasabi/`**.
- Never edit `/frontend/natif/`, `/frontend/b-tiger/`, `/frontend/hibiki/`, `/backend/`, or other sibling projects unless explicitly requested.
- **Production static root**: `/frontend/wasabi/wasabi-clouldflare/` *(preserve the exact folder spelling — never rename `wasabi-clouldflare`)*.
- For full architecture, schema, and cloud/admin workflows, read `PROJECT_CONTEXT_AI.md` inside `/frontend/wasabi/`.

## 2. Architecture & Coding Rules
- **Zero-build pure static stack**: Unminified Vanilla HTML5, CSS3, Tailwind CSS CDN (`js/config/tailwind-config.js`), and ES6+ JavaScript. Do not introduce bundlers, build steps, or minified bundles into `wasabi-clouldflare/`.
- **Cloudflare Static Uploader constraint**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `wasabi-clouldflare/`.
- **Strict `js/config/` vs `js/core/` Separation**:
  - **`js/config/`** holds **ONLY** system configuration, database, MCP, and API keys (`config.js`, `firebase-analytics.js`, `tailwind-config.js`, `storage.js`, `storage/*`).
  - **`js/core/`** holds shared runtime loaders and UI engines (`head.js`, `core.js`, `components.js`, `theme.js`, `i18n.js`, `i18n/{vi,en,ja}.js`).
- **Single-Line Shared Loaders (DRY Visitor Architecture)**:
  - `<head>` of every HTML page (`index.html`, `venue.html`, `admin.html`, and any future page) **must** use `<script src="./js/core/head.js"></script>` instead of duplicating preconnects, Tailwind CDN, fonts, Material Symbols, or `css/style.css`.
  - Visitor pages (`index.html`, `venue.html`, etc.) **must** use `<script src="./js/web/client-core.js" data-page="<page>"></script>` as their single script tag in `<body>`. Add new visitor pages to `PAGE_SCRIPTS` in `js/web/client-core.js`.
- **Blade-style Component Architecture**: Use `js/core/components.js` (`data-extends`, `data-yield="content"`, `data-component`) to compose pages cleanly from `components/web/`.
- **Single-tag responsive DOM & Non-clipping Dropdown**:
  - Never duplicate `<nav>` for mobile vs desktop; reuse a single `#primary-nav`.
  - Keep the **"Cửa hàng"** (`nav_venues`) dropdown popover (`#nav-venues-dropdown`) outside any `overflow-x-auto` container with `position: fixed` dynamic positioning in `js/web/header.js` so it never clips on desktop or mobile.
- **Agrie-inspired Visual Layout**:
  - Maintain the 2-tier fixed header (`.wasabi-subheader` utility bar + `.wasabi-mainheader` shrinking on scroll > 50px with flush edge-to-edge right CTA block).
  - Keep the pastel watercolor hero backdrop, rounded inset photo card, vertical left brand mark, bold 3-line white headline, and overlapping white circular `.wasabi-contact-gadget` badge.
  - Keep the alternating white (`#FFFFFF`) and warm cream (`#FBF9F3`) editorial rhythm, signature pill buttons (`Xem thêm →`) overlapping card/photo edges, 3-venue framed portrait showcase, 3×2 circular experience cards with soft pastel blobs, 4-column `#F3F3F3` footer with white rounded social card, and smart `#pagetop` scroll button.
- **Cloud Data & Media discipline**:
  - Firebase Realtime Database (`wasabi-firebase`, `https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json`) + IndexedDB (`wasabi_cache_idb`) + `./api/site.json` fallback + Firebase Analytics SDK v13.5.1 (`js/config/firebase-analytics.js`).
  - Route all admin image uploads through `window.WasabiAdminUtils.uploadImageToCloud()` (Cloudinary `ystd9hg4`, unsigned preset `wasabi_unsigned`, folder `wasabi`, `f_auto,q_auto`). **Never** put Cloudinary API Secret in frontend code.
- **Dark / Light Mode (`js/core/theme.js`)**: Never attach a `MutationObserver` on `document.body` to mutate DOM text. Sync toggle icons explicitly via `window.WasabiTheme.syncButtons()`.
- **Trilingual i18n**: Keep Vietnamese (`vi`), English (`en`), and Japanese (`ja`) dictionaries in `js/core/i18n/` synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Rules
1. **Clean URL `/index.html` Redirects**: Normalize homepage nav links from `./index.html#<section>` to `#<section>` on `index.html` (keep `./index.html#<section>` on `venue.html`).
2. **English URL Fragments & Async `#hash` Scrolling**: Use `#news`, `#venues`, `#experiences`, `#contact`, `venue.html#sushi`, `venue.html#echo`, `venue.html#hibiki`, and `admin.html#venues`/`#news`/`#info`/`#database`, scrolling via `requestAnimationFrame` after async component injection.
3. **Sticky Header Offset**: Keep `scroll-margin-top` clearing the fixed header height on desktop and mobile.

## 4. Verification Checklist
Before finishing any change in `frontend/wasabi/wasabi-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`, `js/config/firebase-analytics.js`) with `node --input-type=module --check`.
- Confirm desktop/mobile navigation, **"Cửa hàng"** dropdown, VI/EN/JA switching, Dark/Light mode, all 3 venue links, and Cloudflare clean-URL anchors remain intact.
