/**
 * Reusable Invoice / Bill Printer Module (js/admin/panels/revenue/bill-printer.js)
 *
 * Generates a clean print-ready receipt HTML window for NATIF Café & Residences
 * and triggers `window.print()`. Reused by both RoomCheckoutModal (#rooms) and
 * RevenuePanelManager (#revenue).
 */
(function () {
  'use strict';

  class BillPrinter {
    static print(bill, siteInfo = {}) {
      const { escapeHtml } = window.NatifAdminUtils;
      const Store = window.NatifBookingsStore;
      const { BookingSyncService } = window.NatifBookingService;

      const brand = siteInfo.fullName || 'NATIF Café & Residences';
      const address = siteInfo.addressVi || 'Số 3 Ngõ Hàng Bún, Phố Cổ, Hà Nội';
      const phone = siteInfo.phone || '093 305 1007';

      const roomTotal = Store.parseVndNumber(bill.roomTotal);
      const extraFee = Store.parseVndNumber(bill.extraFee);
      const discount = Store.parseVndNumber(bill.discount);
      const totalAmount = Store.parseVndNumber(bill.totalAmount);
      const deposit = Store.parseVndNumber(bill.deposit);
      const remaining = Math.max(0, totalAmount - deposit);

      const unitLabel = bill.rentType === 'month' ? 'tháng' : 'đêm';
      const specLabel = bill.roomType === '2br' ? 'Căn hộ 2 Phòng ngủ (50m²)' : 'Căn hộ 1 Phòng ngủ (30m²)';
      const printDate = new Date(bill.checkedOutAt || Date.now()).toLocaleString('vi-VN');

      const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Hóa đơn ${escapeHtml(bill.id || '')} — ${escapeHtml(bill.unitCode || '')}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #191c1c; margin: 0; padding: 24px; background: #f3f4f2; }
    .bill { max-width: 520px; margin: 0 auto; background: #fff; border: 1px solid #d9dad9; border-radius: 12px; padding: 28px; }
    .header { text-align: center; border-bottom: 2px solid #003633; padding-bottom: 14px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 700; color: #003633; letter-spacing: 0.02em; }
    .sub { font-size: 12px; color: #404847; margin-top: 4px; }
    .title { font-size: 16px; font-weight: 700; text-transform: uppercase; text-align: center; margin: 0 0 4px; color: #003633; }
    .inv-meta { text-align: center; font-size: 12px; color: #404847; margin-bottom: 18px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 13px; background: #f8faf8; padding: 12px 14px; border-radius: 8px; margin-bottom: 18px; }
    .info-grid .lbl { color: #5c6664; font-size: 11px; display: block; }
    .info-grid .val { font-weight: 600; color: #191c1c; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; color: #5c6664; border-bottom: 1px solid #bfc8c6; padding: 8px 4px; }
    td { padding: 9px 4px; border-bottom: 1px dashed #e1e3e1; vertical-align: top; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .summary { margin-left: auto; width: 100%; max-width: 280px; font-size: 13px; }
    .sum-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .sum-total { border-top: 2px solid #003633; border-bottom: 1px solid #d9dad9; margin: 6px 0; padding: 8px 0; font-size: 15px; font-weight: 700; color: #003633; }
    .sum-rem { font-weight: 700; color: #8c4f00; font-size: 14px; }
    .note { font-size: 12px; color: #404847; background: #f8faf8; padding: 10px 12px; border-radius: 6px; margin-top: 14px; }
    .footer { text-align: center; margin-top: 22px; padding-top: 14px; border-top: 1px dashed #bfc8c6; font-size: 12px; color: #5c6664; }
    .actions { text-align: center; margin-top: 18px; }
    .btn { padding: 10px 20px; border: none; border-radius: 8px; background: #003633; color: #fff; font-weight: 600; cursor: pointer; font-size: 13px; }
    @media print {
      body { background: #fff; padding: 0; }
      .bill { border: none; padding: 8px; max-width: 100%; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="bill">
    <div class="header">
      <div class="brand">${escapeHtml(brand)}</div>
      <div class="sub">${escapeHtml(address)} • Hotline: ${escapeHtml(phone)}</div>
    </div>

    <h1 class="title">Hóa đơn thanh toán lưu trú</h1>
    ${
      bill.status === 'cancelled'
        ? '<div style="text-align:center;margin:6px 0 10px;"><span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#ffe4e6;color:#be123c;font-weight:700;font-size:12px;">HÓA ĐƠN ĐÃ HỦY</span></div>'
        : ''
    }
    <div class="inv-meta">Mã HĐ: <strong>${escapeHtml(bill.id || '')}</strong> • Ngày xuất: ${escapeHtml(printDate)}</div>

    <div class="info-grid">
      <div><span class="lbl">Khách hàng</span><span class="val">${escapeHtml(bill.guestName || 'Khách lẻ')}</span></div>
      <div><span class="lbl">SĐT / Zalo</span><span class="val">${escapeHtml(bill.guestPhone || '—')}</span></div>
      <div><span class="lbl">Phòng</span><span class="val">${escapeHtml(bill.unitCode || '—')} — ${escapeHtml(specLabel)}</span></div>
      <div><span class="lbl">Thanh toán</span><span class="val">${escapeHtml(bill.paymentMethod || 'Chuyển khoản')}</span></div>
      <div><span class="lbl">Nhận phòng (Check-in)</span><span class="val">${escapeHtml(BookingSyncService.formatDateShort(bill.checkIn) || '—')}</span></div>
      <div><span class="lbl">Trả phòng (Check-out)</span><span class="val">${escapeHtml(BookingSyncService.formatDateShort(bill.checkOut) || '—')}</span></div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Hạng mục</th>
          <th class="num">SL</th>
          <th class="num">Đơn giá</th>
          <th class="num">Thành tiền</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Tiền phòng ${escapeHtml(bill.unitCode || '')} (${escapeHtml(bill.rentType === 'month' ? 'Thuê tháng' : 'Thuê đêm')})</td>
          <td class="num">${escapeHtml(String(bill.quantity || 1))} ${unitLabel}</td>
          <td class="num">${Store.formatVnd(bill.unitPrice)}</td>
          <td class="num"><strong>${Store.formatVnd(roomTotal)}</strong></td>
        </tr>
        ${
          extraFee > 0
            ? `<tr>
                <td>Phụ phí / Dịch vụ${bill.extraNote ? ' (' + escapeHtml(bill.extraNote) + ')' : ''}</td>
                <td class="num">1</td>
                <td class="num">${Store.formatVnd(extraFee)}</td>
                <td class="num"><strong>${Store.formatVnd(extraFee)}</strong></td>
              </tr>`
            : ''
        }
        ${
          discount > 0
            ? `<tr>
                <td>Giảm giá / Ưu đãi</td>
                <td class="num">1</td>
                <td class="num">-${Store.formatVnd(discount)}</td>
                <td class="num">-${Store.formatVnd(discount)}</td>
              </tr>`
            : ''
        }
      </tbody>
    </table>

    <div class="summary">
      <div class="sum-row sum-total"><span>Tổng hóa đơn</span><span>${Store.formatVnd(totalAmount)}</span></div>
      ${deposit > 0 ? `<div class="sum-row"><span>Đã đặt cọc</span><span>-${Store.formatVnd(deposit)}</span></div>` : ''}
      <div class="sum-row sum-rem"><span>Còn phải thanh toán</span><span>${Store.formatVnd(remaining)}</span></div>
    </div>

    ${bill.note ? `<div class="note"><strong>Ghi chú:</strong> ${escapeHtml(bill.note)}</div>` : ''}
    ${bill.adminNote ? `<div class="note" style="margin-top:8px;background:#fff7ed;border:1px solid #fed7aa;"><strong>Ghi chú bổ sung:</strong> ${escapeHtml(bill.adminNote)}</div>` : ''}

    <div class="footer">
      Cảm ơn quý khách đã lưu trú tại <strong>${escapeHtml(brand)}</strong>!<br/>
      Hẹn gặp lại quý khách lần tới.
    </div>
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">In hóa đơn / Lưu PDF</button>
  </div>
  <script>window.addEventListener('load', function(){ setTimeout(function(){ window.print(); }, 250); });</script>
</body>
</html>`;

      const win = window.open('', '_blank', 'width=640,height=820');
      if (!win) {
        window.NatifAdminUtils?.showToast('Trình duyệt đang chặn cửa sổ in — vui lòng cho phép Pop-up.', 'err');
        return;
      }
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  }

  window.NatifRevenueAdminModules = window.NatifRevenueAdminModules || {};
  window.NatifRevenueAdminModules.BillPrinter = BillPrinter;
})();
