# Hibiki Website — AI Context & Architecture Guide

> **Purpose of this document**: This file is the single source of truth for any AI coding assistant ("vibecode" AI) working on the **Hibiki** website project inside `/frontend/hibiki/`. Read this file first before making any changes.

---

## 1. Project Overview

- **Project Folder**: `/frontend/hibiki/`
- **Production Website Root**: `/frontend/hibiki/netlify/`
  - This folder (`netlify/`) is the self-contained static web root deployed directly to **Cloudflare Workers Static Assets** (`https://hibiki.vn-jp.workers.dev`) and runnable locally via IDE preview (`localhost:63342`) or `file://`.
- **Cloud Database (Live CMS Persistence)**: **Firebase Realtime Database** (`hibiki-firebase` project, URL: `https://hibiki-firebase-default-rtdb.firebaseio.com/site.json`), with optional support for **Cloudflare Workers KV**.
- **Tech Stack**: Pure, unminified **Vanilla HTML5, CSS3, and ES6+ JavaScript** (zero build step, no bundler/Webpack/Vite required, no minified React bundle). This ensures full developer control and instant deployment via Cloudflare's static file uploader.

---

## 2. Directory & File Structure

```text
frontend/hibiki/
├── PROJECT_CONTEXT_AI.md       <-- This AI Context & Architecture Resume
└── netlify/                    <-- MAIN PRODUCTION WEBSITE ROOT (deploy this folder)
    ├── index.html              <-- Main entry shell that composes section components via data-component attributes
    ├── admin.html              <-- Visual CMS Admin Dashboard (manages all content & database settings)
    ├── guide.html              <-- Standalone Owner & Client User Guide page (/guide.html)
    ├── components/             <-- Modular HTML Section Components loaded into index.html, guide.html & admin.html
    │   ├── web/                <-- Reusable Public Web Components (can be composed on index.html or any future page)
    │   │   ├── header.html     <-- Announcement banner + sticky top navigation
    │   │   ├── hero.html       <-- Hero cover banner, live Open/Closed badge, CTA buttons
    │   │   ├── about.html      <-- Bar story & cocktail image section
    │   │   ├── menu.html       <-- Menu category tabs & drink/food list
    │   │   ├── events.html     <-- Upcoming nights / events cards
    │   │   ├── gallery.html    <-- Photo gallery grid
    │   │   ├── visit.html      <-- Address, directions, socials & 7-day opening hours table
    │   │   ├── footer.html     <-- Copyright footer, Owner guide & Staff sign-in link
    │   │   └── guide/          <-- [Guide-Specific] Components used exclusively on guide.html
    │   │       ├── intro.html              <-- Guide hero title & clickable Table of Contents
    │   │       ├── quick-start.html        <-- Section 1: Accessing Admin Dashboard
    │   │       ├── cover-about.html        <-- Sections 2 & 3: Cover, Banner & About Story
    │   │       ├── hours-contact.html      <-- Section 4: Opening Hours & Contact
    │   │       ├── menu-events-gallery.html<-- Sections 5, 6 & 7: Menu, Events & Gallery
    │   │       └── backup.html             <-- Section 8: Backup & Data Source
    │   └── admin/              <-- Admin Layout & Panel HTML Components
    │       ├── sidebar.html    <-- [Common] Admin sidebar navigation, data source selector & JSON backup buttons
    │       └── panels/         <-- [Particular] Individual Admin tab panel HTML templates (1-to-1 with js/admin/panels/*.js)
    │           ├── cover.html      <-- "Cover & basics" HTML template
    │           ├── about.html      <-- "About" HTML template
    │           ├── visit.html      <-- "Hours & contact" HTML template
    │           ├── menu.html       <-- "Menu" HTML template
    │           ├── events.html     <-- "Events" HTML template
    │           ├── gallery.html    <-- "Gallery" HTML template
    │           ├── database.html   <-- "Database (KV / Firebase)" HTML template
    │           └── guide.html      <-- "Owner Guide" HTML template
    ├── api/
    │   └── site.json           <-- Editable JSON content file (fallback & initial seed data)
    ├── css/
    │   └── style.css           <-- Complete human-readable stylesheet (Public site + Admin CMS + Guide + Responsive layout)
    ├── img/
    │   ├── favicon.svg         <-- Brand icon (cocktail glass SVG used for browser tab & admin sidebar logo)
    │   ├── cover.png           <-- Default hero cover image
    │   ├── cocktail.png        <-- Default about/gallery cocktail image
    │   ├── crowd.png           <-- Default event/gallery crowd image
    │   └── detail.png          <-- Default negroni detail image
    └── js/
        ├── main.js             <-- Main orchestrator for index.html
        ├── guide.js            <-- Main orchestrator for guide.html (loads guide components & binds common header/footer)
        ├── admin.js            <-- Admin CMS orchestrator for admin.html
        ├── config/             <-- Core Configuration, Storage & Component Loader
        │   ├── core.js         <-- Single shared bootstrap script included in index.html, admin.html & guide.html
        │   ├── config.js       <-- Cloud Database credentials & endpoints (Firebase config + Cloudflare KV URL)
        │   ├── storage.js      <-- Storage facade (`window.SiteStorage`: `bindCachedData`, `loadSiteData`, `saveSiteDataToHost`)
        │   ├── storage/        <-- Modular Storage Sub-Services
        │   │   ├── cache.js        <-- IndexedDB cache (`hibiki_cache_idb`) for instant 0ms rendering
        │   │   ├── settings.js     <-- Active data source (`firebase` vs `local`) & cloud config overrides
        │   │   ├── providers.js    <-- Firebase (with `updatedAt` check), Cloudflare KV & local `api/site.json` I/O
        │   │   └── file-io.js      <-- JSON download (`site.json`) & file import utilities
        │   └── components.js   <-- Component loader that injects ./components/**.html into [data-component] placeholders
        ├── web/                <-- Reusable Public Web JS Controllers (1-to-1 with ./components/web/*.html)
        │   ├── utils.js        <-- Shared helpers (escapeHtml, getOpenStatus, formatEventDate, DAYS)
        │   ├── header.js       <-- Renders announcement banner & nav brand (components/web/header.html)
        │   ├── hero.js         <-- Renders hero cover, title, tagline & live Open/Closed status (components/web/hero.html)
        │   ├── about.js        <-- Renders about image, heading & story paragraphs (components/web/about.html)
        │   ├── menu.js         <-- Renders category tabs & filtered menu items (components/web/menu.html)
        │   ├── events.js       <-- Renders upcoming events cards (components/web/events.html)
        │   ├── gallery.js      <-- Renders photo gallery grid (components/web/gallery.html)
        │   ├── visit.js        <-- Renders address, map/phone/social links & 7-day opening hours (components/web/visit.html)
        │   └── footer.js       <-- Renders copyright year & brand name (components/web/footer.html)
        └── admin/              <-- Modular Admin JS Controllers
            ├── utils.js        <-- [Common] Shared Admin helpers (escapeHtml, showToast, readFileAsDataUrl, persist)
            ├── sidebar.js      <-- [Common] Sidebar navigation, data source selector & JSON import/export (components/admin/sidebar.html)
            └── panels/         <-- [Particular] Individual Admin tab panel controllers
                ├── cover.js        <-- "Cover & basics" panel (cover photo, name, tagline, intro, announcement)
                ├── about.js        <-- "About" panel (about photo, heading, story)
                ├── visit.js        <-- "Hours & contact" panel (7-day hours editor, address, phone, email, socials)
                ├── menu.js         <-- "Menu" panel (CRUD for drinks & food items, categories, featured toggle)
                ├── events.js       <-- "Events" panel (CRUD for upcoming events)
                ├── gallery.js      <-- "Gallery" panel (photo upload, caption editing, deletion)
                ├── database.js     <-- "Database (KV / Firebase)" panel (cloud DB connection URLs & setup guide)
                └── guide.js        <-- "Owner Guide" panel inside Admin with link to standalone guide.html
```

---

## 3. Data Flow & Persistence Architecture

### How `index.html` (Public Website) Loads Content:
1. Includes `js/config.js` -> `js/storage.js` -> `js/main.js`.
2. On `DOMContentLoaded`, `main.js` calls `window.SiteStorage.loadSiteData()`.
3. `SiteStorage.loadSiteData()` fetches live content in this priority order:
   - **Priority 1 (Firebase Realtime Database)**: `GET https://hibiki-firebase-default-rtdb.firebaseio.com/site.json`
   - **Priority 2 (Cloudflare Workers KV API, if configured)**: `GET <cloudflareWorkerApiUrl>/api/site`
   - **Priority 3 (Local JSON File Fallback)**: `GET ./api/site.json`
4. `main.js` dynamically updates the DOM:
   - Computes real-time **"Open until XX:XX" / "Opens today at XX:XX"** status in the Hero badge (`getOpenStatus()`), accounting for after-midnight closing hours (e.g. `02:00`).
   - Highlights today's day of the week in the Opening Hours table (`<tr class="today">`).
   - Renders interactive Menu category tabs (`Cocktails`, `Wine`, `Beer`, `Bites`, etc.) and items.
   - Renders Upcoming Events, Gallery grid (every 5th item spans `2x2` via `.wide`), and Visit/Contact links.

### How `admin.html` (Admin CMS) Saves Content:
1. Includes `js/config.js` -> `js/storage.js` -> `js/admin.js`.
2. Provides 7 management panels in `<aside class="admin-side">`:
   - **Cover & basics** (`cover`): Cover photo upload, bar name, tagline, intro, announcement banner.
   - **About** (`about`): About photo upload, heading, multi-paragraph story.
   - **Hours & contact** (`visit`): 7-day open/close time pickers + closed checkboxes, address, city, phone, email, Google Maps link, reservation note, Instagram, Facebook.
   - **Menu** (`menu`): Add/Edit/Delete menu items with category autocomplete, price, sort order, description, and "House favourite" badge.
   - **Events** (`events`): Add/Edit/Delete events with date, time, image path/URL, and description.
   - **Gallery** (`gallery`): Upload new photos, edit captions on blur, delete photos.
   - **Database (KV / Firebase)** (`database`): Configure Firebase Realtime Database URL or Cloudflare KV Worker URL directly in the UI.
3. When the user clicks **Publish changes** (or edits Menu/Events/Gallery):
   - `admin.js` calls `window.SiteStorage.saveSiteDataToHost(siteData)`.
   - `SiteStorage.saveSiteDataToHost()` sends a `PUT` request with the full JSON payload directly to `https://hibiki-firebase-default-rtdb.firebaseio.com/site.json` (or Cloudflare KV).
4. **JSON File Import / Export**:
   - **Download `site.json`**: Downloads the current state as a clean `site.json` file.
   - **Load `site.json`...**: Imports a `.json` file from disk into the Admin panel.

---

## 4. Data Schema (`api/site.json` & Firebase `/site.json`)

The complete data schema and default values (`info`, `info.hours`, `menu`, `events`, `photos`) are defined directly in [`netlify/api/site.json`](./netlify/api/site.json). Read [`netlify/api/site.json`](./netlify/api/site.json) whenever inspecting or extending the data model.

---

## 5. Design System & CSS Tokens (`netlify/css/style.css`)

- **Color Palette (Dark Candlelit Lounge Theme)**:
  - `--ink`: `#120e0b` (Main background)
  - `--ink-2`: `#1b1511` (Secondary section / card background)
  - `--ink-3`: `#261d17` (Elevated surface / toast / savebar)
  - `--line`: `#f1e6d31f` (Subtle warm borders)
  - `--cream`: `#f1e6d3` (Primary text)
  - `--cream-dim`: `#f1e6d3a8` (Muted body text)
  - `--brass`: `#d4a857` (Primary accent, buttons, prices, eyebrow labels)
  - `--oxblood`: `#7a2424` (Announcement banner & warm gradients)
  - `--green`: `#7fbf8e` ("Open now" status dot)
- **Typography**:
  - `--display`: `"Fraunces", Georgia, serif` (Headings, brand, prices)
  - `--body`: `"Instrument Sans", system-ui, sans-serif` (Body copy, UI controls)

---

## 6. Deployment & Developer Constraints (Important Rules for AI)

1. **Keep `/frontend/hibiki/netlify/` Pure StaticAssets-Compatible**:
   - The user deploys `/frontend/hibiki/netlify/` using **Cloudflare's Static File Uploader** (`Workers & Pages -> hibiki -> Upload static files`).
   - **DO NOT** place `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `/frontend/hibiki/netlify/`, because Cloudflare's web static uploader blocks deployment if a Wrangler config file is present.
2. **No Build Step / No Minified Bundles**:
   - Keep HTML, CSS, and JS clean, readable, and directly editable in `/frontend/hibiki/netlify/`.
3. **Syncing New Fields**:
   - Whenever adding a new feature or field to the website:
     1. Add default values to `netlify/api/site.json`.
     2. Render the field in `netlify/index.html` and `netlify/js/main.js`.
     3. Add form controls to edit the field in `netlify/js/admin.js` so the owner can manage it from `admin.html` and publish it to Firebase.

