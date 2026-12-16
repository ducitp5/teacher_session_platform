# B-Tiger Buffet Pizza — AI Context, System Design & Handoff Guide

> **Single Source of Truth for AI Assistants**: Read this document before modifying any code inside `/frontend/b-tiger/`. It mirrors the zero-build Cloudflare static + Visual CMS architecture of `frontend/natif/stitch-clouldflare/`, tailored for **B-Tiger Buffet Pizza (1228 Đường Láng, Hà Nội)**.

---

## 1. Business Overview & Official Channels

- **Brand**: **B-Tiger Buffet Pizza** (*B-Tiger Moe Pizzeria*, `@btigerbuffetpizza`)
- **Tagline**: *"B-Tiger Tới, Đại Tiệc Pizza Mới!"* / *"Món nào ra món nấy – Chất lượng như gọi món lẻ"*
- **Address**: 1228 Đường Láng, Láng Thượng, Đống Đa, Hà Nội (`21.02834, 105.8005`, spacious car & motorbike parking)
- **Hotline / Zalo**: `0981 828 821` (`https://zalo.me/0981828821`)
- **Official Social Links**:
  - Facebook: `https://www.facebook.com/BTigerBuffetPizza/`
  - Instagram: `https://www.instagram.com/btigerbuffetpizza/` (Launch post: `https://www.instagram.com/p/DZ5e-GyzBro/`)
- **Standard Buffet Pricing**:
  - Weekday Lunch (Mon–Fri): `259.000đ / guest` (promotional `199K` / `139K` lunch deals)
  - Dinner, Weekend & Holidays: `289.000đ / guest`
  - Group Deal: **Đi 4 Tính Tiền 3** (all dinners + Sat–Sun lunch & dinner, includes 1 Secret Special Dish)
  - Student Discount: `-50K` (`209K` / `239K`)
- **Buffet Concept (47+ Asian & Western dishes)**:
  1. **24h Hand-Stretched Fresh Pizza** (9 flavors: Signature Fresh Durian Anchor Cheese, Seafood, Meat Lovers, Japanese Teriyaki Beef, Pepperoni, Hawaii, Crispy Chicken, Fruit, Chocolate Oreo; Half-Half / 2–4 mix, 9" & 12")
  2. **Live Teppanyaki, Hot Dishes, Sushi & Noodles** (sizzling beef, pork belly mushroom rolls, Korean chicken skewers, Gyoza, Teriyaki beef rice, wooden-boat Sushi, glazed fried chicken, Bolognese & cream pasta, Thai hotpot noodles, cold noodles)
  3. **Dessert Fountain & Beverage Bar** (Chocolate Fountain, DIY Waffles, 6-flavor ice cream, Vietnamese sweet soups, seasonal fruits, unlimited soft drinks, milk tea & fruit tea)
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
4. **Menu photo slides**: Each menu dish supports multiple photos (`item.photos[]` rendered as a slider in the preview card & Lightbox, with `item.photo` kept synced to `photos[0]`) and uses `active | pending | deleted`.
5. **Syntax verification**: Check plain JS with `node --check <file>` and ES modules with `node --input-type=module --check`.
