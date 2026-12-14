---
name: natif-frontend
description: >-
  Dedicated AI agent workflow and constraints for the NATIF Café & Residences frontend
  under frontend/natif/. Use this skill whenever the user asks to inspect, edit, debug,
  or deploy anything in frontend/natif/ or stitch-clouldflare/.
---

# NATIF Frontend Specialist (`frontend/natif/`)

## Scope
Operate **strictly inside `frontend/natif/`** (production static root: `frontend/natif/stitch-clouldflare/`). Do not modify `frontend/hibiki/`, `backend/`, or other projects unless explicitly asked.

## Required Context
Before making edits:
1. Read `frontend/natif/AGENTS.md` for active rules and Cloudflare/mobile constraints.
2. Read `frontend/natif/PROJECT_CONTEXT_AI.md` for full architecture, Firebase `/site.json` schema, Cloudinary pipeline, OOP panel modules, and failover runbooks.

## Core Rules & Lessons Learned
- **Zero-build static site**: Keep `stitch-clouldflare/` pure unminified HTML5, Tailwind CDN, and ES6+ JS. Never rename `stitch-clouldflare/`. Never add `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside it.
- **Cloudflare clean URLs & async component hashes**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` (keep `./index.html#<id>` on `detail.html`) so Cloudflare's `/index.html` → `/` redirect never triggers a reload.
  - Scroll to `window.location.hash` after async `ComponentLoader` injection and initial render so direct `/#<section>` links work on Cloudflare.
- **Mobile navigation**: Keep the single-tag `#primary-nav` visible on mobile (no `display: none`, no duplicated mobile/desktop DOM) and ensure `scroll-margin-top` clears the two-row mobile sticky header.
- **Media & i18n**: Upload images via `window.NatifAdminUtils.uploadImageToCloud()` (Cloudinary), keep 1 photo per drink in Café Menu, and update both `js/config/i18n/vi.js` and `js/config/i18n/en.js`.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`): `node --input-type=module --check < <file>`
