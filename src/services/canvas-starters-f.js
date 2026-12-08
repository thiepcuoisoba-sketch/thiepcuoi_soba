'use strict';
/**
 * Bộ mẫu ảnh thứ sáu (04/12/2026): 4 mẫu Basic dùng ảnh a57–a60 + 4 bài nhạc chủ dự án thêm ngày 04/12/2026.
 * Tham khảo bố cục ziulove.com (Sen Ngọc – cửa nguyệt hoa sen, Hỷ Xưa – vòm đỏ chỉ vàng, Lam Ngọc)
 * và 27biggroup (khung phim + ngày ba cột, Save the Date trên ảnh, chú rể / cô dâu so le) – chủ dự án đồng ý,
 * vẽ lại bằng phần tử canvas của SOBA (hoạ tiết /img/deco/sen-net.svg, /img/deco/vom-vang.svg do SOBA vẽ).
 * Kiểu mở mới: `thiepmoi` (phong bì dọc dấu sáp), `hyxua` (vòm đỏ Song Hỷ) – canvas-guest.js + canvas.css.
 * Ảnh bìa theo đúng tệp chủ dự án chỉ định (a57 #1, a58 #18, a59 #9, a60 #4).
 *
 * Xuất: make(kit) → { defs }
 */
module.exports = function make(kit) {
  const { T, I, S, G, sec, W, B, K, hd, S2, F, PAPER, LINEN } = kit;
  const E = kit.E; // thư viện trang của bộ a52–a56 (story, family, tiles, events, vinyl, breakQ, mosaic)
  const SEN = '/img/deco/sen-net.svg';
  const VOM = '/img/deco/vom-vang.svg';

  const wid = (p) => ({ color: p.accent, textColor: p.wInk || p.ink, font: p.sans });
  const gold = (p) => p.gold || p.accent;
  const sans = (p, o = {}) => ({ font: p.sans, size: 11, ls: 4, color: p.ink, upper: true, ...o });
  const disp = (p, o = {}) => ({ font: p.display, size: 28, color: p.ink, lh: 1.15, ...o });
  const HOLES = '■   ■   ■   ■   ■   ■   ■   ■   ■   ■   ■   ■   ■';

  // ===================== 4 TRANG BÌA =====================
  const COVERS = {
    /** Cửa nguyệt: ảnh tròn hai vòng chỉ, hoa sen nét mảnh, tên viết tay, câu lục bát */
    nguyet(p, src) {
      return sec(900, p.bg, [
        T(20, 34, 380, 18, 'Một mùa chung đôi', sans(p, { color: p.accent, ls: 6, anim: 'fade' })),
        S(36, 62, 348, 348, 'ring', { stroke: gold(p), sw: 0.8, o: 0.55 }),
        S(46, 72, 328, 328, 'ring', { stroke: p.accent, sw: 1.4, o: 0.85 }),
        I(58, 84, 304, 304, src, { mask: 'circle', oy: 30, anim: 'zoom' }),
        I(274, 296, 140, 140, SEN, { anim: 'fade', delay: 0.4 }),
        T(20, 432, 380, 64, '{chu_re}', { font: p.script, size: 50, color: p.accent, anim: 'left', delay: 0.2 }),
        T(20, 490, 380, 40, '&', { font: p.script, size: 32, color: p.soft }),
        T(20, 524, 380, 64, '{co_dau}', { font: p.script, size: 50, color: p.accent, anim: 'right', delay: 0.3 }),
        S(150, 604, 120, 1, 'line', { fill: p.line }),
        T(20, 618, 380, 20, '{thu}  ·  {ngay_so}.{thang}.{nam}', sans(p, { size: 12 })),
        T(20, 642, 380, 20, '(Nhằm ngày {am_lich})', K.serif(p, { size: 14, italic: true, color: p.soft })),
        T(30, 690, 360, 60, 'Trăm năm duyên thắm se tơ,\nHôm nay chung bước, bến bờ có nhau.', K.serif(p, { size: 17, italic: true, lh: 1.6, color: p.ink, anim: 'up' })),
        T(20, 784, 380, 18, 'Trân trọng kính mời', sans(p, { size: 10, ls: 3, color: p.soft })),
        T(20, 806, 380, 48, '{ten_khach}', { font: p.script, size: 32, color: p.accent, anim: 'up', delay: 0.5 }),
      ]);
    },
    /** Khung phim: ảnh trong cuộn phim, chú rể / cô dâu hai bên, ngày ba cột vàng trên nền tối */
    phim(p, src) {
      const g = gold(p);
      const cream = '#efe8dc';
      return sec(920, '#151311', [
        T(20, 30, 380, 44, 'Trân trọng báo tin lễ thành hôn\ncủa hai đứa mình', K.serif(p, { size: 15, italic: true, lh: 1.5, color: cream, anim: 'fade' })),
        S(16, 92, 388, 420, 'rect', { fill: '#070707', radius: 4, shadow: true, anim: 'zoom' }),
        T(16, 97, 388, 16, HOLES, { font: p.sans, size: 9, color: cream, o: 0.8 }),
        I(30, 118, 360, 366, src, { oy: 40, anim: 'zoom' }),
        T(16, 490, 388, 16, HOLES, { font: p.sans, size: 9, color: cream, o: 0.8 }),
        T(10, 534, 178, 18, 'Chú rể', sans(p, { size: 10, color: g, align: 'right' })),
        T(10, 552, 178, 46, '{chu_re}', { font: p.script, size: 32, color: '#ffffff', align: 'right', anim: 'left' }),
        T(196, 552, 28, 46, '&', { font: p.script, size: 28, color: g }),
        T(232, 534, 178, 18, 'Cô dâu', sans(p, { size: 10, color: g, align: 'left' })),
        T(232, 552, 178, 46, '{co_dau}', { font: p.script, size: 32, color: '#ffffff', align: 'left', anim: 'right' }),
        S(40, 620, 340, 1, 'line', { fill: '#ffffff', o: 0.25 }),
        T(20, 640, 380, 18, 'Tiệc cưới được tổ chức vào lúc', K.serif(p, { size: 14, italic: true, color: '#cfc6b8' })),
        T(20, 662, 380, 30, '{gio}', disp(p, { size: 24, color: '#ffffff', ls: 3 })),
        T(30, 722, 124, 22, '{thu}', sans(p, { size: 12, color: cream, align: 'right' })),
        S(166, 708, 1, 52, 'line', { fill: g, o: 0.7 }),
        T(166, 698, 88, 66, '{ngay_so}', disp(p, { size: 54, bold: true, color: g })),
        S(254, 708, 1, 52, 'line', { fill: g, o: 0.7 }),
        T(266, 722, 124, 22, 'Tháng {thang}', sans(p, { size: 12, color: cream, align: 'left' })),
        T(20, 778, 380, 20, '(Nhằm ngày {am_lich})', K.serif(p, { size: 14, italic: true, color: '#cfc6b8' })),
        T(20, 822, 380, 18, 'Kính mời', sans(p, { size: 10, ls: 3, color: '#cfc6b8' })),
        T(20, 842, 380, 48, '{ten_khach}', { font: p.script, size: 32, color: g, anim: 'up', delay: 0.5 }),
      ]);
    },
    /** SAVE THE DATE trên ảnh, ảnh tan vào nền, tên chú rể / cô dâu xếp dọc */
    hengay(p, src) {
      return sec(900, p.bg, [
        I(0, 0, W, 580, src, { oy: 55, anim: 'zoom' }),
        S(0, 0, W, 230, 'rect', { fill: '#00000088', grad: 'down' }),
        S(0, 420, W, 160, 'rect', { fill: p.bg, grad: 'up' }),
        T(20, 46, 380, 44, 'SAVE THE DATE', disp(p, { size: 30, ls: 7, color: '#ffffff', shadow: true, anim: 'fade' })),
        T(20, 96, 380, 26, '{ngay_so}.{thang}.{nam}', disp(p, { size: 20, ls: 6, color: '#ffffff', shadow: true, anim: 'fade', delay: 0.2 })),
        T(20, 128, 380, 24, '⌄', { font: 'Noto Serif', size: 20, color: '#ffffff', anim: 'down', delay: 0.6 }),
        T(20, 576, 380, 18, 'Chú rể', sans(p, { size: 10, color: p.accent })),
        T(20, 596, 380, 56, '{chu_re}', { font: p.script, size: 46, color: p.ink, anim: 'left' }),
        T(20, 650, 380, 36, '&', { font: p.script, size: 30, color: p.accent }),
        T(20, 690, 380, 18, 'Cô dâu', sans(p, { size: 10, color: p.accent })),
        T(20, 710, 380, 56, '{co_dau}', { font: p.script, size: 46, color: p.ink, anim: 'right' }),
        S(150, 780, 120, 1, 'line', { fill: p.line }),
        T(20, 792, 380, 20, '{thu}  ·  {gio}', sans(p, { size: 11.5 })),
        T(20, 820, 380, 18, 'Trân trọng kính mời', sans(p, { size: 10, ls: 3, color: p.soft })),
        T(20, 842, 380, 46, '{ten_khach}', { font: p.script, size: 30, color: p.accent, anim: 'up', delay: 0.5 }),
      ]);
    },
    /** Vòm đỏ chỉ vàng ôm tấm ảnh in viền trắng (giữ trọn ảnh ghép), chữ Hỷ, tên vàng */
    vomdo(p, src) {
      const g = gold(p);
      const a2 = p.accent2 || g;
      return sec(940, p.bg, [
        T(20, 28, 380, 18, 'Lễ thành hôn', sans(p, { color: g, ls: 6, anim: 'fade' })),
        I(30, 58, 360, 520, VOM, { anim: 'fade' }),
        T(180, 82, 60, 44, '囍', { font: 'Noto Serif', size: 30, bold: true, color: g, anim: 'zoom' }),
        I(70, 144, 280, 350, src, { border: 6, borderColor: '#fff8ec', shadow: true, r: -2, anim: 'zoom', delay: 0.2 }),
        T(20, 600, 380, 64, '{chu_re} & {co_dau}', { font: p.script, size: 44, color: a2, shadow: true, anim: 'up' }),
        T(20, 668, 380, 28, '{ngay_so} . {thang} . {nam}', disp(p, { size: 22, ls: 6, color: p.ink })),
        T(20, 700, 380, 20, '{thu}  ·  {gio}', sans(p, { size: 11.5, color: p.soft })),
        T(40, 740, 340, 52, 'Ngày chung đôi đỏ thắm như lời hẹn ước –\nmời bạn đến chung vui cùng hai đứa mình.', K.serif(p, { size: 15, italic: true, lh: 1.55, color: p.ink, anim: 'up' })),
        T(20, 820, 380, 18, 'Trân trọng kính mời', sans(p, { size: 10, ls: 3, color: p.soft })),
        T(20, 842, 380, 48, '{ten_khach}', { font: p.script, size: 32, color: g, anim: 'up', delay: 0.5 }),
      ]);
    },
  };

  // ===================== TRANG RIÊNG CỦA BỘ NÀY =====================
  /** "Hai chúng mình": chú rể / cô dâu khung vòm so le, mỗi người một dòng giới thiệu */
  function about(p, g, b, o = {}) {
    const fr = (x, o2) => ({ mask: 'arch', radius: 6, shadow: true, zoom: x.zoom || 1, ox: x.ox == null ? 50 : x.ox, oy: x.oy == null ? 35 : x.oy, ...o2 });
    return S2(p, 720, [
      ...hd(p, 36, o.kick || 'About us', o.title || 'Hai Chúng Mình', { size: 36 }),
      I(30, 168, 170, 240, g.src, fr(g, { anim: 'left' })),
      T(30, 420, 170, 18, 'CHÚ RỂ', K.kick(p, { ls: 3, size: 10.5 })),
      T(30, 440, 170, 44, '{chu_re}', K.script(p, { size: 32, anim: 'up' })),
      T(30, 490, 170, 64, o.g || 'Hiền lành, ít nói, thích cà phê sáng và những chuyến đi xa.', K.sans(p, { size: 12.5, italic: true })),
      I(220, 238, 170, 240, b.src, fr(b, { anim: 'right' })),
      T(220, 490, 170, 18, 'CÔ DÂU', K.kick(p, { ls: 3, size: 10.5 })),
      T(220, 510, 170, 44, '{co_dau}', K.script(p, { size: 32, anim: 'up' })),
      T(220, 560, 170, 64, o.b || 'Hay cười, mê hoa tươi và luôn biết cách làm ngày thường thành ngày vui.', K.sans(p, { size: 12.5, italic: true })),
      T(30, 652, 360, 40, o.line || 'Hai người – một lời hẹn – chung một mái nhà.', K.serif(p, { size: 16, italic: true, color: p.accent })),
    ]);
  }
  /** Ngày chung đôi: ảnh trong khung phim, giờ tiệc, ngày ba cột, nhà hàng, chỉ đường */
  function filmDay(p, src, o = {}) {
    const addr = o.addr || '86 Nguyễn Sinh Cung, TP. Huế';
    const film = p.film || '#141414';
    return S2(p, 900, [
      ...hd(p, 36, o.kick || 'The wedding day', o.title || 'Ngày Chung Đôi', { size: 36 }),
      S(30, 168, 360, 300, 'rect', { fill: film, radius: 4, shadow: true, anim: 'zoom' }),
      T(30, 172, 360, 14, HOLES, { font: p.sans, size: 8, color: '#f1ebe0', o: 0.75 }),
      I(44, 190, 332, 258, src, { oy: 40, anim: 'zoom' }),
      T(30, 452, 360, 14, HOLES, { font: p.sans, size: 8, color: '#f1ebe0', o: 0.75 }),
      T(20, 498, 380, 20, 'Tiệc cưới được tổ chức vào lúc', K.serif(p, { size: 15, italic: true, color: p.soft })),
      T(20, 522, 380, 34, '{gio}', disp(p, { size: 26, ls: 3, color: p.accent })),
      T(30, 586, 124, 22, '{thu}', sans(p, { size: 12, align: 'right' })),
      S(166, 572, 1, 52, 'line', { fill: p.line }),
      T(166, 562, 88, 66, '{ngay_so}', disp(p, { size: 54, bold: true, color: gold(p) })),
      S(254, 572, 1, 52, 'line', { fill: p.line }),
      T(266, 586, 124, 22, 'Tháng {thang}', sans(p, { size: 12, align: 'left' })),
      T(20, 640, 380, 20, 'Năm {nam}  ·  (Nhằm ngày {am_lich})', K.serif(p, { size: 14, italic: true, color: p.soft })),
      T(20, 690, 380, 18, 'TẠI', K.kick(p, { ls: 4 })),
      T(20, 712, 380, 64, o.venue || 'Trung tâm tiệc cưới Hoa Sen\nSảnh Grand · Tầng 2', K.serif(p, { font: p.display || p.serif, size: 21, lh: 1.45, color: p.ink })),
      T(40, 780, 340, 22, addr, K.sans(p, { size: 13 })),
      G(120, 826, 180, 40, 'map', { ...wid(p), style: 'button', label: 'Xem chỉ đường', address: addr }),
    ]);
  }

  /** Khung chung: 19 trang + "Bộ sưu tập" do buildAll chèn = 20 trang, đủ 50 vị trí ảnh (Basic) */
  function full(p, ph, cover, o = {}) {
    const at = (i) => ph[i % ph.length];
    const duo = o.duo || [{}, {}];
    return [
      COVERS[cover](p, at(0)),
      E.story(p, [at(1), at(2)], o.story),
      E.family(p, o.family),
      about(p, { src: at(3), ...duo[0] }, { src: at(4), ...duo[1] }, o.about),
      E.tiles(p, [at(5), at(6)]),
      E.events(p, at(7), o.events),
      filmDay(p, at(9), o.day),
      B.timeline(p, o.timeline),
      B.calendar(p),
      E.vinyl(p, at(8), { song: o.song }),
      B.album(p, [10, 11, 12, 13, 14, 15, 16, 17, 18].map(at), o.album),
      E.mosaic(p, [19, 20, 21, 22, 23, 24, 25].map(at), o.mosaic),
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
      key: 'song-hy-do-tham', thumb: 4, name: 'Song Hỷ Đỏ Thắm', folder: 'a60', tier: 'basic', want: 'basic', opener: 'hyxua', smooth: { tex: '/img/nen/do-hy-chim.svg' }, featured: 6, noAuto: true, song: 'sweet-dream', fall: 'petals', autostart: true,
      tags: ['Đỏ đô', 'Truyền thống', 'Chữ Hỷ'],
      desc: 'Nền đỏ thắm, vòm chỉ vàng hai lớp ôm tấm ảnh cưới, chữ Hỷ vàng, studio đỏ rực và hoàng hôn pháo hoa – mở thiệp vòm đỏ Song Hỷ.',
      op: { color: '#b3141f', paper: '#5e0910', photoIdx: 28 },
      p: {
        // 08/12/2026: đỏ thắm sáng hơn + chữ Hỷ chìm cỡ lớn trên nền (smooth.tex), vàng sâm panh
        page: '#6e0a12', bg: '#a3111b', bg2: '#931019', card: '#00000026', cardLine: '#f3d3a088', ink: '#fff6e6', soft: '#f6dcc6', gold: '#f6d9a8', accent: '#e2b45c', accent2: '#f6dc9a', line: '#e6c27a66',
        kick: '#f0cd84', iconBg: '#00000022', frame: '#fff3e0', film: '#2a0306', deco: 'star', r: 6, calBg: '#fff6ea', script: F.vibes, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.be, wInk: '#5a0a10',
        t: { dress: [{ c: '#b3141f', n: 'Đỏ Thắm' }, { c: '#f0cd84', n: 'Vàng Kim' }, { c: '#fff3e0', n: 'Trắng Ngà' }, { c: '#1f1a17', n: 'Đen' }] },
      },
      build: (p, ph) => full(p, ph, 'vomdo', {
        song: '♪  Sweet Dream  ♪',
        duo: [{ zoom: 1.7, ox: 30, oy: 25 }, {}],
        story: { text: 'Một người thích màu đỏ vì nó rực rỡ, một người thích màu đỏ vì nó may mắn. Vậy là hai đứa chọn màu đỏ cho ngày quan trọng nhất đời mình.\n\nCảm ơn bạn đã ở bên chúng mình suốt chặng đường qua – hãy đến chung vui thật rộn ràng nhé!' },
        day: { title: 'Hỷ Sự Chung Đôi' },
      }),
      // ảnh 4 (bìa – tệp asahilovestudio_…4043199856552748465), chú rể cắt từ ảnh đôi 3, cô dâu 8; bỏ ảnh 12–20 (chữ studio) và 22–24 (chữ in ảnh); 1 cho màn mở vòm đỏ
      photos: [4, 1, 2, 3, 8, 9, 11, 7, 5, 21, 10, 6, 25, 1, 2, 3, 5, 6, 7, 9, 10, 11, 25, 21, 8, 9, 2, 1, 1],
    },
    {
      key: 'cua-nguyet-hoa-sen', thumb: 1, name: 'Cửa Nguyệt Hoa Sen', folder: 'a57', tier: 'basic', want: 'basic', opener: 'thiepmoi', featured: 6, noAuto: true, song: 'one-day-wedding', fall: 'petals', autostart: true,
      tags: ['Truyền thống', 'Thiên nhiên', 'Chữ Hỷ'],
      desc: 'Ảnh tròn như cửa nguyệt, hoa sen nét mảnh, câu lục bát; áo cưới truyền thống bên hồ sen rồi đồng cỏ bóng bay đỏ – mở thiệp phong bì xanh ngọc dấu sáp.',
      op: { color: '#56704c', paper: '#e9ead9', photoIdx: 28 },
      p: {
        page: '#e1e3d2', bg: '#f6f3e8', bg2: '#eeecdd', tex: PAPER, card: '#fffdf6', cardLine: '#d6d3bb', ink: '#2f3527', soft: '#6e7262', gold: '#a08a55', accent: '#56704c', accent2: '#b3262d', line: '#d6d3bb',
        kick: '#56704c', frame: '#ffffff', film: '#1f2a1c', deco: 'leaf', r: 6, script: F.vibes, title: F.vibes, serif: F.corm, display: F.corm, sans: F.mont,
        t: { dress: [{ c: '#56704c', n: 'Xanh Ngọc' }, { c: '#f6f3e8', n: 'Trắng Kem' }, { c: '#b3262d', n: 'Đỏ Son' }, { c: '#d9c49a', n: 'Vàng Lúa' }] },
      },
      build: (p, ph) => full(p, ph, 'nguyet', {
        song: '♪  One Day – Marry Me  ♪',
        duo: [{ zoom: 2.1, ox: 86, oy: 22 }, { zoom: 2.1, ox: 14, oy: 22 }],
        story: { text: 'Chúng mình gặp nhau giữa những ngày rất đỗi bình thường, rồi cùng nhau đi qua bao mùa sen nở. Có những ngày xa, có những lần vụng về, nhưng mỗi lần trở về, bàn tay vẫn tìm thấy nhau.\n\nDưới vòm cửa nguyệt nắm tay,\nTrao nhau lời hẹn đến ngày bạc đầu.' },
        events: { venue: 'Nhà hàng Sen Vàng\n38 Phạm Ngũ Lão, TP. Huế', addr: '38 Phạm Ngũ Lão, TP. Huế' },
      }),
      // ảnh 1 (bìa – tệp souvenirphoto__…3663561039222178232); chú rể / cô dâu cắt từ ảnh đôi 6; bỏ ảnh 9–14, 21, 25 (có chữ in trên ảnh); 6 cho phong bì
      photos: [1, 5, 4, 6, 6, 2, 3, 7, 15, 17, 8, 16, 18, 19, 20, 22, 23, 24, 2, 3, 4, 5, 7, 15, 16, 17, 20, 1, 6],
    },
    {
      key: 'thuoc-phim-hen-uoc', thumb: 18, name: 'Thước Phim Hẹn Ước', folder: 'a58', tier: 'basic', want: 'basic', opener: 'poster', featured: 6, noAuto: true, song: 'call-of-silence', fall: 'sparkle', autostart: true,
      tags: ['Hàn Quốc', 'Studio', 'Lãng mạn'],
      desc: 'Bìa khung phim trên nền đêm, đèn dây lấp lánh, ngày cưới ba cột chữ vàng; studio Hàn Quốc nắng trong và hoa dại – mở thiệp ảnh lớn kéo lên.',
      op: { color: '#b8945a', paper: '#151311', photoIdx: 28 },
      p: {
        page: '#e4ded4', bg: '#f7f3ec', bg2: '#efe9df', tex: LINEN, card: '#ffffff', cardLine: '#ddd3c4', ink: '#26221d', soft: '#6f685e', gold: '#b8945a', accent: '#8c6a3c', accent2: '#d7b97c', line: '#ddd3c4',
        kick: '#8c6a3c', frame: '#ffffff', film: '#151311', deco: 'star', r: 4, script: F.alex, title: F.alex, serif: F.corm, display: F.prata, sans: F.mont,
        t: { dress: [{ c: '#f7f3ec', n: 'Trắng Ngà' }, { c: '#d7b97c', n: 'Vàng Be' }, { c: '#7f8a6e', n: 'Xanh Xám' }, { c: '#26221d', n: 'Đen' }] },
      },
      build: (p, ph) => full(p, ph, 'phim', {
        song: '♪  Call of Silence  ♪',
        story: { text: 'Nếu cuộc đời là một bộ phim, thì những thước phim đẹp nhất của chúng mình đều có nhau: buổi sáng đầy nắng bên khung cửa, những bông hoa dại nhặt vội ven đường, và cả những buổi tối đèn dây lấp lánh.\n\nCảnh tiếp theo là ngày cưới – và chúng mình muốn có bạn trong khung hình ấy.' },
        about: { g: 'Người con trai luôn mang theo máy ảnh để giữ lại từng khoảnh khắc của cô ấy.', b: 'Cô gái thích hoa dại, nắng sớm và những bài hát cũ.' },
        mosaic: { kick: 'Film roll', title: 'Những Thước Phim Đẹp' },
      }),
      // ảnh 18 (bìa – tệp roistudio_1789648917_…3988186638438271340), chú rể 3, cô dâu 4; 5 cho màn mở ảnh lớn
      photos: [18, 2, 6, 3, 4, 5, 11, 14, 7, 16, 1, 9, 8, 10, 12, 13, 17, 15, 2, 5, 6, 7, 11, 14, 16, 17, 8, 13, 5],
    },
    {
      key: 'khu-vuon-hen-ngay', thumb: 9, name: 'Khu Vườn Hẹn Ngày', folder: 'a59', tier: 'basic', want: 'basic', opener: 'vom', featured: 6, noAuto: true, song: 'ordinary-wedding', fall: 'petals', autostart: true,
      tags: ['Hàn Quốc', 'Ngoài trời', 'Lãng mạn'],
      desc: 'SAVE THE DATE trên ảnh lớn khu vườn đèn dây, tên chú rể cô dâu viết tay, chú rể / cô dâu khung vòm so le – mở thiệp vòm hai cánh ảnh trái tim.',
      op: { color: '#6f7f5a', paper: '#eef0e6', photoIdx: 28 },
      p: {
        page: '#e2e5da', bg: '#f8f7f2', bg2: '#eff0e8', tex: LINEN, card: '#ffffff', cardLine: '#d8dccd', ink: '#2c3127', soft: '#6c7166', gold: '#a08b5d', accent: '#6f7f5a', accent2: '#d9b8a0', line: '#d8dccd',
        kick: '#6f7f5a', frame: '#ffffff', film: '#20251c', deco: 'leaf', r: 8, script: F.vibes, title: F.vibes, serif: F.corm, display: F.playfair, sans: F.mont,
        t: { dress: [{ c: '#ffffff', n: 'Trắng' }, { c: '#e8d9c9', n: 'Be Hồng' }, { c: '#a9b596', n: 'Xanh Lá Non' }, { c: '#6f7f5a', n: 'Xanh Rêu' }] },
      },
      build: (p, ph) => full(p, ph, 'hengay', {
        song: '♪  Ordinary  ♪',
        duo: [{ zoom: 1.8, ox: 26, oy: 8 }, {}],
        story: { text: 'Chúng mình không có câu chuyện nào quá đặc biệt – chỉ là hai người bình thường, thương nhau theo cách bình thường nhất: cùng ăn sáng, cùng tưới cây, cùng ngồi ngắm đèn dây trong khu vườn nhỏ mỗi tối.\n\nVà chính những điều bình thường ấy đã khiến chúng mình muốn ở bên nhau thật lâu.' },
        events: { venue: 'Nhà hàng Vườn Xanh\n12 Lê Lợi, Đà Lạt', addr: '12 Lê Lợi, Đà Lạt' },
      }),
      // ảnh 9 (bìa – tệp roistudio_1704154404_…3271006684596169010); chú rể cắt từ ảnh đôi 5, cô dâu 13;
      // bỏ ảnh 1–3 (logo người đăng lại), 16, 18, 23 (chữ ROI HOUSE); 6 cho màn mở vòm
      photos: [9, 6, 7, 5, 13, 20, 11, 10, 14, 4, 8, 12, 15, 17, 19, 20, 22, 6, 7, 9, 10, 5, 11, 14, 4, 21, 19, 12, 6],
    },
  ];

  return { defs };
};
