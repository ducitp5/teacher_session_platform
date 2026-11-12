/**
 * Admin Panel: Owner User Guide in Vietnamese (js/admin/guide.js)
 */
(function () {
  'use strict';

  function renderGuidePanel(mainEl) {
    mainEl.innerHTML = `
      <section class="panel">
        <header class="panel-head">
          <h1>Hướng dẫn sử dụng</h1>
          <p>Hướng dẫn nhanh dành cho chủ quán để quản lý nội dung website. Bạn cũng có thể mở trang hướng dẫn đầy đủ tại <a href="./guide.html" target="_blank" class="link">guide.html &#8599;</a>.</p>
        </header>

        <div class="card stack">
          <h2>1. Ảnh bìa, Tên quán &amp; Thanh thông báo (Cover &amp; basics)</h2>
          <p style="color: var(--cream-dim); margin: 0;">
            Trong mục <strong>Cover &amp; basics</strong>, nhấn <strong>Replace image</strong> để tải ảnh bìa mới lên.
            Sử dụng ô <strong>Announcement banner</strong> khi cần đăng thông báo đặc biệt trên đỉnh trang web (ví dụ: <em>"Thứ Sáu quán nghỉ phục vụ tiệc riêng"</em>) — xóa trắng ô này khi muốn ẩn thanh thông báo. Nhấn <strong>Publish changes</strong> để lưu.
          </p>
        </div>

        <div class="card stack">
          <h2>2. Giờ mở cửa &amp; Trạng thái "Đang mở cửa" tự động (Hours &amp; contact)</h2>
          <p style="color: var(--cream-dim); margin: 0;">
            Trong mục <strong>Hours &amp; contact</strong>, cài đặt giờ mở/đóng cửa cho từng thứ trong tuần (hoặc tích <strong>Closed</strong> nếu quán nghỉ).
            Website sẽ tự động tính toán để hiển thị nhãn chấm xanh <em>"Open until..."</em> trên ảnh bìa và tô vàng ngày hôm nay trong bảng giờ mở cửa (hỗ trợ cả giờ đóng cửa qua nửa đêm như <code>01:00</code>, <code>02:00</code>).
          </p>
        </div>

        <div class="card stack">
          <h2>3. Thực đơn đồ uống &amp; món ăn (Menu)</h2>
          <p style="color: var(--cream-dim); margin: 0;">
            Trong mục <strong>Menu</strong>, nhấn <strong>+ Add item</strong> để thêm món. Các món có cùng tên nhóm (<strong>Category</strong> như <em>Cocktails</em>, <em>Wine</em>, <em>Beer</em>, <em>Bites</em>) sẽ tự động gom thành các tab trên website. Tích chọn <strong>Mark as house favourite</strong> để gắn nhãn vàng <em>House favourite</em> nổi bật.
          </p>
        </div>

        <div class="card stack">
          <h2>4. Sự kiện (Events) &amp; Thư viện ảnh (Gallery)</h2>
          <p style="color: var(--cream-dim); margin: 0;">
            Mục <strong>Events</strong> dùng để đăng các đêm nhạc, DJ hoặc sự kiện sắp tới (nếu không có sự kiện nào, phần Events trên trang chủ sẽ tự ẩn).
            Mục <strong>Gallery</strong> dùng để tải ảnh không gian quán lên và gõ chú thích trực tiếp bên dưới mỗi bức ảnh.
          </p>
        </div>

        <div class="card stack">
          <h2>5. Nguồn dữ liệu &amp; Sao lưu (Backup)</h2>
          <p style="color: var(--cream-dim); margin: 0;">
            Ở góc dưới thanh menu trái, giữ <strong>Data source</strong> ở <strong>Firebase Database</strong> để lưu trực tiếp lên đám mây. Bạn có thể nhấn <strong>Download site.json</strong> bất cứ lúc nào để tải file sao lưu toàn bộ nội dung website về máy.
          </p>
          <div class="editor-actions">
            <a href="./guide.html" target="_blank" class="btn btn-brass">Mở Trang Hướng Dẫn Chi Tiết &#8599;</a>
          </div>
        </div>
      </section>
    `;
  }

  window.HibikiAdminPanels = window.HibikiAdminPanels || {};
  window.HibikiAdminPanels.guide = renderGuidePanel;
})();
