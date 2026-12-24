/**
 * Trilingual VI / EN / JA Engine (js/config/i18n.js)
 *
 * Reads `window.WasabiI18nDicts` ({ vi, en, ja }) and persists selection in `localStorage` (`wasabi_lang`).
 */
(function () {
  'use strict';

  const LANG_KEY = 'wasabi_lang';
  const SUPPORTED = ['vi', 'en', 'ja'];
  const listeners = [];

  function getDict(lang) {
    const dicts = window.WasabiI18nDicts || {};
    return dicts[lang] || dicts.vi || {};
  }

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return 'vi';
  }

  function updateToggleButtons(lang) {
    SUPPORTED.forEach((code) => {
      document.querySelectorAll(`[data-lang-btn="${code}"]`).forEach((btn) => {
        const isActive = code === lang;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.classList.toggle('is-active', isActive);
      });
    });
  }

  function applyTranslations(lang = getLang()) {
    const dict = getDict(lang);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    updateToggleButtons(lang);
  }

  function setLanguage(lang) {
    const next = SUPPORTED.includes(lang) ? lang : 'vi';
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

  window.WasabiI18n = {
    getLang,
    setLanguage,
    applyTranslations,
    onChange,
    t
  };

  window.setLanguage = setLanguage;
})();
