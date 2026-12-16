/**
 * Admin Panel Orchestrator: Rooms, Pricing & Booking Management (js/admin/panels/rooms.js)
 * Template: components/admin/panels/rooms.html
 *
 * Composes 3 OOP sub-controllers under `js/admin/panels/rooms/`:
 *  1. RoomRateEditor    (rate-editor.js)
 *  2. RoomBookingModal  (room-booking-modal.js)
 *  3. RoomBoardManager  (room-board.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/rooms.html');

    siteData.apartments = siteData.apartments || {};
    siteData.units = Array.isArray(siteData.units) ? siteData.units : [];

    const { RoomRateEditor, RoomBookingModal, RoomBoardManager } = window.NatifRoomsAdminModules;

    let roomBoard = null;

    const rateEditor = new RoomRateEditor(siteData.apartments);
    const bookingModal = new RoomBookingModal(siteData, {
      onChange: () => {
        if (typeof onUpdate === 'function') onUpdate();
        roomBoard?.render();
      },
      onCheckout: (idx) => roomBoard?.checkoutUnit(idx)
    });

    roomBoard = new RoomBoardManager(mainEl, siteData, {
      onUpdate,
      onEditUnit: (idx) => bookingModal.open(idx)
    });

    rateEditor.init();
    bookingModal.init();
    roomBoard.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.rooms = panelRenderer;
})();
