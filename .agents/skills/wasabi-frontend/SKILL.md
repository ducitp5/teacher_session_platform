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
1. Read `frontend/wasabi/AGENTS.md` for active rules, Agrie-inspired visual layout guidelines, and Cloudflare/mobile constraints.
2. Read `frontend/wasabi/PROJECT_CONTEXT_AI.md` for full architecture, `/site.json` schema, 3-venue data model, storage pipeline, and Admin CMS workflows.

## Core Rules & Lessons Learned
- **Zero-build static site**: Keep `wasabi-clouldflare/` pure unminified HTML5, CSS3, Tailwind CDN, and ES6+ JS. Never rename `wasabi-clouldflare/`. Never add `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside it.
- **Agrie-inspired Japanese editorial layout**: Preserve the 2-tier shrinking fixed header (utility subheader + main nav with edge-to-edge right CTA block), watercolor pastel-wash hero with inset rounded photo & overlapping circular contact badge, asymmetric 2-column News/Announcements split, warm-cream 3-venue portrait showcase with overlapping pill buttons, 3×2 circular Experiences grid with pastel blobs, 4-column `#F3F3F3` footer with white rounded social banner card, and smart `#pagetop` button.
- **3 Venues Unified**:
  - **Sushi Restaurant** (`sushi`): `https://www.facebook.com/profile.php?id=100063579602690`
  - **Echo Wine Bar** (`echo`): `https://www.facebook.com/wine.echos`
  - **Hibiki Karaoke Girl Bar** (`hibiki`): `https://www.facebook.com/hanoi.hibiki` & `https://www.facebook.com/Hibiki.Hanoi`
- **Cloudflare clean URLs & English URL fragments**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` (keep `./index.html#<id>` on `venue.html`) so Cloudflare's `/index.html` → `/` redirect never triggers a reload.
  - Use English URL fragments (`#news`, `#venues`, `#experiences`, `#contact`, `venue.html#sushi`/`#echo`/`#hibiki`, `admin.html#venues`/`#news`/`#experiences`/`#info`/`#database`) with async `requestAnimationFrame` scroll in `client-core.js`.
- **Single-tag responsive nav & Theme/i18n**:
  - Keep the unified single-tag `#primary-nav` visible on mobile (no duplicated mobile/desktop nav DOM) and ensure `scroll-margin-top` clears the sticky fixed header.
  - Light/Dark Mode (`js/config/theme.js`) uses `localStorage` (`wasabi_color_mode`) with zero `MutationObserver` on `document.body`.
  - Keep trilingual dictionaries (`js/config/i18n/vi.js`, `en.js`, `ja.js`) synchronized for every new UI label.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`): `node --input-type=module --check < <file>`
