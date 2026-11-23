/**
 * Admin Sidebar Controller (js/admin/sidebar.js)
 * Corresponds to: components/admin/sidebar.html
 */
(function () {
  'use strict';

  function initSidebar({ getSiteData, setSiteData, getActiveTab, setActiveTab, onRender }) {
    const { showToast, persist } = window.HibikiAdminUtils;
    const navEl = document.getElementById('admin-nav');
    const selectSourceEl = document.getElementById('select-data-source');
    const downloadBtn = document.getElementById('btn-download-json');
    const saveDiskBtn = document.getElementById('btn-save-disk');
    const importBtn = document.getElementById('btn-import-file');
    const importInput = document.getElementById('input-import-file');

    if (navEl) {
      navEl.onclick = (e) => {
        const btn = e.target.closest('button[data-tab]');
        if (!btn) return;
        setActiveTab(btn.getAttribute('data-tab'));
        onRender();
      };
    }

    if (selectSourceEl) {
      selectSourceEl.value = window.SiteStorage.getDataSource();
      selectSourceEl.onchange = async (e) => {
        const next = e.target.value;
        window.SiteStorage.setDataSource(next);
        const freshData = await window.SiteStorage.loadSiteData(next);
        setSiteData(freshData);
        onRender();
        showToast(
          next === 'local'
            ? 'Loaded data from local api/site.json'
            : 'Loaded data from Firebase Realtime Database',
          'ok'
        );
      };
    }

    if (downloadBtn) {
      downloadBtn.onclick = () => {
        window.SiteStorage.downloadFile(getSiteData(), 'site.json');
        showToast('Downloaded site.json', 'ok');
      };
    }

    if (saveDiskBtn) {
      saveDiskBtn.onclick = async () => {
        await persist(getSiteData(), 'Saved to host file.');
      };
    }

    if (importBtn && importInput) {
      importBtn.onclick = () => importInput.click();
      importInput.onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const imported = await window.SiteStorage.importDataFromFile(file);
          setSiteData(imported);
          showToast(`Loaded ${file.name}`, 'ok');
          onRender();
        } catch (err) {
          showToast(err.message, 'err');
        } finally {
          importInput.value = '';
        }
      };
    }
  }

  function updateSidebarUI(siteData, activeTab) {
    const sidebarNameEl = document.getElementById('sidebar-bar-name');
    if (sidebarNameEl && siteData?.info) {
      sidebarNameEl.textContent = siteData.info.name || 'Your bar';
    }

    const navEl = document.getElementById('admin-nav');
    if (navEl) {
      navEl.querySelectorAll('button[data-tab]').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === activeTab);
      });
    }
  }

  window.HibikiAdminSidebar = {
    initSidebar,
    updateSidebarUI
  };
})();
