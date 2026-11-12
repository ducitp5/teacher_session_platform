/**
 * Shared Admin State & Helpers (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  function showToast(message, tone = 'ok') {
    const toastEl = document.getElementById('admin-toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `toast ${tone}`;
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

  async function persist(siteData, message = 'Saved to host file.') {
    try {
      const result = await window.SiteStorage.saveSiteDataToHost(siteData);
      const sidebarNameEl = document.getElementById('sidebar-bar-name');
      if (sidebarNameEl) sidebarNameEl.textContent = siteData.info.name || 'Your bar';
      showToast(`${message} (${result.path})`, 'ok');
    } catch (err) {
      showToast(err.message || 'Could not save file.', 'err');
    }
  }

  window.HibikiAdminUtils = {
    escapeHtml,
    showToast,
    readFileAsDataUrl,
    persist
  };
  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
})();

