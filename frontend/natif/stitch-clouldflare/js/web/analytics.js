/**
 * Client Visitor Request & Event Tracker (js/web/analytics.js)
 *
 * Lightweight, non-blocking visitor telemetry for NATIF static client pages:
 *  - Collects page views, referrer/UTM, device/OS/browser/screen/language
 *  - Optionally enriches with public IP + City/Country via free GeoIP API (cached once per session)
 *  - Tracks key CTA clicks (Hotline, Zalo, WhatsApp, Apartment Detail, Google Maps)
 *  - Persists to a separate Firebase Realtime Database branch:
 *      /analytics/{YYYY-MM}/{evtId}.json
 *    so `/site.json` remains tiny and fast.
 */
(function () {
  'use strict';

  const SID_KEY = 'natif_visitor_sid';
  const GEO_KEY = 'natif_visitor_geo';
  const LOCAL_CACHE_KEY = 'natif_analytics_local_cache';
  const MAX_LOCAL_CACHE = 200;

  let cachedGeo = null;
  let geoPromise = null;
  const lastActionAt = {};

  function getSessionId() {
    try {
      let sid = sessionStorage.getItem(SID_KEY);
      if (!sid) {
        sid = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(SID_KEY, sid);
      }
      return sid;
    } catch (_) {
      return 's_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function getMonthKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function parseUserAgent(ua) {
    const s = String(ua || '');
    let device = 'Desktop';
    if (/iPad|Tablet|PlayBook|Silk/i.test(s) || (/Android/i.test(s) && !/Mobile/i.test(s))) {
      device = 'Tablet';
    } else if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(s)) {
      device = 'Mobile';
    }

    let os = 'Other';
    if (/iPhone|iPad|iPod/i.test(s)) os = 'iOS';
    else if (/Android/i.test(s)) os = 'Android';
    else if (/Windows/i.test(s)) os = 'Windows';
    else if (/Mac OS X|Macintosh/i.test(s)) os = 'macOS';
    else if (/Linux/i.test(s)) os = 'Linux';

    let browser = 'Other';
    if (/Zalo/i.test(s)) browser = 'Zalo';
    else if (/FBAN|FBAV/i.test(s)) browser = 'Facebook';
    else if (/Edg\//i.test(s)) browser = 'Edge';
    else if (/OPR\/|Opera/i.test(s)) browser = 'Opera';
    else if (/Chrome\/|CriOS/i.test(s)) browser = 'Chrome';
    else if (/Firefox\/|FxiOS/i.test(s)) browser = 'Firefox';
    else if (/Safari\//i.test(s)) browser = 'Safari';

    return { device, os, browser };
  }

  function parseUtm() {
    try {
      const sp = new URLSearchParams(window.location.search);
      const source = sp.get('utm_source') || '';
      const medium = sp.get('utm_medium') || '';
      const campaign = sp.get('utm_campaign') || '';
      if (!source && !medium && !campaign) return null;
      return { source, medium, campaign };
    } catch (_) {
      return null;
    }
  }

  function getPageName() {
    try {
      const parts = window.location.pathname.split('/').filter(Boolean);
      const last = parts[parts.length - 1] || 'index.html';
      return last.includes('.') ? last : 'index.html';
    } catch (_) {
      return 'index.html';
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 3500) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function getGeoInfo() {
    if (cachedGeo) return cachedGeo;
    try {
      const raw = sessionStorage.getItem(GEO_KEY);
      if (raw) {
        cachedGeo = JSON.parse(raw);
        return cachedGeo;
      }
    } catch (_) {}

    if (geoPromise) return geoPromise;

    geoPromise = (async () => {
      let geo = { ip: '', city: '', country: '', countryCode: '', isp: '' };

      const d1 = await fetchJsonWithTimeout('https://ipwho.is/', 3500);
      if (d1 && d1.success !== false && d1.ip) {
        geo = {
          ip: String(d1.ip || ''),
          city: String(d1.city || ''),
          country: String(d1.country || ''),
          countryCode: String(d1.country_code || ''),
          isp: String(d1.connection?.isp || d1.connection?.org || '')
        };
      } else {
        const d2 = await fetchJsonWithTimeout('https://ipapi.co/json/', 3500);
        if (d2 && d2.ip) {
          geo = {
            ip: String(d2.ip || ''),
            city: String(d2.city || ''),
            country: String(d2.country_name || ''),
            countryCode: String(d2.country_code || ''),
            isp: String(d2.org || '')
          };
        }
      }

      cachedGeo = geo;
      try {
        sessionStorage.setItem(GEO_KEY, JSON.stringify(geo));
      } catch (_) {}
      return geo;
    })();

    return geoPromise;
  }

  function saveLocalMirror(evt) {
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        list.unshift(evt);
        if (list.length > MAX_LOCAL_CACHE) list.length = MAX_LOCAL_CACHE;
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(list));
      }
    } catch (_) {}
  }

  function getFirebaseBase() {
    try {
      const cfg = window.SiteStorage?.getCloudConfig?.();
      return String(cfg?.firebaseDatabaseUrl || '').replace(/\/+$/, '');
    } catch (_) {
      return '';
    }
  }

  async function sendEvent(type, action, label = '', opts = {}) {
    const now = new Date();
    const throttleKey = `${type}:${action}:${label}`;
    if (!opts.skipThrottle && lastActionAt[throttleKey] && now.getTime() - lastActionAt[throttleKey] < 1500) {
      return;
    }
    lastActionAt[throttleKey] = now.getTime();

    const geo = opts.awaitGeo ? await getGeoInfo() : (cachedGeo || { ip: '', city: '', country: '', countryCode: '', isp: '' });
    const uaInfo = parseUserAgent(navigator.userAgent);
    const month = getMonthKey(now);
    const id = `v_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`;

    let refHost = 'Direct';
    try {
      if (document.referrer) {
        const u = new URL(document.referrer);
        refHost = u.hostname === window.location.hostname ? 'Internal' : u.hostname;
      }
    } catch (_) {
      refHost = document.referrer || 'Direct';
    }

    const evt = {
      id,
      type,
      action,
      label: String(label || '').slice(0, 120),
      timestamp: now.toISOString(),
      month,
      sessionId: getSessionId(),
      page: getPageName(),
      hash: String(window.location.hash || ''),
      url: `${window.location.pathname}${window.location.search}${window.location.hash}`.slice(0, 260),
      referrer: refHost,
      referrerFull: String(document.referrer || '').slice(0, 220),
      utm: parseUtm(),
      device: uaInfo.device,
      os: uaInfo.os,
      browser: uaInfo.browser,
      screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
      lang: window.NatifI18n?.getLang?.() || navigator.language || 'vi',
      ip: geo.ip || '',
      city: geo.city || '',
      country: geo.country || '',
      countryCode: geo.countryCode || '',
      isp: geo.isp || '',
      userAgent: String(navigator.userAgent || '').slice(0, 220)
    };

    saveLocalMirror(evt);

    const base = getFirebaseBase();
    if (!base) return;

    try {
      await fetch(`${base}/analytics/${month}/${id}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evt),
        keepalive: true
      });
    } catch (_) {
      // Fail silently — analytics must never break visitor UX
    }
  }

  function bindClickTracking() {
    document.addEventListener(
      'click',
      (e) => {
        const link = e.target?.closest?.('a[href]');
        if (!link) return;
        const href = String(link.getAttribute('href') || '').trim();
        if (!href || href === '#') return;

        if (href.startsWith('tel:')) {
          sendEvent('cta_click', 'hotline', href.replace(/^tel:/, ''));
        } else if (/zalo\.me/i.test(href)) {
          sendEvent('cta_click', 'zalo', 'Chat Zalo');
        } else if (/wa\.me|whatsapp\.com/i.test(href)) {
          sendEvent('cta_click', 'whatsapp', 'Chat WhatsApp');
        } else if (/detail\.html/i.test(href)) {
          sendEvent('cta_click', 'view_apartment', href);
        } else if (/google\.com\/maps|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(href)) {
          sendEvent('cta_click', 'open_maps', 'Google Maps');
        }
      },
      { passive: true }
    );
  }

  function init() {
    // Do not track admin page if somehow included
    if (/admin\.html/i.test(window.location.pathname)) return;
    bindClickTracking();

    // Non-blocking page view tracking after initial paint
    setTimeout(() => {
      sendEvent('page_view', 'view', document.title || getPageName(), { awaitGeo: true });
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.NatifAnalytics = {
    track: (action, label) => sendEvent('cta_click', action, label)
  };
})();
