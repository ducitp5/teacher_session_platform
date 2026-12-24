# WASABI Hospitality Group — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document completely before modifying any code inside `/frontend/wasabi/`. It summarizes the 3-venue business domain, Agrie-inspired Japanese editorial layout, single-line centralized loader framework, Firebase/Cloudinary cloud setup, data schema, and Cloudflare deployment rules.

---

## 1. Business Overview & 3 Unified Venues

**WASABI Hospitality Group** brings together three complementary Japanese-style dining and nightlife destinations in Hanoi's Ba Đình Japanese Quarter:

| Key | Venue Name | Category | Facebook / Social Links |
| :--- | :--- | :--- | :--- |
| `sushi` | **Nhà hàng Sushi Nhật** *(Kurotetsuya)* | Authentic Japanese Sushi & Omakase Restaurant | https://www.facebook.com/profile.php?id=100063579602690 |
| `echo` | **Echo Wine Bar** | Curated Fine Wine Bar & Bistro | https://www.facebook.com/wine.echos |
| `hibiki` | **Hibiki Karaoke Girl Bar** | Japanese Karaoke & Hostess Lounge | https://www.facebook.com/hanoi.hibiki <br> https://www.facebook.com/Hibiki.Hanoi |

- **Production Static Root**: `/frontend/wasabi/wasabi-clouldflare/` *(keep exact folder spelling — upload directly to Cloudflare Pages / Workers Static Assets)*.
- **Design Reference**: Layout structure and Japanese editorial aesthetic modeled after `https://www.agriehomeclinic.com/vi/`.

---

## 2. Technology Stack & Live Cloud Configuration

| Layer | Technology | Live Configuration / Details |
| :--- | :--- | :--- |
| **Frontend** | Zero-build Vanilla **HTML5, CSS3, Tailwind CSS CDN, ES6+ JS** | Unminified, zero bundler. Centralized via `js/core/head.js` (single `<head>` include) and `js/web/client-core.js` (`data-page="home\|venue"`). |
| **Component Engine** | Blade-style HTML Loader (`js/core/components.js`) | Supports `data-extends`, `data-yield="content"`, and nested `data-component` includes. |
| **Cloud Database & Analytics** | **Firebase** (`wasabi-firebase`) | Realtime DB: `https://wasabi-firebase-default-rtdb.asia-southeast1.firebasedatabase.app/site.json` (overridable in Admin → `#database`).<br>Analytics: Firebase JS SDK v13.5.1 (`js/config/firebase-analytics.js`, `measurementId: G-3D78XWX34P`).<br>Fallback chain: Firebase → Cloudflare KV → IndexedDB (`wasabi_cache_idb`) → `./api/site.json`. |
| **Image CDN** | **Cloudinary** (`ystd9hg4`) | Unsigned upload preset: `wasabi_unsigned`, folder: `wasabi` (`js/config/config.js`). Uploaded via `window.WasabiAdminUtils.uploadImageToCloud()` with client-side WebP/JPEG compression and `f_auto,q_auto` CDN URLs. **Never** store API Secret in frontend JS. |
| **Theme & i18n** | `js/core/theme.js` + `js/core/i18n.js` | Light/Dark mode (`wasabi_color_mode`) + Trilingual **Vietnamese (`vi`) / English (`en`) / Japanese (`ja`)** switcher. |
| **Admin CMS** | `admin.html` + `js/admin.js` | SHA-256 auth (`wasabi_admin_session`, default password `admin123`, 180-day session). Manages `#venues`, `#news`, `#info`, and `#database` (Firebase/KV/Cloudinary + JSON Export/Import). |

---

## 3. Single-Line Page Entrypoint Pattern (Framework Rule)

To avoid duplicating `<head>` tags and `<script>` lists across visitor pages:
- **In `<head>`** (all pages: `index.html`, `venue.html`, `admin.html`):
  ```html
  <script src="./js/core/head.js"></script>
  ```
- **In `<body>`** (visitor pages):
  ```html
  <script src="./js/web/client-core.js" data-page="home"></script>
  <!-- or data-page="venue" -->
  ```
When adding a new visitor page (e.g. `menu.html`), register its scripts under `PAGE_SCRIPTS` in `js/web/client-core.js` and reference `data-page="menu"`.

---

## 4. Directory & File Structure

```text
frontend/wasabi/
├── AGENTS.md                             <-- Dedicated AI agent rules & constraints
├── PROJECT_CONTEXT_AI.md                 <-- This AI handoff & architecture document
└── wasabi-clouldflare/                   <-- PRODUCTION STATIC WEB ROOT (upload this folder to Cloudflare)
    ├── index.html                        <-- Public Homepage (@extends ./components/web/layout.html, data-page="home")
    ├── venue.html                        <-- Venue Detail Page (#sushi | #echo | #hibiki, data-page="venue")
    ├── admin.html                        <-- Visual CMS Admin Dashboard (#venues | #news | #info | #database)
    ├── api/
    │   └── site.json                     <-- Seed & fallback JSON for all 3 venues, news, experiences & contact info
    ├── css/
    │   └── style.css                     <-- Agrie-inspired Japanese editorial styles, pastel hero, pill buttons, dark mode
    ├── img/
    │   ├── hero-wasabi.jpg               <-- Hero hospitality photograph
    │   ├── venue-sushi.jpg               <-- Sushi restaurant portrait
    │   ├── venue-echo.jpg                <-- Echo Wine Bar portrait
    │   └── venue-hibiki.jpg              <-- Hibiki Karaoke Girl Bar portrait
    ├── components/
    │   └── web/
    │       ├── layout.html               <-- Master layout (2-tier header + <main data-yield="content"> + footer + #pagetop + news modal)
    │       ├── header.html               <-- 2-tier fixed header + "Cửa hàng" dropdown (#nav-venues-trigger / #nav-venues-dropdown)
    │       ├── hero.html                 <-- Watercolor wash + vertical brand mark + rounded photo + overlapping circular contact badge
    │       ├── news.html                 <-- Asymmetric 2-column Announcements/Events split
    │       ├── venues.html               <-- Warm-cream 3-venue portrait showcase with overlapping "Xem thêm →" pills
    │       ├── experiences.html          <-- White section with pastel blobs + 3×2 circular warm-cream experience cards
    │       ├── footer.html               <-- 4-column #F3F3F3 footer + lower white rounded social banner card
    │       └── venue/
    │           └── content.html          <-- Venue switcher tabs, portrait, story, highlights, hours & Facebook links
    └── js/
        ├── main.js                       <-- Homepage orchestrator (`WasabiClientApp.boot`)
        ├── venue.js                      <-- Venue detail page orchestrator
        ├── admin.js                      <-- Admin CMS orchestrator (Venues + Cloudinary upload, News, Info, Cloud DB & JSON)
        ├── config/                       <-- System config, DB, MCP & API keys ONLY
        │   ├── config.js                 <-- Firebase (`wasabi-firebase`) & Cloudinary (`ystd9hg4` / `wasabi_unsigned`) config
        │   ├── firebase-analytics.js     <-- ES Module initializing Firebase SDK v13.5.1 App & Analytics
        │   ├── tailwind-config.js        <-- Wasabi Editorial Tailwind tokens
        │   ├── storage.js                <-- Unified `window.SiteStorage` ES module facade
        │   └── storage/{cache,settings,providers,file-io}.js
        ├── core/                         <-- Shared app runtime, loaders & UI engines
        │   ├── head.js                   <-- Single shared <head> loader (preconnects, Tailwind CDN, fonts, icons, style.css)
        │   ├── core.js                   <-- Shared bootstrap loader (config, theme, components, i18n, storage, firebase-analytics)
        │   ├── theme.js                  <-- Light/Dark controller (`wasabi_color_mode`)
        │   ├── components.js             <-- Recursive HTML layout & component loader
        │   ├── i18n.js                   <-- Trilingual VI / EN / JA engine (`window.WasabiI18n`)
        │   └── i18n/{vi,en,ja}.js        <-- Language dictionaries
        ├── web/
        │   ├── client-core.js            <-- Single visitor entrypoint (`data-page`), hash scrolling & scroll shrink/pagetop observer
        │   ├── utils.js                  <-- `escapeHtml`, `pickLang`, `telHref`, reveal observer, news modal helper
        │   └── header.js, hero.js, news.js, venues.js, experiences.js, footer.js, venue-detail.js
        └── admin/
            ├── auth.js                   <-- SHA-256 auth (default password: `admin123`, 180-day session)
            └── utils.js                  <-- `compressImageFile`, `uploadImageToCloud` (Cloudinary/ImgBB), `showToast`, `persist`
```

---

## 5. Data Schema (`api/site.json` & Firebase `/site.json`)

- `updatedAt`: ISO timestamp for lightweight Firebase cache validation (`/site/updatedAt.json`).
- `info`: Brand tagline, top utility notice, phone, Zalo URL, primary area address, hero headline/photo, hours summary, footer note (`*Vi`, `*En`, `*Ja`).
- `venues`: Array of 3 venue objects (`id: 'sushi' | 'echo' | 'hibiki'`), each containing localized `name`, `category`, `shortDesc`, `story`, `address`, `hours`, `phone`, `photo`, `facebookLinks[]` (`{ label, url }`), and `highlights[]`.
- `news`: Array of announcement/event objects (`id`, `date`, `venueId`, `titleVi/En/Ja`, `bodyVi/En/Ja`).
- `experiences`: Array of 6 circular experience cards (`id`, `icon`, `venueId`, `titleVi/En/Ja`, `noteVi/En/Ja`).
