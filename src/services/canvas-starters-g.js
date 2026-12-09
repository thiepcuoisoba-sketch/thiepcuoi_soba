'use strict';
/**
 * Bộ mẫu ảnh thứ bảy (08/12/2026): 6 mẫu Basic dùng ảnh a61–a66.
 * Chủ dự án yêu cầu học bố cục, cách đặt ảnh và hiệu ứng của 8 thiệp tham khảo (chủ dự án xác nhận có bản quyền):
 *  - chungdoi.com: Minimalism Đỏ Đậm, Song Hỷ V2 Đỏ, Minimalism Nâu, Cẩm Thạch Xanh Nhạt, Mai Lan Trắng
 *    → bìa đặc trưng + thẻ "Thông tin lễ cưới" / "Thông tin tiệc cưới" (ngày ba cột, âm lịch, đón khách – khai tiệc,
 *      đếm ngược, lịch tháng), album ảnh trượt ngang có số thứ tự, địa điểm + bản đồ, dress code, lịch trình có biểu tượng,
 *      sổ lưu bút, hộp quà mừng; màn mở thẻ "Thân mời" (kiểu mở `thanmoi` / `thanmoihy`).
 *  - ziulove.com: Thảo Nguyên, Kim Hỷ, Lam Ngọc → bìa ảnh tràn "We got married", chữ lớn xếp tầng kiểu tạp chí,
 *    câu thơ / câu tiếng Anh xen ảnh, thanh thông tin ba cột, lễ vu quy + tiệc cưới, "Little moments of us".
 * Câu chữ và hoạ tiết (/img/deco/mau-don-do.svg, moc-lan.svg, canh-kho.svg, pha-le.svg, phong-bi-*.svg, khung-hy.svg,
 * /img/nen/cam-thach.svg) do SOBA viết / vẽ lại. Ngoài phần học từ mẫu tham khảo, mỗi thiệp có thêm chức năng riêng của SOBA:
 * tên khách mời trên bìa, đĩa nhạc xoay, ký tên lưu bút, xác nhận tham dự lưu máy chủ, lời chúc riêng tư, QR mừng cưới,
 * thêm vào lịch, bộ sưu tập ảnh nhận ảnh tải thêm, nút tự cuộn, thanh tiện ích nổi.
 * Ảnh bìa theo đúng tệp chủ dự án chỉ định (a61 #15, a62 #1, a63 #1, a64 #4, a65 #12, a66 #28).
 *
 * Xuất: make(kit) → { defs }
 */
module.exports = function make(kit) {
  const { T, I, S, G, sec, W, B, K, hd, S2, F, PAPER, LINEN } = kit;
  const E = kit.E;
  const MAUDON = '/img/deco/mau-don-do.svg';
  const MOCLAN = '/img/deco/moc-lan.svg';
  const KHO = '/img/deco/canh-kho.svg';
  const PHALE = '/img/deco/pha-le.svg';
  const KHUNG_HY = '/img/deco/khung-hy.svg';
  const MARBLE = '/img/nen/cam-thach.svg';

  // ===== Kiểu chữ =====
  const caps = (p, o = {}) => ({ font: p.sans, size: 11, ls: 3, upper: true, color: p.ink, ...o });
  const ser = (p, o = {}) => ({ font: p.serif, size: 15, color: p.ink, lh: 1.45, ...o });
  const big = (p, o = {}) => ({ font: p.display, size: 34, color: p.ink, lh: 1.15, ...o });
  const scr = (p, o = {}) => ({ font: p.script, size: 40, color: p.accent, ...o });
  // Màu chữ trong thẻ (thẻ tối của mẫu đỏ rượu dùng chữ sáng)
  const cc = (p) => ({ ink: p.cInk || p.ink, soft: p.cSoft || p.soft, acc: p.cAcc || p.accent, line: p.cLine || p.line });
  const wid = (p, o = {}) => ({ color: p.accent, textColor: p.wInk || p.ink, font: p.sans, ...o });

  /** Xoay một nhóm phần tử quanh tâm (cx, cy) – ảnh polaroid, ảnh viền vàng nghiêng */
  function rot(els, cx, cy, deg) {
    const a = (deg * Math.PI) / 180;
    return els.map((e) => {
      const ex = e.x + e.w / 2 - cx;
      const ey = e.y + e.h / 2 - cy;
      return { ...e, x: Math.round(cx + ex * Math.cos(a) - ey * Math.sin(a) - e.w / 2), y: Math.round(cy + ex * Math.sin(a) + ey * Math.cos(a) - e.h / 2), r: (e.r || 0) + deg };
    });
  }
  /** Ảnh polaroid: khung trắng, ảnh, băng dính giấy (tuỳ chọn), chú thích viết tay */
  function pola(p, x, y, w, h, src, deg, o = {}) {
    const pad = Math.round(w * 0.06);
    const cap = o.cap ? 40 : pad;
    const els = [S(x, y, w, h, 'rect', { fill: '#ffffff', radius: 2, shadow: true, anim: o.anim || 'zoom', delay: o.delay || 0 }), I(x + pad, y + pad, w - pad * 2, h - pad - cap, src, { oy: o.oy == null ? 40 : o.oy, zoom: o.zoom || 1, ox: o.ox == null ? 50 : o.ox, anim: o.anim || 'zoom', delay: o.delay || 0 })];
    if (o.cap) els.push(T(x, y + h - 38, w, 30, o.cap, { font: p.script, size: 22, color: '#4a3b33' }));
    if (o.tape) els.push(S(x + w / 2 - 44, y - 12, 88, 26, 'rect', { fill: o.tape, o: 0.85, anim: 'fade', delay: 0.3 }));
    return rot(els, x + w / 2, y + h / 2, deg);
  }
  /** Thẻ nền (chungdoi): khối bo góc + hoa trang trí đè góc */
  function card(p, x, y, w, h, o = {}) {
    const els = [S(x, y, w, h, 'rect', { fill: p.card, stroke: p.cardLine || '', sw: p.cardLine ? 1 : 0, radius: p.r == null ? 18 : p.r, shadow: true, anim: o.anim || 'up' })];
    return els;
  }
  function flower(p, x, y, size, o = {}) {
    if (!p.flower) return [];
    return [I(x, y, size, size * (p.flowerRatio || 1), p.flower, { anim: 'fade', delay: 0.3, r: o.r || 0, o: o.o == null ? 1 : o.o })];
  }
  /** Ngày ba cột: [ngày lớn] | Tháng / Năm – canh giữa quanh cx */
  function dateRow(p, y, col, o = {}) {
    return [
      T(70, y + 12, 108, 20, o.left || '{thu}', caps(p, { size: 11.5, color: col.ink, align: 'right', ls: 2 })),
      S(186, y + 4, 1, 50, 'line', { fill: col.ink, o: 0.45 }),
      T(186, y - 6, 48, 64, '{ngay_so}', big(p, { size: 46, color: col.ink, bold: true })),
      S(234, y + 4, 1, 50, 'line', { fill: col.ink, o: 0.45 }),
      T(244, y + 4, 120, 20, 'THÁNG {thang}', caps(p, { size: 11.5, color: col.ink, align: 'left', ls: 2 })),
      T(244, y + 26, 120, 22, '{nam}', ser(p, { size: 16, color: col.ink, align: 'left' })),
    ];
  }

  // ===================== TRANG DÙNG CHUNG (bố cục chungdoi) =====================
  /** "Thông tin lễ cưới": hai họ, báo tin, tên chú rể / cô dâu, lễ tại tư gia, ngày ba cột, âm lịch */
  function infoCard(p, o = {}) {
    const c = cc(p);
    return S2(p, 840, [
      ...card(p, 22, 30, 376, 780),
      ...flower(p, 300, 380, 150, { r: 10 }),
      T(22, 64, 376, 34, o.title || 'THÔNG TIN LỄ CƯỚI', big(p, { size: 22, bold: true, color: c.ink, ls: 1, anim: 'fade' })),
      T(36, 120, 170, 18, 'Ông Bà', ser(p, { size: 13, color: c.soft })),
      T(36, 140, 170, 46, o.pg || 'Nguyễn Văn Hùng\nLê Thị Thu', ser(p, { size: 14.5, bold: true, color: c.ink, lh: 1.55, anim: 'left' })),
      T(36, 190, 170, 18, o.addrG || 'Quận 3, TP. Hồ Chí Minh', ser(p, { size: 11.5, color: c.soft })),
      S(209.5, 122, 1, 86, 'line', { fill: c.ink, o: 0.35 }),
      T(214, 120, 170, 18, 'Ông Bà', ser(p, { size: 13, color: c.soft })),
      T(214, 140, 170, 46, o.pb || 'Trần Quốc Bảo\nPhạm Thị Mai', ser(p, { size: 14.5, bold: true, color: c.ink, lh: 1.55, anim: 'right' })),
      T(214, 190, 170, 18, o.addrB || 'Quận 5, TP. Hồ Chí Minh', ser(p, { size: 11.5, color: c.soft })),
      T(40, 236, 340, 46, 'Trân trọng báo tin\nLễ thành hôn của con chúng tôi', ser(p, { size: 15.5, color: c.ink, upper: true, lh: 1.5, ls: 0.5, anim: 'up' })),
      T(30, 304, 360, 52, '{chu_re}', big(p, { size: 36, color: c.ink, anim: 'left' })),
      T(30, 358, 360, 16, o.g || 'Trưởng nam', caps(p, { size: 9.5, ls: 3, color: c.soft })),
      T(30, 378, 360, 54, '&', scr(p, { size: 44, color: c.acc, anim: 'zoom' })),
      T(30, 432, 360, 52, '{co_dau}', big(p, { size: 36, color: c.ink, anim: 'right' })),
      T(30, 486, 360, 16, o.b || 'Út nữ', caps(p, { size: 9.5, ls: 3, color: c.soft })),
      T(40, 526, 340, 46, o.where || 'Lễ thành hôn được cử hành\ntại tư gia', ser(p, { size: 15.5, color: c.ink, upper: true, lh: 1.5, anim: 'up' })),
      T(40, 588, 340, 20, 'Vào lúc ' + (o.time || '09:00'), caps(p, { size: 11.5, color: c.ink, ls: 2 })),
      ...dateRow(p, 626, c),
      T(30, 704, 360, 22, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: c.soft, ls: 1 })),
      T(40, 744, 340, 40, o.note || 'Sự hiện diện của bạn là niềm vinh hạnh cho gia đình chúng tôi', ser(p, { size: 13, italic: true, color: c.soft })),
    ]);
  }
  /** "Album ảnh": ảnh trượt ngang, ảnh giữa nổi bật, số thứ tự ảnh */
  function albumSlide(p, imgs, o = {}) {
    return S2(p, 640, [
      T(20, 40, 380, 34, o.title || 'ALBUM ẢNH', big(p, { size: 22, bold: true, color: p.head || p.ink, ls: 1, anim: 'fade' })),
      T(40, 76, 340, 20, o.line || 'Vuốt sang để xem thêm · chạm để phóng to', ser(p, { size: 13, italic: true, color: p.soft })),
      G(0, 112, W, 500, 'album', { ...wid(p), textColor: p.head || p.ink, images: imgs, cols: 1, gap: 10, radius: o.radius == null ? 16 : o.radius, style: 'slide', anim: 'up' }),
    ], o.bg);
  }
  /** "Thông tin tiệc cưới": giờ, ngày ba cột, âm lịch, đón khách / khai tiệc, đếm ngược, lịch tháng, thêm vào lịch */
  function partyCard(p, o = {}) {
    const c = cc(p);
    return S2(p, 1090, [
      ...card(p, 22, 30, 376, 1030),
      ...flower(p, -40, 60, 150, { r: -20 }),
      T(22, 64, 376, 34, 'THÔNG TIN TIỆC CƯỚI', big(p, { size: 22, bold: true, color: c.ink, ls: 1, anim: 'fade' })),
      T(30, 112, 360, 22, 'Tiệc cưới sẽ diễn ra vào lúc:', ser(p, { size: 15.5, color: c.ink, upper: true, anim: 'up' })),
      T(70, 150, 120, 22, '{gio}', ser(p, { size: 16, color: c.ink, align: 'right' })),
      T(230, 150, 130, 22, '{thu}', caps(p, { size: 12, color: c.ink, align: 'left', ls: 2 })),
      ...dateRow(p, 190, c, { left: '' }),
      T(30, 266, 360, 22, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: c.soft, ls: 1 })),
      T(70, 314, 130, 18, 'Đón khách', caps(p, { size: 11, color: c.soft })),
      T(70, 334, 130, 30, o.welcome || '10:30', big(p, { size: 22, color: c.ink })),
      T(220, 314, 130, 18, 'Khai tiệc', caps(p, { size: 11, color: c.soft })),
      T(220, 334, 130, 30, '{gio}', big(p, { size: 22, color: c.ink })),
      T(30, 398, 360, 26, 'Cùng đếm ngược', ser(p, { size: 19, color: c.ink, upper: true, ls: 1 })),
      G(44, 432, 332, 92, 'countdown', wid(p, { color: c.acc, textColor: c.ink, anim: 'up' })),
      G(46, 548, 328, 318, 'calendar', wid(p, { color: p.calHeart || p.accent, textColor: p.calInk || p.ink, bg: p.calBg || '#ffffff', anim: 'up' })),
      G(115, 892, 190, 40, 'addcal', wid(p, { color: c.ink, textColor: c.ink, label: 'Thêm vào lịch', time: '{gio}', title: 'Tiệc cưới {chu_re} & {co_dau}' })),
      T(40, 954, 340, 60, o.note || 'Rất mong được đón tiếp bạn trong ngày vui của chúng mình!', ser(p, { size: 14, italic: true, color: c.soft })),
    ]);
  }
  /** Địa điểm: tên nhà hàng, địa chỉ, bản đồ, chỉ đường */
  function venue(p, o = {}) {
    const addr = o.addr || '194 Hoàng Văn Thụ, Phú Nhuận, TP. Hồ Chí Minh';
    return S2(p, 540, [
      T(20, 40, 380, 30, 'TIỆC CƯỚI SẼ TỔ CHỨC TẠI', big(p, { size: 19, bold: true, color: p.head || p.ink, ls: 1, anim: 'fade' })),
      T(30, 80, 360, 30, o.venue || 'Trung tâm Hội nghị White Palace', ser(p, { size: 18, color: p.ink, anim: 'up' })),
      T(40, 112, 340, 40, addr, ser(p, { size: 13.5, color: p.soft })),
      // bản đồ đầy đủ đã có sẵn nút "Chỉ đường" – không thêm nút riêng
      G(30, 166, 360, 340, 'map', { ...wid(p), address: addr, anim: 'up' }),
    ], o.bg);
  }
  /** Dress code: chấm màu */
  function dressRow(p, o = {}) {
    return S2(p, 330, [
      T(20, 40, 380, 32, 'DRESS CODE', big(p, { size: 22, bold: true, color: p.head || p.ink, ls: 2, anim: 'fade' })),
      T(40, 78, 340, 22, o.line || 'Trang phục dự tiệc', ser(p, { size: 14, italic: true, color: p.soft })),
      G(30, 116, 360, 130, 'dresscode', { ...wid(p), colors: p.t.dress, anim: 'up' }),
      T(40, 262, 340, 46, o.note || 'Một chút đồng điệu sắc màu để những tấm ảnh ngày vui thật đẹp nhé!', ser(p, { size: 13, italic: true, color: p.soft })),
    ], o.bg);
  }
  /** Lịch trình ngày cưới: giờ | trục dọc chấm tròn | việc, có biểu tượng */
  function schedule(p, o = {}) {
    const c = cc(p);
    const items = o.items || [
      ['🥂', '10:30', 'Đón khách'],
      ['💍', '11:00', 'Nghi thức thành hôn'],
      ['🎂', '11:30', 'Cắt bánh & nâng ly'],
      ['🍽️', '12:00', 'Khai tiệc'],
      ['📷', '13:00', 'Chụp ảnh lưu niệm'],
    ];
    const top = 110;
    const rh = 66;
    const els = [...card(p, 22, 30, 376, top + items.length * rh + 30), T(22, 62, 376, 32, 'LỊCH TRÌNH NGÀY CƯỚI', big(p, { size: 21, bold: true, color: c.ink, ls: 1, anim: 'fade' })), S(209.5, top + 14, 1, (items.length - 1) * rh, 'line', { fill: c.ink, o: 0.5 })];
    items.forEach((it, i) => {
      const y = top + i * rh;
      els.push(
        T(44, y, 44, 30, it[0], { font: p.sans, size: 22, color: c.ink, anim: 'zoom', delay: i * 0.08 }),
        T(96, y + 4, 96, 24, it[1], ser(p, { size: 16, color: c.ink, align: 'right', anim: 'left', delay: i * 0.08 })),
        S(204, y + 9, 12, 12, 'circle', { fill: c.ink, stroke: p.card, sw: 2, anim: 'zoom', delay: i * 0.08 }),
        T(230, y + 4, 160, 24, it[2], ser(p, { size: 15, color: c.ink, align: 'left', anim: 'right', delay: i * 0.08 }))
      );
    });
    return S2(p, top + items.length * rh + 90, els);
  }
  /** Polaroid kể chuyện (Minimalism Nâu): hai ảnh polaroid băng dính giấy + đoạn văn */
  function polaStory(p, ph, o = {}) {
    return S2(p, 860, [
      T(20, 40, 380, 30, o.kick || 'OUR STORY', caps(p, { size: 12, ls: 6, color: p.accent, anim: 'fade' })),
      T(20, 70, 380, 56, o.title || 'Chuyện Hai Đứa', scr(p, { size: 44, color: p.head || p.ink, anim: 'fade' })),
      ...pola(p, 34, 150, 200, 250, ph[0], -6, { tape: p.tape || '#e8d9bf', cap: o.c1 || 'ngày đầu gặp gỡ', anim: 'left' }),
      ...pola(p, 196, 300, 196, 246, ph[1], 5, { tape: p.tape || '#e8d9bf', cap: o.c2 || 'và từ đó…', anim: 'right', delay: 0.15 }),
      ...(p.sprig ? [I(330, 120, 80, 160, p.sprig, { anim: 'fade', r: 16 })] : []),
      T(40, 590, 340, 210, o.text || 'Chúng mình gặp nhau vào một ngày rất bình thường, rồi những tin nhắn chúc ngủ ngon, những buổi cà phê cuối tuần đã biến người lạ thành người thương.\n\nHôm nay, chúng mình muốn chia sẻ niềm vui về chung một nhà cùng bạn.', ser(p, { size: 15, lh: 1.7, color: p.ink, anim: 'up' })),
      T(40, 800, 340, 40, '— {chu_re} & {co_dau}', scr(p, { size: 28, align: 'right' })),
    ]);
  }

  // ===================== TRANG DÙNG CHUNG (bố cục ziulove) =====================
  /** Lời mời tạp chí: chữ lớn xếp tầng, câu script, đoạn văn, ảnh */
  function inviteNote(p, src, o = {}) {
    const words = o.words || ['CỎ XANH', 'NẮNG ẤM', 'CÓ NHAU'];
    return S2(p, 980, [
      ...words.map((w, i) => T(24, 40 + i * 56, 372, 58, w, big(p, { size: 46, ls: 4, color: i === 2 ? p.accent : p.ink, align: 'left', anim: 'left', delay: i * 0.12 }))),
      T(200, 196, 200, 50, o.script || 'So in love', scr(p, { size: 36, anim: 'fade', delay: 0.4 })),
      I(24, 262, 372, 420, src, { radius: 4, oy: 35, anim: 'zoom' }),
      T(24, 700, 372, 20, 'WEDDING  ·  INVITATION', caps(p, { size: 11, ls: 6, color: p.accent })),
      T(34, 730, 352, 150, o.text || 'Có những ngày bình thường bỗng hoá đặc biệt, chỉ vì có một người ở bên. Chúng mình đã chọn một ngày như thế để nói lời hẹn ước. Ngày vui ấy sẽ trọn vẹn hơn nhiều nếu có bạn ở đó, cùng cười và chúc phúc cho hai đứa.', ser(p, { size: 15, lh: 1.7, anim: 'up' })),
      T(24, 884, 372, 30, '{ngay_so} . {thang} . {nam}', big(p, { size: 22, ls: 5, color: p.accent })),
      T(24, 920, 372, 34, o.see || 'Hẹn gặp bạn trong ngày cưới nhé!', scr(p, { size: 26, color: p.ink })),
    ]);
  }
  /** Cô dâu / chú rể: ảnh dọc + dòng viết tay "nàng thơ của anh" / "chàng trai của em" */
  function profiles(p, g, b, o = {}) {
    const fr = (x, o2) => ({ zoom: x.zoom || 1, ox: x.ox == null ? 50 : x.ox, oy: x.oy == null ? 35 : x.oy, radius: p.r == null ? 4 : p.r, shadow: true, ...o2 });
    return S2(p, 900, [
      I(24, 40, 230, 320, b.src, fr(b, { anim: 'left' })),
      T(262, 150, 150, 36, o.bLine || 'nàng thơ của anh', scr(p, { size: 24, align: 'left' })),
      T(262, 196, 150, 18, 'CÔ DÂU', caps(p, { size: 10.5, ls: 4, align: 'left', color: p.soft })),
      T(262, 218, 150, 44, '{co_dau}', big(p, { size: 28, align: 'left', anim: 'up' })),
      I(166, 400, 230, 320, g.src, fr(g, { anim: 'right' })),
      T(8, 510, 150, 36, o.gLine || 'chàng trai của em', scr(p, { size: 24, align: 'right' })),
      T(8, 556, 150, 18, 'CHÚ RỂ', caps(p, { size: 10.5, ls: 4, align: 'right', color: p.soft })),
      T(8, 578, 150, 44, '{chu_re}', big(p, { size: 28, align: 'right', anim: 'up' })),
      T(40, 760, 340, 60, o.line || 'Hai người – một lời hẹn – chung một mái nhà.', ser(p, { size: 17, italic: true, color: p.accent, anim: 'up' })),
      S(170, 836, 80, 1, 'line', { fill: p.line }),
    ]);
  }
  /** OUR STORY: chữ lớn hai tầng, câu viết tay, ngày "về chung một nhà", hai ảnh lệch */
  function ourStory(p, ph, o = {}) {
    return S2(p, 960, [
      T(24, 40, 372, 64, 'OUR', big(p, { size: 60, ls: 10, align: 'left', anim: 'left' })),
      T(24, 100, 372, 64, 'STORY', big(p, { size: 60, ls: 10, align: 'right', color: p.accent, anim: 'right' })),
      T(24, 172, 372, 34, o.tag || 'yêu là cùng nhau đi qua những mùa nắng', scr(p, { size: 24, color: p.ink })),
      I(24, 230, 220, 300, ph[0], { radius: 4, shadow: true, anim: 'up' }),
      I(256, 300, 140, 190, ph[1], { radius: 4, shadow: true, anim: 'up', delay: 0.15 }),
      T(256, 500, 140, 30, '{ngay_so} . {thang}', big(p, { size: 22, color: p.accent, align: 'left' })),
      T(24, 560, 372, 70, 'VỀ CHUNG\nMỘT NHÀ', big(p, { size: 28, ls: 4, align: 'left', lh: 1.2, anim: 'up' })),
      T(24, 646, 372, 160, o.text || 'Có những người đến thật nhẹ, như gió lướt qua đồng cỏ, rồi ở lại thật lâu. Chúng mình đã cùng nhau đi qua bao mùa nắng mưa, và học cách thương nhau giản dị nhất.\n\nGiờ là lúc hai đứa nắm tay nhau, bắt đầu một chương mới.', ser(p, { size: 15, lh: 1.7, align: 'left', anim: 'up' })),
      I(24, 820, 372, 110, ph[2], { radius: 4, oy: 45, anim: 'fade' }),
    ]);
  }
  /** LỄ THÀNH HÔN chữ lớn xếp tầng + ngày ba cột + địa điểm + lễ tại tư gia */
  function ceremonyBig(p, src, o = {}) {
    const addr = o.addr || 'Vườn cỏ Lakeside · 1 Thanh Niên, Tây Hồ, Hà Nội';
    return S2(p, 1000, [
      I(0, 0, W, 360, src, { oy: 40, anim: 'zoom' }),
      S(0, 220, W, 140, 'rect', { fill: p.bg, grad: 'up' }),
      T(24, 300, 372, 150, 'LỄ\nTHÀNH\nHÔN', big(p, { size: 46, ls: 8, lh: 1.05, align: 'left', anim: 'left' })),
      T(200, 380, 196, 70, o.what || 'Tiệc cưới\nngoài trời', scr(p, { size: 30, align: 'right', lh: 1.1 })),
      T(24, 470, 372, 20, 'Vào lúc {gio}  ·  {thu}', caps(p, { size: 11.5, ls: 3 })),
      T(40, 520, 130, 22, 'THÁNG {thang}', caps(p, { size: 12, align: 'right', ls: 2 })),
      S(180, 506, 1, 56, 'line', { fill: p.line }),
      T(180, 494, 60, 74, '{ngay_so}', big(p, { size: 56, bold: true, color: p.accent })),
      S(240, 506, 1, 56, 'line', { fill: p.line }),
      T(250, 520, 130, 22, 'NĂM {nam}', caps(p, { size: 12, align: 'left', ls: 2 })),
      T(24, 584, 372, 22, '(Tức ngày {am_lich})', ser(p, { size: 14, italic: true, color: p.soft })),
      T(40, 622, 340, 46, o.venue || addr, ser(p, { size: 15, color: p.ink })),
      G(120, 680, 180, 40, 'map', { ...wid(p), style: 'button', label: 'Xem chỉ đường ↗', address: o.mapAddr || addr }),
      S(60, 760, 300, 1, 'line', { fill: p.line }),
      T(24, 786, 372, 22, o.home || 'LỄ THÀNH HÔN · 09:30 · {ngay_so}.{thang}.{nam}', caps(p, { size: 11.5, ls: 2, color: p.accent })),
      T(24, 812, 372, 22, o.homeAt || 'Tư gia nhà trai · Cầu Giấy, Hà Nội', ser(p, { size: 15 })),
      G(120, 852, 180, 40, 'addcal', { ...wid(p), time: '{gio}', title: 'Đám cưới {chu_re} & {co_dau}' }),
    ]);
  }
  /** SAVE THE DATE + lịch tháng + đếm ngược "còn bao lâu nữa nhỉ?" */
  function saveDateCal(p, o = {}) {
    return S2(p, 840, [
      T(24, 40, 200, 40, '{ngay_so}.{thang}', big(p, { size: 34, align: 'left', color: p.accent, anim: 'left' })),
      T(24, 80, 200, 26, '{nam}', big(p, { size: 22, align: 'left', ls: 6 })),
      T(196, 36, 200, 80, 'SAVE\nTHE DATE', big(p, { size: 30, ls: 4, align: 'right', lh: 1.1, anim: 'right' })),
      T(24, 140, 372, 20, 'THÁNG {thang} NĂM {nam}', caps(p, { size: 11.5, ls: 4 })),
      G(44, 172, 332, 320, 'calendar', wid(p, { color: p.accent, bg: p.calBg || '', anim: 'up' })),
      T(24, 512, 372, 22, '{thu} · {ngay_so}.{thang}.{nam}', caps(p, { size: 11.5, ls: 2 })),
      T(24, 560, 372, 40, o.ask || 'còn bao lâu nữa nhỉ?', scr(p, { size: 32 })),
      G(40, 610, 340, 100, 'countdown', wid(p, { anim: 'up' })),
      G(120, 740, 180, 40, 'addcal', { ...wid(p), time: '{gio}', title: 'Đám cưới {chu_re} & {co_dau}' }),
    ]);
  }
  /** Ảnh tràn + câu thơ / câu tiếng Anh (Kim Hỷ) */
  function quotePhoto(p, src, o = {}) {
    return sec(780, p.bg2 || p.bg, [
      I(0, 0, W, 780, src, { oy: o.oy == null ? 40 : o.oy, anim: 'zoom' }),
      S(0, 400, W, 380, 'rect', { fill: o.shade || '#000000b0', grad: 'up' }),
      T(30, 530, 360, 120, o.en || 'From the very first hello,\nmy heart already knew\nits way home.', { font: p.serif, size: 22, italic: true, color: '#ffffff', lh: 1.45, shadow: true, anim: 'up' }),
      T(30, 670, 360, 60, o.vi || 'Giữa muôn người, lại gặp nhau\nMột lần thương, để trọn câu trăm năm', { font: p.serif, size: 15, color: '#ffffffd9', lh: 1.55, anim: 'up', delay: 0.2 }),
    ]);
  }
  /** "MÃI BÊN NHAU" chữ lớn dọc trên ảnh */
  function forever(p, src, o = {}) {
    return sec(760, p.bg, [
      I(0, 0, W, 760, src, { oy: o.oy == null ? 40 : o.oy, anim: 'zoom' }),
      S(0, 0, W, 760, 'rect', { fill: '#00000040' }),
      T(24, 200, 200, 330, 'MÃI\nBÊN\nNHAU', big(p, { size: 64, ls: 6, lh: 1.15, color: '#ffffff', align: 'left', shadow: true, anim: 'left' })),
      T(170, 560, 226, 50, o.line || 'forever & always', scr(p, { size: 34, color: '#ffffff', align: 'right', anim: 'fade' })),
    ]);
  }

  // ===================== 6 TRANG BÌA =====================
  const COVERS = {
    /** Phong Thư Đỏ Rượu (làm lại 08/12/2026 theo yêu cầu chủ dự án): mở thiệp gập xong là ảnh cưới lớn tràn trang
     *  thu phóng chậm, khung chỉ vàng, hoa văn vàng trên/dưới, tên viết tay trắng trên dải đỏ rượu mờ dần */
    phongthu(p, src) {
      const FIL = '/img/deco/hoa-van-vang.svg';
      return S2(p, 820, [
        I(0, 0, W, 820, src, { ox: 58, anim: 'slowzoom' }),
        S(0, 0, W, 140, 'rect', { fill: '#2a060b80', grad: 'down' }),
        S(0, 400, W, 420, 'rect', { fill: '#3a0910f2', grad: 'up' }),
        S(16, 16, 388, 788, 'rect', { stroke: '#e7c98ecc', sw: 1, anim: 'fade', delay: 0.3 }),
        S(22, 22, 376, 776, 'rect', { stroke: '#e7c98e66', sw: 0.8, anim: 'fade', delay: 0.4 }),
        I(105, 470, 210, 59, FIL, { anim: 'zoom', delay: 0.2 }),
        T(20, 534, 380, 18, 'THE WEDDING OF', caps(p, { size: 11, ls: 7, color: '#f6e9dc', anim: 'fade', delay: 0.4 })),
        T(20, 560, 380, 70, '{chu_re}', scr(p, { size: 54, color: '#fff6ea', shadow: true, anim: 'fade', delay: 0.3 })),
        T(20, 616, 380, 40, '&', scr(p, { size: 34, color: '#e7c98e', anim: 'fade', delay: 0.5 })),
        T(20, 646, 380, 70, '{co_dau}', scr(p, { size: 54, color: '#fff6ea', shadow: true, anim: 'fade', delay: 0.6 })),
        T(20, 724, 380, 20, '{thu}  ·  {ngay_so} . {thang} . {nam}', caps(p, { size: 12, ls: 4, color: '#f1dccb', anim: 'up', delay: 0.8 })),
        I(110, 752, 200, 56, FIL, { r: 180, o: 0.9, anim: 'fade', delay: 0.9 }),
      ]);
    },
    /** Mai Lan Trắng: vòm chỉ mảnh ôm ảnh, THE WEDDING OF, tên viết tay, cành mộc lan đè chân vòm */
    moclan(p, src) {
      return S2(p, 920, [
        T(20, 40, 380, 18, 'THE WEDDING OF', caps(p, { size: 11, ls: 6, color: p.soft, anim: 'fade' })),
        S(70, 72, 280, 470, 'rect', { stroke: p.accent, sw: 1.2, radius: 140, anim: 'fade' }),
        S(80, 82, 260, 450, 'rect', { stroke: p.line, sw: 0.8, radius: 130 }),
        I(92, 94, 236, 426, src, { mask: 'arch', radius: 4, oy: 30, anim: 'zoom' }),
        I(40, 442, 230, 184, MOCLAN, { anim: 'up', delay: 0.3 }),
        I(268, 52, 140, 112, MOCLAN, { anim: 'fade', delay: 0.5, r: 160, o: 0.85 }),
        T(20, 636, 380, 66, '{chu_re}', scr(p, { size: 50, color: p.ink, anim: 'left' })),
        T(20, 694, 380, 40, '&', scr(p, { size: 34, color: p.accent })),
        T(20, 728, 380, 66, '{co_dau}', scr(p, { size: 50, color: p.ink, anim: 'right' })),
        T(20, 804, 380, 20, '{ngay_so} . {thang} . {nam}', caps(p, { size: 12, ls: 5, color: p.soft })),
        T(20, 836, 380, 18, 'Trân trọng kính mời', ser(p, { size: 14, italic: true, color: p.soft })),
        T(20, 856, 380, 48, '{ten_khach}', scr(p, { size: 32, color: p.accent, anim: 'up', delay: 0.5 })),
      ]);
    },
    /** Cẩm Thạch: nền đá cẩm thạch, hai ảnh viền vàng nghiêng chồng nhau, nhãn Chú rể / Cô dâu, pha lê – ngọc trai */
    camthach(p, src, src2) {
      const g = p.gold;
      return S2(p, 900, [
        T(20, 40, 380, 22, 'SAVE THE DATE', caps(p, { size: 13, ls: 7, color: g, anim: 'fade' })),
        I(-30, 40, 130, 120, PHALE, { anim: 'fade', r: -12, o: 0.9 }),
        ...rot([S(42, 92, 230, 300, 'rect', { fill: g, shadow: true, anim: 'left' }), I(48, 98, 218, 288, src, { oy: 35, anim: 'left' })], 157, 242, -5),
        T(280, 150, 130, 18, 'Chú rể', caps(p, { size: 10.5, ls: 3, color: p.soft, align: 'left' })),
        T(280, 170, 130, 60, '{chu_re}', big(p, { size: 24, color: p.ink, align: 'left', lh: 1.2, anim: 'right' })),
        ...rot([S(150, 360, 230, 300, 'rect', { fill: g, shadow: true, anim: 'right', delay: 0.2 }), I(156, 366, 218, 288, src2, { oy: 35, anim: 'right', delay: 0.2 })], 265, 510, 6),
        T(12, 470, 134, 18, 'Cô dâu', caps(p, { size: 10.5, ls: 3, color: p.soft, align: 'right' })),
        T(12, 490, 134, 60, '{co_dau}', big(p, { size: 24, color: p.ink, align: 'right', lh: 1.2, anim: 'left' })),
        I(290, 620, 150, 140, PHALE, { anim: 'fade', delay: 0.4 }),
        I(-10, 610, 110, 100, PHALE, { anim: 'fade', delay: 0.5, r: 12, o: 0.8 }),
        T(20, 716, 380, 24, '{thu}  ·  {ngay_so}.{thang}.{nam}', caps(p, { size: 12.5, ls: 3, color: p.ink })),
        T(20, 744, 380, 20, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: p.soft })),
        T(20, 790, 380, 18, 'Trân trọng kính mời', ser(p, { size: 14, italic: true, color: p.soft })),
        T(20, 810, 380, 50, '{ten_khach}', scr(p, { size: 34, color: g, anim: 'up', delay: 0.5 })),
      ], MARBLE);
    },
    /** Song Hỷ: nền kem chữ Hỷ chìm, Chú rể · 囍 · Cô dâu, ảnh trong vòm chỉ vàng, nửa dưới đỏ thắm uốn cong */
    songhy(p, src) {
      const red = p.red;
      const g = p.gold;
      return sec(960, p.cream, [
        T(-60, -40, 540, 520, '囍', { font: 'Noto Serif', size: 430, bold: true, color: red, o: 0.06 }),
        S(0, 560, W, 400, 'rect', { fill: red }),
        S(-160, 440, 740, 150, 'circle', { fill: p.cream }), // mép cong dừng ở y=590 để dòng ngày (y=634) nằm trọn trên nền đỏ
        T(-40, 700, 120, 140, '囍', { font: 'Noto Serif', size: 110, bold: true, color: '#000000', o: 0.12 }),
        T(340, 700, 120, 140, '囍', { font: 'Noto Serif', size: 110, bold: true, color: '#000000', o: 0.12 }),
        T(16, 54, 160, 18, 'Chú Rể', ser(p, { size: 14, color: red })),
        T(16, 74, 160, 40, '{chu_re}', big(p, { size: 22, color: red, upper: true, anim: 'left' })),
        S(184, 62, 52, 52, 'circle', { fill: red, anim: 'zoom' }),
        T(184, 68, 52, 40, '囍', { font: 'Noto Serif', size: 26, bold: true, color: '#fff3dc' }),
        T(244, 54, 160, 18, 'Cô Dâu', ser(p, { size: 14, color: red })),
        T(244, 74, 160, 40, '{co_dau}', big(p, { size: 22, color: red, upper: true, anim: 'right' })),
        I(64, 140, 292, 412, src, { mask: 'arch', radius: 2, oy: 35, anim: 'zoom' }),
        I(52, 126, 316, 444, KHUNG_HY, { anim: 'fade' }),
        T(20, 606, 380, 22, 'Lễ thành hôn', caps(p, { size: 13, ls: 6, color: g })),
        T(20, 634, 380, 44, '{ngay_so} · {thang} · {nam}', big(p, { size: 30, ls: 4, color: '#fff3dc', anim: 'up' })),
        T(20, 682, 380, 20, '{thu}  ·  {gio}', caps(p, { size: 11.5, ls: 3, color: '#f6dcc0' })),
        T(20, 708, 380, 20, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: '#f6dcc0' })),
        T(20, 784, 380, 18, 'Trân trọng kính mời', ser(p, { size: 14, italic: true, color: '#f6dcc0' })),
        T(20, 806, 380, 52, '{ten_khach}', scr(p, { size: 36, color: g, anim: 'up', delay: 0.5 })),
        T(20, 870, 380, 40, 'Ngày lành tháng tốt · Song hỷ lâm môn', caps(p, { size: 10.5, ls: 3, color: '#f6dcc0', o: 0.8 })),
      ]);
    },
    /** Thảo Nguyên: ảnh tràn, "We got married" chữ đỏ viết tay, tên + ô 囍, BRIDE / GROOM, ngày có gạch hai bên */
    married(p, src) {
      return sec(880, p.bg, [
        I(0, 0, W, 880, src, { oy: 40, anim: 'zoom' }),
        S(0, 0, W, 220, 'rect', { fill: '#00000066', grad: 'down' }),
        S(0, 520, W, 360, 'rect', { fill: '#000000a8', grad: 'up' }),
        T(20, 20, 120, 16, 'NO.' + (p.no || '08'), caps(p, { size: 10, ls: 3, color: '#ffffff', align: 'left' })),
        T(140, 20, 140, 16, 'THE WEDDING', caps(p, { size: 10, ls: 3, color: '#ffffff' })),
        T(280, 20, 120, 16, '{nam}', caps(p, { size: 10, ls: 3, color: '#ffffff', align: 'right' })),
        T(10, 52, 400, 100, 'We got married', { font: p.hand || p.script, size: 58, color: p.red || p.accent, r: -6, shadow: true, anim: 'zoom' }),
        T(6, 600, 176, 52, '{co_dau}', scr(p, { size: 38, color: '#ffffff', align: 'right', anim: 'left' })),
        S(192, 610, 36, 36, 'rect', { fill: p.red || p.accent, radius: 4, anim: 'zoom' }),
        T(192, 612, 36, 32, '囍', { font: 'Noto Serif', size: 19, bold: true, color: '#ffffff' }),
        T(238, 600, 176, 52, '{chu_re}', scr(p, { size: 38, color: '#ffffff', align: 'left', anim: 'right' })),
        T(6, 656, 176, 16, 'BRIDE', caps(p, { size: 10, ls: 5, color: '#ffffffcc', align: 'right' })),
        T(238, 656, 176, 16, 'GROOM', caps(p, { size: 10, ls: 5, color: '#ffffffcc', align: 'left' })),
        S(60, 714, 70, 1, 'line', { fill: '#ffffffaa' }),
        T(130, 700, 160, 30, '{ngay_so} . {thang} . {nam}', big(p, { size: 18, ls: 2, color: '#ffffff' })),
        S(290, 714, 70, 1, 'line', { fill: '#ffffffaa' }),
        T(20, 770, 380, 18, 'Thân mời', ser(p, { size: 14, italic: true, color: '#ffffffcc' })),
        T(20, 792, 380, 50, '{ten_khach}', scr(p, { size: 34, color: '#ffffff', anim: 'up', delay: 0.5 })),
      ]);
    },
    /** Hiên Nắng (Sương Sớm, 08/12/2026): ảnh lớn tràn trên tan dần vào nền sương, tên chữ hoa giãn cách đè mép ảnh,
     *  ngày viết tay, lời mời nghiêng, cành lá nét mảnh */
    hiennang(p, src) {
      return S2(p, 900, [
        I(0, 0, W, 700, src, { oy: 35, anim: 'slowzoom' }),
        S(0, 0, W, 120, 'rect', { fill: '#1c263380', grad: 'down' }),
        S(0, 420, W, 280, 'rect', { fill: p.bg, grad: 'up' }),
        T(20, 34, 380, 16, 'SAVE THE DATE  ·  CHÚNG MÌNH KẾT HÔN', caps(p, { size: 10, ls: 4, color: '#ffffff', anim: 'fade' })),
        T(10, 556, 400, 52, '{co_dau}', big(p, { size: 38, ls: 7, upper: true, color: p.accent, anim: 'blur' })),
        T(10, 606, 400, 44, '&', scr(p, { size: 38, color: p.accent2b || '#9fb3c8', anim: 'fade', delay: 0.3 })),
        T(10, 648, 400, 52, '{chu_re}', big(p, { size: 38, ls: 7, upper: true, color: p.accent, anim: 'blur', delay: 0.2 })),
        T(20, 718, 380, 48, '{ngay_so} . {thang} . {nam}', scr(p, { size: 34, color: p.ink, anim: 'fade', delay: 0.5 })),
        T(20, 784, 380, 18, 'Trân trọng kính mời', ser(p, { size: 14, italic: true, color: p.soft })),
        T(20, 804, 380, 44, '{ten_khach}', scr(p, { size: 30, color: p.accent, anim: 'up', delay: 0.6 })),
        sprig(140, 854, 140, { o: 0.85 }),
      ]);
    },
    /** Lam Ngọc: "Lễ Thành Hôn" viết tay, tên, thanh ba cột ngày | giờ | nhà hàng, ảnh lớn, ngày chìm, câu dẫn */
    lamngoc(p, src) {
      const bar = { fill: p.line, o: 1 };
      return S2(p, 980, [
        T(20, 30, 380, 56, 'Lễ Thành Hôn', scr(p, { size: 44, color: p.accent, anim: 'fade' })),
        T(20, 88, 380, 48, '{co_dau}  &  {chu_re}', big(p, { size: 28, color: p.ink, anim: 'up' })),
        S(20, 150, 380, 1, 'line', bar),
        T(20, 160, 120, 20, '{ngay_so} THÁNG {thang}', caps(p, { size: 10.5, ls: 1, bold: true })),
        T(20, 180, 120, 20, '{nam}', caps(p, { size: 10.5, ls: 1 })),
        S(140, 158, 1, 46, 'line', bar),
        T(140, 160, 110, 20, '{gio}', caps(p, { size: 10.5, ls: 1, bold: true })),
        T(140, 180, 110, 20, '{thu}', caps(p, { size: 10.5, ls: 1 })),
        S(250, 158, 1, 46, 'line', bar),
        T(254, 160, 146, 44, p.venueShort || 'NHÀ HÀNG SEN VÀNG · NINH KIỀU, CẦN THƠ', caps(p, { size: 9.5, ls: 0.5, lh: 1.4 })),
        S(20, 212, 380, 1, 'line', bar),
        I(0, 230, W, 560, src, { oy: 40, anim: 'zoom' }),
        S(0, 640, W, 150, 'rect', { fill: '#00000070', grad: 'up' }),
        T(20, 716, 380, 56, '{ngay_so}.{thang}.{nam}', big(p, { size: 42, ls: 3, color: '#ffffff', shadow: true, anim: 'up' })),
        T(36, 812, 348, 100, '“Có những người đến rồi ở lại, thành thói quen, thành nhà. Chúng mình đã tìm thấy nhau như thế.”', ser(p, { size: 15.5, italic: true, lh: 1.65, color: p.ink, anim: 'up' })),
        T(20, 912, 380, 18, 'Trân trọng kính mời', ser(p, { size: 13.5, italic: true, color: p.soft })),
        T(20, 930, 380, 44, '{ten_khach}', scr(p, { size: 30, anim: 'up', delay: 0.4 })),
      ]);
    },
  };

  /** Trang "Lời mời + hai họ" (Lam Ngọc): Nhà gái | Nhà trai, tên lớn "and", trân trọng kính mời */
  function lamFamily(p, src) {
    return S2(p, 860, [
      I(110, 40, 200, 260, src, { mask: 'arch', radius: 4, shadow: true, anim: 'zoom' }),
      T(24, 330, 176, 28, 'Nhà Gái', big(p, { size: 22, align: 'right', color: p.accent })),
      T(24, 362, 176, 46, 'Ông Mai Văn Nghĩa\nBà Phan Thị Yến', ser(p, { size: 14, align: 'right', lh: 1.6 })),
      T(24, 410, 176, 20, 'TP. Cần Thơ', ser(p, { size: 13, italic: true, color: p.soft, align: 'right' })),
      S(209.5, 334, 1, 96, 'line', { fill: p.line }),
      T(220, 330, 176, 28, 'Nhà Trai', big(p, { size: 22, align: 'left', color: p.accent })),
      T(220, 362, 176, 46, 'Ông Trương Văn Phúc\nBà Lê Thị Kim', ser(p, { size: 14, align: 'left', lh: 1.6 })),
      T(220, 410, 176, 20, 'TP. Cần Thơ', ser(p, { size: 13, italic: true, color: p.soft, align: 'left' })),
      T(20, 478, 380, 66, '{co_dau}', scr(p, { size: 52, color: p.ink, anim: 'left' })),
      T(20, 540, 380, 36, 'and', big(p, { size: 22, italic: true, color: p.soft })),
      T(20, 572, 380, 66, '{chu_re}', scr(p, { size: 52, color: p.ink, anim: 'right' })),
      T(40, 664, 340, 26, 'Trân trọng kính mời bạn tới chung vui', ser(p, { size: 16, italic: true, color: p.accent })),
      T(40, 706, 340, 110, 'Sự có mặt của bạn là món quà quý giá nhất mà chúng mình mong nhận được trong ngày trọng đại này.', ser(p, { size: 14, color: p.soft, lh: 1.7 })),
    ]);
  }
  /** Lễ vu quy + tiệc cưới thân mật (Lam Ngọc): mỗi sự kiện một thẻ, ngày ba cột, âm lịch, chỉ đường */
  function lamEvents(p, o = {}) {
    const ev = (y, title, when, place, addr) => [
      S(26, y, 368, 300, 'rect', { fill: p.card, stroke: p.cardLine, sw: 1, radius: p.r == null ? 14 : p.r, shadow: true, anim: 'up' }),
      T(26, y + 22, 368, 44, title, scr(p, { size: 36 })),
      T(26, y + 70, 368, 18, when, caps(p, { size: 10.5, ls: 2 })),
      T(60, y + 112, 110, 20, 'THÁNG {thang}', caps(p, { size: 11.5, align: 'right' })),
      S(180, y + 100, 1, 44, 'line', { fill: p.line }),
      T(180, y + 92, 60, 60, '{ngay_so}', big(p, { size: 44, bold: true, color: p.accent })),
      S(240, y + 100, 1, 44, 'line', { fill: p.line }),
      T(250, y + 112, 110, 20, 'NĂM {nam}', caps(p, { size: 11.5, align: 'left' })),
      T(26, y + 158, 368, 20, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: p.soft })),
      T(46, y + 186, 328, 44, place, ser(p, { size: 14.5, lh: 1.5 })),
      G(120, y + 240, 180, 38, 'map', { ...wid(p), style: 'button', label: 'Xem chỉ đường', address: addr }),
    ];
    return S2(p, 720, [
      ...ev(30, o.t1 || 'Lễ Vu Quy', 'Vào lúc 08:00 · {thu}', 'Tư gia nhà gái · Ninh Kiều, Cần Thơ', 'Ninh Kiều, Cần Thơ'),
      ...ev(360, o.t2 || 'Tiệc Cưới Thân Mật', 'Vào lúc {gio} · {thu}', o.venue || 'Nhà hàng Sen Vàng · 8 Hai Bà Trưng, Ninh Kiều, Cần Thơ', o.addr || '8 Hai Bà Trưng, Ninh Kiều, Cần Thơ'),
    ]);
  }

  // ===================== BỘ "SƯƠNG SỚM" (08/12/2026 – Hiên Nắng Xanh Lam làm lại) =====================
  // Chủ dự án gửi ziulove "Sương Sớm" + invio "Ngà Xưa": chỉ học bố cục (ảnh mờ dần vào nền như sương, chữ hoa giãn cách
  // đè mép ảnh, ảnh so le, khung chỉ mảnh đôi). Câu chữ, hoạ tiết (cành lá nét mảnh, nền sương) đều của SOBA.
  const SPRIG = '/img/deco/canh-la-net.svg';
  const sprig = (x, y, w, o = {}) => I(x, y, w, Math.round(w * 0.28), SPRIG, { anim: 'fade', delay: 0.3, ...o });
  /** Lời chào: ngày viết tay, đoạn chào nghiêng canh phải, "welcome to our wedding", ảnh lệch phải tan vào sương */
  function welcomeMist(p, src, o = {}) {
    return S2(p, 900, [
      T(24, 40, 372, 56, '{ngay_so}.{thang}.{nam}', scr(p, { size: 46, align: 'left', color: p.accent, anim: 'fade' })),
      T(40, 108, 356, 96, o.hello || 'Gửi bạn thương mến,\nhôm nay chúng mình có một tin vui muốn kể:\nhai đứa sắp về chung một nhà!', ser(p, { size: 17, italic: true, align: 'right', lh: 1.6, anim: 'up' })),
      T(10, 222, 400, 50, o.welcome || 'welcome to our wedding', big(p, { size: 33, color: p.ink, ls: 1, anim: 'blur' })),
      I(80, 296, 340, 540, src, { oy: 30, anim: 'zoom' }),
      S(80, 296, 340, 110, 'rect', { fill: p.bg, grad: 'down' }),
      S(80, 690, 340, 146, 'rect', { fill: p.bg, grad: 'up' }),
      sprig(-34, 690, 190, { r: -24, o: 0.9 }),
      T(24, 816, 372, 50, 'With love, {co_dau} & {chu_re}', scr(p, { size: 26, align: 'left', color: p.ink })),
    ]);
  }
  /** Thông tin lễ cưới kiểu thiệp in: khung chỉ mảnh đôi, cành lá, hai nhà, tên viết tay, ngày lớn giãn cách */
  function framedInfo(p, o = {}) {
    return S2(p, 880, [
      S(26, 30, 368, 820, 'rect', { fill: '#ffffffb8', stroke: p.line, sw: 1, anim: 'up' }),
      S(33, 37, 354, 806, 'rect', { stroke: p.accent2, sw: 0.8, anim: 'up' }),
      T(26, 70, 368, 28, 'THÔNG TIN LỄ CƯỚI', big(p, { size: 21, ls: 4, color: p.ink, anim: 'fade' })),
      sprig(120, 104, 180),
      T(44, 172, 160, 18, 'NHÀ TRAI', caps(p, { size: 10.5, ls: 4, color: p.accent })),
      T(44, 196, 160, 46, o.pg || 'Ông Trương Văn Phúc\nBà Lê Thị Kim', ser(p, { size: 14.5, lh: 1.6, anim: 'left' })),
      T(44, 244, 160, 18, o.addrG || 'Ninh Kiều, Cần Thơ', ser(p, { size: 12.5, italic: true, color: p.soft })),
      S(209.5, 176, 1, 84, 'line', { fill: p.line }),
      T(216, 172, 160, 18, 'NHÀ GÁI', caps(p, { size: 10.5, ls: 4, color: p.accent })),
      T(216, 196, 160, 46, o.pb || 'Ông Mai Văn Nghĩa\nBà Phan Thị Yến', ser(p, { size: 14.5, lh: 1.6, anim: 'right' })),
      T(216, 244, 160, 18, o.addrB || 'Cái Răng, Cần Thơ', ser(p, { size: 12.5, italic: true, color: p.soft })),
      T(60, 294, 300, 50, 'Trân trọng báo tin lễ thành hôn\ncủa con chúng tôi', ser(p, { size: 15.5, italic: true, lh: 1.6, anim: 'up' })),
      T(30, 356, 360, 62, '{chu_re}', scr(p, { size: 48, color: p.ink })),
      T(30, 414, 360, 40, '&', scr(p, { size: 32, color: p.accent })),
      T(30, 448, 360, 62, '{co_dau}', scr(p, { size: 48, color: p.ink })),
      S(150, 532, 120, 1, 'line', { fill: p.line }),
      T(30, 552, 360, 18, 'LỄ THÀNH HÔN', caps(p, { size: 11, ls: 6, color: p.soft })),
      T(30, 578, 360, 20, 'Vào lúc 09:30  ·  {thu}', ser(p, { size: 15 })),
      T(30, 606, 360, 44, '{ngay_so} . {thang} . {nam}', big(p, { size: 32, ls: 4, color: p.accent, anim: 'blur' })),
      T(30, 656, 360, 20, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: p.soft })),
      T(50, 694, 320, 40, o.home || 'Tại tư gia nhà trai\nNinh Kiều, Cần Thơ', ser(p, { size: 14.5, lh: 1.55 })),
      G(130, 752, 160, 36, 'map', { ...wid(p), style: 'button', label: 'Chỉ đường', address: o.addr || 'Ninh Kiều, Cần Thơ' }),
      sprig(150, 808, 120, { r: 180, o: 0.8 }),
    ]);
  }
  /** Ảnh lệch phải, ba dòng chữ hoa giãn cách đè mép dưới ảnh, đoạn thơ canh giữa */
  function poemOverlap(p, src, o = {}) {
    return S2(p, 880, [
      I(110, 40, 310, 440, src, { oy: 35, anim: 'zoom' }),
      S(110, 260, 310, 220, 'rect', { fill: p.bg, grad: 'up' }),
      S(110, 360, 310, 120, 'rect', { fill: p.bg, grad: 'up' }),
      T(14, 340, 392, 150, o.title || 'MỖI SỚM MAI\nĐỀU CÓ\nNGƯỜI THƯƠNG', big(p, { size: 31, ls: 6, lh: 1.35, align: 'right', color: p.accent, anim: 'blur' })),
      T(30, 530, 360, 230, o.text || 'Hạnh phúc hoá ra rất giản dị:\nmột buổi sáng có nắng hiên nhà,\nmột tách trà còn ấm,\nvà một người để cùng ngồi đợi nắng lên.\n\nChúng mình tìm thấy điều đó ở nhau.', ser(p, { size: 18, lh: 1.75, anim: 'up' })),
      sprig(140, 796, 140, { o: 0.85 }),
    ]);
  }
  /** Chuyện hai đứa: tiêu đề viết tay, mốc thời gian, đoạn văn, hai ảnh so le chồng mép, chú thích chữ hoa */
  function storyChapter(p, ph, o = {}) {
    return S2(p, 980, [
      T(20, 40, 380, 64, o.title || 'Chuyện của hai đứa', scr(p, { size: 46, color: p.accent, anim: 'fade' })),
      T(20, 106, 380, 16, 'OUR LOVE STORY', caps(p, { size: 11, ls: 6, color: p.soft })),
      T(20, 140, 380, 34, o.when || 'Năm 2017  |  Chung một bàn học', scr(p, { size: 26, color: p.ink })),
      T(36, 188, 348, 130, o.text || 'Hai đứa ngồi chung một bàn năm lớp mười một, mượn nhau cây bút, chép bài giùm nhau, rồi chẳng biết từ lúc nào đã quen có nhau trong mỗi ngày.', ser(p, { size: 15.5, lh: 1.75, anim: 'up' })),
      I(24, 330, 196, 280, ph[0], { oy: 30, shadow: true, anim: 'left', ...(o.p0 || {}) }),
      I(200, 430, 196, 280, ph[1], { oy: 30, shadow: true, anim: 'right', delay: 0.15, ...(o.p1 || {}) }),
      T(24, 622, 170, 16, 'CHÚ RỂ', caps(p, { size: 10, ls: 4, color: p.soft, align: 'left' })),
      T(24, 640, 170, 40, '{chu_re}', scr(p, { size: 30, align: 'left', color: p.ink })),
      T(200, 722, 196, 16, 'CÔ DÂU', caps(p, { size: 10, ls: 4, color: p.soft, align: 'right' })),
      T(200, 740, 196, 40, '{co_dau}', scr(p, { size: 30, align: 'right', color: p.ink })),
      T(36, 806, 348, 150, o.text2 || 'Mười năm, từ hai chiếc áo đồng phục đến hai chiếc nhẫn. Cảm ơn những mùa nắng đã đưa chúng mình về bên nhau.', ser(p, { size: 15.5, lh: 1.75, italic: true, color: p.soft, anim: 'up' })),
    ]);
  }
  /** Chữ hoa lớn trên đầu tan xuống ảnh rộng, câu kết canh phải */
  function homeOverlap(p, src, o = {}) {
    return S2(p, 860, [
      T(24, 40, 372, 100, o.title || 'NHÀ LÀ\nNƠI CÓ NHAU', big(p, { size: 34, ls: 7, lh: 1.3, align: 'left', color: p.accent, anim: 'blur' })),
      I(0, 120, W, 560, src, { oy: 35, anim: 'zoom' }),
      S(0, 120, W, 130, 'rect', { fill: p.bg, grad: 'down' }),
      S(0, 560, W, 120, 'rect', { fill: p.bg, grad: 'up' }),
      T(40, 700, 340, 110, o.text || 'Không cần điều gì lớn lao – chỉ cần một mái hiên, vài chậu cây, và hai người cùng nhau đi hết những ngày bình thường.', ser(p, { size: 16, lh: 1.7, italic: true, align: 'right', anim: 'up' })),
      sprig(250, 812, 130, { o: 0.8 }),
    ]);
  }
  /** Khung "Sương Sớm": 17 trang + "Bộ sưu tập" */
  function suong(p, ph, o = {}) {
    const at = (i) => ph[i % ph.length];
    return [
      COVERS.hiennang(p, at(0)),
      welcomeMist(p, at(1), o.welcome),
      framedInfo(p, o.info),
      poemOverlap(p, at(2), o.poem),
      storyChapter(p, [at(3), at(4)], o.story),
      lamEvents(p, o.events),
      saveDateCal(p),
      homeOverlap(p, at(5), o.home),
      albumSlide(p, [6, 7, 8, 9, 10, 11, 12, 13].map(at), { title: o.momentsTitle || 'KỶ NIỆM CỦA CHÚNG MÌNH', line: 'Vuốt sang để xem thêm · chạm để phóng to', radius: 2 }),
      dressRow(p),
      B.timeline(p, o.timeline),
      E.vinyl(p, at(14), { song: o.song }),
      B.sign(p, at(15)),
      B.rsvp(p, { kick: 'Hồi âm', title: 'Bạn Sẽ Đến Chứ?', line: 'Cho chúng mình biết bạn có đến được không, để hai nhà chuẩn bị thật chu đáo nhé.' }),
      B.wishes(p, { kick: 'Lời chúc', title: 'Gửi Lời Chúc' }),
      B.gift(p, { kick: 'Mừng cưới', title: 'Gửi Chút Yêu Thương', line: 'Chạm vào phong bao để gửi quà mừng tới chúng mình' }),
      B.thanks(p, at(16), { line: o.thanks || 'Cảm ơn bạn đã thương chúng mình suốt chặng đường qua. Hẹn gặp bạn trong ngày vui nhé!' }),
    ];
  }

  // ===================== KHUNG CHUNG =====================
  /** Bố cục chungdoi (19 trang + "Bộ sưu tập" do buildAll chèn) */
  function chungdoi(p, ph, cover, o = {}) {
    const at = (i) => ph[i % ph.length];
    const duo = o.duo || [{}, {}];
    return [
      cover === 'camthach' ? COVERS.camthach(p, at(0), at(1)) : COVERS[cover](p, at(0)),
      infoCard(p, o.info),
      albumSlide(p, [2, 3, 4, 5, 6, 7, 8, 9, 10].map(at), o.album),
      B.pair(p, { src: at(11), ...duo[0] }, { src: at(12), ...duo[1] }, { h: 400 }),
      partyCard(p, o.party),
      venue(p, o.venue),
      polaStory(p, [at(13), at(14)], o.story),
      dressRow(p),
      schedule(p, o.schedule),
      ...(o.quote ? [quotePhoto(p, at(15), o.quote)] : []),
      E.vinyl(p, at(16), { song: o.song }),
      E.mosaic(p, [17, 18, 19, 20, 21, 22, 23].map(at), o.mosaic),
      B.sign(p, at(24)),
      B.rsvp(p, { kick: 'Hồi âm', title: 'Xác Nhận Tham Dự' }),
      B.wishes(p, { kick: 'Lời chúc', title: 'Sổ Lưu Bút' }),
      B.gift(p, { kick: 'Mừng cưới', title: 'Hộp Quà Mừng', line: 'Nhấn vào hộp quà để mở' }),
      B.thanks(p, at(25), { line: 'Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.' }),
    ];
  }
  /** Bố cục ziulove (tối đa 19 trang + "Bộ sưu tập") */
  function ziu(p, ph, cover, o = {}) {
    const at = (i) => ph[i % ph.length];
    const duo = o.duo || [{}, {}];
    const head = cover === 'married'
      ? [COVERS.married(p, at(0)), inviteNote(p, at(1), o.note), profiles(p, { src: at(2), ...duo[0] }, { src: at(3), ...duo[1] }, o.profiles), E.family(p, o.family), ourStory(p, [at(4), at(5), at(6)], o.story), ceremonyBig(p, at(7), o.ceremony)]
      : [COVERS.lamngoc(p, at(0)), lamFamily(p, at(1)), lamEvents(p, o.events), B.timeline(p, o.timeline), dressRow(p), profiles(p, { src: at(2), ...duo[0] }, { src: at(3), ...duo[1] }, o.profiles), ourStory(p, [at(4), at(5), at(6)], o.story)];
    return [
      ...head,
      saveDateCal(p),
      albumSlide(p, [8, 9, 10, 11, 12, 13, 14, 15].map(at), { title: o.momentsTitle || 'LITTLE MOMENTS OF US', line: 'Những khoảnh khắc nhỏ của chúng mình', radius: 6 }),
      quotePhoto(p, at(16), o.quote),
      ...(cover === 'married' ? [dressRow(p), B.timeline(p, o.timeline)] : []),
      E.vinyl(p, at(17), { song: o.song }),
      B.sign(p, at(18)),
      B.rsvp(p, { kick: 'Hồi âm', title: 'Bạn Sẽ Đến Chứ?', line: 'Cho chúng mình biết bạn có đến được không, để hai nhà chuẩn bị thật chu đáo nhé.' }),
      B.wishes(p, { kick: 'Lời chúc', title: 'Gửi Lời Chúc' }),
      B.gift(p, { kick: 'Mừng cưới', title: 'Gửi Chút Yêu Thương', line: 'Chạm vào phong bao để gửi quà mừng tới chúng mình' }),
      forever(p, at(19)),
      B.thanks(p, at(20), { line: o.thanks || 'Cảm ơn bạn đã đọc đến tận dòng này, và đã thương chúng mình nhiều đến thế!' }),
    ];
  }

  const defs = [
    {
      key: 'phong-thu-do-ruou', thumb: 12, name: 'Phong Thư Đỏ Rượu', folder: 'a65', tier: 'basic', want: 'basic', opener: 'gapthu', smooth: { tex: '/img/nen/giay-vien.svg' }, featured: 7, noAuto: true, song: 'call-of-silence', fall: 'petals', autostart: true,
      tags: ['Tối giản', 'Sang trọng', 'Đỏ đô'],
      desc: 'Tối giản đỏ rượu: mở thiệp gập giấy ngà hoa văn vàng, dấu sáp đỏ rượu nứt đôi, hai cánh mở ra ảnh cưới lớn tràn trang, chùm mẫu đơn, thẻ thông tin lễ cưới và tiệc cưới, album trượt.',
      op: { color: '#5e0f1a', paper: '#f7f0e6', photoIdx: 28 },
      p: {
        page: '#ece3d6', bg: '#f6efe5', bg2: '#efe6da', tex: '/img/nen/giay-vien.svg', card: '#5a0f19', cardLine: '', ink: '#4a1018', soft: '#8b6a62', gold: '#c9a15c', accent: '#7a1524', accent2: '#c9a15c', line: '#dccbb8', head: '#5a0f19',
        cInk: '#f6e9dc', cSoft: '#d9bdb0', cAcc: '#e3bf7f', kick: '#7a1524', frame: '#ffffff', film: '#2b070c', deco: 'none', r: 16, calBg: '#f6efe5', calHeart: '#7a1524', calInk: '#4a1018', tape: '#e5d3b5',
        flower: MAUDON, sprig: KHO, script: F.vibes, title: F.corm, serif: F.corm, display: F.corm, sans: F.mont, wInk: '#4a1018',
        t: { dress: [{ c: '#4a0d16', n: 'Đỏ Rượu' }, { c: '#8e3a3f', n: 'Hồng Đất' }, { c: '#c9a15c', n: 'Vàng Đồng' }, { c: '#efe6da', n: 'Kem' }] },
      },
      build: (p, ph) => chungdoi(p, ph, 'phongthu', {
        song: '♪  Call of Silence  ♪',
        duo: [{ zoom: 1.6, ox: 70, oy: 30 }, {}],
        story: { text: 'Một người thích những bức tường đỏ phủ nắng chiều, một người thích những tà áo đen tối giản. Vậy là hai đứa chọn cả hai cho bộ ảnh cưới – và chọn nhau cho cả cuộc đời.\n\nCảm ơn bạn đã luôn ở bên chúng mình.', c1: 'mùa thu năm ấy', c2: 'chọn nhau' },
        schedule: { items: [['🥂', '17:30', 'Đón khách'], ['💍', '18:00', 'Nghi thức cưới'], ['🎂', '18:30', 'Cắt bánh & nâng ly'], ['🍽️', '19:00', 'Khai tiệc'], ['🎶', '20:30', 'Giao lưu & kết thúc']] },
        party: { welcome: '17:30' },
      }),
      // ảnh 12 (bìa – tệp duge.vision.official_…3972154267707996909); chú rể ảnh 9 (ngồi một mình), cô dâu 14;
      // bỏ ảnh 1–6 (logo CATHERINE lớn), 7 (chữ CODY), 11 (viền trắng lớn), 19 (hai ảnh ghép); 17 cho màn mở
      photos: [12, 13, 15, 16, 8, 18, 10, 17, 14, 9, 13, 9, 14, 8, 16, 15, 17, 18, 12, 13, 10, 14, 15, 16, 18, 17, 9, 12, 17],
    },
    {
      key: 'moc-lan-trang', thumb: 1, name: 'Mộc Lan Trắng', folder: 'a62', tier: 'basic', want: 'basic', opener: 'thanmoi', featured: 7, noAuto: true, song: 'beautiful-in-white', fall: 'petals', autostart: true,
      tags: ['Tối giản', 'Hàn Quốc', 'Thiên nhiên'],
      desc: 'Trắng ngà thanh lịch: vòm chỉ mảnh ôm ảnh cưới, cành mộc lan màu nước, tên viết tay; studio Hàn Quốc trắng – đen tinh tế – mở thiệp thẻ "Thân mời" xanh ô liu.',
      op: { color: '#4f5b2e', paper: '#fbf8f1', photoIdx: 28 },
      p: {
        page: '#ebe9df', bg: '#fbf9f3', bg2: '#f3f1e8', tex: LINEN, card: '#ffffff', cardLine: '#e4e1d2', ink: '#3b3f2c', soft: '#7d7f6c', gold: '#a3946a', accent: '#5f6b3a', accent2: '#c9b98a', line: '#dedbca', head: '#3b3f2c',
        kick: '#5f6b3a', frame: '#ffffff', film: '#2a2d22', deco: 'leaf', r: 14, calBg: '#fbf9f3', tape: '#e9e4d0',
        flower: MOCLAN, flowerRatio: 0.8, sprig: MOCLAN, script: F.vibes, title: F.vibes, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#ffffff', n: 'Trắng' }, { c: '#e9e4d0', n: 'Kem' }, { c: '#9aa27a', n: 'Xanh Ô Liu' }, { c: '#2b2b2b', n: 'Đen' }] },
      },
      build: (p, ph) => chungdoi(p, ph, 'moclan', {
        song: '♪  Beautiful in White  ♪',
        duo: [{ zoom: 1.9, ox: 22, oy: 25 }, {}],
        info: { title: 'THÔNG TIN LỄ CƯỚI' },
        story: { text: 'Tình yêu của chúng mình giản dị như một bông mộc lan: trắng trong, lặng lẽ mà bền bỉ. Không cần quá nhiều lời, chỉ cần mỗi sáng thức dậy vẫn thấy người ấy bên cạnh.\n\nVà hôm nay, chúng mình muốn nói lời hẹn ước trước những người thân yêu nhất.', c1: 'lần đầu', c2: 'mãi về sau' },
      }),
      // ảnh 1 (bìa – tệp ona_studio__…3935168117823053982); chú rể cắt từ ảnh đôi 9, cô dâu 10;
      // bỏ ảnh 5, 12 (khung ngang nhiều nền trắng), 14 (chữ in trên ảnh); 4 cho màn mở
      photos: [1, 2, 3, 4, 6, 7, 8, 11, 13, 15, 16, 9, 10, 17, 18, 19, 20, 21, 22, 23, 24, 3, 6, 11, 20, 23, 13, 15, 4],
    },
    {
      key: 'cam-thach-ngoc-bich', thumb: 1, name: 'Cẩm Thạch Ngọc Bích', folder: 'a63', tier: 'basic', want: 'basic', opener: 'vomkinh', smooth: { tex: MARBLE }, featured: 7, noAuto: true, song: 'canon-in-love', fall: 'sparkle', autostart: true,
      tags: ['Sang trọng', 'Thiên nhiên', 'Hàn Quốc'],
      desc: 'Đá cẩm thạch kem xanh, pha lê và ngọc trai, hai ảnh viền vàng nghiêng chồng nhau kèm nhãn chú rể – cô dâu; vườn xanh và hoa calla trắng – mở thiệp cửa vòm kính ngọc trai, bướm bay.',
      op: { color: '#66734a', paper: '#f5f3ea', photoIdx: 28 },
      p: {
        page: '#e3e6da', bg: '#f4f4ec', bg2: '#ecefe4', tex: MARBLE, card: '#ffffffc4', cardLine: '#d7cfae', ink: '#34402f', soft: '#757f6c', gold: '#b39a5e', accent: '#5f6f47', accent2: '#cdb983', line: '#d4d8c6', head: '#34402f',
        kick: '#5f6f47', frame: '#b39a5e', film: '#262c22', deco: 'star', r: 16, calBg: '#fbfaf5', tape: '#e3e7d8',
        flower: PHALE, flowerRatio: 0.92, sprig: PHALE, script: F.vibes, title: F.corm, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#dfe7da', n: 'Xanh Ngọc Nhạt' }, { c: '#f4f1e6', n: 'Trắng Kem' }, { c: '#b39a5e', n: 'Vàng Champagne' }, { c: '#5f6f47', n: 'Xanh Rêu' }] },
      },
      build: (p, ph) => chungdoi(p, ph, 'camthach', {
        song: '♪  Canon In Love  ♪',
        duo: [{ zoom: 2, ox: 76, oy: 22 }, { zoom: 1.4, ox: 40, oy: 20 }],
        story: { text: 'Chúng mình gặp nhau giữa một khu vườn đầy nắng, rồi cứ thế đi cùng nhau qua những ngày trong trẻo nhất. Như đá cẩm thạch, tình yêu càng mài giũa qua năm tháng lại càng sáng.\n\nMong bạn đến chung vui, cùng chúng mình mở ra chương mới.' },
      }),
      // ảnh 1 (bìa – tệp ona_studio__…3905273099448855186), ảnh 7 cho tấm thứ hai ở bìa;
      // chú rể cắt từ ảnh đôi 7, cô dâu 9; bỏ ảnh 4, 12, 13, 19 (nhiều nền trắng / khung ngang); 15 cho màn mở
      photos: [1, 7, 2, 5, 6, 8, 10, 11, 14, 16, 18, 7, 9, 3, 17, 15, 2, 6, 8, 10, 14, 16, 18, 11, 5, 17, 3, 1, 15],
    },
    {
      key: 'song-hy-kim-tuyen', thumb: 28, name: 'Song Hỷ Kim Tuyến', folder: 'a66', tier: 'basic', want: 'basic', opener: 'cuaan', smooth: { tex: '/img/nen/do-mau-don.svg' }, featured: 7, noAuto: true, song: 'thanh-than', fall: 'sparkle', autostart: true,
      tags: ['Đỏ đô', 'Truyền thống', 'Chữ Hỷ'],
      desc: 'Song Hỷ đỏ thắm: chữ Hỷ chìm trên nền kem, ảnh trong vòm chỉ vàng, nửa dưới đỏ uốn cong; áo cưới truyền thống đỏ rực và câu thơ xen ảnh – mở thiệp hai cánh cửa giấy ấn chữ Hỷ.',
      op: { color: '#a3121a', paper: '#7c0a12', photoIdx: 28 },
      p: {
        page: '#5c0a0f', bg: '#9e1219', bg2: '#8f1016', cream: '#fbf1e0', red: '#a3121a', card: '#fbf1e0', cardLine: '#e7c27a', ink: '#fbecd6', soft: '#f1cfb6', gold: '#f0cd84', accent: '#f3d08a', accent2: '#f6dc9a', line: '#e7c27a66', head: '#fbecd6',
        cInk: '#8e1016', cSoft: '#a5584c', cAcc: '#b8862f', kick: '#f0cd84', iconBg: '#00000022', frame: '#fbf1e0', film: '#2a0306', deco: 'star', r: 18, calBg: '#fff8ec', calHeart: '#a3121a', calInk: '#5a0a10', tape: '#f0cd84',
        script: F.vibes, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.be, wInk: '#5a0a10',
        t: { dress: [{ c: '#a3121a', n: 'Đỏ Thắm' }, { c: '#f0cd84', n: 'Vàng Kim' }, { c: '#fbf1e0', n: 'Trắng Ngà' }, { c: '#1f1a17', n: 'Đen' }] },
      },
      build: (p, ph) => chungdoi(p, ph, 'songhy', {
        song: '♪  Thành Thân  ♪',
        duo: [{}, {}],
        info: { g: 'Trưởng nam', b: 'Thứ nữ', note: 'Song hỷ lâm môn – rất mong được đón tiếp bạn' },
        story: { kick: 'Chuyện hỷ', title: 'Hỷ Sự Chung Đôi', text: 'Từ hai con người xa lạ, chúng mình thành người thương, rồi thành người nhà. Ngày lành tháng tốt đã chọn, áo đỏ đã may – chỉ còn chờ bạn đến chung vui.\n\nNgày xưa hai đứa hai nơi,\nGiờ thì chung một lối đời bên nhau.', c1: 'ngày đầu', c2: 'về chung nhà' },
        quote: { en: 'Every road I wandered\nwas quietly leading\nme to you.', vi: 'Bốn mùa mưa nắng dài lâu\nVẫn thương như thuở ban đầu mới quen', oy: 30 },
        schedule: { items: [['🏮', '08:00', 'Lễ gia tiên nhà gái'], ['🚗', '09:00', 'Rước dâu'], ['🏠', '10:00', 'Lễ gia tiên nhà trai'], ['🥂', '11:00', 'Đón khách'], ['🍽️', '11:30', 'Khai tiệc']] },
      }),
      // ảnh 28 (bìa – tệp taichung_weddingphoto_…4033584920319821336); chú rể ảnh 22, cô dâu 19;
      // bỏ ảnh 21 (viền đen), 29–30 (ảnh ghép), 31 (logo LUXBRIDAL); ảnh 1–17 có chữ LEOS nhỏ – dùng ít; 26 cho màn mở
      photos: [28, 18, 24, 25, 26, 27, 20, 23, 2, 6, 12, 22, 19, 9, 14, 20, 27, 24, 25, 18, 23, 16, 10, 26, 28, 18, 25, 24, 26],
    },
    {
      key: 'nang-am-co-nhau', thumb: 15, name: 'Nắng Ấm Có Nhau', folder: 'a61', tier: 'basic', want: 'basic', opener: 'poster', featured: 7, noAuto: true, song: 'in-love', fall: 'petals', autostart: true,
      tags: ['Hàn Quốc', 'Thịnh hành', 'Lãng mạn'],
      desc: 'Bìa ảnh tràn "We got married" chữ đỏ viết tay, chữ lớn xếp tầng kiểu tạp chí, nàng thơ – chàng trai, tiệm đĩa nhạc và studio nắng trong – mở thiệp ảnh lớn kéo lên.',
      op: { color: '#c9363f', paper: '#1c1614', photoIdx: 28 },
      p: {
        page: '#ece6dc', bg: '#fbf8f2', bg2: '#f3eee5', tex: PAPER, card: '#ffffff', cardLine: '#e5dccd', ink: '#2c2622', soft: '#7a7068', gold: '#b08d57', accent: '#c13a3f', accent2: '#e7b8a0', line: '#ddd3c4', red: '#d63a44',
        kick: '#c13a3f', frame: '#ffffff', film: '#1c1614', deco: 'none', r: 4, calBg: '#ffffff', no: '08',
        script: F.vibes, hand: F.alex, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#fbf8f2', n: 'Trắng Kem' }, { c: '#e7b8a0', n: 'Hồng Đào' }, { c: '#c13a3f', n: 'Đỏ San Hô' }, { c: '#2c2622', n: 'Đen' }] },
      },
      build: (p, ph) => ziu(p, ph, 'married', {
        song: '♪  In Love – Low G ft. JustaTee  ♪',
        duo: [{ zoom: 1.2, ox: 40, oy: 25 }, { zoom: 1.2, ox: 60, oy: 25 }],
        note: { words: ['TIỆM ĐĨA', 'NẮNG ẤM', 'CÓ NHAU'], text: 'Chúng mình quen nhau ở một tiệm đĩa nhỏ, cùng thích một bài hát cũ. Từ đó, mỗi ngày bình thường đều có thêm một giai điệu. Ngày vui ấy sẽ trọn vẹn hơn nhiều nếu có bạn ở đó, cùng cười và chúc phúc cho hai đứa.' },
        story: { tag: 'yêu là cùng nghe chung một bài hát', text: 'Anh chọn đĩa, em chọn bài. Chúng mình đã cùng nhau nghe hết những mùa nắng mưa, và học cách thương nhau giản dị nhất.\n\nGiờ là lúc hai đứa cùng bấm nút phát cho bài hát dài nhất – cả cuộc đời.' },
        ceremony: { what: 'Tiệc cưới\nthân mật', venue: 'Nhà hàng Nắng Mai\n12 Lê Lợi, Quận 1, TP. Hồ Chí Minh', mapAddr: '12 Lê Lợi, Quận 1, TP. Hồ Chí Minh' },
        quote: { en: 'You are my today\nand all my tomorrows.', vi: 'Thế giới rộng lớn là thế,\nvậy mà mình lại chọn nhau.' },
      }),
      // ảnh 15 (bìa – tệp studio_wonkyu_twhk_1766811601…); chú rể ảnh 1 (một mình ở tiệm đĩa), cô dâu 2;
      // bỏ ảnh 16 (biểu tượng tài khoản), 19–21 (ảnh ghép dải phim); 13 cho màn mở
      photos: [15, 3, 1, 2, 9, 10, 6, 14, 4, 5, 7, 8, 11, 12, 17, 18, 13, 6, 9, 10, 14, 3, 7, 8, 11, 4, 5, 15, 13],
    },
    {
      // 08/12/2026 làm lại theo yêu cầu chủ dự án (tham khảo bố cục ziulove "Sương Sớm" + cách mở invio "Ngà Xưa"):
      // nền sương xanh, bố cục tạp chí, mở thiệp gập cành lá
      key: 'hien-nang-xanh-lam', thumb: 4, name: 'Hiên Nắng Xanh Lam', folder: 'a64', tier: 'basic', want: 'basic', opener: 'gapthula', smooth: { tex: '/img/nen/suong-xanh.svg' }, featured: 7, noAuto: true, song: 'golden-hour', fall: 'petals', autostart: true,
      tags: ['Hàn Quốc', 'Tối giản', 'Ngoài trời'],
      desc: 'Sương sớm xanh lam: mở thiệp gập giấy sương, cành lá nét mảnh và dấu sáp xanh, ảnh lớn tan dần vào nền, tên chữ hoa giãn cách kiểu tạp chí, ảnh so le kể chuyện, khoảnh khắc trượt ngang.',
      op: { color: '#5b7a9d', paper: '#f1f5f8', photoIdx: 28 },
      p: {
        page: '#dfe6ed', bg: '#f5f7f9', bg2: '#eef2f5', tex: '/img/nen/suong-xanh.svg', card: '#ffffff', cardLine: '#d6dfe8', ink: '#2c3a4b', soft: '#76849a', gold: '#a5885a', accent: '#5b7a9d', accent2: '#c8d6e4', accent2b: '#9fb3c8', line: '#cfd9e3',
        kick: '#5b7a9d', frame: '#ffffff', film: '#1d2733', deco: 'none', r: 2, calBg: '#ffffff', venueShort: 'NHÀ HÀNG SEN VÀNG · 8 HAI BÀ TRƯNG, CẦN THƠ',
        script: F.vibes, title: F.vibes, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#4f74a0', n: 'Xanh Lam' }, { c: '#1f2733', n: 'Đen' }, { c: '#efe6d6', n: 'Kem' }, { c: '#ffffff', n: 'Trắng' }] },
      },
      build: (p, ph) => suong(p, ph, {
        song: '♪  Golden Hour (violin)  ♪',
        momentsTitle: 'KỶ NIỆM CỦA CHÚNG MÌNH',
        // chú rể cắt từ ảnh 17 (đứng ở cửa), cô dâu ảnh 14
        story: { p0: { zoom: 2.2, ox: 62, oy: 38 }, p1: { oy: 25 } },
        timeline: { items: [['08:00', '⚭', 'Lễ Vu Quy'], ['17:00', '♡', 'Đón khách'], ['17:30', '✦', 'Khai tiệc'], ['19:00', '❀', 'Chụp ảnh lưu niệm']] },
        quote: { en: 'Wherever you are\nis where I belong.', vi: 'Hiên nhà có nắng, có gió –\nvà có người thương đợi mình về.', oy: 45 },
        thanks: 'Cảm ơn bạn đã thương chúng mình suốt chặng đường qua. Hẹn gặp bạn trong ngày vui nhé!',
      }),
      // ảnh 4 (bìa – tệp studio_wonkyu_twhk_1703390430…); chú rể cắt từ ảnh 17, cô dâu 14;
      // bỏ ảnh 13 (khung ngang nhiều nền trắng); 12 cho màn mở vòm
      photos: [4, 12, 3, 17, 14, 9, 18, 10, 1, 2, 5, 6, 7, 8, 11, 15, 16, 19, 3, 9, 18, 12, 5, 6, 7, 15, 16, 4, 12],
    },
  ];

  // lib: bộ h (a67–a70) dùng lại các trang thông tin / lịch / album trượt
  return { defs, lib: { albumSlide, saveDateCal, dressRow, venue, quotePhoto, partyCard, schedule, lamEvents, infoCard, pola, rot } };
};
