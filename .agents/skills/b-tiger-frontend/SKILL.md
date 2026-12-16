---
name: b-tiger-frontend
description: >-
  Dedicated AI agent workflow and constraints for the B-Tiger Buffet Pizza frontend
  under frontend/b-tiger/. Use this skill whenever the user asks to inspect, edit, debug,
  or deploy anything in frontend/b-tiger/ or pizza-clouldflare/.
---

# B-Tiger Buffet Pizza Frontend Specialist (`frontend/b-tiger/`)

## Scope
Operate **strictly inside `frontend/b-tiger/`** (production static root: `frontend/b-tiger/pizza-clouldflare/`). Do not modify `frontend/natif/`, `backend/`, or other projects unless explicitly asked.

## Required Context
Before making edits:
1. Read `frontend/b-tiger/AGENTS.md` for active rules and Cloudflare/mobile constraints.
2. Read `frontend/b-tiger/PROJECT_CONTEXT_AI.md` for full architecture, `/site.json` schema, Cloudinary/Firebase pipeline, and Admin CMS workflows.

## Core Rules & Lessons Learned
- **Zero-build static site**: Keep `pizza-clouldflare/` pure unminified HTML5, Tailwind CDN, and ES6+ JS. Never rename `pizza-clouldflare/`. Never add `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside it.
- **Cloudflare clean URLs & async component hashes**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` so Cloudflare's `/index.html` → `/` redirect never triggers a reload.
  - Scroll to `window.location.hash` after async `ComponentLoader` injection and initial render so direct `/#<section>` links work on Cloudflare.
- **Mobile navigation**: Keep the single-tag `#primary-nav` visible on mobile (no `display: none`, no duplicated mobile/desktop DOM) and ensure `scroll-margin-top` clears the two-row mobile sticky header.
- **Media & i18n**: Upload images via `window.BTigerAdminUtils.uploadImageToCloud()` (Cloudinary/ImgBB), support multi-photo slides per menu dish (`item.photos[]` with `item.photo` synced to `photos[0]`), and update both `js/config/i18n/vi.js` and `js/config/i18n/en.js`.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`): `node --input-type=module --check < <file>`
