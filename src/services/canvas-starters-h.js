'use strict';
/**
 * Bộ mẫu ảnh thứ tám (09/12/2026): 4 mẫu Basic dùng ảnh a67–a70.
 * Chủ dự án gửi để học bố cục / câu chữ / cách mở (đã có bản quyền): s.27biggroup.com wedding17-V2 + wedingA9,
 * ziulove.com (e62b784a…), invio.click "Sen Hạc", cinelove.me thiệp 47 (dạng feed).
 *  → bìa ảnh lớn có khung ngắm máy ảnh / vòm ruy băng, câu mở đầu dạng thư tay, trang "những con số",
 *    dải ảnh photobooth, tờ ảnh liên hoàn (contact sheet), bố cục tạp chí chữ lớn chồng ảnh, chữ dọc,
 *    trang lời hứa nền tối, album trượt, lịch tháng + đếm ngược, lịch trình, dress code.
 * Mọi câu chữ và hoạ tiết SVG (hong-net-*, chum-hoa-phan, nhan-doi, khuynh-diep; nền giay-la, nga-hoa,
 * khoi-xam; ngoc-vua chỉ dùng cho cánh cửa màn mở `ruybang`, trang thiệp dùng cam-thach) do SOBA viết / vẽ. Chức năng riêng SOBA gắn thêm: tên khách, đĩa nhạc, ký tên lưu bút,
 * RSVP, lời chúc riêng tư, QR mừng cưới, thêm vào lịch, bộ sưu tập nhận ảnh tải thêm, tự cuộn.
 * Kiểu mở mới đi kèm: `ongkinh` (Thước Phim Lá Xanh), `ruybang` (Vườn Ngọc Ruy Băng).
 *
 * Xuất: make(kit) → { defs }
 */
module.exports = function make(kit) {
  const { T, I, S, G, sec, W, B, S2, F } = kit;
  const E = kit.E;
  const L = kit.G7; // trang dùng chung của bộ g (album trượt, thẻ thông tin, lịch…)

  const ROSE_W = '/img/deco/hong-net-trang.svg';
  const ROSE_D = '/img/deco/hong-net-hong.svg'; // 09/12/2026: chủ dự án muốn hạn chế màu đen → nét hồng
  const ROSE_G = '/img/deco/hong-net-xanh.svg';
  const BLOOM = '/img/deco/chum-hoa-phan.svg';
  const RINGS = '/img/deco/nhan-doi.svg';
  const EUCA = '/img/deco/khuynh-diep.svg';

  // ===== Kiểu chữ =====
  const caps = (p, o = {}) => ({ font: p.sans, size: 11, ls: 3, upper: true, color: p.ink, ...o });
  const ser = (p, o = {}) => ({ font: p.serif, size: 15, color: p.ink, lh: 1.5, ...o });
  const big = (p, o = {}) => ({ font: p.display, size: 34, color: p.ink, lh: 1.15, ...o });
  const scr = (p, o = {}) => ({ font: p.script, size: 40, color: p.accent, ...o });
  const wid = (p, o = {}) => ({ color: p.accent, textColor: p.wInk || p.ink, font: p.sans, ...o });

  // ===================== TRANG DÙNG CHUNG CỦA BỘ h =====================
  /** Thư tay mở đầu: "Gửi {khách}", đoạn văn, nhẫn đôi, chữ ký hai đứa */
  function letter(p, o = {}) {
    return S2(p, 720, [
      S(34, 40, 352, 640, 'rect', { fill: p.card, stroke: p.cardLine || p.line, sw: 1, radius: p.r == null ? 6 : p.r, shadow: true, anim: 'up' }),
      I(170, 70, 80, 53, RINGS, { anim: 'pop', delay: 0.2 }),
      T(50, 140, 320, 20, o.kick || 'MỘT LỜI MỜI NHỎ', caps(p, { size: 10.5, ls: 5, color: p.accent })),
      T(50, 176, 320, 40, 'Gửi {ten_khach},', scr(p, { size: 32, color: p.ink, anim: 'write' })),
      T(62, 232, 296, 290, o.text || 'Có những điều chúng mình muốn nói thật trực tiếp, nhưng ngày vui gần quá nên đành gửi trước qua tấm thiệp này.\n\nCảm ơn bạn đã ở đây, trong những ngày bình thường lẫn những ngày rất đặc biệt của hai đứa. Ngày cưới sẽ trọn vẹn hơn nhiều nếu có bạn cùng nâng ly.', ser(p, { size: 15.5, lh: 1.75, align: 'left', anim: 'up' })),
      S(62, 548, 296, 1, 'line', { fill: p.line }),
      T(62, 566, 296, 20, o.sign || 'Thương mến,', ser(p, { size: 14, italic: true, color: p.soft, align: 'right' })),
      T(62, 590, 296, 50, '{chu_re} & {co_dau}', scr(p, { size: 30, align: 'right', anim: 'fade', delay: 0.3 })),
      ...(o.sprig ? [I(286, 600, 120, 190, o.sprig, { anim: 'fade', delay: 0.4, r: 18, o: 0.9 })] : []),
    ], o.bg);
  }
  /** "Chúng mình trong những con số": bốn con số lớn, hai cột */
  function numbers(p, o = {}) {
    const items = o.items || [['2.190', 'ngày bên nhau'], ['36', 'chuyến đi cùng nhau'], ['1', 'chiếc nhẫn'], ['∞', 'lần nói thương']];
    const els = [
      T(20, 40, 380, 20, o.kick || 'OUR LOVE IN NUMBERS', caps(p, { size: 11, ls: 6, color: p.accent, anim: 'fade' })),
      T(20, 66, 380, 50, o.title || 'Chuyện tình qua những con số', big(p, { size: 26, anim: 'blur' })),
    ];
    items.forEach((it, i) => {
      const x = i % 2 ? 216 : 30;
      const y = 150 + Math.floor(i / 2) * 170;
      els.push(
        S(x, y, 174, 150, 'rect', { fill: p.card, stroke: p.cardLine || p.line, sw: 1, radius: p.r == null ? 6 : p.r, anim: 'pop', delay: i * 0.1 }),
        T(x, y + 26, 174, 64, it[0], big(p, { size: 46, color: p.accent, bold: true, anim: 'zoom', delay: 0.15 + i * 0.1 })),
        T(x + 10, y + 96, 154, 40, it[1], ser(p, { size: 14, italic: true, color: p.soft }))
      );
    });
    els.push(T(40, 512, 340, 50, o.line || '…và con số đẹp nhất là ngày {ngay_so}.{thang}.{nam} – ngày hai đứa về chung một nhà.', ser(p, { size: 15, italic: true, anim: 'up' })));
    return S2(p, 600, els, o.bg);
  }
  /** Dải ảnh photobooth 4 khung (nghiêng nhẹ) + chữ bên phải */
  function booth(p, ph, o = {}) {
    const x = 34;
    const els = [S(x, 50, 170, 690, 'rect', { fill: o.strip || p.accent, radius: 3, shadow: true, anim: 'up' })];
    ph.slice(0, 4).forEach((src, i) => els.push(I(x + 12, 64 + i * 156, 146, 144, src, { anim: 'fade', delay: 0.15 + i * 0.12, filter: o.filter || 'none' })));
    els.push(T(x, 692, 170, 30, o.stamp || '{ngay_so}.{thang}.{nam}', { font: p.sans, size: 11, ls: 3, color: '#ffffffcc' }));
    const rotated = L.rot(els, x + 85, 395, -3);
    return S2(p, 800, [
      ...rotated,
      T(222, 90, 180, 20, o.kick || 'PHOTOBOOTH', caps(p, { size: 10.5, ls: 5, color: p.accent, align: 'left' })),
      T(222, 116, 180, 120, o.title || 'Bốn khung hình,\nmột câu chuyện', big(p, { size: 26, align: 'left', lh: 1.25, anim: 'right' })),
      T(222, 260, 176, 220, o.text || 'Chúng mình thích lưu lại những khoảnh khắc ngốc nghếch nhất: nhăn mặt, cười phá lên, rồi lén nhìn nhau. Đó mới là tụi mình thật nhất.', ser(p, { size: 14.5, lh: 1.7, align: 'left', anim: 'up' })),
      T(222, 500, 176, 50, o.note || 'say cheese!', scr(p, { size: 34, align: 'left', anim: 'fade' })),
      ...(o.sprig ? [I(300, 560, 120, 190, o.sprig, { r: -12, o: 0.85, anim: 'fade', delay: 0.4 })] : []),
    ], o.bg);
  }
  /** Tờ ảnh liên hoàn (contact sheet): nền tối, 3×3 khung có số, một khung khoanh đỏ */
  function contact(p, ph, o = {}) {
    const els = [
      // 09/12/2026: bản sáng (chủ dự án muốn hạn chế màu đen) – khung ảnh trắng có bóng trên nền giấy
      T(20, 40, 380, 20, o.kick || 'CONTACT SHEET · CUỘN 01', caps(p, { size: 10.5, ls: 5, color: p.accent })),
      T(20, 64, 380, 50, o.title || 'Những khung hình được chọn', big(p, { size: 26, anim: 'blur' })),
    ];
    ph.slice(0, 9).forEach((src, i) => {
      const x = 22 + (i % 3) * 128;
      const y = 138 + Math.floor(i / 3) * 176;
      els.push(S(x - 4, y - 4, 128, 158, 'rect', { fill: '#ffffff', shadow: true }), I(x, y, 120, 150, src, { anim: 'fade', delay: (i % 3) * 0.08 + Math.floor(i / 3) * 0.1 }), T(x, y + 152, 120, 18, String(i + 12) + 'A  ▸', { font: p.sans, size: 9.5, ls: 2, color: p.accent, align: 'left' }));
    });
    els.push(S(144, 306, 132, 162, 'rect', { stroke: '#e4473a', sw: 2.5, radius: 40, anim: 'pop', delay: 0.9 }));
    els.push(T(20, 680, 380, 40, o.line || 'khung số 16 – tấm hai đứa thích nhất', scr(p, { size: 26 })));
    return S2(p, 750, els, o.bg);
  }
  /** Trang lời hứa nền tối: câu văn lớn, tên hai đứa ký dưới */
  function vows(p, src, o = {}) {
    // 09/12/2026: nền sáng (màu giấy của mẫu), ảnh tan dần vào nền
    const bgc = o.light || p.bg;
    return sec(780, bgc, [
      S(0, 0, W, 780, 'rect', { fill: bgc }),
      I(0, 0, W, 430, src, { oy: o.oy == null ? 35 : o.oy, anim: 'slowzoom', filter: o.filter || 'none' }),
      S(0, 250, W, 180, 'rect', { fill: bgc, grad: 'up' }),
      T(30, 440, 360, 20, o.kick || 'LỜI HỨA', caps(p, { size: 11, ls: 8, color: p.accent })),
      T(30, 474, 360, 170, o.text || '“Anh không hứa những điều lớn lao.\nAnh chỉ hứa mỗi sáng\nđều chọn em thêm một lần nữa.”', { font: p.serif, size: 21, italic: true, color: p.ink, lh: 1.55, anim: 'up' }),
      S(180, 666, 60, 1, 'line', { fill: p.accent, o: 0.5 }),
      T(30, 684, 360, 50, '{chu_re} & {co_dau}', scr(p, { size: 30, anim: 'fade', delay: 0.3 })),
    ]);
  }
  /** Tạp chí: chữ rất lớn chồng mép ảnh, chữ dọc bên phải, đoạn văn */
  function spread(p, ph, o = {}) {
    return S2(p, 940, [
      I(24, 40, 270, 380, ph[0], { oy: 30, anim: 'up' }),
      T(300, 40, 40, 380, o.vert || 'C H A P T E R  0 1', { font: p.sans, size: 11, ls: 4, color: p.soft, r: 0 }),
      T(16, 360, 400, 120, o.word || 'Mải mê', big(p, { size: 84, color: p.accent, align: 'left', anim: 'blur', lh: 1 })),
      I(196, 470, 200, 270, ph[1], { oy: 30, anim: 'up', delay: 0.15 }),
      T(24, 486, 160, 18, o.no || '— 01', caps(p, { size: 11, ls: 4, color: p.soft, align: 'left' })),
      T(24, 512, 160, 230, o.text || 'Mải mê nhìn nhau, mải mê những chiều chẳng muốn về, mải mê cả những lần giận dỗi vu vơ. Rồi một ngày hai đứa nhận ra: mình đã mải mê nhau cả thanh xuân.', ser(p, { size: 15, lh: 1.7, align: 'left', anim: 'up' })),
      S(24, 776, 372, 1, 'line', { fill: p.line }),
      T(24, 794, 372, 60, o.quote || 'Yêu không phải là nhìn nhau,\nmà là cùng nhìn về một hướng.', ser(p, { size: 17, italic: true, color: p.ink, anim: 'up' })),
      T(24, 864, 372, 40, '{chu_re}  ·  {co_dau}', caps(p, { size: 11, ls: 6, color: p.accent })),
    ], o.bg);
  }
  /** Hai chân dung (cô dâu / chú rể) cạnh nhau + tên và dòng mô tả */
  function duo(p, g, b, o = {}) {
    const fr = (x, an) => ({ zoom: x.zoom || 1, ox: x.ox == null ? 50 : x.ox, oy: x.oy == null ? 30 : x.oy, radius: o.radius == null ? 2 : o.radius, filter: x.filter || 'none', anim: an });
    return S2(p, 640, [
      T(20, 40, 380, 20, o.kick || 'THE GROOM  ·  THE BRIDE', caps(p, { size: 10.5, ls: 5, color: p.accent, anim: 'fade' })),
      I(24, 80, 180, 300, g.src, fr(g, 'left')),
      I(216, 120, 180, 300, b.src, fr(b, 'right')),
      T(24, 396, 180, 16, 'CHÚ RỂ', caps(p, { size: 10, ls: 4, color: p.soft })),
      T(24, 416, 180, 44, '{chu_re}', scr(p, { size: 32, color: p.ink })),
      T(216, 436, 180, 16, 'CÔ DÂU', caps(p, { size: 10, ls: 4, color: p.soft })),
      T(216, 456, 180, 44, '{co_dau}', scr(p, { size: 32, color: p.ink })),
      T(40, 530, 340, 70, o.line || 'Một người trầm, một người nói nhiều – vừa đủ để thành một nhà.', ser(p, { size: 15.5, italic: true, color: p.soft, anim: 'up' })),
    ], o.bg);
  }
  /** Trang ảnh khung vòm + dòng "save the date" chữ lớn (dùng cho ruy băng) */
  function archDate(p, src, o = {}) {
    return S2(p, 820, [
      S(66, 46, 288, 450, 'rect', { stroke: p.gold || p.accent, sw: 1.2, radius: 144, anim: 'fade' }),
      I(78, 58, 264, 426, src, { mask: 'arch', oy: 30, anim: 'zoom' }),
      ...(o.bloom ? [I(250, 400, 190, 131, o.bloom, { anim: 'pop', delay: 0.4 }), I(-20, 20, 150, 103, o.bloom, { anim: 'fade', delay: 0.6, r: 180, o: 0.85 })] : []),
      T(20, 520, 380, 20, 'SAVE THE DATE', caps(p, { size: 12, ls: 8, color: p.accent })),
      T(20, 548, 380, 70, '{ngay_so} · {thang} · {nam}', big(p, { size: 40, ls: 3, anim: 'blur' })),
      T(20, 620, 380, 22, '{thu}  ·  {gio}', caps(p, { size: 11.5, ls: 3, color: p.soft })),
      T(20, 650, 380, 22, '(Tức ngày {am_lich})', ser(p, { size: 13.5, italic: true, color: p.soft })),
      G(40, 690, 340, 96, 'countdown', wid(p, { anim: 'up' })),
    ], o.bg);
  }

  // ===================== 4 TRANG BÌA =====================
  const COVERS = {
    /** Thước Phim Lá Xanh: ảnh trong khung ngắm máy ảnh (4 góc, REC, số khung), dấu ngày cam kiểu máy film */
    film(p, src) {
      const c = (x, y, w, h) => S(x, y, w, h, 'rect', { fill: '#ffffffee' });
      return S2(p, 880, [
        T(20, 34, 380, 18, 'WEDDING  ·  FILM  ·  ROLL 01', caps(p, { size: 10.5, ls: 5, color: p.soft, anim: 'fade' })),
        I(24, 66, 372, 540, src, { oy: 35, anim: 'slowzoom' }),
        // 4 góc khung ngắm
        c(40, 82, 26, 2), c(40, 82, 2, 26), c(354, 82, 26, 2), c(378, 82, 2, 26),
        c(40, 588, 26, 2), c(40, 564, 2, 26), c(354, 588, 26, 2), c(378, 564, 2, 26),
        T(74, 86, 120, 18, '●  REC', { font: p.sans, size: 10.5, ls: 2, color: '#ffffffee', align: 'left', anim: 'fade', delay: 0.6 }),
        T(240, 86, 130, 18, 'ISO 200 · f2.8', { font: p.sans, size: 10, ls: 1, color: '#ffffffcc', align: 'right' }),
        T(200, 556, 170, 24, "'{nam} {thang} {ngay_so}", { font: p.sans, size: 15, bold: true, ls: 2, color: '#ffa63d', align: 'right', shadow: true, anim: 'fade', delay: 0.9 }),
        I(-26, 520, 130, 208, EUCA, { r: -18, anim: 'fade', delay: 0.5 }),
        T(20, 626, 380, 64, '{chu_re}', scr(p, { size: 50, color: p.ink })),
        T(20, 682, 380, 34, '&', { font: p.serif, size: 26, italic: true, color: p.accent }),
        T(20, 710, 380, 64, '{co_dau}', scr(p, { size: 50, color: p.ink })),
        T(20, 790, 380, 18, 'TRÂN TRỌNG KÍNH MỜI', caps(p, { size: 10, ls: 5, color: p.soft })),
        T(20, 812, 380, 44, '{ten_khach}', ser(p, { size: 24, italic: true, color: p.accent, anim: 'up', delay: 0.5 })),
      ]);
    },
    /** Bạch Hồng Thanh Lịch: nền ngà, hoa hồng nét đen hai góc, ảnh trắng đen trong khung chữ nhật mảnh, tên chữ hoa */
    rose(p, src) {
      return S2(p, 900, [
        I(-40, -30, 210, 266, ROSE_D, { r: 160, o: 0.75, anim: 'fade' }),
        I(270, 690, 190, 241, ROSE_D, { r: -15, o: 0.75, anim: 'fade', delay: 0.3 }),
        T(20, 56, 380, 18, 'THE WEDDING OF', caps(p, { size: 11, ls: 8, color: p.soft, anim: 'fade' })),
        S(62, 92, 296, 430, 'rect', { stroke: p.ink, sw: 0.8, anim: 'fade' }),
        // phóng to 1.25 và lấy phần dưới để cắt bỏ logo studio ở mép trên ảnh bìa
        I(72, 102, 276, 410, src, { zoom: 1.25, oy: 85, anim: 'curtain' }),
        T(20, 548, 380, 52, '{chu_re}', big(p, { size: 34, ls: 6, upper: true, anim: 'blur' })),
        T(20, 598, 380, 44, 'and', scr(p, { size: 32, color: p.accent })),
        T(20, 640, 380, 52, '{co_dau}', big(p, { size: 34, ls: 6, upper: true, anim: 'blur', delay: 0.2 })),
        S(170, 708, 80, 1, 'line', { fill: p.ink, o: 0.5 }),
        T(20, 724, 380, 22, '{thu}  ·  {ngay_so}.{thang}.{nam}', caps(p, { size: 11.5, ls: 4 })),
        T(20, 760, 380, 18, 'Trân trọng kính mời', ser(p, { size: 14, italic: true, color: p.soft })),
        T(20, 782, 380, 44, '{ten_khach}', scr(p, { size: 30, color: p.ink, anim: 'up', delay: 0.5 })),
      ]);
    },
    /** Khói Xám: chữ "MẢI MÊ" cực lớn giãn cách, ảnh đôi lớn tan vào nền, "est." năm cưới */
    smoke(p, src) {
      return S2(p, 900, [
        // 09/12/2026: ảnh bìa mới (đôi đứng hai bên) cần khung rộng → chữ "MẢI MÊ" nằm ngang phía trên
        T(20, 34, 380, 18, 'EST. {nam}  ·  A LOVE STORY', caps(p, { size: 10.5, ls: 6, color: p.accent, anim: 'fade' })),
        T(10, 54, 400, 90, 'MẢI MÊ', big(p, { size: 74, ls: 12, color: p.ink, anim: 'blur' })),
        I(24, 150, 372, 510, src, { oy: 30, anim: 'slowzoom' }),
        S(24, 580, 372, 80, 'rect', { fill: p.bg, grad: 'up', o: 0.85 }),
        T(20, 690, 380, 20, 'WE ARE GETTING MARRIED', caps(p, { size: 11, ls: 6, color: p.accent })),
        T(20, 718, 380, 60, '{chu_re} & {co_dau}', scr(p, { size: 42, color: p.ink, anim: 'write' })),
        T(20, 786, 380, 22, '{ngay_so} . {thang} . {nam}', caps(p, { size: 13, ls: 6 })),
        S(60, 826, 300, 1, 'line', { fill: p.line }),
        T(20, 840, 380, 40, 'Thân mời {ten_khach}', ser(p, { size: 17, italic: true, color: p.soft, anim: 'up' })),
      ]);
    },
    /** Vườn Ngọc Ruy Băng: ảnh vòm viền vàng, dải ruy băng ngang mang tên đôi, chùm hoa phấn hai góc */
    garden(p, src) {
      return S2(p, 900, [
        S(56, 60, 308, 520, 'rect', { stroke: p.gold, sw: 1.4, radius: 154, anim: 'fade' }),
        S(64, 68, 292, 504, 'rect', { stroke: p.gold, sw: 0.7, radius: 146, o: 0.7 }),
        I(74, 78, 272, 484, src, { mask: 'arch', oy: 30, anim: 'zoom' }),
        S(0, 520, W, 74, 'rect', { fill: p.accent, shadow: true, anim: 'sweep' }),
        S(0, 528, W, 1, 'line', { fill: '#f6e0aa', o: 0.8 }),
        S(0, 586, W, 1, 'line', { fill: '#f6e0aa', o: 0.8 }),
        T(20, 530, 380, 54, '{chu_re} & {co_dau}', scr(p, { size: 40, color: '#fff8e8', shadow: true, anim: 'fade', delay: 0.4 })),
        I(284, 392, 160, 110, BLOOM, { anim: 'pop', delay: 0.6 }),
        I(-30, 30, 170, 117, BLOOM, { r: 180, o: 0.9, anim: 'fade', delay: 0.7 }),
        T(20, 620, 380, 20, 'THIỆP MỜI CƯỚI', caps(p, { size: 11.5, ls: 8, color: p.accent })),
        T(20, 648, 380, 40, '{ngay_so} . {thang} . {nam}', big(p, { size: 28, ls: 4 })),
        T(20, 692, 380, 22, '{thu}  ·  (Tức ngày {am_lich})', ser(p, { size: 14, italic: true, color: p.soft })),
        T(20, 740, 380, 18, 'Trân trọng kính mời', caps(p, { size: 10.5, ls: 5, color: p.soft })),
        T(20, 764, 380, 48, '{ten_khach}', scr(p, { size: 32, color: p.ink, anim: 'up', delay: 0.5 })),
      ]);
    },
  };

  // ===================== 4 KHUNG THIỆP (≤ 19 trang + "Bộ sưu tập") =====================
  const close = (p, at, o) => [
    E.vinyl(p, at(o.vinyl), { song: o.song }),
    B.sign(p, at(o.sign)),
    B.rsvp(p, { kick: 'Hồi âm', title: o.rsvpTitle || 'Bạn Sẽ Đến Chứ?', line: 'Cho chúng mình biết bạn có đến được không, để hai nhà chuẩn bị thật chu đáo nhé.' }),
    B.wishes(p, { kick: 'Lời chúc', title: o.wishTitle || 'Gửi Lời Chúc' }),
    B.gift(p, { kick: 'Mừng cưới', title: 'Gửi Chút Yêu Thương', line: 'Chạm vào hộp quà để gửi lời chúc mừng tới chúng mình' }),
    B.thanks(p, at(o.thanks), { line: o.thanksLine || 'Cảm ơn bạn đã đọc đến tận dòng này. Hẹn gặp bạn trong ngày vui nhé!' }),
  ];
  /** a67 – phim, photobooth, contact sheet */
  function filmBook(p, ph, o = {}) {
    const at = (i) => ph[i % ph.length];
    return [
      COVERS.film(p, at(0)),
      letter(p, { sprig: EUCA, text: o.letter }),
      L.infoCard(p, o.info),
      duo(p, { src: at(1), ...(o.g || {}) }, { src: at(2), ...(o.b || {}) }, { line: 'Anh cầm máy, em tạo dáng – hai đứa cứ thế chụp nhau suốt mấy năm trời.' }),
      booth(p, [at(3), at(4), at(5), at(6)], { sprig: EUCA }),
      numbers(p, { items: [['1.825', 'ngày bên nhau'], ['12', 'cuộn phim đã chụp'], ['3.416', 'tấm ảnh trong máy'], ['1', 'người để chụp cả đời']] }),
      L.partyCard(p, o.party),
      L.venue(p, o.venue),
      contact(p, [7, 8, 9, 10, 11, 12, 13, 14, 15].map(at)),
      L.albumSlide(p, [16, 17, 18, 19, 20, 21, 22].map(at), { title: 'NHỮNG THƯỚC PHIM', line: 'Vuốt sang để xem tiếp · chạm để phóng to', radius: 2 }),
      L.schedule(p, o.schedule),
      L.dressRow(p),
      vows(p, at(23), { text: o.vow }),
      ...close(p, at, { vinyl: 24, sign: 25, thanks: 26, song: o.song }),
    ];
  }
  /** a68 – trắng đen cổ điển, hoa hồng nét đen */
  function roseBook(p, ph, o = {}) {
    const at = (i) => ph[i % ph.length];
    return [
      COVERS.rose(p, at(0)),
      L.quotePhoto(p, at(1), o.quote),
      L.infoCard(p, o.info),
      duo(p, { src: at(2), ...(o.g || {}) }, { src: at(3), ...(o.b || {}) }, { kick: 'MR.  &  MRS.', line: 'Anh là bản nhạc cổ điển, em là nốt nhạc vui – ghép lại thành bản Canon của riêng hai đứa.' }),
      spread(p, [at(4), at(5)], { word: 'Forever', vert: 'C H A P T E R  0 1', text: 'Chúng mình gặp nhau ở tuổi chưa biết nhiều về tình yêu, rồi cùng nhau lớn lên, học cách nhường nhịn, học cách giữ lấy nhau.', quote: 'Có những người đến để dạy ta bài học.\nCòn em đến để ở lại.' }),
      L.partyCard(p, o.party),
      L.venue(p, o.venue),
      vows(p, at(6), { text: '“Em không cần một chuyện tình như phim.\nEm chỉ cần một người\ncùng em xem hết những bộ phim cũ.”', kick: 'LỜI HẸN' }),
      L.albumSlide(p, [7, 8, 9, 10, 11, 12, 13, 14].map(at), { title: 'KHOẢNH KHẮC', line: 'Vuốt sang để xem thêm · chạm để phóng to', radius: 0 }),
      numbers(p, { kick: 'A LOVE STORY IN NUMBERS', items: [['7', 'năm thương nhau'], ['2', 'thành phố xa'], ['1', 'lời cầu hôn'], ['100', 'năm phía trước']] }),
      L.saveDateCal(p),
      L.schedule(p, o.schedule),
      L.dressRow(p),
      ...close(p, at, { vinyl: 15, sign: 16, thanks: 17, song: o.song, rsvpTitle: 'Xác Nhận Tham Dự', wishTitle: 'Sổ Lưu Bút' }),
    ];
  }
  /** a69 – khói xám, tạp chí chữ lớn */
  function smokeBook(p, ph, o = {}) {
    const at = (i) => ph[i % ph.length];
    return [
      COVERS.smoke(p, at(0)),
      spread(p, [at(1), at(2)], { word: 'Mải mê', vert: 'C H A P T E R  0 1' }),
      L.infoCard(p, o.info),
      duo(p, { src: at(3), ...(o.g || {}) }, { src: at(4), ...(o.b || {}) }, { kick: 'HIM  ·  HER', line: 'Anh mải mê công việc, em mải mê những chậu cây – và cả hai mải mê nhau.' }),
      L.quotePhoto(p, at(5), o.quote),
      numbers(p, { kick: 'US, IN NUMBERS', items: [['3', 'năm yêu xa'], ['1.095', 'cuộc gọi đêm khuya'], ['2', 'chú mèo'], ['1', 'mái nhà chung']] }),
      L.lamEvents(p, o.events),
      L.saveDateCal(p),
      spread(p, [at(6), at(7)], { word: 'Có nhau', vert: 'C H A P T E R  0 2', no: '— 02', text: 'Không cần những chuyến đi xa, chỉ cần một buổi chiều xám, một bản nhạc cũ và người ấy ở bên cạnh – thế là đủ đầy.', quote: 'Nhà là nơi có người đợi mình về.' }),
      L.albumSlide(p, [8, 9, 10, 11, 12, 13, 14].map(at), { title: 'MOMENTS', line: 'Những khoảnh khắc mải mê · vuốt sang để xem', radius: 0 }),
      B.timeline(p, o.timeline),
      L.dressRow(p),
      vows(p, at(15), { text: '“Giữa thành phố vội vã,\nanh chỉ muốn chậm lại\nđể đi cùng em đến hết đời.”' }),
      ...close(p, at, { vinyl: 16, sign: 17, thanks: 18, song: o.song }),
    ].slice(0, 19);
  }
  /** a70 – vườn kính xanh ngọc, ruy băng, hoa phấn */
  function gardenBook(p, ph, o = {}) {
    const at = (i) => ph[i % ph.length];
    return [
      COVERS.garden(p, at(0)),
      letter(p, { kick: 'THƯ MỜI TỪ KHU VƯỜN', sprig: ROSE_G, text: 'Khu vườn của chúng mình sắp có một ngày rất đặc biệt: hai đứa sẽ nắm tay nhau bước vào một mái nhà chung.\n\nTrong ngày vui ấy, chúng mình mong có bạn ở đó – để cùng uống một ly, cùng cười thật to và chúc phúc cho đôi uyên ương nhỏ.' }),
      L.infoCard(p, o.info),
      archDate(p, at(1), { bloom: BLOOM }),
      duo(p, { src: at(2), ...(o.g || {}) }, { src: at(3), ...(o.b || {}) }, { radius: 140, kick: 'CHÚ RỂ  ·  CÔ DÂU', line: 'Một người thích nắng sớm, một người thích hoa – nên hai đứa chọn cưới giữa một khu vườn.' }),
      L.partyCard(p, o.party),
      L.venue(p, o.venue),
      B.story(p, [at(4), at(5), at(6)], { kick: 'Chuyện khu vườn', title: 'Love Story', chapters: [['Mùa xuân 2020', 'Gặp nhau ở tiệm hoa', 'Anh vào mua một bó hoa tặng mẹ, em là người gói hoa. Bó hoa hôm ấy hơi lệch, nhưng anh vẫn quay lại vào tuần sau.'], ['2021 – 2024', 'Vun một khu vườn', 'Mỗi năm thêm vài chậu cây trên ban công, thêm vài chuyến đi, thêm thật nhiều lần nắm tay.'], ['Mùa thu 2025', 'Lời cầu hôn', 'Chiếc nhẫn giấu trong một chậu hoa nhỏ – và câu trả lời là cái gật đầu kèm nước mắt.']] }),
      L.albumSlide(p, [7, 8, 9, 10, 11, 12, 13, 14].map(at), { title: 'KHU VƯỜN KỶ NIỆM', line: 'Vuốt sang để xem thêm · chạm để phóng to', radius: 120 }),
      L.quotePhoto(p, at(15), o.quote),
      L.schedule(p, o.schedule),
      L.dressRow(p),
      ...close(p, at, { vinyl: 16, sign: 17, thanks: 18, song: o.song }),
    ];
  }

  const defs = [
    {
      key: 'thuoc-phim-la-xanh', thumb: 14, name: 'Thước Phim Lá Xanh', folder: 'a67', tier: 'basic', want: 'basic', opener: 'ongkinh', smooth: { tex: '/img/nen/giay-la.svg' }, featured: 8, noAuto: true, song: 'rest-of-my-life', fall: 'leaves', autostart: true,
      tags: ['Tối giản', 'Hàn Quốc', 'Studio', 'Tươi sáng'],
      desc: 'Trắng tối giản và máy ảnh film: mở thiệp bằng khung ngắm máy ảnh – lấy nét, chớp đèn, mở vòng tròn; bìa có dấu ngày màu cam, dải ảnh photobooth, tờ ảnh liên hoàn, trang "những con số" và cành khuynh diệp.',
      op: { color: '#5f7a5a', paper: '#f7f6f1', photoIdx: 28 },
      p: {
        page: '#e9ebe4', bg: '#fbfbf8', bg2: '#f2f3ee', tex: '/img/nen/giay-la.svg', card: '#ffffff', cardLine: '#e2e5dc', ink: '#2d322b', soft: '#7c8277', gold: '#a39469', accent: '#5f7a5a', accent2: '#c7d3bd', line: '#dcdfd5', head: '#2d322b',
        kick: '#5f7a5a', frame: '#ffffff', film: '#5f7a5a', deco: 'leaf', r: 4, calBg: '#ffffff', tape: '#e4e8dc',
        flower: EUCA, flowerRatio: 1.6, sprig: EUCA, script: F.vibes, title: F.corm, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#ffffff', n: 'Trắng' }, { c: '#7d9472', n: 'Xanh Rêu' }, { c: '#9fb394', n: 'Xanh Lá Nhạt' }, { c: '#e9e4d6', n: 'Be' }] },
      },
      build: (p, ph) => filmBook(p, ph, {
        song: '♪  Rest Of My Life  ♪',
        g: { zoom: 1.5, ox: 40, oy: 30 }, b: { zoom: 1.3, ox: 50, oy: 25 },
        vow: '“Anh sẽ chụp em\nở mọi tuổi của đời mình –\nđể sau này mình cùng xem lại.”',
        schedule: { items: [['🥂', '10:30', 'Đón khách & chụp photobooth'], ['💍', '11:00', 'Nghi thức thành hôn'], ['🎂', '11:30', 'Cắt bánh & nâng ly'], ['🍽️', '12:00', 'Khai tiệc'], ['📷', '13:00', 'Chụp ảnh lưu niệm']] },
      }),
      // ảnh 14 (bìa – chủ dự án chọn 09/12/2026, có sẵn chữ "Minimalist" nhỏ góc phải); chú rể ảnh 4 (selfie), cô dâu 12;
      // ảnh 15–19 vẫn bỏ (chữ in trên ảnh); 6 cho màn mở (ảnh đôi cầm máy ảnh – ảnh 4 chỉ thấy chú rể khi cắt dọc trên điện thoại)
      photos: [14, 4, 12, 7, 5, 9, 13, 1, 2, 3, 8, 10, 11, 6, 7, 9, 3, 8, 2, 10, 13, 5, 1, 11, 9, 12, 3, 4, 6],
    },
    {
      key: 'bach-hong-thanh-lich', thumb: '/img/mau/a68/the-mau.jpg', name: 'Bạch Hồng Thanh Lịch', folder: 'a68', tier: 'basic', want: 'basic', opener: 'thiepmoi', smooth: { tex: '/img/nen/nga-hoa.svg' }, featured: 8, noAuto: true, song: 'canon-in-d', fall: 'petals', autostart: true,
      tags: ['Sang trọng', 'Hàn Quốc', 'Hoa', 'Tươi sáng'],
      desc: 'Trắng – hồng phấn thanh lịch kiểu Hàn: hoa hồng nét hồng, vòm hoa trắng, tên chữ hoa giãn cách, trang lời hẹn ảnh tan vào nền ngà, chữ "Forever" chồng ảnh kiểu tạp chí – mở thiệp phong bì dọc dấu sáp hồng, nhạc Canon in D.',
      op: { color: '#c0707e', paper: '#fbf3f1', photoIdx: 28 },
      p: {
        page: '#f3e6e4', bg: '#fdf8f6', bg2: '#f8eeec', tex: '/img/nen/nga-hoa.svg', card: '#ffffff', cardLine: '#f0dcdc', ink: '#4a3a3c', soft: '#8c7a78', gold: '#c9a26b', accent: '#c0707e', accent2: '#f2c9cf', line: '#ead6d4', head: '#4a3a3c',
        kick: '#c0707e', frame: '#ffffff', film: '#c0707e', deco: 'none', r: 0, calBg: '#ffffff', tape: '#e6dfd0',
        flower: ROSE_D, flowerRatio: 1.27, sprig: ROSE_D, script: F.vibes, title: F.playfair, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#f2c9cf', n: 'Hồng Phấn' }, { c: '#ffffff', n: 'Trắng' }, { c: '#e8d6b8', n: 'Be Champagne' }, { c: '#c0707e', n: 'Hồng Đất' }] },
      },
      build: (p, ph) => roseBook(p, ph, {
        song: '♪  Canon in D  ♪',
        g: { zoom: 1.6, ox: 30, oy: 25 }, b: { zoom: 1.6, ox: 70, oy: 25 },
        quote: { en: 'In a garden\nof a thousand roses,\nI would still choose you.', vi: 'Giữa muôn màu của cuộc đời,\nanh chọn em – giản dị mà vẹn tròn.', oy: 30 },
        schedule: { items: [['🥂', '17:30', 'Đón khách'], ['🎻', '18:00', 'Nghi thức cưới · Canon in D'], ['🥂', '18:30', 'Nâng ly chúc mừng'], ['🍽️', '19:00', 'Khai tiệc'], ['💃', '20:30', 'Điệu nhảy đầu tiên']] },
        party: { welcome: '17:30' },
      }),
      // ảnh 1 (bìa – chủ dự án chọn 09/12/2026; bìa phóng to cắt bỏ logo phía trên); chú rể/cô dâu cắt từ ảnh đôi 3; mọi ảnh bộ a68 có logo nhỏ "WEDDING PLEDGE"
      // ở mép trên/dưới (có sẵn từ trước) – ưu tiên khung cắt tránh mép; 4 cho màn mở
      photos: [1, 13, 3, 3, 8, 2, 5, 4, 6, 7, 9, 10, 12, 14, 16, 11, 19, 17, 15, 18, 1, 9, 13, 2, 16, 10, 7, 8, 4],
    },
    {
      key: 'mai-me-khoi-xam', thumb: 22, name: 'Mải Mê Khói Xám', folder: 'a69', tier: 'basic', want: 'basic', opener: 'ovalsang', smooth: { tex: '/img/nen/khoi-xam.svg' }, featured: 8, noAuto: true, song: 'mai-me', fall: 'sparkle', autostart: true,
      tags: ['Tối giản', 'Tạp chí', 'Hàn Quốc', 'Tươi sáng'],
      desc: 'Tạp chí sương khói nhẹ: chữ "MẢI MÊ" cực lớn trên ảnh đôi, chữ thật lớn chồng mép ảnh từng chương, trang lời hứa ảnh tan vào nền, những con số của hai đứa, album trượt – mở thiệp khung bầu dục loé sáng, nhạc Mải Mê.',
      op: { color: '#b07d6e', paper: '#f6f1ee', photoIdx: 28 },
      p: {
        page: '#ece6e2', bg: '#f8f5f2', bg2: '#f1ebe7', tex: '/img/nen/khoi-xam.svg', card: '#ffffffd9', cardLine: '#e6dcd6', ink: '#3d3734', soft: '#857c76', gold: '#c4a27a', accent: '#b07d6e', accent2: '#ecd3c6', line: '#e0d5ce', head: '#3d3734',
        kick: '#b07d6e', frame: '#ffffff', film: '#b07d6e', deco: 'none', r: 2, calBg: '#ffffff', tape: '#e2dfd8',
        script: F.vibes, title: F.corm, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#ecd3c6', n: 'Hồng Đào' }, { c: '#b8b4ae', n: 'Xám Khói' }, { c: '#ffffff', n: 'Trắng' }, { c: '#d8cfc0', n: 'Be Sữa' }] },
      },
      build: (p, ph) => smokeBook(p, ph, {
        song: '♪  Mải Mê (First Dance)  ♪',
        g: { zoom: 1.7, ox: 30, oy: 25 }, b: { oy: 20 },
        quote: { en: 'I could get lost in you\nand never ask\nfor the way back.', vi: 'Lạc vào nhau rồi,\nchẳng muốn tìm đường quay lại.', oy: 30 },
        timeline: { items: [['08:30', '⚭', 'Lễ Vu Quy'], ['11:00', '♡', 'Đón khách'], ['11:30', '✦', 'Khai tiệc'], ['13:00', '♫', 'First dance · Mải Mê']] },
      }),
      // ảnh 22 (bìa – chủ dự án chọn 09/12/2026); chú rể cắt từ ảnh đôi 4, cô dâu ảnh 5; bỏ ảnh 1 (AOUD), 7–10, 19 (chữ / logo
      // KOREA WEDDING PLEDGE lớn), 12, 15 (chữ in), 20, 23 (FIA); 11, 14, 16 có chữ rất nhỏ – dùng ít; 3 cho màn mở
      photos: [22, 21, 2, 4, 5, 17, 6, 18, 5, 13, 24, 3, 16, 14, 11, 21, 6, 18, 22, 5, 2, 13, 24, 17, 6, 22, 3, 21, 3],
    },
    {
      key: 'vuon-ngoc-ruy-bang', thumb: 6, name: 'Vườn Ngọc Ruy Băng', folder: 'a70', tier: 'basic', want: 'basic', opener: 'ruybang', smooth: { tex: '/img/nen/cam-thach.svg' }, featured: 8, noAuto: true, song: 'ben-do-hanh-phuc', fall: 'petals', autostart: true,
      tags: ['Thiên nhiên', 'Lãng mạn', 'Hàn Quốc', 'Tươi sáng'],
      desc: 'Vườn kính xanh ngọc: mở thiệp hai cánh cửa vữa ngọc có ruy băng và ảnh tròn viền vàng; bìa ảnh vòm chỉ vàng với dải ruy băng mang tên đôi, chùm hoa phấn, thư mời từ khu vườn, chuyện tình ba chương.',
      op: { color: '#3f6b5e', paper: '#2f5a4f', photoIdx: 28 },
      p: {
        page: '#dfe8e2', bg: '#f6f8f4', bg2: '#edf2ec', tex: '/img/nen/cam-thach.svg', card: '#ffffffd6', cardLine: '#d3e0d6', ink: '#24413a', soft: '#6e837b', gold: '#c4a463', accent: '#3f6b5e', accent2: '#e7b9c2', line: '#cfdcd3', head: '#24413a',
        kick: '#3f6b5e', frame: '#ffffff', film: '#3f6b5e', deco: 'leaf', r: 14, calBg: '#ffffff', calHeart: '#d98a9b', tape: '#dfe9e1',
        flower: BLOOM, flowerRatio: 0.69, sprig: ROSE_G, script: F.vibes, title: F.vibes, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#3f6b5e', n: 'Xanh Ngọc' }, { c: '#e7b9c2', n: 'Hồng Phấn' }, { c: '#f6f1e6', n: 'Trắng Kem' }, { c: '#c4a463', n: 'Vàng Nhạt' }] },
      },
      build: (p, ph) => gardenBook(p, ph, {
        song: '♪  Bến Đỗ Hạnh Phúc  ♪',
        g: { zoom: 1.7, ox: 25, oy: 22 }, b: { zoom: 1.3, ox: 50, oy: 20 },
        quote: { en: 'Love grows best\nin little gardens\ntended by two.', vi: 'Tình yêu như khu vườn nhỏ,\ncần hai người cùng vun.', oy: 35 },
        schedule: { items: [['🌿', '10:30', 'Đón khách giữa vườn'], ['💍', '11:00', 'Nghi thức thành hôn'], ['🥂', '11:30', 'Nâng ly chúc mừng'], ['🍽️', '12:00', 'Khai tiệc'], ['💐', '13:00', 'Tung hoa cưới']] },
      }),
      // ảnh 6 (bìa – chủ dự án chọn 09/12/2026); chú rể cắt từ ảnh đôi 23, cô dâu 13; 20 cho màn mở (ảnh tròn)
      photos: [6, 7, 23, 13, 3, 16, 22, 1, 2, 5, 8, 11, 17, 19, 21, 9, 23, 14, 10, 12, 15, 18, 20, 3, 5, 11, 19, 4, 20],
    },
  ];

  return { defs };
};
