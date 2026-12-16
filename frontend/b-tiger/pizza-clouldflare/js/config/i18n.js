/**
 * Bilingual VI / EN Engine (js/config/i18n.js)
 *
 * Loads translation dictionaries from `js/config/i18n/vi.js` and `js/config/i18n/en.js`
 * (`window.BTigerI18nDicts`). Shared across index.html and admin.html.
 * Persists selected language in localStorage (`btiger_lang`).
 */
(function () {
  'use strict';

  const LANG_KEY = 'btiger_lang';
  const listeners = [];

  function getDict(lang) {
    const dicts = window.BTigerI18nDicts || {};
    return dicts[lang] || dicts.vi || {};
  }

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    } catch (_) {}
    return 'vi';
  }

  function updateToggleButtons(lang) {
    const viBtn = document.getElementById('lang-vi');
    const enBtn = document.getElementById('lang-en');
    if (!viBtn || !enBtn) return;

    const activeCls =
      'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
    const inactiveCls =
      'px-3 py-1 rounded-full text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

    viBtn.className = lang === 'vi' ? activeCls : inactiveCls;
    enBtn.className = lang === 'en' ? activeCls : inactiveCls;
  }

  function applyTranslations(lang = getLang()) {
    const dict = getDict(lang);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) el.setAttribute('placeholder', dict[key]);
    });
    updateToggleButtons(lang);
  }

  function setLanguage(lang) {
    const next = lang === 'en' ? 'en' : 'vi';
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch (_) {}
    applyTranslations(next);
    listeners.forEach((fn) => fn(next));
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function t(key, lang = getLang()) {
    return getDict(lang)[key] || key;
  }

  window.BTigerI18n = {
    getLang,
    setLanguage,
    applyTranslations,
    onChange,
    t
  };

  window.setLanguage = setLanguage;
})();
