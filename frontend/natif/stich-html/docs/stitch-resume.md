Dưới đây là bản tóm tắt công năng và cấu trúc dự án NATIF Café & Residences (Số 3 Hàng Bún, Hà Nội) để một AI hoặc đội ngũ khác có thể tiếp quản và phát triển tiếp ngay:

1. Bối cảnh & Nghiệp vụ cốt lõi
   Địa điểm & Quy mô: Tòa nhà 6 tầng diện tích 145m² tại Số 3 Hàng Bún, Phố Cổ, Hà Nội.
   Tầng 1 + Tầng lửng: Quán NATIF Café (cà phê đặc sản, trà, bánh ngọt, không gian làm việc yên tĩnh; ưu đãi giảm 15% cho khách lưu trú).
   Tầng 3, 4, 5, 6: 12 căn hộ dịch vụ cao cấp đầy đủ nội thất, cho thuê theo đêm và theo tháng — gồm 8 căn 30m² (1 phòng ngủ) và 4 căn 50m² (2 phòng ngủ).
2. Kiến trúc màn hình & Công năng hiện có
   Hệ thống thiết kế chung (@NATIF Residences — Design System): Định hình phong cách Hanoi Jade (nền sáng giấy dó, màu chính xanh ngọc bích đậm, màu nhấn hổ phách ấm), quy chuẩn font chữ (serif cho tiêu đề, sans-serif cho nội dung, monospace cho thông số/giá), khoảng cách và bộ thành phần UI dùng chung (nút bấm, thẻ, ô nhập liệu, nhãn trạng thái).
   Trang chủ giới thiệu (@NATIF — Số 3 Hàng Bún (Trang chủ)): Hỗ trợ chuyển đổi song ngữ Việt – Anh, thanh kiểm tra phòng nhanh, giới thiệu 2 hạng căn hộ 30m² & 50m², mục giới thiệu NATIF Café, bảng giá tham khảo, biểu mẫu đặt phòng trực tiếp và liên hệ nhanh qua Zalo / WhatsApp.
   Trang chi tiết căn hộ (@NATIF — Chi tiết căn hộ): Chuyển đổi xem thông số chi tiết giữa hạng 30m² và 50m², thư viện ảnh, danh sách tiện nghi, khung đặt giữ phòng trực tiếp và nút nhắn Zalo/WhatsApp (đồng bộ song ngữ Việt – Anh).
   Trang quản trị Admin (@NATIF — Trang quản trị (Admin)): Gồm 4 tab vận hành — (1) Căn hộ & Bảng giá (sửa giá đêm/tháng và đổi trạng thái trống/đã thuê cho 12 phòng), (2) Thực đơn & NATIF Café (sửa giờ mở cửa, ưu đãi, thêm/sửa món và giá đồ uống), (3) Ảnh & Giao diện nền (thay ảnh thực tế từng phòng/quán và tùy chỉnh màu nền hoặc ảnh nền website), (4) Yêu cầu đặt phòng (theo dõi và xử lý đơn từ khách).
3. Lưu ý khi tiếp quản & mở rộng
   Giao diện hiện tại hoạt động hoàn toàn ở phía trình duyệt (tương tác mẫu trên từng trang, chưa lưu trữ cơ sở dữ liệu thật).
   Khi nối backend hoặc phát triển tính năng mới (như đồng bộ dữ liệu thực từ Admin sang Trang chủ, lịch phòng theo ngày, phân quyền đăng nhập Admin, hay tối ưu giao diện mobile), chỉ cần gắn API lưu trạng thái 12 căn hộ, bảng giá, thực đơn NATIF Café, cấu hình nền và đơn đặt phòng vào các hàm xử lý sẵn có mà vẫn giữ nguyên hệ thống giao diện và cấu trúc song ngữ hiện tại.