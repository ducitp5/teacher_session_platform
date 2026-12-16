# B-Tiger Buffet Pizza — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document before modifying any code inside `/frontend/b-tiger/`. It mirrors the zero-build Cloudflare static + Visual CMS architecture of `frontend/natif/stitch-clouldflare/`, tailored for **B-Tiger Buffet Pizza (1228 Đường Láng, Hà Nội)**.

---

## 1. Business Overview & Official Channels

- **Brand**: **B-Tiger Buffet Pizza** (*Công ty TNHH B-Tiger / B-Tiger Moe Pizzeria*)
- **Address**: Tầng 1 & Tầng 2, Số 1228 Đường Láng, Phường Láng Thượng, Quận Đống Đa, Hà Nội
- **Hotline / Zalo**: `0981 828 821` (`https://zalo.me/0981828821`)
- **Official Social Links**:
  - Facebook: `https://www.facebook.com/BTigerBuffetPizza/`
  - Instagram: `https://www.instagram.com/p/DZ5e-GyzBro/`
- **Opening Hours**:
  - Lunch: `11:30 – 14:00`
  - Dinner: `18:00 – 22:00`
- **Buffet Concept**:
  1. **Wood-Fired Pizza Station** (`20+` flavors baked continuously)
  2. **Teppanyaki & Japanese Station** (live griddle beef/prawns, Okonomiyaki, pastas, crispy appetizers)
  3. **Dessert & Beverage Bar** (Tiramisu, Panna Cotta, Matcha mousse, gelato, seasonal fruit)
- **Production Static Root**: `/frontend/b-tiger/pizza-clouldflare/` *(keep exact folder spelling — do not rename)*.

---

## 2. Technology Stack & Storage Architecture

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | Zero-build Vanilla **HTML5, CSS3, Tailwind CSS CDN, ES6+ JS** | Unminified, no bundler. Ember Crimson & Warm Oven Cream tokens in `js/config/tailwind-config.js`. |
| **Template Engine** | `js/config/components.js` | Blade-style `data-extends`, `data-yield`, and recursive `data-component` loader. |
| **Data Sync** | `js/config/storage.js` + `storage/*.js` | Fallback chain: Firebase Realtime DB → Cloudflare Workers KV → IndexedDB (`btiger_cache_idb`) → `./api/site.json`. |
| **Image CDN** | `window.BTigerAdminUtils.uploadImageToCloud()` | Canvas WebP compression (`<= 1440px @ 0.82`) + Cloudinary / ImgBB upload when configured in Admin Tab 6. |
| **i18n** | `js/config/i18n.js` (`vi.js`, `en.js`) | Full Vietnamese (`vi`) / English (`en`) switcher (`localStorage: btiger_lang`). |

---

## 3. Directory Structure

```text
frontend/b-tiger/
├── AGENTS.md
├── PROJECT_CONTEXT_AI.md
└── pizza-clouldflare/            <-- PRODUCTION STATIC WEB ROOT (upload to Cloudflare)
    ├── index.html                <-- Public Homepage (@extends ./components/web/layout.html)
    ├── admin.html                <-- Visual CMS Admin Dashboard (6 tabs, default login: admin/admin)
    ├── api/site.json             <-- Seed & fallback data (info, stations, tickets, menu, mediaStore, reservations)
    ├── css/style.css             <-- Responsive rem scale, sticky scroll-margin-top, toast, scrollbars
    ├── img/                      <-- Local images (logo.jpg, hero_pizza_buffet.jpg, pizza_four_cheese.jpg, dessert_bar.jpg)
    ├── components/
    │   ├── web/                  <-- layout, header, hero, buffet, menu, gallery, pricing, contact, footer, lightbox
    │   └── admin/                <-- login, header, dashboard
    └── js/
        ├── main.js, admin.js
        ├── config/               <-- core, tailwind-config, config, components, i18n/{vi,en}, storage/{cache,settings,providers,file-io}
        ├── web/                  <-- client-core, utils, lightbox, header, footer, hero, buffet, menu, gallery, pricing, contact
        └── admin/                <-- auth, utils, header, panels/{tickets,info,menu,gallery,reservations,database}
```

---

## 4. Strict Constraints for AI Maintainers
1. **Never place** `wrangler.jsonc`, `wrangler.toml`, or `_worker.js` inside `pizza-clouldflare/`.
2. **Preserve exact folder spelling**: `frontend/b-tiger/pizza-clouldflare/`.
3. **Single-tag responsive `<nav>`**: Never duplicate navigation DOM for mobile vs desktop.
4. **Menu photo discipline**: Keep strictly 1 photo per menu dish (`item.photo`) and support `active | pending | deleted`.
5. **Syntax verification**: Check plain JS with `node --check <file>` and ES modules with `node --input-type=module --check`.
