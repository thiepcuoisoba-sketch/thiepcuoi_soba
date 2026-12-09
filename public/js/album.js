/* SOBA – Thiết kế album cưới (/thiet-ke-album, 09/12/2026)
 * Chọn ảnh trên máy (không tải lên máy chủ) → tự dàn trang theo thư viện bố cục của SOBA → chỉnh tay
 * (đổi bố cục, kéo thả đổi ảnh, kéo để căn khung, phóng to, chữ trang bìa / trang chữ) → lật xem → xuất JPG từng tờ.
 */
(function () {
  'use strict';
  var root = document.getElementById('alb-app');
  if (!root) return;

  // ===== Khổ album =====
  var SIZES = {
    '25x35': { name: 'Album 25×35', note: 'trang đứng · tờ mở 50×35 cm', pw: 25, ph: 35, spread: true },
    '30x30': { name: 'Album 30×30', note: 'trang vuông · tờ mở 60×30 cm', pw: 30, ph: 30, spread: true },
    '35x25': { name: 'Album 35×25', note: 'trang ngang · tờ mở 70×25 cm', pw: 35, ph: 25, spread: true },
    post: { name: 'Bài đăng 2:3', note: 'ảnh dọc mạng xã hội 1080×1620', pw: 2, ph: 3, spread: false },
  };
  // Màu giấy (09/12/2026 – học cách phối màu các mẫu album Canva: nền màu trầm sang / pastel, chữ kem hoặc nâu, điểm nhấn vàng đồng)
  // acc: màu nhấn (dòng nhỏ, dấu &, viền, hoa góc) · card: nền thẻ tên · cardInk: chữ trên thẻ
  var THEMES = {
    trang: { name: 'Trắng', paper: '#ffffff', ink: '#2f2b28', soft: '#8a8580', acc: '#b08d57', card: '#ffffff', cardInk: '#2f2b28' },
    nga: { name: 'Ngà', paper: '#f6f0e5', ink: '#4a3a2c', soft: '#8f7f6c', acc: '#a8834f', card: '#fffdf8', cardInk: '#4a3a2c' },
    be: { name: 'Be kem', paper: '#ece2cf', ink: '#5a4632', soft: '#8d7a62', acc: '#9c7849', card: '#fbf7ef', cardInk: '#5a4632' },
    hong: { name: 'Hồng phấn', paper: '#f7e7e4', ink: '#6b3f46', soft: '#a57d83', acc: '#c0707e', card: '#fffafa', cardInk: '#6b3f46' },
    xanhnhat: { name: 'Xanh xô thơm', paper: '#e3e9df', ink: '#3d4d3e', soft: '#76857a', acc: '#7c9170', card: '#fbfcf8', cardInk: '#3d4d3e' },
    reu: { name: 'Xanh rêu', paper: '#33493c', ink: '#f4ecdc', soft: '#c7c9b5', acc: '#d9c38f', card: '#f8f4ea', cardInk: '#33493c' },
    ruou: { name: 'Đỏ rượu', paper: '#6e2229', ink: '#f8ece0', soft: '#dcbcb2', acc: '#e7c88f', card: '#fcf5ee', cardInk: '#6e2229' },
    xam: { name: 'Xám khói', paper: '#e9e7e3', ink: '#2f2e2b', soft: '#7c7a75', acc: '#9a8a72', card: '#ffffff', cardInk: '#2f2e2b' },
  };
  // Trang trí trang: viền mảnh lồng trong lề / viền đôi / hoa hồng nét mảnh ở hai góc (tô theo màu nhấn)
  var ORNS = { none: 'Không', line: 'Viền mảnh', double: 'Viền đôi', flower: 'Hoa góc', both: 'Viền + hoa góc' };
  var FLOWER = '/img/deco/hong-net-hong.svg';

  // ===== Thư viện bố cục (toạ độ 0..1 trong vùng trong lề) =====
  // r: ô ảnh [x, y, w, h] · bleed: tràn mép (bỏ lề) · tb: vùng chữ · ov: chữ đè lên ảnh
  var g3 = 1 / 3;
  var LAYOUTS = [
    { id: 'full', n: 1, name: 'Tràn trang', bleed: true, r: [[0, 0, 1, 1]] },
    { id: 'frame', n: 1, name: 'Một ảnh + chữ', r: [[0, 0, 1, 0.78]], tb: [0, 0.82, 1, 0.18] },
    { id: 'center', n: 1, name: 'Một ảnh giữa', r: [[0.12, 0.12, 0.76, 0.76]] },
    { id: 'typo', n: 1, name: 'Trang chữ + ảnh', r: [[0.16, 0.38, 0.68, 0.56]], tb: [0, 0.02, 1, 0.32], tc: { stack: 1, fs: 0.78 } },
    { id: 'quote', n: 0, name: 'Chỉ có chữ', r: [], tb: [0.06, 0.25, 0.88, 0.5] },
    { id: 'two-v', n: 2, name: '2 ảnh dọc', r: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
    { id: 'two-h', n: 2, name: '2 ảnh ngang', r: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
    { id: 'two-s', n: 2, name: '2 ảnh so le', r: [[0, 0, 0.62, 0.62], [0.38, 0.38, 0.62, 0.62]], free: true },
    { id: 'three-a', n: 3, name: '1 lớn + 2 nhỏ dưới', r: [[0, 0, 1, 0.6], [0, 0.6, 0.5, 0.4], [0.5, 0.6, 0.5, 0.4]] },
    { id: 'three-b', n: 3, name: '1 lớn + 2 nhỏ phải', r: [[0, 0, 0.62, 1], [0.62, 0, 0.38, 0.5], [0.62, 0.5, 0.38, 0.5]] },
    { id: 'three-c', n: 3, name: '3 cột', r: [[0, 0, g3, 1], [g3, 0, g3, 1], [2 * g3, 0, g3, 1]] },
    { id: 'four', n: 4, name: 'Lưới 4', r: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
    { id: 'four-b', n: 4, name: '1 lớn + 3 nhỏ', r: [[0, 0, 1, 0.58], [0, 0.58, g3, 0.42], [g3, 0.58, g3, 0.42], [2 * g3, 0.58, g3, 0.42]] },
    { id: 'five', n: 5, name: '1 lớn + 4 nhỏ', r: [[0, 0, 0.6, 0.6], [0.6, 0, 0.4, 0.3], [0.6, 0.3, 0.4, 0.3], [0, 0.6, 0.3, 0.4], [0.3, 0.6, 0.7, 0.4]] },
    { id: 'six', n: 6, name: 'Lưới 6', r: [[0, 0, 0.5, g3], [0.5, 0, 0.5, g3], [0, g3, 0.5, g3], [0.5, g3, 0.5, g3], [0, 2 * g3, 0.5, g3], [0.5, 2 * g3, 0.5, g3]] },
  ];
  // Bố cục trải cả tờ mở (hai trang)
  var WIDE = [
    { id: 'pano', n: 1, name: 'Ảnh tràn hai trang', bleed: true, r: [[0, 0, 1, 1]] },
    { id: 'pano-t', n: 1, name: 'Ảnh tràn + chữ', bleed: true, r: [[0, 0, 1, 1]], tb: [0.55, 0.62, 0.4, 0.3], ov: true },
    { id: 'pano-3', n: 3, name: '1 lớn + 2 bên phải', r: [[0, 0, 0.66, 1], [0.66, 0, 0.34, 0.5], [0.66, 0.5, 0.34, 0.5]] },
    // học từ các mẫu slide/album Canva: ô bầu dục giữa tờ mở kẹp hai ảnh dọc, tiêu đề lớn phía trên
    { id: 'w-oval', n: 3, name: 'Ô bầu dục giữa + 2 ảnh', bleed: true, free: true, r: [[0, 0, 0.36, 1], [0.415, 0.25, 0.17, 0.47], [0.64, 0, 0.36, 1]], shp: ['', 'oval', ''], tb: [0.37, 0.74, 0.26, 0.23], tc: { fs: 0.58, noKick: 1 }, tb2: { b: [0.37, 0.04, 0.26, 0.19], kind: 'big', fs: 0.6 } },
    // ảnh tràn cả tờ mở + thẻ tên trắng bên trái
    { id: 'w-card', n: 1, name: 'Ảnh tràn + thẻ tên', bleed: true, r: [[0, 0, 1, 1]], tb: [0.06, 0.2, 0.25, 0.6], card: true, tc: { stack: 1, fs: 0.62 } },
  ];
  var COVERS = [
    { id: 'cover-full', n: 1, name: 'Bìa ảnh tràn', bleed: true, r: [[0, 0, 1, 1]], tb: [0.06, 0.7, 0.88, 0.24], ov: true },
    { id: 'cover-card', n: 1, name: 'Bìa ảnh tràn + thẻ tên', bleed: true, r: [[0, 0, 1, 1]], tb: [0.17, 0.3, 0.66, 0.4], card: true, tc: { stack: 1, fs: 0.8 } },
    { id: 'cover-frame', n: 1, name: 'Bìa ảnh khung', r: [[0.08, 0.06, 0.84, 0.66]], tb: [0, 0.75, 1, 0.22] },
    { id: 'cover-arch', n: 1, name: 'Bìa ảnh vòm', r: [[0.18, 0.08, 0.64, 0.62]], tb: [0, 0.74, 1, 0.22], arch: true },
  ];
  // Bố cục "thiết kế" (09/12/2026 – theo các trang album chủ dự án gửi tham khảo): ảnh chồng lớp, khung viền trắng,
  // ô vòm / viên thuốc, ô ảnh mờ làm nền chữ, tiêu đề lớn đè giữa ảnh. Dùng được cho trang, bìa và bài đăng.
  // shp: hình từng ô ('arch' | 'pill') · fr: ô có viền trắng + bóng · fd: ô phủ lớp giấy mờ (nền chữ)
  // tc: kiểu chữ { style: 'title' (chữ in hoa có chân) | mặc định chữ viết tay, fs: hệ số cỡ chữ, align: 'left' } · noShade: chữ đè ảnh không cần dải tối
  var DESIGN = [
    { id: 'd-nine', n: 9, name: 'Lưới 9 · tên ở ô giữa', r: [[0, 0, g3, g3], [g3, 0, g3, g3], [2 * g3, 0, g3, g3], [0, g3, g3, g3], [g3, g3, g3, g3], [2 * g3, g3, g3, g3], [0, 2 * g3, g3, g3], [g3, 2 * g3, g3, g3], [2 * g3, 2 * g3, g3, g3]], fd: { 4: 1 }, tb: [g3, g3, g3, g3], tc: { fs: 0.5 } },
    { id: 'd-quad', n: 4, name: '4 ảnh · tiêu đề giữa', bleed: true, r: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]], tb: [0.06, 0.34, 0.88, 0.32], ov: true, noShade: true, tc: { stack: 1, fs: 0.9 } },
    { id: 'd-col', n: 4, name: 'Ảnh nền + 3 khung phải', bleed: true, free: true, r: [[0, 0, 1, 1], [0.56, 0.05, 0.38, 0.28], [0.56, 0.36, 0.38, 0.28], [0.56, 0.67, 0.38, 0.28]], fr: { 1: 1, 2: 1, 3: 1 }, tb: [0.05, 0.6, 0.46, 0.34], ov: true, tc: { fs: 0.5, align: 'left' } },
    { id: 'd-strips', n: 4, name: 'Ảnh nền + 3 dải ảnh', bleed: true, free: true, r: [[0, 0, 1, 1], [0.1, 0.07, 0.8, 0.14], [0.1, 0.23, 0.8, 0.21], [0.1, 0.46, 0.8, 0.14]], fr: { 1: 1, 2: 1, 3: 1 }, tb: [0.06, 0.64, 0.88, 0.24], ov: true, tc: { fs: 0.85 } },
    { id: 'd-tri', n: 3, name: '3 dải dọc + tiêu đề', bleed: true, free: true, r: [[0.04, 0.2, 0.27, 0.68], [0.345, 0, 0.31, 1], [0.69, 0.08, 0.27, 0.68]], tb: [0.03, 0.04, 0.3, 0.13], tc: { style: 'title', fs: 0.38 } },
    { id: 'd-hero', n: 4, name: '1 ảnh lớn + tên + 3 ảnh', bleed: true, free: true, r: [[0, 0, 1, 0.56], [0.04, 0.775, 0.293, 0.2], [0.353, 0.775, 0.293, 0.2], [0.667, 0.775, 0.293, 0.2]], tb: [0.04, 0.57, 0.92, 0.2], tc: { fs: 0.72 } },
    // thẻ tên trên nền màu + ảnh lớn (thẻ đè mép ảnh)
    { id: 'd-card', n: 1, name: 'Thẻ tên + ảnh lớn', r: [[0, 0.22, 1, 0.78]], tb: [0.06, 0.03, 0.56, 0.36], card: true, tc: { stack: 1, fs: 0.6 } },
    // kiểu tạp chí: tên căn trái, 3 ảnh so le, lời nhắn căn phải
    { id: 'd-edit', n: 3, name: 'Tạp chí: tên + 3 ảnh + lời', r: [[0.52, 0, 0.48, 0.54], [0, 0.34, 0.48, 0.38], [0, 0.75, 0.48, 0.25]], tb: [0, 0, 0.48, 0.32], tc: { stack: 1, fs: 0.6, align: 'left' }, tb2: { b: [0.55, 0.58, 0.45, 0.4], kind: 'q', align: 'right', fs: 0.62 } },
    // tối giản: tên phía trên, một ảnh, ngày lớn + khẩu hiệu phía dưới
    { id: 'd-frame', n: 1, name: 'Tối giản: tên trên, ngày dưới', r: [[0.06, 0.2, 0.88, 0.57]], tb: [0, 0.01, 1, 0.18], tc: { fs: 0.72, noDate: 1 }, tb2: { b: [0, 0.8, 1, 0.19], kind: 'motto' } },
    { id: 'd-pills', n: 3, name: '3 ô vòm · tên ở trên', bleed: true, free: true, r: [[0.05, 0.25, 0.28, 0.62], [0.36, 0.19, 0.28, 0.7], [0.67, 0.25, 0.28, 0.62]], shp: ['arch', 'pill', 'arch'], tb: [0.02, 0.04, 0.96, 0.13], tc: { style: 'title', fs: 0.5 } },
  ];
  // thứ tự bố cục thiết kế khi tự dàn trang (đẹp nhất trước)
  var AUTO_D = ['d-card', 'd-nine', 'd-edit', 'd-col', 'd-frame', 'd-pills', 'd-hero', 'd-strips', 'd-quad', 'd-tri'];
  var LMAP = {};
  LAYOUTS.concat(WIDE, COVERS, DESIGN).forEach(function (l) { LMAP[l.id] = l; });
  var isDesign = function (L) { return DESIGN.indexOf(L) >= 0; };
  /** Hình của ô thứ i: 'arch' | 'pill' | '' */
  var shapeOf = function (L, i) { return (L.shp && L.shp[i]) || (L.arch ? 'arch' : ''); };

  // ===== Kiểu chữ (09/12/2026 – thứ bậc chữ như các mẫu album đẹp) =====
  // k: dòng nhỏ in hoa giãn chữ · n: tên viết tay · nt: tên in hoa có chân · amp: dấu & nghiêng · d: ngày giãn chữ
  // dl: ngày lớn · m: khẩu hiệu nhỏ · s: dòng phụ nghiêng · q: câu trích · big: tiêu đề lớn
  // z: cỡ chữ theo bề ngang một trang · lh: giãn dòng · full: cỡ chữ nhân đủ hệ số fs của bố cục
  var CG = '"Cormorant Garamond", serif', GV = '"Great Vibes", cursive';
  var STY = {
    k: { z: 0.026, lh: 1.9, f: '600', fam: CG, up: 1, ls: 0.32, acc: 1 },
    n: { z: 0.1, lh: 1.18, f: '400', fam: GV, full: 1 },
    nt: { z: 0.09, lh: 1.15, f: '500', fam: CG, up: 1, ls: 0.07, full: 1 },
    amp: { z: 0.055, lh: 1.05, f: 'italic 400', fam: CG, acc: 1, full: 1 },
    d: { z: 0.03, lh: 1.8, f: '500', fam: CG, up: 1, ls: 0.27 },
    dl: { z: 0.06, lh: 1.45, f: '500', fam: CG, up: 1, ls: 0.16 },
    m: { z: 0.028, lh: 1.7, f: '500', fam: CG, up: 1, ls: 0.3, acc: 1 },
    s: { z: 0.032, lh: 1.45, f: 'italic 500', fam: CG },
    q: { z: 0.045, lh: 1.38, f: 'italic 500', fam: CG },
    big: { z: 0.085, lh: 1.08, f: '500', fam: CG, up: 1, ls: 0.05, acc: 1, full: 1 },
  };
  /** Các vùng chữ của bố cục: vùng chính (tb) + vùng phụ (tb2: câu trích / ngày + khẩu hiệu / tiêu đề lớn) */
  function textBoxes(L) {
    var out = [];
    var tc = L.tc || {};
    if (L.tb) out.push({ b: L.tb, main: 1, card: L.card, ov: L.ov, fs: tc.fs || 1, align: tc.align || (L.id === 'pano-t' ? 'right' : ''), kind: L.id === 'quote' || L.id === 'pano-t' ? 'q' : 'main' });
    if (L.tb2) out.push({ b: L.tb2.b, kind: L.tb2.kind, align: L.tb2.align || '', fs: L.tb2.fs || 1, ov: L.tb2.ov });
    return out;
  }
  /** Các dòng chữ của một vùng: [[kiểu, nội dung], …] */
  function textRows(L, box, t) {
    t = t || {};
    var tc = L.tc || {};
    var R = [];
    if (box.kind === 'q') { R.push(['q', (box.main ? t.t1 : t.q) || S.quote]); return R; }
    if (box.kind === 'motto') { if (t.t2) R.push(['dl', t.t2]); R.push(['m', t.m == null ? 'Love · Devotion · Forever' : t.m]); return R; }
    if (box.kind === 'big') { R.push(['big', t.k || 'Save the date']); return R; }
    if (t.k && !tc.noKick) R.push(['k', t.k]);
    var nm = String(t.t1 || '');
    var nk = tc.style === 'title' ? 'nt' : 'n';
    var parts = nm.split(/\s*&\s*/);
    if (tc.stack && parts.length === 2 && parts[0] && parts[1]) { R.push([nk, parts[0]]); R.push(['amp', '&']); R.push([nk, parts[1]]); }
    else if (nm) R.push([nk, nm]);
    if (t.t2 && !tc.noDate) R.push(['d', t.t2]);
    if (t.t3) R.push(['s', t.t3]);
    return R;
  }
  var zOf = function (st, fs) { return st.z * (st.full ? fs : Math.max(0.75, fs)); };
  var colors = function (box, th) {
    return { ink: box.ov ? '#ffffff' : box.card ? th.cardInk : th.ink, acc: box.ov ? '#f3e3bf' : box.card && th.card !== th.paper ? accOn(th) : th.acc };
  };
  // màu nhấn trên thẻ sáng đặt giữa nền tối (xanh rêu / đỏ rượu): dùng màu giấy làm nhấn cho đủ tương phản
  var accOn = function (th) { return isDark(th.paper) ? th.paper : th.acc; };
  function isDark(hex) { var n = parseInt(hex.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 110; }

  // ===== Trạng thái =====
  var S = {
    size: '25x35', theme: 'trang', margin: 0.05, gap: 0.012, sheets: 10,
    names: 'Minh Anh & Thu Hà', date: '20 . 12 . 2026', kicker: 'Happy Wedding', orn: 'line', quote: 'Có những ngày bình thường bỗng hoá đặc biệt, chỉ vì có nhau.',
    photos: [], book: [], cur: 0, sel: null,
  };
  var uid = 0;

  // ===== Ảnh: thu nhỏ để hiển thị, giữ tệp gốc để xuất bản in =====
  function addFiles(files) {
    var list = Array.prototype.filter.call(files, function (f) { return /^image\/(jpeg|png|webp)$/.test(f.type); }).slice(0, 80 - S.photos.length);
    if (!list.length) return Promise.resolve();
    busy('Đang đọc ' + list.length + ' ảnh…');
    list.sort(function (a, b) { return a.lastModified - b.lastModified || a.name.localeCompare(b.name); });
    return Promise.all(list.map(function (f) {
      return createImageBitmap(f).then(function (bmp) {
        var k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
        var c = document.createElement('canvas');
        c.width = Math.round(bmp.width * k);
        c.height = Math.round(bmp.height * k);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        var w = bmp.width, h = bmp.height;
        bmp.close && bmp.close();
        return new Promise(function (res) {
          c.toBlob(function (b) { res({ id: 'p' + ++uid, name: f.name, file: f, url: URL.createObjectURL(b), w: w, h: h }); }, 'image/jpeg', 0.86);
        });
      }).catch(function () { return null; });
    })).then(function (ps) {
      ps.forEach(function (p) { if (p) S.photos.push(p); });
      busy('');
    });
  }
  function addSamples() {
    var urls = [];
    for (var i = 1; i <= 23; i++) urls.push('/img/mau/a70/' + String(i).padStart(2, '0') + '.jpg');
    for (var j = 1; j <= 13; j++) urls.push('/img/mau/a67/' + String(j).padStart(2, '0') + '.jpg');
    busy('Đang tải ảnh mẫu…');
    return Promise.all(urls.map(function (u) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { res({ id: 'p' + ++uid, name: u.split('/').slice(-2).join('-'), file: null, src: u, url: u, w: im.naturalWidth, h: im.naturalHeight }); };
        im.onerror = function () { res(null); };
        im.src = u;
      });
    })).then(function (ps) {
      ps.forEach(function (p) { if (p) S.photos.push(p); });
      busy('');
    });
  }
  var P = function (id) { return S.photos.find(function (p) { return p.id === id; }); };
  var asp = function (p) { return p ? p.w / p.h : 1; };

  // ===== Tự dàn trang =====
  function sz() { return SIZES[S.size]; }
  function pageAsp() { return sz().pw / sz().ph; }
  /** Khớp ảnh vào ô: ô ngang nhận ảnh ngang, ô dọc nhận ảnh dọc (xếp theo tỉ lệ) */
  function fit(layout, photos, areaAsp) {
    var slots = layout.r.map(function (r, i) { return { i: i, a: (r[2] / r[3]) * areaAsp }; });
    var ps = photos.slice().sort(function (a, b) { return asp(a) - asp(b); });
    slots.sort(function (a, b) { return a.a - b.a; });
    var out = layout.r.map(function () { return { pid: null, z: 1, ox: 50, oy: 50 }; });
    slots.forEach(function (s, k) { if (ps[k]) out[s.i].pid = ps[k].id; });
    return out;
  }
  function score(layout, photos, areaAsp) {
    var slots = layout.r.map(function (r) { return Math.log((r[2] / r[3]) * areaAsp); }).sort(function (a, b) { return a - b; });
    var ps = photos.map(function (p) { return Math.log(asp(p)); }).sort(function (a, b) { return a - b; });
    var s = 0;
    slots.forEach(function (v, i) { s += Math.abs(v - (ps[i] || 0)); });
    return s;
  }
  var seed = 1;
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function pickLayout(n, photos, areaAsp, avoid) {
    var cands = LAYOUTS.filter(function (l) { return l.n === n && l.id !== 'typo' && l.id !== 'frame'; });
    if (!cands.length) cands = LAYOUTS.filter(function (l) { return l.n === Math.min(6, n); });
    cands.sort(function (a, b) { return score(a, photos, areaAsp) + rand() * 0.6 + (a.id === avoid ? 0.5 : 0) - (score(b, photos, areaAsp) + rand() * 0.6 + (b.id === avoid ? 0.5 : 0)); });
    return cands[0];
  }
  function mkPage(layout, photos, areaAsp, text) {
    return { layout: layout.id, slots: fit(layout, photos, areaAsp), text: text || null };
  }
  function autoDesign() {
    seed = 7 + S.photos.length;
    var A = pageAsp();
    var pool = S.photos.slice();
    var book = [];
    if (!pool.length) { S.book = []; return; }
    // Bìa: ảnh đầu tiên có tỉ lệ gần trang nhất
    pool.sort(function () { return 0; });
    var ci = 0, best = 9;
    pool.slice(0, 6).forEach(function (p, i) { var d = Math.abs(Math.log(asp(p) / A)); if (d < best) { best = d; ci = i; } });
    var cover = pool.splice(ci, 1)[0];
    book.push({ kind: 'cover', pages: [{ layout: 'cover-card', slots: [{ pid: cover.id, z: 1, ox: 50, oy: 40 }], text: { k: S.kicker, t1: S.names, t2: S.date } }] });
    if (!sz().spread) {
      // Bài đăng: mỗi tờ một trang
      var n = Math.max(1, S.sheets);
      for (var s = 0; s < n && pool.length; s++) {
        var k = Math.max(1, Math.min(4, Math.round(pool.length / (n - s))));
        // trang lẻ: bố cục thiết kế (đủ ảnh)
        var Dp = LMAP[AUTO_D[(s >> 1) % AUTO_D.length]];
        if (s % 2 === 1 && pool.length >= Dp.n) {
          var dph = pool.splice(0, Dp.n);
          book.push({ kind: 'page', pages: [mkPage(Dp, dph, A, { k: S.kicker, t1: S.names, t2: S.date })] });
          continue;
        }
        var ph = pool.splice(0, k);
        book.push({ kind: 'page', pages: [mkPage(pickLayout(ph.length, ph, A), ph, A)] });
      }
      S.book = book;
      return;
    }
    var N = Math.max(1, S.sheets);
    var lastL = '', dk = 0;
    for (var i = 0; i < N && pool.length; i++) {
      var left = N - i;
      var avg = pool.length / left;
      // tờ mở ô bầu dục giữa (cứ 4 tờ một lần)
      if (i % 4 === 3 && left > 1 && pool.length >= 3) {
        var ov3 = pool.splice(0, 3);
        book.push({ kind: 'spread', wide: { layout: 'w-oval', slots: fit(LMAP['w-oval'], ov3, A * 2), text: { k: 'Save the date', t1: S.names, t2: S.date } }, pages: [] });
        continue;
      }
      // cứ 2 tờ có một trang bố cục thiết kế (lần lượt trái / phải), trang kia bố cục thường
      if (i % 2 === 1 && i < N - 1) {
        var D = LMAP[AUTO_D[dk % AUTO_D.length]];
        var other = Math.max(1, Math.min(4, Math.round(avg) - D.n));
        if (pool.length >= D.n + other) {
          var dpage = mkPage(D, pool.splice(0, D.n), A, { k: S.kicker, t1: S.names, t2: S.date, t3: D.id === 'd-col' ? S.quote : '' });
          var op = pool.splice(0, other);
          var opage = mkPage(pickLayout(op.length, op, A, lastL), op, A);
          book.push({ kind: 'spread', pages: dk % 2 ? [dpage, opage] : [opage, dpage] });
          dk++;
          continue;
        }
      }
      // tờ mở đầu: trang chữ + ảnh bên trái, ảnh tràn bên phải
      if (i === 0 && pool.length >= 2) {
        var a = pool.splice(0, 1), b = pool.splice(0, 1);
        book.push({ kind: 'spread', pages: [mkPage(LMAP.typo, a, A, { k: S.kicker, t1: S.names, t2: S.date, t3: '' }), mkPage(LMAP.full, b, A)] });
        continue;
      }
      // ảnh ngang → tràn hai trang (tối đa mỗi 3 tờ một lần)
      var land = pool.findIndex(function (p) { return asp(p) > 1.25; });
      if (land >= 0 && land < 4 && i % 3 === 2 && avg <= 4.5) {
        var lp = pool.splice(land, 1);
        var wl = ['pano', 'pano-t', 'w-card'][i % 3];
        book.push({ kind: 'spread', wide: { layout: wl, slots: [{ pid: lp[0].id, z: 1, ox: 50, oy: 45 }], text: wl === 'w-card' ? { k: S.kicker, t1: S.names, t2: S.date } : { t1: S.quote } }, pages: [] });
        continue;
      }
      var k2 = Math.max(1, Math.min(12, Math.round(avg)));
      if (i === N - 1) k2 = Math.min(12, pool.length);
      // chia trái/phải xen kẽ cho đa dạng
      var kl = k2 === 1 ? 0 : [Math.ceil(k2 / 2), Math.floor(k2 / 2), Math.max(1, k2 - 3)][i % 3];
      kl = Math.min(6, Math.max(k2 > 6 ? k2 - 6 : 0, kl));
      var kr = Math.min(6, k2 - kl);
      var lph = pool.splice(0, kl), rph = pool.splice(0, kr);
      var lpage = lph.length ? mkPage(pickLayout(lph.length, lph, A, lastL), lph, A) : mkPage(LMAP.quote, [], A, { t1: S.quote });
      var rl = pickLayout(rph.length || 1, rph, A, lpage.layout);
      lastL = rl.id;
      book.push({ kind: 'spread', pages: [lpage, rph.length ? mkPage(rl, rph, A) : mkPage(LMAP.quote, [], A, { t1: S.quote })] });
    }
    // Ảnh còn dư (ít tờ quá): dồn vào tờ cuối dạng lưới
    while (pool.length) {
      var r1 = pool.splice(0, 6), r2 = pool.splice(0, 6);
      book.push({ kind: 'spread', pages: [mkPage(pickLayout(r1.length, r1, A), r1, A), r2.length ? mkPage(pickLayout(r2.length, r2, A), r2, A) : mkPage(LMAP.quote, [], A, { t1: S.quote })] });
    }
    S.book = book;
    S.cur = 0;
    S.sel = null;
  }

  // ===== Hình học =====
  /** Ô ảnh (tỉ lệ 0..1 của vùng vẽ) có tính lề và khoảng cách giữa ảnh */
  function rects(layout, areaW, areaH) {
    var m = layout.bleed ? 0 : S.margin;
    var g = S.gap;
    var mx = m, my = m * (areaW / areaH);
    var gx = g / 2, gy = (g / 2) * (areaW / areaH);
    if (layout.free) gx = gy = 0;
    var many = layout.r.length > 1;
    return layout.r.map(function (r) {
      var x = mx + r[0] * (1 - 2 * mx), y = my + r[1] * (1 - 2 * my), w = r[2] * (1 - 2 * mx), h = r[3] * (1 - 2 * my);
      if (many) {
        if (r[0] > 0.001) { x += gx; w -= gx; }
        if (r[0] + r[2] < 0.999) w -= gx;
        if (r[1] > 0.001) { y += gy; h -= gy; }
        if (r[1] + r[3] < 0.999) h -= gy;
      }
      return [x, y, w, h];
    });
  }
  function tbox(layout, areaW, areaH) { return layout.tb ? tboxOf(layout, layout.tb, areaW, areaH) : null; }
  function tboxOf(layout, t, areaW, areaH) {
    var m = layout.bleed ? 0 : S.margin, my = m * (areaW / areaH);
    return [m + t[0] * (1 - 2 * m), my + t[1] * (1 - 2 * my), t[2] * (1 - 2 * m), t[3] * (1 - 2 * my)];
  }
  /** Ảnh phủ kín ô: trả về [dx, dy, dw, dh] theo đơn vị của ô (sw, sh) */
  function cover(iw, ih, sw, sh, z, ox, oy) {
    var k = Math.max(sw / iw, sh / ih) * (z || 1);
    var dw = iw * k, dh = ih * k;
    return [(sw - dw) * (ox / 100), (sh - dh) * (oy / 100), dw, dh];
  }

  // ===== Vẽ DOM =====
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'text') el.textContent = attrs[k];
      else if (k === 'class') el.className = attrs[k];
      else if (k === 'style') el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(c); });
    return el;
  }
  function textEl(layout, box, text, th) {
    var col = colors(box, th);
    var el = h('div', { class: 'alb-text' + (box.ov ? ' on-img' : '') + (box.card ? ' alb-card' : '') + (box.align ? ' ' + box.align : ''), style: 'color:' + col.ink + (box.card ? ';background:' + th.card : '') });
    textRows(layout, box, text).forEach(function (r) {
      var st = STY[r[0]];
      el.appendChild(h('div', { class: 'alb-r', text: r[1], style: 'font:' + st.f + ' calc(var(--pw) * ' + zOf(st, box.fs).toFixed(4) + ')/' + st.lh + ' ' + st.fam + (st.up ? ';text-transform:uppercase' : '') + (st.ls ? ';letter-spacing:' + st.ls + 'em' : '') + (st.acc ? ';color:' + col.acc : '') }));
    });
    return el;
  }
  /** Vẽ một vùng (trang hoặc cả tờ mở) */
  function area(layout, data, aw, ah, ctx) {
    var th = THEMES[S.theme];
    var box = h('div', { class: 'alb-area' });
    var rs = rects(layout, aw, ah);
    rs.forEach(function (r, i) {
      var s = data.slots[i] || { pid: null, z: 1, ox: 50, oy: 50 };
      var p = s.pid && P(s.pid);
      var shp = shapeOf(layout, i);
      var cell = h('div', {
        class: 'alb-slot' + (p ? '' : ' empty') + (shp ? ' ' + shp : '') + (layout.fr && layout.fr[i] ? ' framed' : '') + (ctx.isSel && ctx.isSel(i) ? ' sel' : ''),
        style: 'left:' + r[0] * 100 + '%;top:' + r[1] * 100 + '%;width:' + r[2] * 100 + '%;height:' + r[3] * 100 + '%',
      });
      if (p) {
        var sw = r[2] * aw, sh = r[3] * ah;
        var c = cover(p.w, p.h, sw, sh, s.z, s.ox, s.oy);
        cell.appendChild(h('img', { src: p.url, alt: '', draggable: 'false', style: 'left:' + (c[0] / sw) * 100 + '%;top:' + (c[1] / sh) * 100 + '%;width:' + (c[2] / sw) * 100 + '%;height:' + (c[3] / sh) * 100 + '%' }));
      } else if (ctx.interactive) {
        cell.appendChild(h('span', { text: '+' }));
      }
      if (layout.fd && layout.fd[i]) cell.appendChild(h('i', { class: 'alb-veil' }));
      if (ctx.interactive) ctx.bind(cell, i);
      box.appendChild(cell);
    });
    textBoxes(layout).forEach(function (bx) {
      var tb = tboxOf(layout, bx.b, aw, ah);
      if (bx.main && layout.ov && !layout.noShade) box.appendChild(h('div', { class: 'alb-shade', style: 'top:' + (tb[1] - 0.12) * 100 + '%' }));
      var te = textEl(layout, bx, data.text, th);
      te.style.left = tb[0] * 100 + '%';
      te.style.top = tb[1] * 100 + '%';
      te.style.width = tb[2] * 100 + '%';
      te.style.height = tb[3] * 100 + '%';
      box.appendChild(te);
    });
    return box;
  }
  /** Các trang được trang trí: trang không tràn ảnh. Trả về [{ x, w }] theo tỉ lệ bề ngang tờ */
  function ornPages(sh) {
    if (S.orn === 'none') return [];
    var two = sh.kind === 'spread';
    if (two && sh.wide) return LMAP[sh.wide.layout].bleed ? [] : [{ x: 0, w: 0.5 }, { x: 0.5, w: 0.5 }];
    var out = [];
    sh.pages.forEach(function (pg, pi) { if (!LMAP[pg.layout].bleed) out.push(two ? { x: pi * 0.5, w: 0.5 } : { x: 0, w: 1 }); });
    return out;
  }
  /** Vẽ một tờ. opts.interactive: gắn sự kiện chọn / kéo thả */
  function sheetEl(si, opts) {
    opts = opts || {};
    var sh = S.book[si];
    var s = sz();
    var th = THEMES[S.theme];
    var two = sh.kind === 'spread';
    var el = h('div', { class: 'alb-sheet' + (two ? ' spread' : ' single'), style: 'aspect-ratio:' + (two ? 2 * s.pw : s.pw) + '/' + s.ph + ';background:' + th.paper + ';--paper:' + th.paper + ';--acc:' + th.acc + ';--ink:' + th.ink + ';--soft:' + th.soft });
    var mk = function (pi) {
      return {
        interactive: opts.interactive,
        isSel: function (i) { return S.sel && S.sel.s === si && S.sel.p === pi && S.sel.i === i; },
        bind: function (cell, i) { bindSlot(cell, si, pi, i); },
      };
    };
    // trang trí (nằm dưới ảnh: hoa góc ló ra ở lề, viền mảnh chạy trong lề)
    var fl = S.orn === 'flower' || S.orn === 'both';
    ornPages(sh).forEach(function (o) { el.appendChild(h('i', { class: 'alb-orn ' + S.orn, style: 'left:' + o.x * 100 + '%;width:' + o.w * 100 + '%' }, fl ? [h('i', { class: 'fl bl' }), h('i', { class: 'fl tr' })] : null)); });
    if (two && sh.wide) {
      var a = area(LMAP[sh.wide.layout], sh.wide, 2 * s.pw, s.ph, mk('w'));
      a.classList.add('wide');
      el.appendChild(a);
      el.appendChild(h('i', { class: 'alb-gutter' }));
      return el;
    }
    sh.pages.forEach(function (pg, pi) {
      var a = area(LMAP[pg.layout], pg, s.pw, s.ph, mk(pi));
      a.classList.add(two ? (pi ? 'right' : 'left') : 'one');
      if (opts.interactive) {
        a.addEventListener('click', function (e) { if (e.target === a || e.target.closest('.alb-text')) { S.sel = { s: si, p: pi, i: -1 }; draw(); } });
        if (S.sel && S.sel.s === si && S.sel.p === pi) a.classList.add('cur');
      }
      el.appendChild(a);
    });
    if (two) el.appendChild(h('i', { class: 'alb-gutter' }));
    return el;
  }

  // ===== Chọn, kéo thả, căn khung =====
  function slotData(si, pi, i) {
    var sh = S.book[si];
    var d = pi === 'w' ? sh.wide : sh.pages[pi];
    return d && d.slots[i];
  }
  function pageData(si, pi) { var sh = S.book[si]; return pi === 'w' ? sh.wide : sh.pages[pi]; }
  var drag = null;
  function bindSlot(cell, si, pi, i) {
    cell.addEventListener('click', function (e) {
      e.stopPropagation();
      if (drag && drag.moved) return;
      S.sel = { s: si, p: pi, i: i };
      draw();
    });
    // Kéo ảnh trong ô đang chọn = căn khung; kéo ô chưa chọn sang ô khác = đổi chỗ
    cell.addEventListener('pointerdown', function (e) {
      var d = slotData(si, pi, i);
      if (!d || !d.pid) return;
      var selected = S.sel && S.sel.s === si && S.sel.p === pi && S.sel.i === i;
      var r = cell.getBoundingClientRect();
      drag = { si: si, pi: pi, i: i, x: e.clientX, y: e.clientY, ox: d.ox, oy: d.oy, pan: selected, w: r.width, h: r.height, moved: false, cell: cell };
      cell.setPointerCapture(e.pointerId);
    });
    cell.addEventListener('pointermove', function (e) {
      if (!drag || drag.cell !== cell) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (!drag.moved) return;
      if (drag.pan) {
        var d = slotData(si, pi, i);
        var p = P(d.pid);
        var c = cover(p.w, p.h, drag.w, drag.h, d.z, 50, 50);
        var ex = drag.w - c[2], ey = drag.h - c[3];
        if (ex < -1) d.ox = Math.max(0, Math.min(100, drag.ox + (dx / ex) * 100));
        if (ey < -1) d.oy = Math.max(0, Math.min(100, drag.oy + (dy / ey) * 100));
        var img = cell.querySelector('img');
        var c2 = cover(p.w, p.h, drag.w, drag.h, d.z, d.ox, d.oy);
        img.style.left = (c2[0] / drag.w) * 100 + '%';
        img.style.top = (c2[1] / drag.h) * 100 + '%';
      } else {
        cell.classList.add('lifting');
        ghost(e.clientX, e.clientY, cell.querySelector('img'));
      }
    });
    cell.addEventListener('pointerup', function (e) {
      if (!drag || drag.cell !== cell) return;
      var dd = drag;
      ghost();
      cell.classList.remove('lifting');
      if (dd.moved && !dd.pan) {
        var tgt = document.elementFromPoint(e.clientX, e.clientY);
        var other = tgt && tgt.closest('[data-slot]');
        if (other) {
          var k = other.dataset.slot.split(':');
          swap({ si: si, pi: pi, i: i }, { si: +k[0], pi: k[1] === 'w' ? 'w' : +k[1], i: +k[2] });
        }
      }
      setTimeout(function () { drag = null; }, 0);
      if (dd.moved) draw();
    });
    cell.dataset.slot = si + ':' + pi + ':' + i;
    // Thả ảnh từ khay vào ô
    cell.addEventListener('dragover', function (e) { e.preventDefault(); cell.classList.add('over'); });
    cell.addEventListener('dragleave', function () { cell.classList.remove('over'); });
    cell.addEventListener('drop', function (e) {
      e.preventDefault();
      var id = e.dataTransfer.getData('text/plain');
      if (!P(id)) return;
      place(id, { si: si, pi: pi, i: i });
    });
  }
  var ghostEl = null;
  function ghost(x, y, img) {
    if (!img) { if (ghostEl) ghostEl.remove(); ghostEl = null; return; }
    if (!ghostEl) { ghostEl = h('div', { class: 'alb-ghost' }, [h('img', { src: img.src, alt: '' })]); document.body.appendChild(ghostEl); }
    ghostEl.style.left = x + 'px';
    ghostEl.style.top = y + 'px';
  }
  function swap(a, b) {
    var A = slotData(a.si, a.pi, a.i), B = slotData(b.si, b.pi, b.i);
    if (!A || !B || A === B) return;
    var t = A.pid; A.pid = B.pid; B.pid = t;
    A.ox = A.oy = B.ox = B.oy = 50; A.z = B.z = 1;
    S.sel = { s: b.si, p: b.pi, i: b.i };
    S.cur = b.si;
    draw();
  }
  function place(id, t) {
    var d = slotData(t.si, t.pi, t.i);
    if (!d) return;
    d.pid = id; d.z = 1; d.ox = d.oy = 50;
    S.sel = { s: t.si, p: t.pi, i: t.i };
    draw();
  }
  function used() {
    var u = {};
    S.book.forEach(function (sh) {
      (sh.wide ? [sh.wide] : sh.pages).forEach(function (pg) { pg.slots.forEach(function (s) { if (s.pid) u[s.pid] = (u[s.pid] || 0) + 1; }); });
    });
    return u;
  }
  function setLayout(id) {
    if (!S.sel) return;
    var si = S.sel.s, sh = S.book[si];
    var L = LMAP[id];
    var A = pageAsp();
    var isWide = WIDE.indexOf(L) >= 0;
    var isCover = COVERS.indexOf(L) >= 0 || (sh.kind === 'cover' && isDesign(L));
    // gom ảnh đang có của vùng chọn
    var cur = S.sel.p === 'w' ? [sh.wide] : sh.kind === 'spread' && isWide ? sh.pages : [sh.pages[S.sel.p]];
    var ids = [];
    cur.forEach(function (pg) { if (pg) pg.slots.forEach(function (s) { if (s.pid) ids.push(s.pid); }); });
    var text = (cur[0] && cur[0].text) || (L.tb ? (id === 'quote' || id === 'pano-t' ? { t1: S.quote } : { k: S.kicker, t1: S.names, t2: S.date }) : null);
    var ph = ids.map(P).filter(Boolean);
    if (isWide) {
      sh.wide = { layout: id, slots: fit(L, ph, A * 2), text: text };
      S.sel = { s: si, p: 'w', i: -1 };
    } else if (S.sel.p === 'w') {
      // bỏ ảnh tràn hai trang → hai trang riêng
      var half = Math.ceil(ph.length / 2);
      sh.pages = [mkPage(L, ph.slice(0, half), A, text), mkPage(L, ph.slice(half), A)];
      delete sh.wide;
      S.sel = { s: si, p: 0, i: -1 };
    } else {
      sh.pages[S.sel.p] = { layout: id, slots: fit(L, ph, A), text: L.tb ? text || { k: S.kicker, t1: S.names, t2: S.date } : null };
      if (isCover) sh.pages[S.sel.p].text = sh.pages[S.sel.p].text || { k: S.kicker, t1: S.names, t2: S.date };
    }
    draw();
  }

  // ===== Giao diện =====
  var $ = function (s) { return root.querySelector(s); };
  var stageEl = $('#alb-stage'), stripEl = $('#alb-strip'), trayEl = $('#alb-tray'), panelEl = $('#alb-panel');
  function busy(t) { var b = $('#alb-busy'); b.textContent = t; b.hidden = !t; }
  function draw() {
    root.classList.toggle('has-book', S.book.length > 0);
    root.style.setProperty('--sa', String((2 * sz().pw) / sz().ph));
    $('#alb-count').textContent = S.photos.length ? S.photos.length + ' ảnh · ' + S.book.length + ' tờ (gồm bìa)' : '';
    // khay ảnh
    var u = used();
    trayEl.innerHTML = '';
    S.photos.forEach(function (p) {
      var it = h('button', { type: 'button', class: 'alb-thumb' + (u[p.id] ? ' used' : ''), draggable: 'true', title: p.name + (u[p.id] ? ' · đã dùng' : '') }, [h('img', { src: p.url, alt: '' }), u[p.id] ? h('b', { text: '✓' }) : null]);
      it.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'copy'; });
      it.addEventListener('click', function () { if (S.sel && S.sel.i >= 0) place(p.id, { si: S.sel.s, pi: S.sel.p, i: S.sel.i }); else say('Chọn một ô ảnh trên trang trước, rồi bấm ảnh để đặt vào'); });
      trayEl.appendChild(it);
    });
    if (!S.book.length) { stageEl.innerHTML = ''; stripEl.innerHTML = ''; panel(); return; }
    S.cur = Math.max(0, Math.min(S.cur, S.book.length - 1));
    stageEl.innerHTML = '';
    var big = sheetEl(S.cur, { interactive: true });
    stageEl.appendChild(big);
    stageEl.appendChild(h('div', { class: 'alb-stage-cap', text: S.cur === 0 ? 'Bìa album' : (sz().spread ? 'Tờ ' + S.cur + ' / ' + (S.book.length - 1) : 'Trang ' + S.cur) }));
    // dải tờ
    stripEl.innerHTML = '';
    S.book.forEach(function (sh, i) {
      var b = h('button', { type: 'button', class: 'alb-mini' + (i === S.cur ? ' on' : ''), 'aria-label': i ? 'Tờ ' + i : 'Bìa' }, [sheetEl(i), h('small', { text: i ? String(i) : 'Bìa' })]);
      b.addEventListener('click', function () { S.cur = i; S.sel = null; draw(); });
      stripEl.appendChild(b);
    });
    panel();
  }
  function say(t) {
    var el = $('#alb-toast');
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(say.t);
    say.t = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  /** Bảng bên phải: bố cục của vùng đang chọn, chữ, phóng to ảnh */
  function panel() {
    var box = $('#alb-sel');
    box.innerHTML = '';
    if (!S.book.length) return;
    var sel = S.sel;
    if (!sel || sel.s !== S.cur) {
      box.appendChild(h('p', { class: 'alb-hint', text: 'Bấm vào một trang để đổi bố cục, bấm vào ảnh để căn khung / phóng to. Kéo ảnh từ khay bên trái thả vào ô, hoặc kéo ô này sang ô khác để đổi chỗ.' }));
      return;
    }
    var sh = S.book[sel.s];
    var pd = pageData(sel.s, sel.p);
    var isCoverSheet = sh.kind === 'cover';
    var lib = isCoverSheet ? COVERS.concat(DESIGN) : sh.kind === 'spread' ? LAYOUTS.concat(DESIGN, WIDE) : LAYOUTS.concat(DESIGN);
    box.appendChild(h('h4', { text: isCoverSheet ? 'Bố cục bìa' : sel.p === 'w' ? 'Bố cục cả tờ mở' : 'Bố cục trang ' + (sh.kind === 'spread' ? (sel.p ? 'phải' : 'trái') : '') }));
    var grid = h('div', { class: 'alb-lays' });
    lib.forEach(function (L) {
      var wide = WIDE.indexOf(L) >= 0;
      var b = h('button', { type: 'button', class: 'alb-lay' + (pd && pd.layout === L.id ? ' on' : '') + (wide ? ' wide' : ''), title: L.name + (L.n ? ' · ' + L.n + ' ảnh' : '') });
      var A = wide ? 2 * sz().pw / sz().ph : sz().pw / sz().ph;
      var ic = h('i', { style: 'aspect-ratio:' + A });
      rects(L, A, 1).forEach(function (r, ri) {
        var sp = shapeOf(L, ri);
        ic.appendChild(h('b', { class: L.fr && L.fr[ri] ? 'fr' : null, style: 'left:' + r[0] * 100 + '%;top:' + r[1] * 100 + '%;width:' + r[2] * 100 + '%;height:' + r[3] * 100 + '%' + (sp === 'arch' ? ';border-radius:50% 50% 0 0/30% 30% 0 0' : sp === 'pill' ? ';border-radius:1000px' : sp === 'oval' ? ';border-radius:50%' : '') + (L.fd && L.fd[ri] ? ';opacity:.35' : '') }));
      });
      textBoxes(L).forEach(function (bx) { var t = tboxOf(L, bx.b, A, 1); ic.appendChild(h('em', { class: bx.card ? 'card' : null, style: 'left:' + t[0] * 100 + '%;top:' + t[1] * 100 + '%;width:' + t[2] * 100 + '%;height:' + t[3] * 100 + '%' })); });
      b.appendChild(ic);
      b.appendChild(h('small', { text: L.n ? L.n + ' ảnh' : 'chữ' }));
      b.addEventListener('click', function () { setLayout(L.id); });
      grid.appendChild(b);
    });
    box.appendChild(grid);
    // chữ
    var L0 = pd && LMAP[pd.layout];
    if (L0 && L0.tb) {
      pd.text = pd.text || {};
      box.appendChild(h('h4', { text: 'Chữ trên trang' }));
      var q = L0.id === 'quote' || L0.id === 'pano-t';
      var fields = q ? [['t1', 'Câu trích', 120]] : [['k', L0.tb2 && L0.tb2.kind === 'big' ? 'Tiêu đề lớn' : 'Dòng nhỏ trên tên', 40], ['t1', 'Tên đôi (có & thì xếp hai dòng)', 60], ['t2', 'Ngày cưới / địa điểm', 60], ['t3', 'Dòng phụ', 80]];
      if (L0.tb2 && L0.tb2.kind === 'q') fields.push(['q', 'Lời nhắn bên cạnh ảnh', 140]);
      if (L0.tb2 && L0.tb2.kind === 'motto') fields.push(['m', 'Dòng khẩu hiệu dưới ngày', 50]);
      fields.forEach(function (f) {
        var inp = h('input', { class: 'alb-in', maxlength: String(f[2]), value: pd.text[f[0]] || '' });
        inp.addEventListener('input', function () {
          pd.text[f[0]] = inp.value;
          var cur = stageEl.querySelector('.alb-sheet');
          var fresh = sheetEl(S.cur, { interactive: true });
          cur.replaceWith(fresh);
        });
        box.appendChild(h('label', { class: 'alb-f' }, [h('span', { text: f[1] }), inp]));
      });
    }
    // ảnh đang chọn
    var sd = sel.i >= 0 && slotData(sel.s, sel.p, sel.i);
    if (sd && sd.pid) {
      box.appendChild(h('h4', { text: 'Ảnh đang chọn' }));
      var zr = h('input', { type: 'range', min: '1', max: '3', step: '0.02', value: String(sd.z), class: 'alb-range' });
      zr.addEventListener('input', function () { sd.z = Number(zr.value); var cur = stageEl.querySelector('.alb-sheet'); cur.replaceWith(sheetEl(S.cur, { interactive: true })); });
      box.appendChild(h('label', { class: 'alb-f' }, [h('span', { text: 'Phóng to' }), zr]));
      box.appendChild(h('p', { class: 'alb-hint', text: 'Kéo trực tiếp trên ảnh để chọn phần hiện trong khung.' }));
      var rm = h('button', { type: 'button', class: 'alb-btn sm ghost', text: 'Bỏ ảnh khỏi ô' });
      rm.addEventListener('click', function () { sd.pid = null; draw(); });
      box.appendChild(rm);
    }
  }

  // ===== Lật xem =====
  var flipIdx = 0, flipBusy = false;
  function openFlip() {
    if (!S.book.length) return;
    flipIdx = S.cur;
    var m = $('#alb-flip');
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    renderFlip();
  }
  function closeFlip() { $('#alb-flip').hidden = true; document.body.style.overflow = ''; }
  function renderFlip() {
    var st = $('#alb-flip-stage');
    st.innerHTML = '';
    var el = sheetEl(flipIdx);
    el.classList.add('book');
    st.appendChild(el);
    $('#alb-flip-cap').textContent = flipIdx === 0 ? 'Bìa' : 'Tờ ' + flipIdx + ' / ' + (S.book.length - 1);
  }
  /** Lật trang: lá giấy nửa phải xoay quanh gáy sang trái (hoặc ngược lại), mặt sau là trang kế */
  function flip(dir) {
    if (flipBusy) return;
    var to = flipIdx + dir;
    if (to < 0 || to >= S.book.length) return;
    var st = $('#alb-flip-stage');
    var from = st.querySelector('.alb-sheet');
    var next = sheetEl(to);
    next.classList.add('book');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || S.book[to].kind !== 'spread' || S.book[flipIdx].kind !== 'spread') {
      st.classList.remove('fade');
      void st.offsetWidth;
      st.classList.add('fade');
      flipIdx = to;
      renderFlip();
      return;
    }
    flipBusy = true;
    var w = from.getBoundingClientRect();
    // lớp dưới: tờ mới; lá lật: nửa tờ cũ (mặt trước) + nửa tờ mới (mặt sau)
    next.classList.add('under');
    st.insertBefore(next, from);
    var leaf = h('div', { class: 'alb-leaf ' + (dir > 0 ? 'fwd' : 'back'), style: 'width:' + w.width / 2 + 'px;height:' + w.height + 'px' });
    var front = h('div', { class: 'alb-face front' }), back = h('div', { class: 'alb-face back' });
    var cf = from.cloneNode(true), cb = next.cloneNode(true);
    cf.classList.remove('under'); cb.classList.remove('under');
    [cf, cb].forEach(function (c) { c.style.width = w.width + 'px'; c.style.position = 'absolute'; c.style.top = '0'; });
    // tiến: mặt trước = nửa phải tờ cũ, mặt sau = nửa trái tờ mới
    cf.style.left = dir > 0 ? -w.width / 2 + 'px' : '0';
    cb.style.left = dir > 0 ? '0' : -w.width / 2 + 'px';
    front.appendChild(cf);
    back.appendChild(cb);
    leaf.appendChild(front);
    leaf.appendChild(back);
    st.appendChild(leaf);
    // nửa tờ cũ còn lại giữ nguyên trong lúc lật
    from.classList.add(dir > 0 ? 'keep-left' : 'keep-right');
    next.classList.add(dir > 0 ? 'show-right' : 'show-left');
    requestAnimationFrame(function () { requestAnimationFrame(function () { leaf.classList.add('go'); }); });
    setTimeout(function () {
      flipIdx = to;
      flipBusy = false;
      renderFlip();
    }, 1050);
  }

  // ===== Xuất ảnh JPG =====
  function loadFull(p, maxPx) {
    if (!p.file) {
      return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = p.src || p.url; });
    }
    return createImageBitmap(p.file).then(function (bmp) {
      if (Math.max(bmp.width, bmp.height) <= maxPx) return bmp;
      var k = maxPx / Math.max(bmp.width, bmp.height);
      return createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: 'high' });
    });
  }
  /** Vẽ một vùng chữ lên canvas – cùng kiểu chữ với bản xem (STY) */
  function drawBox(ctx, layout, box, text, x, y, w, hgt, th, pageW) {
    var col = colors(box, th);
    ctx.save();
    if (box.card) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = pageW * 0.04; ctx.shadowOffsetY = pageW * 0.01;
      ctx.fillStyle = th.card;
      ctx.fillRect(x, y, w, hgt);
      ctx.restore();
      var pad = pageW * 0.04;
      x += pad; y += pad; w -= 2 * pad; hgt -= 2 * pad;
    }
    if (box.ov) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = pageW * 0.02; }
    ctx.textBaseline = 'middle';
    ctx.textAlign = box.align === 'right' ? 'right' : box.align === 'left' ? 'left' : 'center';
    var cx = box.align === 'right' ? x + w : box.align === 'left' ? x : x + w / 2;
    var hasLS = 'letterSpacing' in ctx;
    var lines = [];
    textRows(layout, box, text).forEach(function (r) {
      var st = STY[r[0]];
      var z = pageW * zOf(st, box.fs);
      var font = st.f + ' ' + Math.round(z) + 'px ' + st.fam;
      var ls = hasLS ? Math.round(z * (st.ls || 0)) + 'px' : '0px';
      ctx.font = font;
      if (hasLS) ctx.letterSpacing = ls;
      wrap(ctx, st.up ? r[1].toUpperCase() : r[1], w).forEach(function (ln) { lines.push({ font: font, ln: ln, h: z * st.lh, col: st.acc ? col.acc : col.ink, ls: ls }); });
    });
    var total = lines.reduce(function (a, l) { return a + l.h; }, 0);
    var yy = y + hgt / 2 - total / 2;
    lines.forEach(function (l) {
      ctx.font = l.font;
      ctx.fillStyle = l.col;
      if (hasLS) ctx.letterSpacing = l.ls;
      ctx.fillText(l.ln, cx, yy + l.h / 2);
      yy += l.h;
    });
    if (hasLS) ctx.letterSpacing = '0px';
    ctx.restore();
  }
  /** Hoa góc tô màu nhấn: vẽ SVG lên canvas phụ rồi phủ màu (giữ nét, đổi màu) */
  function tintedFlower(color, wPx) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        var c = document.createElement('canvas');
        c.width = Math.round(wPx);
        c.height = Math.round(wPx * 380 / 300);
        var x = c.getContext('2d');
        x.drawImage(im, 0, 0, c.width, c.height);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = color;
        x.fillRect(0, 0, c.width, c.height);
        res(c);
      };
      im.onerror = function () { res(null); };
      im.src = FLOWER;
    });
  }
  function drawOrns(ctx, orns, W, H, th, flower) {
    orns.forEach(function (o) {
      var x0 = o.x * W, pw = o.w * W;
      ctx.save();
      if (flower) {
        ctx.globalAlpha = 0.85;
        ctx.drawImage(flower, x0, H - flower.height);
        ctx.translate(x0 + pw, flower.height);
        ctx.rotate(Math.PI);
        ctx.drawImage(flower, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = th.acc;
      var ins = pw * 0.028;
      if (S.orn === 'line' || S.orn === 'both') { ctx.lineWidth = Math.max(1, pw * 0.0025); ctx.strokeRect(x0 + ins, ins, pw - 2 * ins, H - 2 * ins); }
      if (S.orn === 'double') {
        ctx.lineWidth = Math.max(1, pw * 0.002);
        ctx.strokeRect(x0 + ins, ins, pw - 2 * ins, H - 2 * ins);
        var i2 = ins + pw * 0.008;
        ctx.strokeRect(x0 + i2, i2, pw - 2 * i2, H - 2 * i2);
      }
      ctx.restore();
    });
  }
  function wrap(ctx, text, maxW) {
    var words = String(text || '').split(/\s+/), lines = [], line = '';
    words.forEach(function (wd) {
      var test = line ? line + ' ' + wd : wd;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = wd; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  function renderSheetCanvas(si, widthPx) {
    var sh = S.book[si], s = sz(), th = THEMES[S.theme];
    var two = sh.kind === 'spread';
    var W = widthPx, H = Math.round(widthPx * s.ph / (two ? 2 * s.pw : s.pw));
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    ctx.fillStyle = th.paper;
    ctx.fillRect(0, 0, W, H);
    var pageW = two ? W / 2 : W;
    var jobs = [];
    var orns = ornPages(sh);
    var flower = orns.length && (S.orn === 'flower' || S.orn === 'both') ? tintedFlower(th.acc, pageW * 0.3) : Promise.resolve(null);
    // Ảnh tải song song nhưng vẽ đúng thứ tự ô (bố cục chồng lớp: ảnh nền trước, khung sau)
    var draws = [];
    var doArea = function (layout, data, ox, aw) {
      var rs = rects(layout, aw, H);
      rs.forEach(function (r, i) {
        var sd = data.slots[i];
        var p = sd && sd.pid && P(sd.pid);
        if (!p) return;
        var slotIdx = draws.length;
        draws.push(null);
        jobs.push(loadFull(p, Math.max(r[2] * aw, r[3] * H) * 1.2).then(function (img) {
          draws[slotIdx] = function () {
            var x = ox + r[0] * aw, y = r[1] * H, w = r[2] * aw, hh = r[3] * H;
            var cv = cover(img.width, img.height, w, hh, sd.z, sd.ox, sd.oy);
            var shp = shapeOf(layout, i);
            var path = function () {
              ctx.beginPath();
              if (shp === 'arch') { var rad = w / 2; ctx.moveTo(x, y + hh); ctx.lineTo(x, y + rad); ctx.arc(x + rad, y + rad, rad, Math.PI, 0); ctx.lineTo(x + w, y + hh); ctx.closePath(); }
              else if (shp === 'oval') { ctx.ellipse(x + w / 2, y + hh / 2, w / 2, hh / 2, 0, 0, Math.PI * 2); }
              else if (shp === 'pill') { var pr = Math.min(w, hh) / 2; ctx.moveTo(x, y + pr); ctx.arc(x + pr, y + pr, pr, Math.PI, 0); ctx.lineTo(x + w, y + hh - pr); ctx.arc(x + pr, y + hh - pr, pr, 0, Math.PI); ctx.closePath(); }
              else ctx.rect(x, y, w, hh);
            };
            if (layout.fr && layout.fr[i]) {
              // viền trắng + bóng đổ cho ảnh khung đặt trên ảnh nền
              var f = pageW * 0.012;
              ctx.save();
              ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = pageW * 0.03; ctx.shadowOffsetY = pageW * 0.008;
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(x - f, y - f, w + 2 * f, hh + 2 * f);
              ctx.restore();
            }
            ctx.save();
            path();
            ctx.clip();
            ctx.drawImage(img, x + cv[0], y + cv[1], cv[2], cv[3]);
            if (layout.fd && layout.fd[i]) { ctx.globalAlpha = 0.62; ctx.fillStyle = th.paper; ctx.fillRect(x, y, w, hh); }
            ctx.restore();
            img.close && img.close();
          };
        }));
      });
      return function () {
        textBoxes(layout).forEach(function (bx) {
          var tb = tboxOf(layout, bx.b, aw, H);
          if (bx.main && layout.ov && !layout.noShade) {
            var g = ctx.createLinearGradient(0, (tb[1] - 0.12) * H, 0, H);
            g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
            ctx.fillStyle = g;
            ctx.fillRect(ox, (tb[1] - 0.12) * H, aw, H);
          }
          drawBox(ctx, layout, bx, data.text, ox + tb[0] * aw, tb[1] * H, tb[2] * aw, tb[3] * H, th, pageW);
        });
      };
    };
    var texts = [];
    if (two && sh.wide) texts.push(doArea(LMAP[sh.wide.layout], sh.wide, 0, W));
    else sh.pages.forEach(function (pg, pi) { texts.push(doArea(LMAP[pg.layout], pg, two ? pi * pageW : 0, pageW)); });
    return Promise.all(jobs.concat([flower])).then(function (res) {
      drawOrns(ctx, orns, W, H, th, res[res.length - 1]);
      draws.forEach(function (f) { if (f) f(); });
      texts.forEach(function (f) { f(); });
      if (two) {
        // bóng gáy nhẹ (chỉ bản xem; bản in bỏ)
      }
      return c;
    });
  }
  function exportAll(mode) {
    if (!S.book.length) return;
    var s = sz();
    var spreadW = (s.spread ? 2 * s.pw : s.pw);
    var px = s.spread ? (mode === 'print' ? Math.round((spreadW / 2.54) * 300) : 2400) : (mode === 'print' ? 2160 : 1080);
    var fonts = document.fonts ? Promise.all(['400 40px "Great Vibes"', '500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"', 'italic 400 40px "Cormorant Garamond"'].map(function (f) { return document.fonts.load(f); })) : Promise.resolve();
    var i = 0;
    var step = function () {
      if (i >= S.book.length) { busy(''); say('Đã xuất ' + S.book.length + ' ảnh – kiểm tra thư mục Tải về'); return; }
      busy('Đang xuất tờ ' + (i + 1) + ' / ' + S.book.length + '…');
      var si = i;
      return renderSheetCanvas(si, px).then(function (c) {
        return new Promise(function (res) {
          c.toBlob(function (b) {
            var a = document.createElement('a');
            a.href = URL.createObjectURL(b);
            a.download = 'album-soba-' + (si === 0 ? '00-bia' : String(si).padStart(2, '0')) + (mode === 'print' ? '-ban-in' : '') + '.jpg';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(a.href); res(); }, 600);
          }, 'image/jpeg', mode === 'print' ? 0.95 : 0.9);
        });
      }).then(function () { i++; return step(); });
    };
    fonts.then(step).catch(function () { busy(''); say('Xuất ảnh bị lỗi, thử lại với ít ảnh hơn'); });
  }

  // ===== Điều khiển =====
  function bindUI() {
    var file = $('#alb-file');
    $('#alb-pick').addEventListener('click', function () { file.click(); });
    $('#alb-pick2').addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var first = !S.book.length;
      addFiles(file.files).then(function () { file.value = ''; if (first) autoDesign(); draw(); });
    });
    $('#alb-sample').addEventListener('click', function () { addSamples().then(function () { autoDesign(); draw(); }); });
    root.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault(); });
    root.addEventListener('drop', function (e) {
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      e.preventDefault();
      var first = !S.book.length;
      addFiles(e.dataTransfer.files).then(function () { if (first) autoDesign(); draw(); });
    });
    $('#alb-auto').addEventListener('click', function () {
      if (S.book.length && !window.confirm('Dàn lại toàn bộ album? Các chỉnh sửa tay sẽ mất.')) return;
      autoDesign();
      draw();
      say('Đã dàn trang ' + S.book.length + ' tờ');
    });
    $('#alb-size').addEventListener('change', function (e) { S.size = e.target.value; autoDesign(); draw(); });
    $('#alb-sheets').addEventListener('change', function (e) { S.sheets = Math.max(4, Math.min(30, Number(e.target.value) || 10)); autoDesign(); draw(); });
    $('#alb-theme').addEventListener('change', function (e) { S.theme = e.target.value; draw(); });
    $('#alb-orn').addEventListener('change', function (e) { S.orn = e.target.value; draw(); });
    $('#alb-kicker').addEventListener('change', function (e) { var old = S.kicker; S.kicker = e.target.value; replaceText(old, S.kicker); draw(); });
    $('#alb-margin').addEventListener('input', function (e) { S.margin = Number(e.target.value); draw(); });
    $('#alb-gap').addEventListener('input', function (e) { S.gap = Number(e.target.value); draw(); });
    $('#alb-names').addEventListener('change', function (e) { var old = S.names; S.names = e.target.value; replaceText(old, S.names); draw(); });
    $('#alb-date').addEventListener('change', function (e) { var old = S.date; S.date = e.target.value; replaceText(old, S.date); draw(); });
    $('#alb-prev').addEventListener('click', function () { if (S.cur > 0) { S.cur--; S.sel = null; draw(); } });
    $('#alb-next').addEventListener('click', function () { if (S.cur < S.book.length - 1) { S.cur++; S.sel = null; draw(); } });
    $('#alb-add').addEventListener('click', function () {
      var A = pageAsp();
      var sheet = sz().spread ? { kind: 'spread', pages: [mkPage(LMAP.four, [], A), mkPage(LMAP.four, [], A)] } : { kind: 'page', pages: [mkPage(LMAP.four, [], A)] };
      S.book.splice(S.cur + 1, 0, sheet);
      S.cur++;
      draw();
    });
    $('#alb-del').addEventListener('click', function () {
      if (S.cur === 0) return say('Không xoá được trang bìa');
      S.book.splice(S.cur, 1);
      S.cur = Math.min(S.cur, S.book.length - 1);
      S.sel = null;
      draw();
    });
    $('#alb-play').addEventListener('click', openFlip);
    $('#alb-flip-close').addEventListener('click', closeFlip);
    $('#alb-flip-next').addEventListener('click', function () { flip(1); });
    $('#alb-flip-prev').addEventListener('click', function () { flip(-1); });
    $('#alb-flip').addEventListener('click', function (e) { if (e.target.id === 'alb-flip') closeFlip(); });
    document.addEventListener('keydown', function (e) {
      if ($('#alb-flip').hidden) return;
      if (e.key === 'ArrowRight') flip(1);
      else if (e.key === 'ArrowLeft') flip(-1);
      else if (e.key === 'Escape') closeFlip();
    });
    $('#alb-exp-view').addEventListener('click', function () { exportAll('view'); });
    var pr = $('#alb-exp-print');
    // nút bị khoá (gói Free) là link sang trang nâng cấp – không gắn xuất file
    if (pr && !pr.dataset.locked) pr.addEventListener('click', function () { exportAll('print'); });
    window.addEventListener('beforeunload', function (e) { if (S.photos.some(function (p) { return p.file; })) { e.preventDefault(); e.returnValue = ''; } });
  }
  function replaceText(a, b) {
    S.book.forEach(function (sh) {
      (sh.wide ? [sh.wide] : sh.pages).forEach(function (pg) {
        if (!pg.text) return;
        ['k', 't1', 't2', 't3'].forEach(function (k) { if (pg.text[k] === a) pg.text[k] = b; });
      });
    });
  }

  // khởi tạo ô chọn khổ / giao diện
  var sizeSel = $('#alb-size');
  Object.keys(SIZES).forEach(function (k) { sizeSel.appendChild(h('option', { value: k, text: SIZES[k].name + ' – ' + SIZES[k].note })); });
  var thSel = $('#alb-theme');
  Object.keys(THEMES).forEach(function (k) { thSel.appendChild(h('option', { value: k, text: THEMES[k].name })); });
  var ornSel = $('#alb-orn');
  Object.keys(ORNS).forEach(function (k) { ornSel.appendChild(h('option', { value: k, text: ORNS[k], selected: k === S.orn ? 'selected' : null })); });
  bindUI();
  draw();
})();
