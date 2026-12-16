/**
 * Admin Panel Orchestrator: Rooms, Pricing & Booking Management (js/admin/panels/rooms.js)
 * Template: components/admin/panels/rooms.html
 *
 * Composes 4 OOP sub-controllers under `js/admin/panels/rooms/`:
 *  1. RoomRateEditor    (rate-editor.js)
 *  2. RoomBookingModal  (room-booking-modal.js)
 *  3. RoomCheckoutModal (checkout-modal.js)
 *  4. RoomBoardManager  (room-board.js)
 */
(function () {
  'use strict';

  async function panelRenderer(mainEl, siteData, onUpdate) {
    const { loadPanelTemplate } = window.NatifAdminUtils;
    await loadPanelTemplate(mainEl, './components/admin/panels/rooms.html');

    siteData.apartments = siteData.apartments || {};
    siteData.units = Array.isArray(siteData.units) ? siteData.units : [];

    const { RoomRateEditor, RoomAptCopyEditor, RoomBookingModal, RoomCheckoutModal, RoomBoardManager } =
      window.NatifRoomsAdminModules;

    let roomBoard = null;
    let checkoutModal = null;

    const rateEditor = new RoomRateEditor(siteData);
    const aptCopyEditor = new RoomAptCopyEditor(siteData, mainEl);
    const bookingModal = new RoomBookingModal(siteData, {
      onChange: () => {
        if (typeof onUpdate === 'function') onUpdate();
        roomBoard?.render();
      },
      onCheckout: (idx) => checkoutModal?.open(idx)
    });

    checkoutModal = new RoomCheckoutModal(siteData, {
      onCompleted: () => {
        if (typeof onUpdate === 'function') onUpdate();
        roomBoard?.render();
      },
      onQuickReset: (idx) => roomBoard?.checkoutUnit(idx)
    });

    roomBoard = new RoomBoardManager(mainEl, siteData, {
      onUpdate,
      onEditUnit: (idx) => bookingModal.open(idx),
      onOpenCheckout: (idx) => checkoutModal.open(idx)
    });

    rateEditor.init();
    aptCopyEditor.init();
    bookingModal.init();
    checkoutModal.init();
    roomBoard.init();
  }

  window.NatifAdminPanels = window.NatifAdminPanels || {};
  window.NatifAdminPanels.rooms = panelRenderer;
})();
