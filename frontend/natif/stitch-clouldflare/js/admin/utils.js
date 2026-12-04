/**
 * Shared Admin State & Helpers (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;
  const templateCache = {};

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function showToast(message, tone = 'ok') {
    const toastEl = document.getElementById('admin-toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `natif-toast ${tone}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3500);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  async function persist(siteData, message = 'Đã lưu thay đổi & đồng bộ lên web!') {
    try {
      const result = await window.SiteStorage.saveSiteDataToHost(siteData);
      showToast(`${message} (${result.path})`, 'ok');
    } catch (err) {
      showToast(err.message || 'Không thể lưu dữ liệu.', 'err');
    }
  }

  async function loadPanelTemplate(targetEl, path) {
    if (!templateCache[path]) {
      const res = await fetch(path);
      if (res.ok) {
        templateCache[path] = await res.text();
      }
    }
    targetEl.innerHTML = templateCache[path] || '';
    window.NatifI18n.applyTranslations();
  }

  window.NatifAdminUtils = {
    escapeHtml,
    showToast,
    readFileAsDataUrl,
    persist,
    loadPanelTemplate
  };
})();
