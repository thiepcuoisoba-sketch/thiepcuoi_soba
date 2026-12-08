'use strict';
/**
 * Bộ mẫu ảnh thứ năm (23/11/2026): 5 mẫu Basic dùng ảnh a52–a56, mở đầu bằng ẢNH LỚN kiểu bìa tạp chí.
 * Bố cục và cách mở thiệp tham khảo invio.click (vòm hai cánh, ảnh trái tim, ô ngày Save the Date, đĩa nhạc)
 * và ziulove.com (bìa ảnh lớn, hai họ chia cột, tên lớn chữ "and", sự kiện theo hàng ngày) – chủ dự án đồng ý,
 * vẽ lại bằng phần tử canvas của SOBA. Kiểu mở mới: `vom`, `poster` (canvas-guest.js + canvas.css).
 *
 * Xuất: make(kit) → { defs }
 */
module.exports = function make(kit) {
  const { T, I, S, G, sec, W, B, K, hd, S2, F, PAPER, LINEN } = kit;

  const wid = (p) => ({ color: p.accent, textColor: p.wInk || p.ink, font: p.sans });
  const gold = (p) => p.gold || p.accent;
  const sans = (p, o = {}) => ({ font: p.sans, size: 11, ls: 4, color: p.ink, upper: true, ...o });
  const disp = (p, o = {}) => ({ font: p.display, size: 28, color: p.ink, lh: 1.15, ...o });

  // ===================== 5 TRANG BÌA ẢNH LỚN =====================
  const COVERS = {
    /** Bìa tạp chí (theo ảnh chủ dự án gửi): ảnh tràn, mép trên/dưới tan vào nền, SAVE THE DATE – LỄ THÀNH HÔN – Groom / Bride */
    magazine(p, src) {
      return sec(880, p.bg, [
        I(0, 0, W, 880, src, { oy: 30, anim: 'zoom' }),
        S(0, 0, W, 300, 'rect', { fill: p.bg, grad: 'down' }),
        S(0, 0, W, 150, 'rect', { fill: p.bg, grad: 'down', o: 0.85 }),
        S(0, 560, W, 320, 'rect', { fill: p.bg, grad: 'up' }),
        S(0, 740, W, 140, 'rect', { fill: p.bg, grad: 'up' }),
        S(0, 836, W, 44, 'rect', { fill: p.bg }),
        T(26, 28, 140, 18, 'Save the date', sans(p, { align: 'left', anim: 'fade' })),
        S(164, 37, 150, 1, 'line', { fill: p.ink, o: 0.55 }),
        T(316, 28, 80, 18, '{ngay_so}.{thang}.{nam}', sans(p, { ls: 1.5, align: 'right', anim: 'fade' })),
        T(0, 64, 420, 60, 'LỄ THÀNH HÔN', disp(p, { size: 37, ls: 4, anim: 'fade', delay: 0.15 })),
        T(30, 664, 362, 46, 'Groom  /  {chu_re}', disp(p, { size: 27, ls: 1, align: 'right', anim: 'right', delay: 0.3 })),
        T(30, 716, 362, 46, 'Bride  /  {co_dau}', disp(p, { size: 27, ls: 1, align: 'right', anim: 'right', delay: 0.45 })),
        T(30, 790, 362, 18, 'Trân trọng kính mời', sans(p, { size: 10, ls: 3, color: p.soft, align: 'right' })),
        T(30, 810, 362, 44, '{ten_khach}', { font: p.script, size: 30, color: p.accent, align: 'right', anim: 'up', delay: 0.6 }),
      ]);
    },
    /** Tên lớn đè lên ảnh đêm, "and" viết tay ở giữa */
    poster(p, src) {
      const a2 = p.accent2 || gold(p);
      return sec(880, p.bg, [
        I(0, 0, W, 880, src, { oy: 35, anim: 'zoom' }),
        S(0, 0, W, 260, 'rect', { fill: '#000000a0', grad: 'down' }),
        S(0, 470, W, 410, 'rect', { fill: '#000000d0', grad: 'up' }),
        T(20, 40, 380, 18, 'We are getting married', sans(p, { color: '#ffffff', ls: 5, anim: 'fade' })),
        S(185, 70, 50, 1, 'line', { fill: '#ffffff', o: 0.7 }),
        T(20, 82, 380, 26, '{ngay_so} · {thang} · {nam}', { font: p.display, size: 18, ls: 4, color: '#ffffff', anim: 'fade', delay: 0.2 }),
        T(24, 590, 372, 70, '{chu_re}', disp(p, { size: 54, color: '#ffffff', align: 'left', shadow: true, anim: 'left', delay: 0.2 })),
        T(20, 652, 380, 46, 'and', { font: p.script, size: 40, color: a2, anim: 'zoom', delay: 0.35 }),
        T(24, 690, 372, 70, '{co_dau}', disp(p, { size: 54, color: '#ffffff', align: 'right', shadow: true, anim: 'right', delay: 0.45 })),
        T(20, 790, 380, 18, 'Kính mời', sans(p, { size: 10, color: '#ffffffcc', ls: 3 })),
        T(20, 810, 380, 44, '{ten_khach}', { font: p.script, size: 30, color: '#ffffff', anim: 'up', delay: 0.6 }),
      ]);
    },
    /** Ảnh lớn + khối màu đậm bên dưới, Happy Wedding trên ảnh */
    block(p, src) {
      return sec(900, p.bg, [
        I(0, 0, W, 700, src, { oy: 35, anim: 'zoom' }),
        S(0, 470, W, 230, 'rect', { fill: '#00000099', grad: 'up' }),
        T(20, 26, 380, 18, 'Wedding invitation', sans(p, { color: '#ffffff', ls: 6, anim: 'fade' })),
        T(20, 556, 380, 76, 'Happy Wedding', { font: p.script, size: 58, color: '#ffffff', shadow: true, anim: 'up' }),
        T(20, 634, 380, 22, '{thu}  ·  {ngay_so}.{thang}.{nam}', sans(p, { color: '#ffffff', size: 12, ls: 4, anim: 'fade', delay: 0.2 })),
        S(0, 700, W, 200, 'rect', { fill: p.accent }),
        T(10, 728, 186, 50, '{chu_re}', disp(p, { size: 30, color: '#ffffff', align: 'right', anim: 'left', delay: 0.2 })),
        T(196, 730, 28, 44, '♥', { font: 'Noto Serif', size: 22, color: '#ffffff', anim: 'zoom', delay: 0.3 }),
        T(224, 728, 186, 50, '{co_dau}', disp(p, { size: 30, color: '#ffffff', align: 'left', anim: 'right', delay: 0.2 })),
        S(150, 792, 120, 1, 'line', { fill: '#ffffff', o: 0.6 }),
        T(20, 806, 380, 18, 'Trân trọng kính mời', sans(p, { color: '#ffffffd0', size: 10, ls: 3 })),
        T(20, 826, 380, 44, '{ten_khach}', { font: p.script, size: 30, color: '#ffffff', anim: 'up', delay: 0.5 }),
      ]);
    },
    /** Kiểu ziulove: tiêu đề viết tay + tên, dải thông tin 3 cột, rồi ảnh lớn tràn viền */
    ribbon(p, src) {
      const ln = { fill: p.line, o: 0.9 };
      return sec(940, p.bg, [
        T(20, 30, 380, 60, 'Lễ Thành Hôn', { font: p.script, size: 46, color: p.accent, anim: 'fade' }),
        T(10, 88, 400, 60, '{chu_re}  &  {co_dau}', { font: p.script, size: 38, color: p.ink, anim: 'up', delay: 0.15 }),
        S(140, 166, 1, 56, 'line', ln),
        S(280, 166, 1, 56, 'line', ln),
        T(10, 170, 130, 50, '{ngay_so} tháng {thang}\n{nam}', sans(p, { size: 11.5, ls: 1, lh: 1.6, anim: 'fade', delay: 0.2 })),
        T(140, 170, 140, 50, '{gio}\n{thu}', sans(p, { size: 11.5, ls: 1, lh: 1.6, anim: 'fade', delay: 0.25 })),
        T(280, 170, 134, 50, 'Nhà hàng Hoa Sen\nTP. Hồ Chí Minh', sans(p, { size: 11, ls: 0.5, lh: 1.6, anim: 'fade', delay: 0.3 })),
        I(0, 246, W, 600, src, { oy: 40, anim: 'zoom' }),
        S(0, 700, W, 146, 'rect', { fill: p.bg, grad: 'up' }),
        T(20, 832, 380, 36, '{ngay_so} . {thang} . {nam}', { font: p.display, size: 26, ls: 8, color: p.ink, anim: 'up' }),
        T(20, 878, 380, 40, 'Kính mời {ten_khach}', { font: p.script, size: 26, color: p.accent, anim: 'up', delay: 0.2 }),
      ]);
    },
    /** Lâu đài nắng: ảnh tràn, khung chỉ vàng mảnh, chữ vàng trên nền tối */
    palace(p, src) {
      const g = gold(p);
      return sec(900, p.bg, [
        I(0, 0, W, 900, src, { oy: 40, anim: 'zoom' }),
        S(0, 0, W, 320, 'rect', { fill: '#00000090', grad: 'down' }),
        S(0, 560, W, 340, 'rect', { fill: '#000000c0', grad: 'up' }),
        S(16, 16, 388, 868, 'rect', { stroke: g, sw: 1, o: 0.85 }),
        S(24, 24, 372, 852, 'rect', { stroke: g, sw: 0.6, o: 0.5 }),
        T(20, 62, 380, 18, 'The wedding of', sans(p, { color: '#ffffff', ls: 6, anim: 'fade' })),
        T(10, 88, 400, 64, '{chu_re} & {co_dau}', { font: p.script, size: 46, color: '#ffffff', shadow: true, anim: 'up', delay: 0.15 }),
        T(20, 156, 380, 22, '✦', { font: 'Noto Serif', size: 14, color: g }),
        T(20, 680, 380, 36, '{ngay_so}  |  {thang}  |  {nam}', { font: p.display, size: 26, ls: 4, color: '#ffffff', anim: 'up' }),
        T(20, 724, 380, 20, '{thu}  ·  {gio}', sans(p, { color: '#ffffffd8', size: 11.5, ls: 4 })),
        S(160, 762, 100, 1, 'line', { fill: g, o: 0.8 }),
        T(20, 776, 380, 18, 'Trân trọng kính mời', sans(p, { color: '#ffffffc0', size: 10, ls: 3 })),
        T(20, 798, 380, 44, '{ten_khach}', { font: p.script, size: 32, color: g, anim: 'up', delay: 0.5 }),
      ]);
    },
  };

  // ===================== TRANG RIÊNG CỦA BỘ NÀY =====================
  const fr = (p, o = {}) => ({ radius: p.r == null ? 4 : p.r, shadow: true, ...o });
  const pos = (x) => (typeof x === 'string' ? { src: x } : x);

  /** OUR STORY: tiêu đề in hoa, đoạn văn, hai ảnh so le, chữ ký */
  function story(p, ph, o = {}) {
    return S2(p, 760, [
      T(34, 40, 352, 50, 'OUR STORY', disp(p, { size: 34, ls: 3, align: 'left', anim: 'fade' })),
      S(36, 96, 60, 1.5, 'rect', { fill: p.accent }),
      T(34, 116, 352, 236, o.text || 'Chúng mình gặp nhau vào một ngày rất bình thường. Rồi những tin nhắn chúc ngủ ngon, những buổi cà phê cuối tuần và cả những lần giận hờn vu vơ đã biến người lạ thành người thương.\n\nSau ngần ấy mùa, chúng mình hiểu rằng nhà không phải là một nơi chốn, mà là được ở cạnh nhau – và hôm nay, chúng mình muốn chia sẻ niềm vui ấy cùng bạn.', K.serif(p, { size: 15.5, lh: 1.75, align: 'left', anim: 'up' })),
      I(34, 372, 172, 250, ph[0], fr(p, { anim: 'left' })),
      I(214, 412, 172, 250, ph[1], fr(p, { anim: 'right' })),
      T(34, 682, 352, 44, '— {chu_re} & {co_dau}', { font: p.script, size: 28, color: p.accent, align: 'right', anim: 'up' }),
    ]);
  }
  /** Hai họ chia hai cột + tên lớn chữ "and" */
  function family(p, o = {}) {
    const col = (x, align, title, names, addr, anim) => [
      T(x, 60, 170, 34, title, disp(p, { size: 24, align, anim })),
      T(x, 102, 170, 46, names, K.sans(p, { size: 12.5, lh: 1.75, color: p.ink, align, anim })),
      T(x, 152, 170, 20, addr, K.serif(p, { size: 13, italic: true, color: p.soft, align, anim })),
    ];
    return S2(p, 560, [
      ...col(24, 'right', 'Nhà Trai', 'Ông Nguyễn Văn Hùng\nBà Lê Thị Thu', o.addrG || 'Quận 3, TP. Hồ Chí Minh', 'left'),
      S(209.5, 62, 1, 112, 'line', { fill: p.line }),
      ...col(226, 'left', 'Nhà Gái', 'Ông Trần Quốc Bảo\nBà Phạm Thị Mai', o.addrB || 'Quận 5, TP. Hồ Chí Minh', 'right'),
      T(30, 230, 370, 76, '{chu_re}', disp(p, { size: 52, color: p.accent, align: 'left', anim: 'left' })),
      T(150, 296, 220, 50, 'and', { font: p.script, size: 42, color: p.soft, o: 0.8, anim: 'zoom', delay: 0.2 }),
      T(20, 336, 370, 76, '{co_dau}', disp(p, { size: 52, color: p.accent, align: 'right', anim: 'right', delay: 0.3 })),
      T(40, 450, 340, 50, o.line || 'Trân trọng báo tin lễ thành hôn của con chúng tôi\nvà kính mời bạn tới chung vui', K.serif(p, { size: 15, italic: true, lh: 1.55, color: p.soft, anim: 'up' })),
    ]);
  }
  /** Save The Date: 3 ô ảnh – nền – ảnh với ngày / tháng / năm */
  function tiles(p, ph) {
    const big = (o = {}) => disp(p, { size: 40, bold: true, color: '#ffffff', shadow: true, ...o });
    return S2(p, 500, [
      T(20, 40, 380, 66, 'Save The Date', { font: p.script, size: 50, color: p.accent, anim: 'fade' }),
      I(18, 130, 124, 180, ph[0], { radius: 12, shadow: true, anim: 'left' }),
      S(148, 130, 124, 180, 'rect', { fill: p.bg2, stroke: p.line, sw: 1, radius: 12, shadow: true, anim: 'up' }),
      I(278, 130, 124, 180, ph[1], { radius: 12, shadow: true, anim: 'right' }),
      T(18, 236, 124, 50, '{ngay_so}', big({ anim: 'left' })),
      T(148, 236, 124, 50, '{thang}', big({ color: p.accent, shadow: false, anim: 'up' })),
      T(278, 240, 124, 46, '{nam}', big({ size: 32, anim: 'right' })),
      T(18, 320, 124, 18, 'Ngày', sans(p, { size: 10, color: p.soft })),
      T(148, 320, 124, 18, 'Tháng', sans(p, { size: 10, color: p.soft })),
      T(278, 320, 124, 18, 'Năm', sans(p, { size: 10, color: p.soft })),
      T(30, 368, 360, 26, '{thu}  ·  {gio}', K.serif(p, { size: 18, color: p.ink })),
      T(30, 400, 360, 22, '(Nhằm ngày {am_lich})', K.serif(p, { size: 14, italic: true, color: p.soft })),
      G(120, 438, 180, 40, 'addcal', { ...wid(p), time: '{gio}', title: 'Đám cưới {chu_re} & {co_dau}' }),
    ]);
  }
  /** Lễ vu quy + tiệc cưới: ảnh tan vào nền, mỗi sự kiện một hàng ngày ba cột */
  function events(p, src, o = {}) {
    const ev = (y, title, when, place, addr) => [
      T(20, y, 380, 44, title, disp(p, { size: 32, color: p.accent, anim: 'up' })),
      T(20, y + 48, 380, 18, when, sans(p, { size: 11, ls: 3, anim: 'up' })),
      T(40, y + 88, 120, 22, 'Tháng {thang}', sans(p, { size: 12, ls: 2, align: 'right' })),
      S(170, y + 78, 1, 44, 'line', { fill: p.line }),
      T(170, y + 72, 80, 56, '{ngay_so}', disp(p, { size: 46, bold: true, color: gold(p) })),
      S(250, y + 78, 1, 44, 'line', { fill: p.line }),
      T(260, y + 88, 120, 22, 'Năm {nam}', sans(p, { size: 12, ls: 2, align: 'left' })),
      T(20, y + 136, 380, 20, '(Nhằm ngày {am_lich})', K.serif(p, { size: 14, italic: true, color: p.soft })),
      T(40, y + 162, 340, 40, place, K.serif(p, { size: 15.5, color: p.ink, lh: 1.5 })),
      G(120, y + 210, 180, 38, 'map', { ...wid(p), style: 'button', label: 'Xem chỉ đường', address: addr }),
    ];
    return S2(p, 1000, [
      I(0, 0, W, 340, src, { oy: 30, anim: 'zoom' }),
      S(0, 200, W, 140, 'rect', { fill: p.bg, grad: 'up' }),
      ...ev(350, o.t1 || 'Lễ Vu Quy', 'Vào lúc 08:00 · {thu}', 'Tư gia nhà gái\nQuận 5, TP. Hồ Chí Minh', 'Quận 5, TP. Hồ Chí Minh'),
      T(20, 618, 380, 20, '·  ·  ·  ♥  ·  ·  ·', { font: 'Noto Serif', size: 13, color: p.accent, o: 0.7 }),
      ...ev(656, o.t2 || 'Tiệc Cưới', 'Vào lúc {gio} · {thu}', o.venue || 'Nhà hàng Hoa Sen\n86 Nguyễn Sinh Cung, TP. Huế', o.addr || '86 Nguyễn Sinh Cung, TP. Huế'),
      G(120, 916, 180, 40, 'addcal', { ...wid(p), time: '{gio}', title: 'Tiệc cưới {chu_re} & {co_dau}' }),
    ]);
  }
  /** Đĩa nhạc: đĩa than có ảnh ở giữa xoay khi nhạc phát */
  function vinyl(p, src, o = {}) {
    return S2(p, 600, [
      ...hd(p, 36, 'Our love song', o.title || 'Bài Hát Của Chúng Mình', { size: 34 }),
      S(70, 170, 280, 280, 'circle', { fill: '#141414', shadow: true, anim: 'zoom' }),
      S(84, 184, 252, 252, 'ring', { stroke: '#3a3a3a', sw: 1 }),
      S(100, 200, 220, 220, 'ring', { stroke: '#2e2e2e', sw: 1 }),
      S(118, 218, 184, 184, 'ring', { stroke: '#3a3a3a', sw: 1 }),
      S(134, 234, 152, 152, 'circle', { fill: gold(p) }),
      I(140, 240, 140, 140, src, { mask: 'circle', anim: 'spin' }),
      S(338, 150, 26, 26, 'circle', { fill: '#9b9b9b', shadow: true }),
      S(330, 170, 8, 150, 'rect', { fill: '#c9c9c9', radius: 4, r: 22 }),
      T(40, 480, 340, 30, o.song || '♪  Canon in Love  ♪', K.serif(p, { size: 20, italic: true, color: p.accent })),
      T(40, 516, 340, 40, 'Bấm nút đĩa nhạc ở góc màn hình để bật / tắt nhạc', K.sans(p, { size: 12.5, italic: true })),
    ]);
  }
  /** Ảnh tràn viền ngắt nhịp + câu nói */
  function breakQ(p, src, line) {
    return sec(660, p.bg, [
      I(0, 0, W, 660, src, { oy: 35, anim: 'zoom' }),
      S(0, 380, W, 280, 'rect', { fill: '#000000b8', grad: 'up' }),
      T(40, 520, 340, 100, line || '“Điều tuyệt vời nhất không phải là tìm được người hoàn hảo, mà là cùng nhau đi qua những ngày rất đỗi bình thường.”', { font: p.serif, size: 17, italic: true, lh: 1.55, color: '#ffffff', shadow: true, anim: 'up' }),
    ]);
  }
  /** Lưới kỷ niệm 7 ảnh */
  function mosaic(p, ph, o = {}) {
    const f = (o2) => fr(p, { radius: p.r == null ? 4 : p.r, ...o2 });
    return S2(p, 1010, [
      ...hd(p, 36, o.kick || 'Gallery', o.title || 'Kỷ Niệm Của Chúng Mình', { size: 34 }),
      I(20, 160, 250, 330, ph[0], f({ anim: 'left' })),
      I(278, 160, 122, 161, ph[1], f({ anim: 'right' })),
      I(278, 329, 122, 161, ph[2], f({ anim: 'right', delay: 0.1 })),
      I(20, 498, 122, 161, ph[3], f({ anim: 'left' })),
      I(20, 667, 122, 161, ph[4], f({ anim: 'left', delay: 0.1 })),
      I(150, 498, 250, 330, ph[5], f({ anim: 'right' })),
      I(20, 836, 380, 150, ph[6], f({ oy: 35, anim: 'up' })),
    ]);
  }

  /** Khung chung: 19 trang + "Bộ sưu tập" do buildAll chèn = 20 trang, đủ 50 vị trí ảnh (Basic) */
  function full(p, ph, cover, o = {}) {
    const at = (i) => ph[i % ph.length];
    const duo = o.duo || [{}, {}];
    return [
      COVERS[cover](p, at(0)),
      story(p, [at(1), at(2)], o.story),
      family(p, o.family),
      B.pair(p, { src: at(3), oy: 30, ...duo[0] }, { src: at(4), oy: 30, ...duo[1] }, { h: 400 }),
      tiles(p, [at(5), at(6)]),
      events(p, at(7), o.events),
      B.timeline(p, o.timeline),
      B.calendar(p),
      vinyl(p, at(8), { song: o.song }),
      breakQ(p, at(9), o.quote),
      B.album(p, [10, 11, 12, 13, 14, 15, 16, 17, 18].map(at), o.album),
      mosaic(p, [19, 20, 21, 22, 23, 24, 25].map(at), o.mosaic),
      B.countdown(p),
      B.dress(p, { colors: p.t.dress }),
      B.sign(p, at(26)),
      B.rsvp(p),
      B.wishes(p),
      B.gift(p),
      B.thanks(p, at(27)),
    ];
  }

  const defs = [
    {
      key: 'tinh-ca-trang-den', thumb: 16, name: 'Tình Ca Trắng Đen', folder: 'a52', tier: 'basic', want: 'basic', opener: 'poster', featured: 5, noAuto: true, song: 'canon-in-love', fall: 'sparkle', autostart: true,
      tags: ['Tối giản', 'Tạp chí', 'Hàn Quốc'],
      desc: 'Bìa tạp chí ảnh lớn tan vào nền kem, chữ LỄ THÀNH HÔN in hoa thanh mảnh, Groom / Bride – mở thiệp ảnh lớn kéo lên.',
      op: { color: '#8a6f4e', paper: '#1d1b18', photoIdx: 0 },
      p: {
        page: '#e7e0d4', bg: '#f3ede4', bg2: '#ebe3d6', card: '#fbf8f3', cardLine: '#d9cfbf', ink: '#1d1b18', soft: '#6f685d', gold: '#8a6f4e', accent: '#8a6f4e', accent2: '#c2a27a', line: '#d4c8b5',
        kick: '#8a6f4e', frame: '#ffffff', deco: 'none', r: 2, script: F.alex, title: F.alex, serif: F.corm, display: F.prata, sans: F.mont,
        t: { dress: [{ c: '#1d1b18', n: 'Đen' }, { c: '#f3ede4', n: 'Kem' }, { c: '#c2a27a', n: 'Be Cát' }, { c: '#8f8a82', n: 'Xám Khói' }] },
      },
      build: (p, ph) => full(p, ph, 'magazine', { song: '♪  Canon in Love  ♪', quote: '“Tối giản như một bức ảnh đen trắng – chỉ cần có nhau là đủ đầy.”' }),
      // ảnh 16 (bìa – tệp 1795364584_…4036131409092361281), 17 chú rể, 14 cô dâu
      photos: [16, 3, 13, 17, 14, 11, 12, 5, 20, 7, 1, 4, 8, 9, 10, 18, 21, 22, 23, 24, 15, 19, 2, 12, 3, 11, 9, 1],
    },
    {
      key: 'pho-dem-hen-uoc', thumb: 11, name: 'Phố Đêm Hẹn Ước', folder: 'a53', tier: 'basic', want: 'basic', opener: 'vom', featured: 5, noAuto: true, song: 'beautiful-in-white', fall: 'sparkle', autostart: true,
      tags: ['Hàn Quốc', 'Đêm', 'Du lịch'],
      desc: 'Ảnh lớn tên cô dâu chú rể đè lên ảnh, phố đêm lên đèn và biển Jeju – mở thiệp vòm hai cánh với ảnh trái tim.',
      op: { color: '#3b5878', paper: '#e9e4dc', photoIdx: 28 },
      p: {
        page: '#dfe3e8', bg: '#f2efe9', bg2: '#e8e6e1', card: '#ffffff', cardLine: '#cfd6de', ink: '#1f2a37', soft: '#68727e', gold: '#3b5878', accent: '#3b5878', accent2: '#e3b96b', line: '#cdd4dc',
        kick: '#3b5878', frame: '#ffffff', deco: 'star', r: 6, script: F.vibes, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#1f2a37', n: 'Xanh Đêm' }, { c: '#f2efe9', n: 'Trắng Ngà' }, { c: '#c9b8a3', n: 'Be' }, { c: '#7d97b3', n: 'Xanh Biển' }] },
      },
      build: (p, ph) => full(p, ph, 'poster', { song: '♪  Beautiful in White  ♪', story: { text: 'Có những buổi tối đi bộ dọc phố lên đèn, có những chuyến đi ra biển chỉ để ngắm hoàng hôn. Chúng mình đã đi cùng nhau qua nhiều con đường như thế.\n\nVà con đường tiếp theo – về chung một nhà – chúng mình mong có bạn cùng chứng kiến.' }, quote: '“Thành phố nào cũng đẹp, khi bên cạnh là người mình thương.”' }),
      // ảnh 11 (bìa – tệp 1786541356_…3962118348694968401), 15 chú rể, 16 cô dâu; 18 cho màn mở vòm
      photos: [11, 2, 3, 15, 16, 12, 14, 8, 13, 17, 1, 4, 5, 6, 7, 9, 18, 19, 20, 10, 2, 3, 17, 18, 19, 12, 14, 20, 18],
    },
    {
      key: 'tim-do-ruc-ro', thumb: 1, name: 'Tim Đỏ Rực Rỡ', folder: 'a54', tier: 'basic', want: 'basic', opener: 'ovalsang', smooth: { tex: '/img/nen/giay-vien.svg' }, featured: 5, noAuto: true, song: 'thanh-than', fall: 'hearts', autostart: true,
      tags: ['Trẻ trung', 'Cá tính', 'Hàn Quốc'],
      desc: 'Ảnh lớn đồng cỏ trời xanh, khối đỏ son mang tên cô dâu chú rể, studio đỏ rực vui nhộn – mở thiệp khung bầu dục loé sáng rồi nở vòng tròn, nhạc Thành Thân.',
      op: { color: '#c4161c', paper: '#7a0d12', photoIdx: 0 },
      p: {
        page: '#f1e1dd', bg: '#fbf6f2', bg2: '#f6ebe6', card: '#ffffff', cardLine: '#efcdc8', ink: '#2a1a1a', soft: '#7a6463', gold: '#c4161c', accent: '#c4161c', accent2: '#f2a93b', line: '#ecc9c4',
        kick: '#c4161c', frame: '#ffffff', deco: 'star', r: 10, script: F.vibes, title: F.vibes, serif: F.playfair, display: F.playfair, sans: F.be,
        t: { dress: [{ c: '#c4161c', n: 'Đỏ Son' }, { c: '#ffffff', n: 'Trắng' }, { c: '#1f1f1f', n: 'Đen' }, { c: '#f2c94c', n: 'Vàng Nắng' }] },
      },
      build: (p, ph) => full(p, ph, 'block', { song: '♪  Thành Thân  ♪', story: { text: 'Một người thích màu đỏ rực rỡ, một người thích sự giản dị. Vậy mà chẳng biết từ khi nào, hai đứa đã thành một đôi không thể tách rời.\n\nCảm ơn bạn đã là một phần trong câu chuyện của chúng mình – hãy đến và cùng ăn mừng thật vui nhé!' }, quote: '“Yêu là khi trái tim cùng đập một nhịp – rộn ràng như ngày đầu.”' }),
      // ảnh 1 (bìa – tệp 1717082468_…3379455142134427617), 15 chú rể, 12 cô dâu
      photos: [1, 13, 17, 15, 12, 3, 14, 20, 16, 21, 2, 8, 10, 11, 5, 6, 7, 13, 17, 9, 19, 4, 14, 3, 20, 2, 8, 16],
    },
    {
      key: 'vuon-den-lap-lanh', thumb: 22, name: 'Vườn Đèn Lấp Lánh', folder: 'a55', tier: 'basic', want: 'basic', opener: 'vom', featured: 5, noAuto: true, song: 'canon-in-love', fall: 'petals', autostart: true,
      tags: ['Thiên nhiên', 'Ngoài trời', 'Lãng mạn'],
      desc: 'Tiêu đề viết tay, dải thông tin ba cột rồi ảnh lớn giữa vườn xanh, đèn dây lấp lánh – mở thiệp vòm hai cánh, ảnh trái tim.',
      op: { color: '#5d7a4a', paper: '#eef0e4', photoIdx: 28 },
      p: {
        page: '#e3e6d8', bg: '#f6f5ec', bg2: '#eef0e2', tex: LINEN, card: '#ffffffcc', cardLine: '#d3d9c2', ink: '#2e3527', soft: '#6d7365', gold: '#8a9a5b', accent: '#5d7a4a', accent2: '#d9a441', line: '#d3d9c2',
        kick: '#5d7a4a', frame: '#ffffff', deco: 'leaf', r: 8, script: F.vibes, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#f6f5ec', n: 'Trắng Kem' }, { c: '#a8b98a', n: 'Xanh Lá Non' }, { c: '#5d7a4a', n: 'Xanh Rêu' }, { c: '#e8d3a8', n: 'Vàng Đèn' }] },
      },
      build: (p, ph) => full(p, ph, 'ribbon', { song: '♪  Canon in Love  ♪', duo: [{ ox: 28, zoom: 1.7, oy: 25 }, {}], quote: '“Giữa khu vườn lấp lánh ánh đèn, chúng mình đã hứa sẽ cùng nhau đi hết những mùa còn lại.”' }),
      // ảnh 22 (bìa – tệp 1635939605_…2698779471749514617); chú rể cắt từ ảnh đôi 21, cô dâu 26; 20 cho màn mở vòm
      photos: [22, 1, 9, 21, 26, 16, 13, 2, 15, 19, 3, 4, 5, 6, 7, 8, 10, 11, 12, 17, 18, 20, 23, 24, 27, 14, 11, 23, 20],
    },
    {
      key: 'nang-vang-lau-dai', thumb: 11, name: 'Nắng Vàng Lâu Đài', folder: 'a56', tier: 'basic', want: 'basic', opener: 'vom', featured: 5, noAuto: true, song: 'beautiful-in-white', fall: 'sparkle', autostart: true,
      tags: ['Châu Âu', 'Cổ điển', 'Thanh lịch'],
      desc: 'Ảnh lớn khung chỉ vàng kép, nắng chiều qua ô cửa vòm lâu đài, sắc champagne sang trọng – mở thiệp vòm hai cánh vàng.',
      op: { color: '#b08a4a', paper: '#f4ecdc', photoIdx: 28 },
      p: {
        page: '#ece3d2', bg: '#f8f3ea', bg2: '#f1e9da', tex: PAPER, card: '#fffdf8', cardLine: '#e4d5b8', ink: '#3a2e22', soft: '#7d6e5d', gold: '#b08a4a', accent: '#a07a3c', accent2: '#d8b46a', line: '#e2d2b2',
        kick: '#b08a4a', frame: '#ffffff', deco: 'star', r: 4, script: F.vibes, title: F.vibes, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#f4ecdc', n: 'Champagne' }, { c: '#d8b46a', n: 'Vàng Nhũ' }, { c: '#ffffff', n: 'Trắng' }, { c: '#8a9aa8', n: 'Xanh Khói' }] },
      },
      build: (p, ph) => full(p, ph, 'palace', { song: '♪  Beautiful in White  ♪', duo: [{ ox: 22, zoom: 1.7, oy: 25 }, {}], story: { text: 'Có những buổi chiều nắng vàng rót qua khung cửa, chúng mình ngồi cạnh nhau mà chẳng cần nói gì nhiều.\n\nChính những khoảnh khắc bình yên ấy đã cho chúng mình can đảm để nói lời hứa trọn đời. Thật vui nếu ngày ấy có bạn ở bên.' }, quote: '“Nắng rồi sẽ tắt, nhưng hơi ấm của người thương thì ở lại mãi.”' }),
      // ảnh 11 (bìa – tệp 1622189047_…2583431436062150607); chú rể cắt từ ảnh đôi 7, cô dâu 10; 5 cho màn mở vòm
      photos: [11, 3, 16, 7, 10, 2, 5, 4, 22, 13, 1, 6, 9, 12, 14, 17, 20, 21, 23, 8, 15, 19, 24, 18, 3, 16, 13, 4, 5],
    },
  ];

  return { defs, lib: { story, family, tiles, events, vinyl, breakQ, mosaic, COVERS } };
};
