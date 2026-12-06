/**
 * Bilingual VI / EN Manager (js/config/i18n.js)
 *
 * Shared across index.html, detail.html, and admin.html.
 * Persists selected language in localStorage (`natif_lang`).
 */
(function () {
  'use strict';

  const LANG_KEY = 'natif_lang';
  const listeners = [];

  const DICT = {
    vi: {
      brandSub: 'Số 3 Hàng Bún • Hà Nội',
      navApartments: 'Căn hộ',
      navCafe: 'NATIF Café',
      navGallery: 'Thư viện ảnh',
      navPricing: 'Bảng giá',
      navContact: 'Liên hệ',
      navBook: 'Đặt phòng',
      backHome: 'Quay lại Trang chủ',
      heroBadge: 'Số 3 Hàng Bún, Phố Cổ, Hà Nội • 145m²',
      heroTitle: 'Căn hộ dịch vụ cao cấp trên tầng cà phê NATIF',
      heroDesc: 'Tòa nhà 6 tầng giữa lòng Phố Cổ: Tầng 1 và tầng lửng là không gian cà phê NATIF sang trọng tiện tiếp khách, tầng 3–6 gồm 12 căn hộ nội thất cao cấp view đẹp — dành riêng cho chuyên gia công tác, khách VIP & thượng lưu.',
      heroCtaPrimary: 'Kiểm tra phòng trống',
      heroCtaZalo: 'Nhắn Zalo / WhatsApp',
      statUnits: 'Căn hộ tầng 3–6',
      statTypes: '1 PN & 2 PN cao cấp',
      statCafe: 'Cà phê NATIF',
      searchCheckin: 'Ngày nhận phòng',
      searchStay: 'Hình thức lưu trú',
      optNight: 'Thuê ngắn ngày (theo đêm)',
      optMonth: 'Thuê dài hạn (theo tháng)',
      searchRoom: 'Loại căn hộ',
      opt1br: '1 Phòng ngủ — 30m² (8 căn)',
      opt2br: '2 Phòng ngủ — 50m² (4 căn)',
      searchBtn: 'Tìm phòng trống',
      aptEyebrow: 'Tầng 3, 4, 5, 6 • 12 căn hộ dịch vụ',
      aptHeading: 'Không gian căn hộ cao cấp, đầy đủ nội thất',
      aptSub: 'Nội thất cao cấp, view đẹp khu Phố Cổ — lựa chọn lý tưởng cho chuyên gia công tác, khách VIP và khách thượng lưu.',
      badge8Units: '8 căn • 30m²',
      badge4Units: '4 căn • 50m²',
      amWifi: 'Wi-Fi tốc độ cao',
      amKitchen: 'Bếp riêng',
      amWasher: 'Máy giặt riêng',
      amClean: 'Dọn phòng 2 lần/tuần',
      am2Bed: '2 Phòng ngủ riêng',
      amBalcony: 'Ban công thoáng',
      amLiving: 'Phòng khách & bàn ăn',
      amElevator: 'Thang máy thẻ từ',
      perNight: '/ đêm',
      perMonth: '/ tháng',
      btnViewDetail: 'Xem chi tiết',
      btnBookRoom: 'Đặt căn này',
      cafeHeading: 'NATIF Café — Hương vị cà phê giữa lòng Hàng Bún',
      cafeItem1Title: 'Cà phê đặc sản & Cold Brew',
      cafeItem1Sub: 'Hạt Arabica Cầu Đất rang mộc',
      cafeItem2Title: 'Không gian tiếp khách sang trọng',
      cafeItem2Sub: 'Tầng 1 & tầng lửng lịch sự, riêng tư cho gặp gỡ đối tác',
      cafeMenuTitle: 'Thực đơn nổi bật hôm nay',
      galleryEyebrow: 'Hình ảnh thực tế tại Số 3 Hàng Bún',
      galleryHeading: 'Khám phá không gian Căn hộ & NATIF Café',
      galTabAll: 'Tất cả',
      galTabApt: 'Căn hộ',
      galTabCafe: 'Không gian Café',
      galTabMenu: 'Thực đơn',
      btnZoomGallery: 'Phóng to',
      priceEyebrow: 'Thông tin minh bạch',
      priceHeading: 'Bảng giá tham khảo & Quy mô tòa nhà',
      thType: 'Loại hình',
      thFloor: 'Vị trí / Số lượng',
      thArea: 'Diện tích',
      thNight: 'Giá theo đêm',
      thMonth: 'Giá theo tháng',
      tr1Name: 'Căn hộ 1 Phòng ngủ',
      tr1Loc: 'Tầng 3–6 • 8 căn',
      tr2Name: 'Căn hộ 2 Phòng ngủ',
      tr2Loc: 'Tầng 3–6 • 4 căn',
      tr3Name: 'NATIF Café',
      tr3Loc: 'Tầng 1 + Tầng lửng',
      tr3Note1: 'Mở cửa hàng ngày',
      formHeading: 'Đặt phòng hoặc hẹn lịch xem căn hộ',
      visitEyebrow: 'Ghé thăm NATIF',
      visitHeading: 'Ghé xem căn hộ & thưởng thức cà phê',
      visitStreet: 'Số 3 Hàng Bún',
      visitDistrict: 'Phố Cổ, Hà Nội',
      visitDirections: 'Chỉ đường',
      visitNote: 'Đón tiếp trực tiếp hàng ngày từ 07:00 – 22:30 tại NATIF Café tầng 1. Gọi điện hoặc nhắn Zalo trước để quản lý dẫn xem căn hộ 30m² & 50m² thực tế.',
      formSub: 'Để lại thông tin, quản lý tòa nhà tại Số 3 Hàng Bún sẽ phản hồi trực tiếp trong 15 phút.',
      lblName: 'Họ và tên',
      lblPhone: 'Số điện thoại / Zalo',
      lblRoomType: 'Loại căn hộ quan tâm',
      lblDate: 'Ngày dự kiến nhận phòng',
      lblNote: 'Ghi chú thêm (tùy chọn)',
      btnSubmit: 'Gửi yêu cầu đặt phòng',
      chZaloTitle: 'Nhắn tin qua Zalo',
      chZaloSub: 'Xem video phòng thực tế & giữ căn nhanh',
      chWaTitle: 'Chat via WhatsApp',
      chWaSub: 'Hỗ trợ song ngữ Việt - Anh',
      addrTitle: 'Địa chỉ tòa nhà',
      addrText: 'Số 3 Hàng Bún, Phố Cổ, Hà Nội. Cách hồ Trúc Bạch 3 phút đi bộ, thuận tiện di chuyển ra phố cổ và khu vực trung tâm.',
      footerAddr: 'Số 3 Hàng Bún, Phố Cổ, Hà Nội • 145m² • Tầng 1+Lửng Café • Tầng 3–6 Căn hộ cao cấp',
      footerAdmin: 'Quản trị Admin',
      // Detail page
      detailEyebrow: 'Tầng 3, 4, 5, 6 • Số 3 Hàng Bún',
      tab1br: '1 Phòng ngủ • 30m² (8 căn)',
      tab2br: '2 Phòng ngủ • 50m² (4 căn)',
      specAreaLbl: 'Diện tích',
      specCountLbl: 'Số lượng',
      specFloorLbl: 'Vị trí',
      specGuestLbl: 'Sức chứa',
      aboutTitle: 'Tổng quan căn hộ',
      amenitiesTitle: 'Tiện nghi cao cấp đi kèm',
      am1: 'Nội thất gỗ tự nhiên & nệm cao cấp',
      am2: 'Bếp từ, tủ lạnh & đầy đủ dụng cụ',
      am3: 'Máy giặt riêng trong từng căn hộ',
      am4: 'Wi-Fi tốc độ cao & Smart TV 4K',
      am5: 'Thang máy thẻ từ & an ninh 24/7',
      am6: 'Giảm 15% tại NATIF Café tầng 1',
      detailPerNight: 'mỗi đêm (đã gồm dọn phòng)',
      detailPerMonth: 'thuê theo tháng',
      btnReserve: 'Đặt căn hộ này ngay',
      directBookHint: 'Liên hệ trực tiếp chủ nhà qua điện thoại hoặc Zalo để kiểm tra phòng trống, xem video thực tế và giữ căn nhanh nhất.',
      // Admin page
      adminSub: 'Cập nhật thông tin căn hộ, giá thuê & NATIF Café',
      viewSite: 'Xem trang chủ',
      btnCancel: 'Hủy',
      btnPublish: 'Lưu & Cập nhật web',
      kpiTotal: 'Tổng số căn hộ',
      kpiTotalSub: '8×30m² • 4×50m²',
      kpiAvail: 'Đang còn trống',
      kpiInq: 'Yêu cầu đặt mới',
      kpiInqSub: 'Từ Web, Zalo & WhatsApp',
      kpiCafe: 'NATIF Café (T1 + Lửng)',
      kpiCafeOpen: 'Đang mở',
      tabRooms: 'Căn hộ & Bảng giá (12 phòng)',
      tabInfo: 'Thông tin & Liên hệ',
      tabCafe: 'Thực đơn & NATIF Café',
      tabGallery: 'Ảnh & Giao diện nền',
      tabInquiries: 'Yêu cầu đặt phòng',
      tabDatabase: 'Cơ sở dữ liệu (Cloud)',
      rateTitle: 'Chỉnh sửa bảng giá niêm yết',
      rateHint: 'Áp dụng trực tiếp cho bảng giá trên trang chủ & trang chi tiết',
      r1Title: 'Căn hộ 1 Phòng ngủ (30m²)',
      r2Title: 'Căn hộ 2 Phòng ngủ (50m²)',
      lblNightRate: 'Giá / đêm (VNĐ)',
      lblMonthRate: 'Giá / tháng (VNĐ)',
      unitListTitle: 'Trạng thái 12 căn hộ (Tầng 3 – Tầng 6)',
      unitListHint: 'Đổi trạng thái hoặc ghi chú rồi bấm Lưu & Cập nhật web',
      colRoom: 'Phòng',
      colFloor: 'Tầng',
      colSpec: 'Loại căn hộ',
      colGuest: 'Khách / Ghi chú',
      colStatus: 'Trạng thái',
      cafeAdminTitle: 'Cập nhật thông tin NATIF Café (Tầng 1 & Tầng lửng)',
      cafeAdminSub: 'Chỉnh sửa giờ mở cửa, ưu đãi cho khách lưu trú và thực đơn đồ uống hiển thị trên trang chủ.',
      menuTitle: 'Thực đơn đồ uống & Giá món NATIF Café',
      menuSub: 'Chỉnh sửa tên món, giá bán hoặc thêm món mới theo mùa',
      btnAddDrink: 'Thêm món mới',
      bgTitle: 'Tùy chỉnh Màu nền & Ảnh nền Website',
      bgSub: 'Chọn màu nền đơn sắc hoặc ảnh nền toàn trang cho trang chủ giới thiệu NATIF.',
      galTitle: 'Thư viện ảnh thực tế căn hộ & NATIF Café',
      galSub: 'Tải lên hoặc thay thế ảnh chụp thực tế cho từng hạng phòng và không gian quán cà phê.',
      inqTitle: 'Yêu cầu đặt phòng & hẹn xem căn hộ'
    },
    en: {
      brandSub: '3 Hang Bun • Hanoi Old Quarter',
      navApartments: 'Apartments',
      navCafe: 'NATIF Café',
      navGallery: 'Gallery',
      navPricing: 'Rates',
      navContact: 'Contact',
      navBook: 'Book Now',
      backHome: 'Back to Homepage',
      heroBadge: 'No. 3 Hang Bun, Old Quarter, Hanoi • 145m²',
      heroTitle: 'Luxury serviced apartments above NATIF Café',
      heroDesc: "A 6-story boutique residence in Hanoi's Old Quarter: NATIF Café on the ground and mezzanine floors offers an elegant lounge for hosting guests, with 12 luxury designer apartments above for executives, VIPs, and discerning travelers.",
      heroCtaPrimary: 'Check Availability',
      heroCtaZalo: 'Message Zalo / WhatsApp',
      statUnits: 'Units on Floors 3–6',
      statTypes: '1BR & 2BR Luxury',
      statCafe: 'NATIF Café',
      searchCheckin: 'Check-in date',
      searchStay: 'Stay duration',
      optNight: 'Short stay (nightly)',
      optMonth: 'Long stay (monthly)',
      searchRoom: 'Apartment type',
      opt1br: '1-Bedroom — 30m² (8 units)',
      opt2br: '2-Bedroom — 50m² (4 units)',
      searchBtn: 'Check Rooms',
      aptEyebrow: 'Floors 3, 4, 5, 6 • 12 Serviced Residences',
      aptHeading: 'Thoughtfully furnished luxury apartments',
      aptSub: 'Luxury designer interiors with scenic Old Quarter views — tailored for expatriate executives, VIP guests, and luxury stays.',
      badge8Units: '8 units • 30m²',
      badge4Units: '4 units • 50m²',
      amWifi: 'High-speed Wi-Fi',
      amKitchen: 'Private kitchen',
      amWasher: 'In-unit washer',
      amClean: 'Housekeeping 2x/week',
      am2Bed: '2 Private bedrooms',
      amBalcony: 'Private balcony',
      amLiving: 'Living & dining area',
      amElevator: 'Keycard elevator',
      perNight: '/ night',
      perMonth: '/ month',
      btnViewDetail: 'View Details',
      btnBookRoom: 'Reserve Unit',
      cafeHeading: 'NATIF Café — Specialty coffee in Hang Bun',
      cafeItem1Title: 'Specialty Coffee & Cold Brew',
      cafeItem1Sub: 'Single-origin Cau Dat Arabica',
      cafeItem2Title: 'Refined Lounge for Hosting Guests',
      cafeItem2Sub: 'Elegant ground & mezzanine space for client meetings',
      cafeMenuTitle: 'Featured Menu Today',
      galleryEyebrow: 'Real Photos at No. 3 Hang Bun',
      galleryHeading: 'Explore the Apartments & NATIF Café',
      galTabAll: 'All',
      galTabApt: 'Apartments',
      galTabCafe: 'Café Space',
      galTabMenu: 'Menu',
      btnZoomGallery: 'Zoom',
      priceEyebrow: 'Transparent Rates',
      priceHeading: 'Reference Rates & Building Overview',
      thType: 'Space',
      thFloor: 'Floor / Units',
      thArea: 'Area',
      thNight: 'Nightly Rate',
      thMonth: 'Monthly Rate',
      tr1Name: '1-Bedroom Apartment',
      tr1Loc: 'Floors 3–6 • 8 units',
      tr2Name: '2-Bedroom Apartment',
      tr2Loc: 'Floors 3–6 • 4 units',
      tr3Name: 'NATIF Café',
      tr3Loc: 'Floor 1 + Mezzanine',
      tr3Note1: 'Open daily',
      formHeading: 'Book a stay or schedule a viewing',
      visitEyebrow: 'Visit Us',
      visitHeading: 'Stop by for a coffee & private viewing',
      visitStreet: 'No. 3 Hang Bun Street',
      visitDistrict: 'Old Quarter, Hanoi',
      visitDirections: 'Get directions',
      visitNote: 'Walk-ins welcome daily from 07:00 – 22:30 at NATIF Café on the ground floor. Call or message us on Zalo/WhatsApp to arrange a private 30m² or 50m² apartment tour.',
      formSub: 'Leave your details and our on-site host at 3 Hang Bun will reply within 15 minutes.',
      lblName: 'Full name',
      lblPhone: 'Phone / Zalo / WhatsApp',
      lblRoomType: 'Preferred apartment',
      lblDate: 'Expected check-in',
      lblNote: 'Additional notes (optional)',
      btnSubmit: 'Send Booking Request',
      chZaloTitle: 'Message on Zalo',
      chZaloSub: 'Instant room video tour & quick hold',
      chWaTitle: 'Chat via WhatsApp',
      chWaSub: 'English & Vietnamese support',
      addrTitle: 'Building Location',
      addrText: 'No. 3 Hang Bun, Old Quarter, Hanoi. A 3-minute walk to Truc Bach Lake with effortless access to the Old Quarter and central business districts.',
      footerAddr: 'No. 3 Hang Bun, Old Quarter, Hanoi • 145m² • Floor 1+Mezzanine Café • Floors 3–6 Residences',
      footerAdmin: 'Admin CMS',
      // Detail page
      detailEyebrow: 'Floors 3, 4, 5, 6 • No. 3 Hang Bun',
      tab1br: '1-Bedroom • 30m² (8 units)',
      tab2br: '2-Bedroom • 50m² (4 units)',
      specAreaLbl: 'Area',
      specCountLbl: 'Total Units',
      specFloorLbl: 'Floors',
      specGuestLbl: 'Capacity',
      aboutTitle: 'About This Residence',
      amenitiesTitle: 'Included Luxury Amenities',
      am1: 'Natural wood furniture & plush mattress',
      am2: 'Induction kitchen, fridge & cookware',
      am3: 'Private in-unit washer',
      am4: 'High-speed Wi-Fi & 4K Smart TV',
      am5: 'Keycard elevator & 24/7 security',
      am6: '15% off at NATIF Café downstairs',
      detailPerNight: 'per night (housekeeping included)',
      detailPerMonth: 'monthly stay rate',
      btnReserve: 'Reserve This Apartment',
      directBookHint: 'Contact the host directly by phone or Zalo to check real-time availability, request a room video tour, and reserve your apartment.',
      // Admin page
      adminSub: 'Manage apartments, rates & NATIF Café details',
      viewSite: 'View Homepage',
      btnCancel: 'Cancel',
      btnPublish: 'Save & Publish',
      kpiTotal: 'Total Units',
      kpiTotalSub: '8×30m² • 4×50m²',
      kpiAvail: 'Available Now',
      kpiInq: 'Booking Inquiries',
      kpiInqSub: 'From Web, Zalo & WhatsApp',
      kpiCafe: 'NATIF Café (1F + Mezz)',
      kpiCafeOpen: 'Open',
      tabRooms: 'Apartments & Rates (12 units)',
      tabInfo: 'Info & Contact',
      tabCafe: 'Menu & NATIF Café',
      tabGallery: 'Photos & Background',
      tabInquiries: 'Booking Inquiries',
      tabDatabase: 'Database (Cloud)',
      rateTitle: 'Edit Published Rates',
      rateHint: 'Syncs directly to Homepage & Detail pages',
      r1Title: '1-Bedroom Apartment (30m²)',
      r2Title: '2-Bedroom Apartment (50m²)',
      lblNightRate: 'Nightly Rate (VND)',
      lblMonthRate: 'Monthly Rate (VND)',
      unitListTitle: '12 Apartments Status (Floors 3 – 6)',
      unitListHint: 'Change room status or notes, then click Save & Publish',
      colRoom: 'Unit',
      colFloor: 'Floor',
      colSpec: 'Type',
      colGuest: 'Guest / Note',
      colStatus: 'Status',
      cafeAdminTitle: 'Update NATIF Café Info (1F & Mezzanine)',
      cafeAdminSub: 'Edit opening hours, resident discount, and drink menu displayed on the homepage.',
      menuTitle: 'NATIF Café Menu & Prices',
      menuSub: 'Edit item names, prices, or add seasonal items',
      btnAddDrink: 'Add Menu Item',
      bgTitle: 'Website Background Color & Image',
      bgSub: 'Choose a solid color or full-page background image for the NATIF homepage.',
      galTitle: 'Apartments & NATIF Café Photo Library',
      galSub: 'Upload or replace photos for each apartment category and café space.',
      inqTitle: 'Booking & Viewing Inquiries'
    }
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    } catch (_) {}
    return 'vi';
  }

  function updateToggleButtons(lang) {
    const viBtn = document.getElementById('lang-vi');
    const enBtn = document.getElementById('lang-en');
    if (!viBtn || !enBtn) return;

    const activeCls =
      'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change';
    const inactiveCls =
      'px-3 py-1 rounded-full text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change';

    viBtn.className = lang === 'vi' ? activeCls : inactiveCls;
    enBtn.className = lang === 'en' ? activeCls : inactiveCls;
  }

  function applyTranslations(lang = getLang()) {
    const dict = DICT[lang] || DICT.vi;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    updateToggleButtons(lang);
  }

  function setLanguage(lang) {
    const next = lang === 'en' ? 'en' : 'vi';
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch (_) {}
    applyTranslations(next);
    listeners.forEach((fn) => fn(next));
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function t(key, lang = getLang()) {
    return (DICT[lang] || DICT.vi)[key] || key;
  }

  window.NatifI18n = {
    getLang,
    setLanguage,
    applyTranslations,
    onChange,
    t
  };

  window.setLanguage = setLanguage;
})();
