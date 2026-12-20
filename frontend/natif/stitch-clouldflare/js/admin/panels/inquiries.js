/**
 * Admin Panel Orchestrator: Booking Inquiries & Phone/Zalo Reservations (js/admin/panels/inquiries.js)
 * Template: components/admin/panels/inquiries.html
 *
 * Composes 2 OOP sub-controllers under `js/admin/panels/inquiries/`:
 *  1. InquiryBookingModal (inquiry-booking-modal.js)
 *  2. InquiryTableManager (inquiry-table.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/inquiries.html');

    siteData.inquiries = Array.isArray(siteData.inquiries) ? siteData.inquiries : [];
    siteData.units = Array.isArray(siteData.units) ? siteData.units : [];

    const { InquiryBookingModal, InquiryTableManager } = window.NatifInquiriesAdminModules;

    let tableManager = null;

    const bookingModal = new InquiryBookingModal(siteData, {
      onSaved: () => {
        tableManager?.render();
        if (typeof onUpdate === 'function') onUpdate();
      }
    });

    tableManager = new InquiryTableManager(siteData, {
      onUpdate,
      onOpenModal: (idx, presetStatus) => bookingModal.open(idx, presetStatus)
    });

    bookingModal.init();
    tableManager.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.inquiries = panelRenderer;
})();
