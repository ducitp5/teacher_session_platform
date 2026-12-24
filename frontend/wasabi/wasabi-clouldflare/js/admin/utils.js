/**
 * Shared Admin Utilities (js/admin/utils.js)
 */
(function () {
  'use strict';

  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, isError = false) {
    const el = document.getElementById('wasabi-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = `wasabi-toast ${isError ? 'err' : 'ok'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  async function persist(data) {
    try {
      const res = await window.SiteStorage.saveSiteDataToHost(data);
      showToast(`Đã lưu thành công (${res?.path || 'Local'})`);
      return true;
    } catch (err) {
      showToast(err?.message || 'Lỗi khi lưu dữ liệu', true);
      return false;
    }
  }

  window.WasabiAdminUtils = { escapeHtml, showToast, persist };
})();
