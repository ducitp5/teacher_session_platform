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
- For full architecture, schema, and admin/public workflows, read `PROJECT_CONTEXT_AI.md` inside `/frontend/wasabi/`.

## 2. Architecture & Coding Rules
- **Zero-build pure static stack**: Unminified Vanilla HTML5, CSS3, Tailwind CSS CDN (`js/config/tailwind-config.js`), and ES6+ JavaScript. Do not introduce bundlers, build steps, or minified bundles into `wasabi-clouldflare/`.
- **Cloudflare Static Uploader constraint**: **NEVER** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `wasabi-clouldflare/` (Cloudflare Dashboard static uploader rejects folders containing Wrangler files).
- **Blade-style Component Architecture**: Use `js/config/components.js` (`data-extends`, `data-yield="content"`, `data-component`) to compose pages cleanly from `components/web/` and `components/admin/`.
- **Single-tag responsive DOM**: Never duplicate `<nav>`, buttons, or links for mobile vs desktop. Reuse a single `#primary-nav` element with responsive classes.
- **Agrie-inspired Visual Layout**:
  - Maintain the 2-tier fixed header (`.subheader` utility bar + `.mainheader` shrinking on scroll > 50px with flush edge-to-edge right CTA block).
  - Keep the pastel watercolor hero backdrop, rounded inset photo card, vertical left brand mark, bold 3-line white headline, and overlapping white circular `.contact-gadget` badge.
  - Keep the alternating white (`#FFFFFF`) and warm cream (`#FBF9F3`) editorial rhythm, signature pill buttons (`Xem thêm →`) overlapping card/photo edges, 3-venue framed portrait showcase, 3×2 circular experience cards with soft pastel blobs, 4-column `#F3F3F3` footer with white rounded social card, and smart `#pagetop` scroll button.
- **Data & Storage discipline**:
  - Uses `window.SiteStorage` (`js/config/storage.js` + `storage/{cache,settings,providers,file-io}.js`) with IndexedDB (`wasabi_cache_idb`), optional Firebase Realtime DB or Cloudflare Workers KV, and `./api/site.json` seed/fallback.
  - Local venue imagery lives in `./img/` (or Cloudinary CDN URLs configured in Admin → `#database`).
- **Dark / Light Mode (`js/config/theme.js`)**: Never attach a `MutationObserver` on `document.body` to mutate DOM text (causes infinite freeze loops). Sync toggle icons explicitly via `window.WasabiTheme.syncButtons()`.
- **Trilingual i18n**: Keep Vietnamese (`vi`), English (`en`), and Japanese (`ja`) dictionaries in `js/config/i18n/` synchronized for every new UI label.

## 3. Cloudflare Static Assets & Navigation Rules
1. **Clean URL `/index.html` Redirects**:
   - Normalize homepage nav links from `./index.html#<section>` to `#<section>` on `index.html` (keep `./index.html#<section>` on `venue.html`), preventing unnecessary reloads on Cloudflare clean URLs.
2. **English URL Fragments & Async `#hash` Scrolling**:
   - Use English fragments: `#news`, `#venues`, `#experiences`, `#contact`, `venue.html#sushi`, `venue.html#echo`, `venue.html#hibiki`, and `admin.html#venues`/`#news`/`#experiences`/`#info`/`#database`.
   - Always scroll via `requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }))` after async `ComponentLoader` injection and initial data render.
3. **Sticky Header Offset**:
   - Ensure `scroll-margin-top` clears the fixed header height on both desktop and mobile viewports.

## 4. Verification Checklist
Before finishing any change in `frontend/wasabi/wasabi-clouldflare/`:
- Verify edited plain JS scripts with `node --check <file>`.
- Verify edited ES modules (`js/config/storage.js`, `js/config/storage/*.js`) with `node --input-type=module --check`.
- Confirm desktop and mobile navigation, VI/EN/JA switching, Dark/Light mode, all 3 venue links, and Cloudflare clean-URL anchors work cleanly.
