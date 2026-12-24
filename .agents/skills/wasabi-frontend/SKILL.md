---
name: wasabi-frontend
description: >-
  Dedicated AI agent workflow and constraints for the WASABI Hospitality Group frontend
  (Sushi Restaurant, Echo Wine Bar, Hibiki Karaoke Girl Bar) under frontend/wasabi/.
  Use this skill whenever the user asks to inspect, edit, debug, or deploy anything in
  frontend/wasabi/ or wasabi-clouldflare/.
---

# WASABI Frontend Specialist (`frontend/wasabi/`)

## Scope
Operate **strictly inside `frontend/wasabi/`** (production static root: `frontend/wasabi/wasabi-clouldflare/`). Do not modify `frontend/natif/`, `frontend/b-tiger/`, `frontend/hibiki/`, `backend/`, or other projects unless explicitly asked.

## Required Context
Before making edits:
1. Read `frontend/wasabi/AGENTS.md` for active rules, Agrie-inspired visual layout guidelines, centralized head/script loaders, and Cloudflare/mobile constraints.
2. Read `frontend/wasabi/PROJECT_CONTEXT_AI.md` for full architecture, Firebase (`wasabi-firebase`), Cloudinary (`ystd9hg4`), `/site.json` schema, and Admin CMS workflows.

## Core Rules & Lessons Learned
- **Zero-build static site**: Keep `wasabi-clouldflare/` pure unminified HTML5, CSS3, Tailwind CDN, and ES6+ JS. Never rename `wasabi-clouldflare/`. Never add `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside it.
- **Centralized Single-Line Loaders & Clean Folder Separation**:
  - **`js/config/` is strictly for system config, database, MCP, and API keys** (`config.js`, `firebase-analytics.js`, `tailwind-config.js`, `storage.js`, `storage/*`). Put shared runtime/UI engines (`head.js`, `core.js`, `components.js`, `theme.js`, `i18n.js`, `i18n/*`) inside **`js/core/`**.
  - Always include `<script src="./js/core/head.js"></script>` once in `<head>` (injects preconnects, Tailwind CDN, `tailwind-config.js`, Google Fonts, Material Symbols, `css/style.css`). Never duplicate those tags in individual HTML pages.
  - Always include `<script src="./js/web/client-core.js" data-page="<page>"></script>` once at the end of `<body>` on visitor pages (`data-page="home"` or `data-page="venue"`). Register any new visitor page's scripts in `PAGE_SCRIPTS` inside `js/web/client-core.js`.
- **Agrie-inspired Japanese editorial layout**: Preserve the 2-tier shrinking fixed header (utility subheader + main nav with **"Cửa hàng"** dropdown `#nav-venues-trigger` / `#nav-venues-dropdown` positioned outside `overflow-x-auto` + edge-to-edge right CTA block), watercolor pastel-wash hero with inset rounded photo & overlapping circular contact badge, asymmetric 2-column News/Announcements split, warm-cream 3-venue portrait showcase with overlapping pill buttons, 3×2 circular Experiences grid with pastel blobs, 4-column `#F3F3F3` footer with white rounded social banner card, and smart `#pagetop` button.
- **3 Venues Unified**:
  - **Sushi Restaurant** (`sushi`): `https://www.facebook.com/profile.php?id=100063579602690`
  - **Echo Wine Bar** (`echo`): `https://www.facebook.com/wine.echos`
  - **Hibiki Karaoke Girl Bar** (`hibiki`): `https://www.facebook.com/hanoi.hibiki` & `https://www.facebook.com/Hibiki.Hanoi`
- **Cloud Services (Firebase + Cloudinary)**:
  - Firebase project `wasabi-firebase` (`js/config/config.js` + `js/config/firebase-analytics.js` SDK v13.5.1 + Realtime DB `/site.json`).
  - Cloudinary CDN (`cloudName: 'ystd9hg4'`, unsigned preset `'wasabi_unsigned'`, folder `'wasabi'`) via `window.WasabiAdminUtils.uploadImageToCloud()` (`f_auto,q_auto`). **Never** put Cloudinary API Secret in frontend JS.
- **Cloudflare clean URLs, Theme & i18n**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` (keep `./index.html#<id>` on `venue.html`).
  - Keep `#primary-nav` single-tag responsive, `js/core/theme.js` (`wasabi_color_mode`) free of `MutationObserver`, and trilingual dictionaries (`js/core/i18n/{vi,en,ja}.js`) synchronized.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`, `js/config/firebase-analytics.js`): `node --input-type=module --check < <file>`
