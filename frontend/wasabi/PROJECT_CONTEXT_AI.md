# WASABI Hospitality Group — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document completely before modifying any code inside `/frontend/wasabi/`. It summarizes the 3-venue business domain, Agrie-inspired Japanese editorial layout, zero-build static architecture, data schema, and Cloudflare deployment rules.

---

## 1. Business Overview & 3 Unified Venues

**WASABI Hospitality Group** brings together three complementary Japanese-style dining and nightlife destinations in Hanoi's Ba Đình Japanese Quarter:

| Key | Venue Name | Category | Facebook / Social Links |
| :--- | :--- | :--- | :--- |
| `sushi` | **Wasabi Sushi & Sashimi** *(Kurotetsuya)* | Authentic Japanese Sushi & Omakase Restaurant | https://www.facebook.com/profile.php?id=100063579602690 |
| `echo` | **Echo Wine Bar** | Curated Fine Wine Bar & Bistro | https://www.facebook.com/wine.echos |
| `hibiki` | **Hibiki Karaoke Girl Bar** | Japanese Karaoke & Hostess Lounge | https://www.facebook.com/hanoi.hibiki <br> https://www.facebook.com/Hibiki.Hanoi |

- **Production Static Root**: `/frontend/wasabi/wasabi-clouldflare/` *(keep exact folder spelling — upload directly to Cloudflare Pages / Workers Static Assets)*.
- **Design Reference**: Layout structure and Japanese editorial aesthetic modeled after `https://www.agriehomeclinic.com/vi/` (2-tier shrinking header with flush CTA, watercolor pastel hero + rounded inset photo + overlapping circular contact badge, asymmetric News split, warm-cream portrait showcase with overlapping pill buttons, 3×2 circular Experiences grid with pastel blobs, 4-column `#F3F3F3` footer with white rounded social card, and smart `#pagetop` button).

---

## 2. Technology Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | Zero-build Vanilla **HTML5, CSS3, Tailwind CSS CDN, ES6+ JS** | Unminified, zero bundler. Wasabi Editorial palette in `js/config/tailwind-config.js` & `css/style.css`. |
| **Component Engine** | Blade-style HTML Loader (`js/config/components.js`) | Supports `data-extends`, `data-yield="content"`, and nested `data-component` includes. |
| **Cloud / Local Data** | `window.SiteStorage` (`js/config/storage.js`) | Priority: Firebase Realtime DB → Cloudflare Workers KV → IndexedDB (`wasabi_cache_idb`) → `./api/site.json`. |
| **Theme & i18n** | `js/config/theme.js` + `js/config/i18n.js` | Light/Dark mode (`wasabi_color_mode`) + Trilingual **Vietnamese (`vi`) / English (`en`) / Japanese (`ja`)** switcher. |
| **Admin CMS** | `admin.html` + `js/admin.js` | SHA-256 auth (`wasabi_admin_session`), manages Venues, News/Events, Experiences, General Info, and Cloud DB / JSON backup. |

---

## 3. Directory & File Structure

```text
frontend/wasabi/
├── AGENTS.md                             <-- Dedicated AI agent rules & constraints
├── PROJECT_CONTEXT_AI.md                 <-- This AI handoff & architecture document
└── wasabi-clouldflare/                   <-- PRODUCTION STATIC WEB ROOT (upload this folder to Cloudflare)
    ├── index.html                        <-- Public Homepage (@extends ./components/web/layout.html)
    ├── venue.html                        <-- Venue Detail Page (#sushi | #echo | #hibiki)
    ├── admin.html                        <-- Visual CMS Admin Dashboard
    ├── api/
    │   └── site.json                     <-- Seed & fallback JSON for all 3 venues, news, experiences & contact info
    ├── css/
    │   └── style.css                     <-- Agrie-inspired Japanese editorial styles, pastel hero, pill buttons, dark mode
    ├── img/
    │   ├── hero-wasabi.png               <-- Hero hospitality photograph
    │   ├── venue-sushi.png               <-- Sushi restaurant portrait
    │   ├── venue-echo.png                <-- Echo Wine Bar portrait
    │   └── venue-hibiki.png              <-- Hibiki Karaoke Girl Bar portrait
    ├── components/
    │   ├── web/
    │   │   ├── layout.html               <-- Master layout (2-tier header + <main data-yield="content"> + footer + #pagetop + modals)
    │   │   ├── header.html               <-- 2-tier fixed header (.subheader utility + .mainheader unified nav & flush CTA)
    │   │   ├── hero.html                 <-- Watercolor wash + vertical brand mark + rounded photo + overlapping circular contact badge
    │   │   ├── news.html                 <-- Asymmetric 2-column Announcements/Events split
    │   │   ├── venues.html               <-- Warm-cream 3-venue portrait showcase with overlapping "Xem thêm →" pills
    │   │   ├── experiences.html          <-- White section with pastel blobs + 3×2 circular warm-cream experience cards
    │   │   ├── footer.html               <-- 4-column #F3F3F3 footer + lower white rounded social banner card
    │   │   └── venue/
    │   │       └── content.html          <-- Venue switcher tabs, hero photo, story, signature menu/highlights, hours & Facebook links
    │   └── admin/
    │       ├── login.html                <-- SHA-256 Admin login gate
    │       ├── header.html               <-- Admin header with tabs, Theme/Lang toggle & Logout
    │       └── panels/
    │           ├── venues.html           <-- Edit Sushi, Echo & Hibiki details, hours, addresses, Facebook URLs & highlights
    │           ├── news.html             <-- CRUD for News & Upcoming Events
    │           ├── experiences.html      <-- Edit 6 circular Experience items
    │           ├── info.html             <-- Edit Hero headline, phone, Zalo, notice & footer info
    │           └── database.html         <-- Firebase / Cloudflare KV config + JSON Export/Import
    └── js/
        ├── main.js                       <-- Homepage orchestrator (`WasabiClientApp.boot`)
        ├── venue.js                      <-- Venue detail page orchestrator
        ├── admin.js                      <-- Admin CMS orchestrator
        ├── config/
        │   ├── core.js                   <-- Shared bootstrap loader
        │   ├── config.js                 <-- Cloud DB & Cloudinary defaults
        │   ├── tailwind-config.js        <-- Wasabi Editorial Tailwind tokens
        │   ├── theme.js                  <-- Light/Dark controller (`wasabi_color_mode`)
        │   ├── components.js             <-- Recursive HTML layout & component loader
        │   ├── i18n.js                   <-- Trilingual VI / EN / JA engine (`window.WasabiI18n`)
        │   ├── i18n/{vi,en,ja}.js        <-- Language dictionaries
        │   ├── storage.js                <-- Unified `window.SiteStorage` ES module facade
        │   └── storage/{cache,settings,providers,file-io}.js
        ├── web/
        │   ├── client-core.js            <-- Shared public bootstrap, hash scrolling & scroll shrink/pagetop observer
        │   ├── utils.js                  <-- `escapeHtml`, `pickLang`, reveal observer, news modal helper
        │   └── header.js, hero.js, news.js, venues.js, experiences.js, footer.js, venue-detail.js
        └── admin/
            ├── auth.js                   <-- SHA-256 auth (default password: `admin123`, 180-day session)
            ├── utils.js                  <-- `showToast`, `persist`, `escapeHtml`
            └── panels/{venues,news,experiences,info,database}.js
```

---

## 4. Data Schema (`api/site.json`)

- `updatedAt`: ISO timestamp for lightweight Firebase cache validation.
- `info`: Brand tagline, top utility notice, phone, Zalo URL, primary area address, hero headline/photo, footer note (all bilingual/trilingual fields `*Vi`, `*En`, `*Ja`).
- `venues`: Array of 3 venue objects (`id: 'sushi' | 'echo' | 'hibiki'`), each containing localized `name`, `category`, `shortDesc`, `story`, `address`, `hours`, `phone`, `photo`, `facebookLinks[]` (`{ label, url }`), and `highlights[]` (`{ titleVi, titleEn, titleJa, price, descVi, descEn, descJa }`).
- `news`: Array of announcement/event objects (`id`, `date`, `venueId`, `titleVi/En/Ja`, `bodyVi/En/Ja`).
- `experiences`: Array of 6 circular experience cards (`id`, `icon`, `venueId`, `titleVi/En/Ja`, `noteVi/En/Ja`).
