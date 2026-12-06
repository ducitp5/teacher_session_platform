# NATIF Café & Residences Website — AI Context & Architecture Guide

> **Purpose of this document**: This file is the single source of truth for any AI coding assistant working on the **NATIF Café & Residences (Số 3 Hàng Bún, Hà Nội)** website project inside `/frontend/natif/`. Read this file first before making any changes.

---

## 1. Project Overview

- **Business Context**:
  - 6-story building (145m²) at **Số 3 Hàng Bún, Phố Cổ, Hà Nội**.
  - **Floor 1 + Mezzanine**: **NATIF Café** (specialty coffee, tea, pastries, quiet workspace; 15% discount for residents).
  - **Floors 3, 4, 5, 6**: **12 fully furnished serviced apartments** for nightly and monthly rental — **8× 30m² (1-Bedroom)** and **4× 50m² (2-Bedroom)**.
- **Project Folder**: `/frontend/natif/`
- **Production Website Root**: `/frontend/natif/stitch-clouldflare/`
  - This folder (`stitch-clouldflare/`) is the self-contained static web root deployed directly to **Cloudflare Workers Static Assets** (`Workers & Pages -> Upload static files`) and runnable locally via any static HTTP server or IDE preview.
- **Cloud Database (Live CMS Persistence)**: **Firebase Realtime Database** (`natif-firebase` project, URL: `https://natif-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json`), with optional **Cloudflare Workers KV**, **IndexedDB** (`natif_cache_idb`) for instant 0ms rendering, and `./api/site.json` as initial seed/fallback.
- **Tech Stack**: Pure, unminified **Vanilla HTML5, CSS3, Tailwind CDN (Hanoi Jade tokens), and ES6+ JavaScript** (zero build step, no bundler/Webpack/Vite required).
- **Bilingual Support**: Full **Vietnamese (`vi`) & English (`en`)** toggle synchronized across `index.html`, `detail.html`, and `admin.html` via `js/config/i18n.js`.

---

## 2. Directory & File Structure

```text
frontend/natif/
├── PROJECT_CONTEXT_AI.md           <-- This AI Context & Architecture Resume
├── stich-html/                     <-- Original Stitch raw HTML exports & stitch-resume.md (reference only)
└── stitch-clouldflare/             <-- MAIN PRODUCTION WEBSITE ROOT (upload this folder to Cloudflare)
    ├── index.html                  <-- Public Homepage shell composing ./components/web/*.html
    ├── detail.html                 <-- Apartment Detail page shell (?unit=1br | ?unit=2br)
    ├── admin.html                  <-- Visual CMS Admin Dashboard (5 management tabs)
    ├── api/
    │   └── site.json               <-- Editable JSON seed & fallback data (info, theme, apartments, units[12], cafe, inquiries)
    ├── css/
    │   └── style.css               <-- Shared custom styles, Material Symbols helper, toast & live background theme
    ├── img/
    │   ├── logo.png                <-- NATIF brand logo (extracted from Stitch export)
    │   ├── hero_hang_bun.jpg       <-- Building facade hero photo
    │   ├── apt_1br_30m2.jpg        <-- 1-Bedroom 30m² apartment photo
    │   ├── apt_2br_50m2.jpg        <-- 2-Bedroom 50m² apartment photo
    │   └── natif_cafe_mezzanine.jpg<-- NATIF Café 1F & mezzanine photo
    ├── components/                 <-- Modular HTML Layouts & Section Components (data-extends / data-component)
    │   ├── web/
    │   │   ├── layout.html         <-- Master client layout (header + [data-yield="content"] + footer + lightbox)
    │   │   ├── header.html         <-- Unified top navigation shared by index.html & detail.html
    │   │   ├── hero.html           <-- Split editorial hero, building stats & Quick Availability Bar
    │   │   ├── apartments.html     <-- 1BR (30m²) & 2BR (50m²) cards with live availability & detail links
    │   │   ├── cafe.html           <-- NATIF Café spotlight + interactive 20-photo slider & menu modal
    │   │   ├── gallery.html        <-- Filterable real photo gallery (All / Apartments / Café Space / Menu)
    │   │   ├── pricing.html        <-- Transparent pricing & building overview table
    │   │   ├── contact.html        <-- Direct booking form (persists inquiries) + Zalo / WhatsApp / Address
    │   │   ├── footer.html         <-- Brand footer + Admin CMS link
    │   │   ├── lightbox.html       <-- Reusable full-screen photo lightbox slider modal
    │   │   └── detail/
    │   │       └── content.html    <-- Unit switcher (1BR/2BR), slider gallery, specs, amenities & reservation card
    │   └── admin/
    │       ├── header.html         <-- Admin top bar (logo, VN/EN toggle, View Site, Save & Publish)
    │       ├── kpis.html           <-- 4 live KPI cards, Tab navigation & site.json Export/Import buttons
    │       └── panels/
    │           ├── rooms.html      <-- Tab 1: Nightly/Monthly rate editor + 12-unit status table (P.301–P.603)
    │           ├── cafe.html       <-- Tab 2: NATIF Café hours, resident discount, description & Drink Menu CRUD
    │           ├── gallery.html    <-- Tab 3: Website background color/image customizer & 4-photo library
    │           ├── inquiries.html  <-- Tab 4: Live booking inquiries table (Confirm / Delete)
    │           └── database.html   <-- Tab 5: Cloud DB config (Firebase Realtime DB / Cloudflare KV)
    └── js/
        ├── main.js                 <-- Public Homepage orchestrator (index.html)
        ├── detail.js               <-- Apartment Detail orchestrator (detail.html)
        ├── admin.js                <-- Admin CMS orchestrator (admin.html)
        ├── config/                 <-- Core Configuration, i18n, Storage & Component Loader
        │   ├── core.js             <-- Shared bootstrap script included in index.html, detail.html & admin.html
        │   ├── tailwind-config.js  <-- Hanoi Jade Tailwind theme tokens
        │   ├── config.js           <-- Cloud Database credentials & endpoints (Firebase / Cloudflare KV)
        │   ├── components.js       <-- Dynamic loader injecting ./components/**.html into [data-component]
        │   ├── i18n.js             <-- Shared bilingual VI/EN state & dictionaries (`window.NatifI18n`)
        │   ├── storage.js          <-- Storage facade (`window.SiteStorage`: bindCachedData, loadSiteData, saveSiteDataToHost)
        │   └── storage/
        │       ├── cache.js        <-- IndexedDB cache (`natif_cache_idb`) for instant 0ms rendering
        │       ├── settings.js     <-- Active data source (`firebase` vs `local`) & cloud config overrides
        │       ├── providers.js    <-- Firebase (with `updatedAt` check), Cloudflare KV & local `api/site.json` I/O
        │       └── file-io.js      <-- JSON download (`site.json`) & file import utilities
        ├── web/                    <-- Public Web JS Controllers (1-to-1 with ./components/web/*.html)
        │   ├── client-core.js      <-- Shared client bootstrap (loads core/utils/lightbox/header/footer + NatifClientApp.boot)
        │   ├── utils.js            <-- Shared helpers (escapeHtml, formatVnd, countAvailableUnits, getGalleryPhotos, applySiteTheme)
        │   ├── lightbox.js         <-- Full-screen photo lightbox slider modal controller
        │   ├── header.js           <-- Renders logo & brand name
        │   ├── hero.js             <-- Renders hero photo, unit count & Quick Search form
        │   ├── apartments.js       <-- Renders live 1BR/2BR availability, rates, photos & booking shortcuts
        │   ├── cafe.js             <-- Renders café hours, description, discount & live drink menu
        │   ├── pricing.js          <-- Renders synced pricing & building overview table
        │   ├── contact.js          <-- Renders Zalo/WhatsApp links & persists new booking inquiries
        │   ├── footer.js           <-- Renders footer brand & year
        │   └── detail.js           <-- Renders detail.html unit switcher, gallery, specs & reservation form
        └── admin/                  <-- Modular Admin JS Controllers
            ├── utils.js            <-- Shared Admin helpers (escapeHtml, showToast, readFileAsDataUrl, persist, loadPanelTemplate)
            ├── header.js           <-- KPIs, Tab switcher, Publish button & JSON Export/Import
            └── panels/
                ├── rooms.js        <-- Rate editor & 12-unit (P.301–P.603) status/note editor
                ├── cafe.js         <-- Café settings & drink menu CRUD
                ├── gallery.js      <-- Website background color/image customizer & photo uploader
                ├── inquiries.js    <-- Booking inquiries management
                └── database.js     <-- Firebase Realtime DB & Cloudflare KV setup panel
```

---

## 3. Data Flow & Persistence Architecture

### Public Pages (`index.html`, `detail.html`):
1. Load `js/config/core.js` -> loads `config.js`, `components.js`, `i18n.js`, and `storage.js` (ES module).
2. On `DOMContentLoaded`, `main.js` / `detail.js` calls `window.SiteStorage.bindCachedData()`.
3. `bindCachedData()` loads HTML components and IndexedDB cache in parallel (0ms render), then fetches fresh data in priority order:
   - **Priority 1**: Firebase Realtime Database (`GET <firebaseDatabaseUrl>/site.json` after lightweight `updatedAt` check)
   - **Priority 2**: Cloudflare Workers KV (`GET <cloudflareWorkerApiUrl>/api/site`)
   - **Priority 3**: Local IndexedDB cache (if edits were made locally)
   - **Priority 4**: Local JSON seed (`GET ./api/site.json`)
4. Submitting a booking request on `index.html` or `detail.html` appends a new inquiry into `siteData.inquiries` and saves via `SiteStorage.saveSiteDataToHost()`.

### Admin CMS (`admin.html`):
1. Manages 5 panels: **Rooms & Pricing (12 units)**, **NATIF Café & Menu**, **Photos & Background**, **Booking Inquiries**, and **Cloud Database**.
2. Clicking **Lưu & Cập nhật web / Save & Publish** calls `window.SiteStorage.saveSiteDataToHost(siteData)`, syncing to Firebase / Cloudflare KV (if configured) and IndexedDB.
3. Supports **Export (`site.json`)** and **Import** JSON backup directly from the toolbar.

---

## 4. Design System (Hanoi Jade)

- **Colors**:
  - Primary (Hanoi Jade): `#003633` (`light-primary`), container `#164E4A`
  - Secondary / Accent (Warm Amber): `#8C4F00` (`light-secondary`), `#C67D30` (`accent`)
  - Surface (Giấy Dó Light Paper): `#F8FAF8` (`light-surface`), `#F3F4F2` (`light-surface-container-low`)
  - Text: `#191C1C` (`light-on-surface`), `#404847` (`light-on-surface-variant`)
- **Typography**:
  - Display & Headlines: `"Lora", Georgia, serif`
  - UI & Body: `"Inter", system-ui, sans-serif`
  - Prices & Specs: `"JetBrains Mono", monospace`

---

## 5. Deployment & Developer Constraints (Cloudflare Static Assets)

1. **Keep `/frontend/natif/stitch-clouldflare/` Pure Static-Assets-Compatible**:
   - Deploy `/frontend/natif/stitch-clouldflare/` directly via **Cloudflare Dashboard -> Workers & Pages -> Upload static files**.
   - **DO NOT** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `/frontend/natif/stitch-clouldflare/`, because Cloudflare's static file uploader rejects folders containing Wrangler config files.
2. **No Build Step / No Minified Bundles**:
   - Keep all HTML, CSS, and JS unminified and directly editable inside `/frontend/natif/stitch-clouldflare/`.
3. **Syncing New Fields**:
   - Add defaults to `stitch-clouldflare/api/site.json`, render in `stitch-clouldflare/js/web/`, and add editor controls in `stitch-clouldflare/js/admin/panels/`.
