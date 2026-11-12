/**
 * Main Public Website Controller
 * Controls:
 *  - Real-time "Open now / Opens at..." status badge
 *  - Highlighting today's row in the Opening Hours table
 *  - Menu category tab filtering
 *  - Dynamic rendering if custom data was saved in Admin (localStorage)
 */
(function () {
  'use strict';

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function parseMinutes(timeStr) {
    if (!timeStr) return NaN;
    const parts = timeStr.split(':').map(Number);
    return Number.isFinite(parts[0]) ? parts[0] * 60 + (parts[1] || 0) : NaN;
  }

  /**
   * Computes whether the bar is currently open and returns { open: boolean, label: string }
   */
  function getOpenStatus(hours, now = new Date()) {
    const findDay = (dayIndex) => hours.find((h) => h.day === DAYS[dayIndex]);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const today = findDay(now.getDay());
    const yesterday = findDay((now.getDay() + 6) % 7);

    // Check late-night spillover from yesterday (e.g. open until 02:00)
    if (yesterday && !yesterday.closed) {
      const openMin = parseMinutes(yesterday.open);
      const closeMin = parseMinutes(yesterday.close);
      if (closeMin <= openMin && currentMinutes < closeMin) {
        return { open: true, label: `Open until ${yesterday.close}` };
      }
    }

    // Check today's hours
    if (today && !today.closed) {
      const openMin = parseMinutes(today.open);
      const closeMin = parseMinutes(today.close);
      if (currentMinutes >= openMin && (closeMin <= openMin || currentMinutes < closeMin)) {
        return { open: true, label: `Open until ${today.close}` };
      }
      if (currentMinutes < openMin) {
        return { open: false, label: `Opens today at ${today.open}` };
      }
    }

    // Look ahead to the next open day
    for (let offset = 1; offset <= 7; offset++) {
      const nextDay = findDay((now.getDay() + offset) % 7);
      if (nextDay && !nextDay.closed && nextDay.open) {
        const dayLabel = offset === 1 ? 'tomorrow' : nextDay.day;
        return { open: false, label: `Opens ${dayLabel} at ${nextDay.open}` };
      }
    }

    return { open: false, label: 'Closed' };
  }

  function formatEventDate(dateStr) {
    const date = new Date(`${dateStr}T12:00:00`);
    return {
      day: date.toLocaleDateString(undefined, { day: '2-digit' }),
      month: date.toLocaleDateString(undefined, { month: 'short' }),
      weekday: date.toLocaleDateString(undefined, { weekday: 'long' })
    };
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function renderSite(data) {
    const { info, menu = [], events = [], photos = [] } = data;

    // 1. Page Title & Announcement
    document.title = `${info.name} — ${info.tagline}`;
    const announcementEl = document.getElementById('announcement-banner');
    if (announcementEl) {
      if (info.announcement) {
        announcementEl.textContent = info.announcement;
        announcementEl.classList.remove('hidden');
      } else {
        announcementEl.classList.add('hidden');
      }
    }

    // 2. Navigation & Hero
    const brandEl = document.getElementById('nav-brand');
    if (brandEl) brandEl.textContent = info.name;

    const heroImg = document.getElementById('hero-img');
    if (heroImg && info.coverImage) heroImg.src = info.coverImage;

    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) heroTitle.textContent = info.name;

    const heroTagline = document.getElementById('hero-tagline');
    if (heroTagline) heroTagline.textContent = info.tagline;

    const heroIntro = document.getElementById('hero-intro');
    if (heroIntro) heroIntro.textContent = info.intro;

    // Status pill
    const statusBadge = document.getElementById('status-badge');
    const statusText = document.getElementById('status-text');
    if (statusBadge && statusText && Array.isArray(info.hours)) {
      const status = getOpenStatus(info.hours);
      statusBadge.classList.toggle('is-open', status.open);
      statusText.textContent = status.label;
    }

    // 3. About Section
    const aboutImg = document.getElementById('about-img');
    if (aboutImg && info.aboutImage) aboutImg.src = info.aboutImage;

    const aboutTitle = document.getElementById('about-title');
    if (aboutTitle) aboutTitle.textContent = info.aboutTitle;

    const aboutCopy = document.getElementById('about-story');
    if (aboutCopy && info.about) {
      const paragraphs = info.about.split(/\n{2,}/).filter(Boolean);
      aboutCopy.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    }

    // 4. Menu Section
    const menuSection = document.getElementById('menu');
    const menuNavLink = document.getElementById('nav-menu-link');
    const heroMenuBtn = document.getElementById('hero-menu-btn');
    const menuTabsEl = document.getElementById('menu-tabs');
    const menuListEl = document.getElementById('menu-list');

    if (menuSection && menuTabsEl && menuListEl) {
      if (menu.length === 0) {
        menuSection.classList.add('hidden');
        if (menuNavLink) menuNavLink.classList.add('hidden');
        if (heroMenuBtn) heroMenuBtn.classList.add('hidden');
      } else {
        menuSection.classList.remove('hidden');
        if (menuNavLink) menuNavLink.classList.remove('hidden');
        if (heroMenuBtn) heroMenuBtn.classList.remove('hidden');

        const sortedMenu = [...menu].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
        const categories = Array.from(new Set(sortedMenu.map((item) => item.category)));
        let activeCategory = categories[0];

        function renderMenuCategory(category) {
          activeCategory = category;
          // Render tabs
          if (categories.length > 1) {
            menuTabsEl.classList.remove('hidden');
            menuTabsEl.innerHTML = categories
              .map(
                (cat) =>
                  `<button role="tab" aria-selected="${cat === activeCategory}" class="${
                    cat === activeCategory ? 'active' : ''
                  }" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
              )
              .join('');
          } else {
            menuTabsEl.classList.add('hidden');
          }

          // Render items
          const items = sortedMenu.filter((item) => item.category === activeCategory);

          menuListEl.innerHTML = items
            .map(
              (item) => `
              <li class="${item.featured ? 'featured' : ''}">
                <div class="menu-line">
                  <span class="menu-name">
                    ${escapeHtml(item.name)}
                    ${item.featured ? '<em>House favourite</em>' : ''}
                  </span>
                  <span class="menu-dots"></span>
                  <span class="menu-price">${escapeHtml(item.price)}</span>
                </div>
                ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
              </li>`
            )
            .join('');
        }

        menuTabsEl.onclick = (e) => {
          const btn = e.target.closest('button[data-category]');
          if (btn) {
            renderMenuCategory(btn.getAttribute('data-category'));
          }
        };

        renderMenuCategory(activeCategory);
      }
    }

    // 5. Events Section
    const eventsSection = document.getElementById('events');
    const eventsNavLink = document.getElementById('nav-events-link');
    const eventListEl = document.getElementById('event-list');

    if (eventsSection && eventListEl) {
      if (events.length === 0) {
        eventsSection.classList.add('hidden');
        if (eventsNavLink) eventsNavLink.classList.add('hidden');
      } else {
        eventsSection.classList.remove('hidden');
        if (eventsNavLink) eventsNavLink.classList.remove('hidden');

        const sortedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
        eventListEl.innerHTML = sortedEvents
          .map((ev) => {
            const d = formatEventDate(ev.date);
            return `
              <article class="event">
                ${ev.imageKey ? `<img src="${escapeHtml(ev.imageKey)}" alt="" loading="lazy" />` : ''}
                <div class="event-date">
                  <strong>${escapeHtml(d.day)}</strong>
                  <span>${escapeHtml(d.month)}</span>
                </div>
                <div class="event-body">
                  <span class="event-when">${escapeHtml(d.weekday)}${ev.time ? ` · ${escapeHtml(ev.time)}` : ''}</span>
                  <h3>${escapeHtml(ev.title)}</h3>
                  ${ev.description ? `<p>${escapeHtml(ev.description)}</p>` : ''}
                </div>
              </article>`;
          })
          .join('');
      }
    }

    // 6. Gallery Section
    const galleryHeadingName = document.getElementById('gallery-bar-name');
    if (galleryHeadingName) galleryHeadingName.textContent = info.name;

    const galleryGrid = document.getElementById('gallery-grid');
    if (galleryGrid && photos.length > 0) {
      galleryGrid.innerHTML = photos
        .map(
          (photo, index) => `
          <figure class="${index % 5 === 0 ? 'wide' : ''}">
            <img src="${escapeHtml(photo.imageKey)}" alt="${escapeHtml(photo.caption)}" loading="lazy" />
            ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ''}
          </figure>`
        )
        .join('');
    }

    // 7. Visit & Hours Section
    const visitAddress = document.getElementById('visit-address');
    if (visitAddress) {
      visitAddress.innerHTML = `${escapeHtml(info.address)}${
        info.city ? `<br />${escapeHtml(info.city)}` : ''
      }`;
    }

    const mapLink = document.getElementById('visit-map-link');
    if (mapLink) {
      mapLink.href =
        info.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${info.name} ${info.address} ${info.city}`
        )}`;
    }

    const phoneLink = document.getElementById('visit-phone-link');
    if (phoneLink) {
      if (info.phone) {
        phoneLink.href = `tel:${info.phone.replace(/\s/g, '')}`;
        phoneLink.textContent = info.phone;
        phoneLink.classList.remove('hidden');
      } else {
        phoneLink.classList.add('hidden');
      }
    }

    const reservationNote = document.getElementById('visit-reservation-note');
    if (reservationNote) {
      reservationNote.textContent = info.reservationNote || '';
      reservationNote.classList.toggle('hidden', !info.reservationNote);
    }

    const socialsEl = document.getElementById('visit-socials');
    if (socialsEl) {
      const links = [];
      if (info.email) links.push(`<a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a>`);
      if (info.instagram)
        links.push(`<a href="${escapeHtml(info.instagram)}" target="_blank" rel="noreferrer">Instagram</a>`);
      if (info.facebook)
        links.push(`<a href="${escapeHtml(info.facebook)}" target="_blank" rel="noreferrer">Facebook</a>`);
      socialsEl.innerHTML = links.join('');
    }

    const hoursBody = document.getElementById('hours-tbody');
    if (hoursBody && Array.isArray(info.hours)) {
      const todayName = DAYS[new Date().getDay()];
      hoursBody.innerHTML = info.hours
        .map(
          (h) => `
          <tr class="${h.day === todayName ? 'today' : ''}">
            <th>${escapeHtml(h.day)}</th>
            <td>${h.closed ? 'Closed' : `${escapeHtml(h.open)} – ${escapeHtml(h.close)}`}</td>
          </tr>`
        )
        .join('');
    }

    // 8. Footer
    const footerYear = document.getElementById('footer-year');
    if (footerYear) footerYear.textContent = new Date().getFullYear();

    const footerBrand = document.getElementById('footer-brand');
    if (footerBrand) footerBrand.textContent = info.name;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.ComponentLoader) {
      await window.ComponentLoader.loadAllComponents();
    }
    if (window.SiteStorage) {
      const siteData = await window.SiteStorage.loadSiteData();
      renderSite(siteData);
    }
  });
})();

