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
- **Cloudflare clean URLs & English URL fragments**:
  - Normalize homepage nav links from `./index.html#<id>` to `#<id>` on `index.html` (keep `./index.html#<id>` on `detail.html`) so Cloudflare's `/index.html` → `/` redirect never triggers a reload.
  - Use English URL fragments (`#apartments`, `#cafe/<slug>`, `#gallery/<albumId>`, `#pricing`, `#contact`, `detail.html#1br`/`#2br`, `admin.html#rooms`/`#cafe`/`#gallery`/`#layout`/`#info`) with async `requestAnimationFrame` scroll in `client-core.js`.
- **Admin OOP Modal CRUD & Shared Components**:
  - Active Admin tabs (`#rooms`, `#cafe`, `#info`, `#layout`) use read-only summary cards/tables + Modal CRUD or instant preset cards saving directly to Firebase (no global Header Save/Cancel buttons).
  - **Visitor Layout Switcher (`#layout`)**: Modular OOP panel (`js/admin/panels/layout.js` → `layout/{layout-presets,layout-preview,layout-grid}.js` + child presets `layout/presets/{classic,cinematic,luminous,vivid}.js`) persisting `/theme/layout` to Firebase, applied via `<html data-natif-layout="...">` (`css/layouts.css`) with `?previewLayout=<id>` live preview.
  - **Contact Channels**: `components/web/contact/channels.html` displays Zalo, WhatsApp, Facebook, and YouTube (with inline brand SVG logos; building address card removed) synced from `info.zaloUrl`, `info.whatsappUrl`, `info.facebookUrl`, `info.youtubeUrl` in Admin `#info`.
  - Reuse shared Gallery `MediaPickerModal` & `MediaDetailModal` across `#gallery`, `#info`, `#rooms`, and `#cafe`.
  - Keep `BookingSyncService` (`js/admin/booking-service.js`) and `BookingsStore` (`js/admin/bookings-store.js`, Firebase `/bookings/{YYYY-MM}`) as single sources of truth for room/inquiry/revenue flows; never allow deleting invoices (cancel + audit note only).
- **Theme, Auth & Mobile**:
  - Light/Dark Mode (`js/config/theme.js`) syncs via `localStorage` (`natif_color_mode`) — never attach a `MutationObserver` on `document.body` that mutates text nodes (causes infinite freeze loops).
  - Admin auth (`js/admin/auth.js`) uses 24h cross-tab `localStorage` sessions with cross-tab logout sync.
  - Keep the single-tag `#primary-nav` visible on mobile (no `display: none`, no duplicated mobile/desktop DOM).
- **Media & i18n**: Upload images via `window.NatifAdminUtils.uploadImageToCloud()` (Cloudinary), probe real CDN sizes via `HEAD` (`CDN • XXX KB`), keep 1 photo per drink in Café Menu, and update both `js/config/i18n/vi.js` and `js/config/i18n/en.js`.

## Verification
- Plain JS: `node --check <file>`
- ES Modules (`js/config/storage.js`, `js/config/storage/*.js`): `node --input-type=module --check < <file>`
