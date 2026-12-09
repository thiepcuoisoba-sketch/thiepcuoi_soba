/* SOBA – Màn hình LED đám cưới (09/12/2026)
 * Phông nền động vẽ bằng <canvas> + lớp chữ HTML chạy slide (tên đôi → ngày cưới → gia đình → lời nhắn).
 * Dùng chung cho trình chỉnh sửa (/man-hinh-led) và trang trình chiếu (/man-hinh-led/trinh-chieu#d=…).
 * Cấu hình nằm trong phần # của đường dẫn (không gửi lên máy chủ). Mọi hiệu ứng do SOBA tự vẽ.
 * Xuất: window.SobaLED = { mount, encode, decode, FX, defaults, initials }
 */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Hiệu ứng nền =====
  // ink: màu chữ mặc định · acc: màu nhấn (vàng / hồng…) · dark: nền tối (chữ sáng)
  var FX = {
    saobang: { name: 'Sao Băng', note: 'Mưa sao băng trên nền tím đêm', ink: '#f7efe1', acc: '#e9cf98', dark: true },
    nganha: { name: 'Ngân Hà', note: 'Dải ngân hà xoay chậm, tinh vân mờ', ink: '#f4f1ff', acc: '#cdb8ff', dark: true },
    kimtuyen: { name: 'Kim Tuyến', note: 'Kim tuyến vàng bay trên nền đen nhung', ink: '#fbf1da', acc: '#e7c27a', dark: true },
    luado: { name: 'Lụa Đỏ Song Hỷ', note: 'Lụa satin đỏ gợn sóng, chữ Hỷ chìm', ink: '#fff3dc', acc: '#f3d08a', dark: true },
    luatrang: { name: 'Lụa Trắng', note: 'Lụa trắng ngà gợn sóng, ánh vàng', ink: '#4a3a2c', acc: '#b8924f', dark: false },
    hoadao: { name: 'Hoa Đào Rơi', note: 'Cánh hoa hồng phấn rơi chậm', ink: '#5b2f3c', acc: '#c9577a', dark: false },
  };
  var RATIOS = { '16:9': 16 / 9, '4:3': 4 / 3, '9:16': 9 / 16, '3:4': 3 / 4 };
  // Khung ảnh cô dâu chú rể (09/12/2026 – bố cục theo các trang album chủ dự án gửi tham khảo), tự chạy:
  // ken: ảnh tràn màn phóng chậm · trio: 3 ô vòm / viên thuốc · strip: dải ảnh chạy ngang liên tục
  // grid: lưới 9 ô, tên ở ô giữa · col: ảnh nền + 3 khung viền trắng nổi lên lần lượt
  var PHOTO_LAYOUTS = { ken: 'Ảnh lớn phóng chậm', trio: '3 ô vòm', strip: 'Dải ảnh chạy ngang', grid: 'Lưới 9 ô · tên ở giữa', col: 'Ảnh nền + 3 khung' };
  // Ảnh mẫu (bộ a70 của SOBA) – chỉ dùng khi người dùng bấm "Dùng ảnh mẫu" hoặc ở sân khấu minh hoạ
  var SAMPLE = [20, 6, 23, 4, 5, 21, 19, 17, 2, 16, 22, 3].map(function (n) { return '/img/mau/a70/' + String(n).padStart(2, '0') + '.jpg'; });

  function defaults() {
    var d = new Date();
    d.setMonth(d.getMonth() + 2);
    d.setDate(20);
    var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return {
      v: 1, fx: 'saobang', ratio: '16:9', title: 'LỄ THÀNH HÔN', g: 'Minh Anh', b: 'Hoàng Nam', date: iso, time: '18:00', lunar: '', mono: '',
      pg: 'Ông Nguyễn Văn An\nBà Trần Thị Bình', pb: 'Ông Lê Văn Cường\nBà Phạm Thị Dung', venue: '',
      msg: 'Từ khoảnh khắc này, mình có nhau.', slides: true, sec: 8, density: 0.55, speed: 0.4, font: 'Great Vibes', ink: '', acc: '',
      show: { date: true, family: true, msg: true },
      ph: true, sp: false, pl: { ken: true, trio: true, strip: true, grid: true, col: true },
    };
  }

  // ===== Mã hoá cấu hình vào đường dẫn =====
  function encode(cfg) {
    var json = JSON.stringify(cfg);
    var bytes = new TextEncoder().encode(json);
    var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(s) {
    try {
      var b64 = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return clean(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) {
      return null;
    }
  }
  /** Làm sạch cấu hình đọc từ đường dẫn (giới hạn độ dài, kiểu dữ liệu) */
  function clean(c) {
    var d = defaults();
    if (!c || typeof c !== 'object') return d;
    var str = function (v, n, def) { return typeof v === 'string' ? v.slice(0, n) : def; };
    var num = function (v, lo, hi, def) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
    var col = function (v) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : ''; };
    var fonts = ['Great Vibes', 'Alex Brush', 'Dancing Script', 'Cormorant Garamond', 'Playfair Display', 'Noto Serif'];
    return {
      v: 1,
      fx: FX[c.fx] ? c.fx : d.fx,
      ratio: RATIOS[c.ratio] ? c.ratio : d.ratio,
      title: str(c.title, 40, d.title), g: str(c.g, 40, d.g), b: str(c.b, 40, d.b),
      date: /^\d{4}-\d{2}-\d{2}$/.test(c.date || '') ? c.date : d.date,
      time: /^\d{2}:\d{2}$/.test(c.time || '') ? c.time : '',
      lunar: str(c.lunar, 60, ''), mono: str(c.mono, 4, ''),
      pg: str(c.pg, 120, ''), pb: str(c.pb, 120, ''), venue: str(c.venue, 80, ''), msg: str(c.msg, 120, ''),
      slides: c.slides !== false, sec: num(c.sec, 4, 30, 8), density: num(c.density, 0, 1, 0.55), speed: num(c.speed, 0, 1, 0.4),
      font: fonts.indexOf(c.font) >= 0 ? c.font : d.font, ink: col(c.ink), acc: col(c.acc),
      show: { date: !c.show || c.show.date !== false, family: !c.show || c.show.family !== false, msg: !c.show || c.show.msg !== false },
      ph: c.ph !== false, sp: c.sp === true,
      pl: Object.keys(PHOTO_LAYOUTS).reduce(function (o, k) { o[k] = !c.pl || c.pl[k] !== false; return o; }, {}),
    };
  }
  function initials(cfg) {
    if (cfg.mono) return cfg.mono;
    var last = function (s) { var p = String(s || '').trim().split(/\s+/); return (p[p.length - 1] || '').charAt(0).toUpperCase(); };
    return last(cfg.g) + last(cfg.b);
  }

  // ===== Ngày tháng =====
  var THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  function parseDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function lunarOf(cfg, d) {
    if (cfg.lunar) return cfg.lunar;
    return d && window.SobaCV && window.SobaCV.lunarText ? window.SobaCV.lunarText(d) : '';
  }

  // ===== Dựng phần tử =====
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'text') el.textContent = attrs[k];
      else if (k === 'class') el.className = attrs[k];
      else if (k === 'style') el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  var pad = function (n) { return String(n).padStart(2, '0'); };

  /** Các khung ảnh (theo thứ tự chèn xen giữa các khung chữ). P: danh sách đường dẫn ảnh */
  function photoSlides(cfg, P, dots) {
    var out = {};
    if (!P.length) return out;
    var pick = function (i) { return P[i % P.length]; };
    var im = function (src) { return h('img', { src: src, alt: '', decoding: 'async', draggable: 'false' }); };
    var names = cfg.g + ' & ' + cfg.b;
    var title = function () { return h('div', { class: 'led-title', text: cfg.title }); };
    var name2 = function () { return h('div', { class: 'led-name2', text: names }); };
    var dotsEl = function () { return h('div', { class: 'led-dots', text: dots }); };
    var sl = function (k, kids) { var el = h('div', { class: 'led-slide led-ph led-s-' + k }, kids); el.dataset.k = k; return el; };
    if (cfg.pl.ken) {
      out.ken = sl('ken', [
        h('div', { class: 'led-ken' }, [im(pick(0))]),
        h('div', { class: 'led-ph-txt' }, [title(), name2(), dotsEl()]),
      ]);
    }
    if (cfg.pl.trio && P.length >= 3) {
      out.trio = sl('trio', [
        title(),
        name2(),
        h('div', { class: 'led-trio' }, [h('figure', { class: 'arch' }, [im(pick(1))]), h('figure', { class: 'pill' }, [im(pick(2))]), h('figure', { class: 'arch' }, [im(pick(3))])]),
        dotsEl(),
      ]);
    }
    if (cfg.pl.strip && P.length >= 3) {
      // nhân đôi dãy ảnh để chạy vòng liền mạch (dịch -50%)
      var row = [];
      for (var r = 0; r < 2; r++) P.forEach(function (src) { row.push(h('figure', {}, [im(src)])); });
      out.strip = sl('strip', [
        h('div', { class: 'led-ph-kick', text: 'Our wedding day' }),
        name2(),
        h('div', { class: 'led-strip' }, [h('div', { class: 'led-strip-in', style: '--n:' + P.length }, row)]),
        dotsEl(),
      ]);
    }
    if (cfg.pl.grid && P.length >= 4) {
      var cells = [];
      for (var g = 0; g < 9; g++) {
        if (g === 4) {
          cells.push(h('div', { class: 'led-grid-mid' }, [im(pick(0)), h('div', { class: 'led-grid-txt' }, [h('div', { class: 'led-script', text: cfg.g }), h('div', { class: 'led-and', text: 'and' }), h('div', { class: 'led-script', text: cfg.b })])]));
        } else {
          cells.push(h('figure', { style: 'animation-delay:' + (0.12 * (g < 4 ? g : g - 1)).toFixed(2) + 's' }, [im(pick(g < 4 ? g + 1 : g))]));
        }
      }
      out.grid = sl('grid', [h('div', { class: 'led-grid' }, cells)]);
    }
    if (cfg.pl.col && P.length >= 4) {
      out.col = sl('col', [
        h('div', { class: 'led-col-bg' }, [im(pick(4))]),
        h('div', { class: 'led-col-txt' }, [h('div', { class: 'led-ph-kick', text: cfg.title }), h('div', { class: 'led-script', text: cfg.g }), h('div', { class: 'led-and', text: 'and' }), h('div', { class: 'led-script', text: cfg.b }), cfg.msg ? h('div', { class: 'led-col-msg', text: cfg.msg }) : null, dotsEl()]),
        h('div', { class: 'led-col-fr' }, [h('figure', {}, [im(pick(5))]), h('figure', {}, [im(pick(6))]), h('figure', {}, [im(pick(7))])]),
      ]);
    }
    return out;
  }

  function buildSlides(cfg, photos) {
    var d = parseDate(cfg.date);
    var dots = d ? pad(d.getDate()) + ' . ' + pad(d.getMonth() + 1) + ' . ' + d.getFullYear() : '';
    var lunar = lunarOf(cfg, d);
    var mono = initials(cfg);
    var monoEl = function () {
      return h('div', { class: 'led-mono', 'aria-hidden': 'true' }, [h('span', { text: mono.charAt(0) }), h('i'), h('span', { text: mono.charAt(1) })]);
    };
    var list = [];
    var ps = photoSlides(cfg, photos || [], dots);
    // 1. Tên đôi
    list.push(h('div', { class: 'led-slide led-s-couple', 'data-k': 'couple' }, [
      monoEl(),
      h('div', { class: 'led-title', text: cfg.title }),
      h('div', { class: 'led-name', text: cfg.g }),
      h('div', { class: 'led-amp', text: '&' }),
      h('div', { class: 'led-name', text: cfg.b }),
      h('div', { class: 'led-line' }),
      h('div', { class: 'led-dots', text: dots }),
    ]));
    if (ps.ken) list.push(ps.ken);
    // 2. Ngày cưới (ba cột) + âm lịch
    if (cfg.show.date && d) list.push(h('div', { class: 'led-slide led-s-date', 'data-k': 'date' }, [
      monoEl(),
      h('div', { class: 'led-thu', text: THU[d.getDay()] + (cfg.time ? '  ·  ' + cfg.time : '') }),
      h('div', { class: 'led-date3' }, [
        h('span', { text: 'Tháng ' + pad(d.getMonth() + 1) }),
        h('b', { text: pad(d.getDate()) }),
        h('span', { text: 'Năm ' + d.getFullYear() }),
      ]),
      lunar ? h('div', { class: 'led-lunar', text: 'Tức ngày ' + lunar }) : null,
      cfg.venue ? h('div', { class: 'led-venue', text: cfg.venue }) : null,
    ]));
    if (ps.trio) list.push(ps.trio);
    // 3. Gia đình hai bên
    if (cfg.show.family && (cfg.pg || cfg.pb)) list.push(h('div', { class: 'led-slide led-s-family', 'data-k': 'family' }, [
      h('div', { class: 'led-title', text: 'TRÂN TRỌNG CẢM ƠN' }),
      h('div', { class: 'led-fam' }, [
        h('div', {}, [h('div', { class: 'led-fam-h', text: 'NHÀ TRAI' }), h('div', { class: 'led-fam-n', text: cfg.pg })]),
        h('i', { class: 'led-fam-sep' }),
        h('div', {}, [h('div', { class: 'led-fam-h', text: 'NHÀ GÁI' }), h('div', { class: 'led-fam-n', text: cfg.pb })]),
      ]),
      h('div', { class: 'led-fam-foot', text: 'đã đến chung vui cùng gia đình' }),
    ]));
    if (ps.strip) list.push(ps.strip);
    // 4. Lời nhắn
    if (cfg.show.msg && cfg.msg) list.push(h('div', { class: 'led-slide led-s-msg', 'data-k': 'msg' }, [
      monoEl(),
      h('div', { class: 'led-msg', text: cfg.msg }),
      h('div', { class: 'led-sign', text: cfg.g + ' & ' + cfg.b }),
    ]));
    if (ps.grid) list.push(ps.grid);
    if (ps.col) list.push(ps.col);
    return list;
  }

  // ===== Bộ vẽ nền =====
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function Painter(canvas, cfg) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, S = 1, parts = [], meteors = [], t0 = performance.now(), last = t0, petals = [], hy = null;
    var fx = cfg.fx;
    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      canvas.width = W;
      canvas.height = H;
      S = Math.sqrt(W * H) / 1000; // thang đo theo diện tích
      seed();
    }
    function seed() {
      var dens = 0.25 + cfg.density * 1.5;
      var area = (W * H) / (1000 * 1000);
      parts = [];
      meteors = [];
      petals = [];
      if (fx === 'saobang' || fx === 'nganha') {
        var n = Math.round(260 * dens * Math.max(0.6, area));
        for (var i = 0; i < n; i++) parts.push({ x: Math.random(), y: Math.random(), r: rnd(0.3, 1.5), tw: rnd(0.4, 2.2), ph: Math.random() * TAU, band: fx === 'nganha' ? (Math.random() < 0.65) : false, off: rnd(-1, 1) });
      }
      if (fx === 'kimtuyen') {
        var m = Math.round(160 * dens * Math.max(0.6, area));
        for (var j = 0; j < m; j++) parts.push(newGlitter(true));
        for (var k = 0; k < 14; k++) parts.push({ bokeh: true, x: Math.random(), y: Math.random(), r: rnd(30, 110), a: rnd(0.04, 0.11), vx: rnd(-0.004, 0.004), vy: rnd(-0.006, -0.002) });
      }
      if (fx === 'luado' || fx === 'luatrang') {
        var g = Math.round(40 * dens);
        for (var q = 0; q < g; q++) parts.push(newGlitter(true));
      }
      if (fx === 'hoadao') {
        var p = Math.round(46 * dens * Math.max(0.6, area));
        for (var u = 0; u < p; u++) petals.push(newPetal(true));
      }
    }
    function newGlitter(any) {
      return { x: Math.random(), y: any ? Math.random() : 1.05, r: rnd(0.6, 2.2), vy: rnd(0.008, 0.03), sw: rnd(0.5, 2), ph: Math.random() * TAU, rot: Math.random() * TAU };
    }
    function newPetal(any) {
      return { x: Math.random() * 1.1 - 0.05, y: any ? Math.random() : -0.06, s: rnd(0.7, 1.5), vy: rnd(0.025, 0.06), sw: rnd(0.6, 1.6), ph: Math.random() * TAU, rot: Math.random() * TAU, vr: rnd(-1.2, 1.2), hue: rnd(-10, 12), a: rnd(0.55, 0.95) };
    }
    var spd = function () { return 0.25 + cfg.speed * 1.9; };

    // --- nền tối: gradient trời đêm
    function night(top, mid, bot) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    function glow(x, y, r, color, a) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color.replace('A', a));
      g.addColorStop(1, color.replace('A', 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function stars(t, tint) {
      for (var i = 0; i < parts.length; i++) {
        var s = parts[i];
        var a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.tw + s.ph));
        var x = s.x * W, y = s.y * H;
        if (s.band) {
          // sao trong dải ngân hà: nằm quanh đường chéo, xoay chậm
          var ang = -0.5 + t * 0.006 * spd();
          var cx = W / 2, cy = H / 2;
          var L = Math.hypot(W, H) * 0.62;
          var u = (s.x - 0.5) * 2 * L, v = s.off * s.off * Math.sign(s.off) * H * 0.16;
          x = cx + u * Math.cos(ang) - v * Math.sin(ang);
          y = cy + u * Math.sin(ang) + v * Math.cos(ang);
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.arc(x, y, s.r * S * 1.6, 0, TAU);
        ctx.fill();
        if (s.r > 1.25) {
          ctx.globalAlpha = a * 0.5;
          ctx.fillRect(x - s.r * S * 5, y - 0.5, s.r * S * 10, 1);
          ctx.fillRect(x - 0.5, y - s.r * S * 5, 1, s.r * S * 10);
        }
      }
      ctx.globalAlpha = 1;
    }
    function drawMeteors(dt) {
      var rate = (0.6 + cfg.density * 2.2) * spd();
      if (Math.random() < dt * rate * 0.9) {
        var fromTop = Math.random() < 0.7;
        meteors.push({ x: fromTop ? rnd(0.1, 1.1) * W : W * 1.02, y: fromTop ? -20 : rnd(0, 0.5) * H, v: rnd(0.55, 1.1) * Math.hypot(W, H) * 0.42, len: rnd(120, 280) * S, life: 0, ang: rnd(2.35, 2.6) });
      }
      for (var i = meteors.length - 1; i >= 0; i--) {
        var m = meteors[i];
        m.life += dt;
        m.x += Math.cos(m.ang) * m.v * dt * spd();
        m.y += Math.sin(m.ang) * m.v * dt * spd();
        var tx = m.x - Math.cos(m.ang) * m.len, ty = m.y - Math.sin(m.ang) * m.len;
        var g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, 'rgba(255,250,235,.95)');
        g.addColorStop(0.2, 'rgba(240,210,170,.45)');
        g.addColorStop(1, 'rgba(200,170,255,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(1, 2.2 * S);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        glow(m.x, m.y, 10 * S, 'rgba(255,245,225,A)', 0.8);
        if (m.x < -m.len || m.y > H + m.len) meteors.splice(i, 1);
      }
    }
    // --- lụa: nhiều dải cong chồng nhau, sáng tối theo sóng
    function silk(t, base, hi, lo) {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      var k = t * 0.18 * spd();
      var bands = 7;
      for (var i = 0; i < bands; i++) {
        var y0 = (i / (bands - 1)) * H * 1.3 - H * 0.15;
        var amp = H * (0.07 + 0.04 * Math.sin(i * 1.7));
        ctx.beginPath();
        ctx.moveTo(-10, H + 10);
        for (var x = -10; x <= W + 10; x += Math.max(6, W / 90)) {
          var yy = y0 + Math.sin(x / W * 3.2 + k + i * 0.9) * amp + Math.sin(x / W * 7.1 - k * 1.3 + i) * amp * 0.25;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(W + 10, H + 10);
        ctx.closePath();
        var g = ctx.createLinearGradient(0, y0 - amp, 0, y0 + amp * 2.2);
        g.addColorStop(0, hi);
        g.addColorStop(0.35, base);
        g.addColorStop(1, lo);
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = g;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // vệt sáng satin chạy ngang
      var sx = ((t * 0.05 * spd()) % 1.6 - 0.3) * W;
      var sg = ctx.createLinearGradient(sx - W * 0.25, 0, sx + W * 0.25, H);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, fx === 'luado' ? 'rgba(255,200,170,.16)' : 'rgba(255,255,255,.35)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      // tối viền
      var v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.62);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, fx === 'luado' ? 'rgba(40,0,6,.55)' : 'rgba(120,100,70,.22)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    }
    function glitter(dt, t, col) {
      for (var i = 0; i < parts.length; i++) {
        var g = parts[i];
        if (g.bokeh) {
          g.x += g.vx * dt * spd(); g.y += g.vy * dt * spd();
          if (g.y < -0.2) g.y = 1.2;
          if (g.x < -0.2) g.x = 1.2; if (g.x > 1.2) g.x = -0.2;
          glow(g.x * W, g.y * H, g.r * S * 2, 'rgba(231,194,122,A)', g.a);
          continue;
        }
        g.y -= g.vy * dt * spd() * 0.6;
        g.x += Math.sin(t * g.sw + g.ph) * 0.0006;
        g.rot += dt * g.sw;
        if (g.y < -0.05) { parts[i] = newGlitter(false); continue; }
        var a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 * g.sw + g.ph));
        ctx.save();
        ctx.translate(g.x * W, g.y * H);
        ctx.rotate(g.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = col;
        var r = g.r * S * 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.8); ctx.lineTo(r * 0.45, 0); ctx.lineTo(0, r * 1.8); ctx.lineTo(-r * 0.45, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    function drawPetals(dt, t) {
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.vy * dt * spd();
        p.x += Math.sin(t * p.sw + p.ph) * 0.0009 * spd() + 0.0004 * spd();
        p.rot += p.vr * dt * spd();
        if (p.y > 1.06) { petals[i] = newPetal(false); continue; }
        var r = 9 * S * p.s;
        ctx.save();
        ctx.translate(p.x * W, p.y * H);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * p.sw + p.ph)));
        ctx.globalAlpha = p.a;
        var g = ctx.createLinearGradient(-r, 0, r, 0);
        g.addColorStop(0, 'hsl(' + (345 + p.hue) + ',70%,86%)');
        g.addColorStop(1, 'hsl(' + (340 + p.hue) + ',62%,72%)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(r * 1.1, -r * 0.6, r * 0.8, r * 0.9, 0, r);
        ctx.bezierCurveTo(-r * 0.8, r * 0.9, -r * 1.1, -r * 0.6, 0, -r);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    // chữ Hỷ chìm (vẽ bằng chữ, mờ) cho lụa đỏ
    function hyMark() {
      ctx.save();
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = '#ffd9a0';
      ctx.font = Math.round(Math.min(W, H) * 0.72) + 'px "Noto Serif", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('囍', W / 2, H / 2);
      ctx.restore();
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var t = (now - t0) / 1000;
      if (fx === 'saobang') {
        night('#0d0a24', '#24163f', '#3c1d45');
        glow(W * 0.78, H * 0.18, Math.max(W, H) * 0.45, 'rgba(150,90,200,A)', 0.18);
        glow(W * 0.15, H * 0.95, Math.max(W, H) * 0.5, 'rgba(230,120,150,A)', 0.14);
        stars(t, '#fff7e8');
        drawMeteors(dt);
      } else if (fx === 'nganha') {
        night('#05071a', '#0c1033', '#160c2e');
        var ang = -0.5 + t * 0.006 * spd();
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(ang);
        var bandH = H * 0.42;
        var g = ctx.createLinearGradient(0, -bandH, 0, bandH);
        g.addColorStop(0, 'rgba(120,90,220,0)');
        g.addColorStop(0.4, 'rgba(150,120,240,.18)');
        g.addColorStop(0.5, 'rgba(255,220,240,.22)');
        g.addColorStop(0.6, 'rgba(110,150,240,.16)');
        g.addColorStop(1, 'rgba(80,60,200,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-W, -bandH, W * 2, bandH * 2);
        ctx.restore();
        glow(W * 0.3, H * 0.4, Math.max(W, H) * 0.3, 'rgba(255,140,200,A)', 0.08);
        glow(W * 0.72, H * 0.62, Math.max(W, H) * 0.32, 'rgba(110,170,255,A)', 0.09);
        stars(t, '#f2efff');
      } else if (fx === 'kimtuyen') {
        night('#0b0806', '#1a1210', '#2b1410');
        glow(W / 2, H * 0.5, Math.max(W, H) * 0.55, 'rgba(160,100,40,A)', 0.16);
        glitter(dt, t, '#f6d891');
      } else if (fx === 'luado') {
        silk(t, '#9e1219', 'rgba(255,120,110,.55)', 'rgba(70,0,8,.7)');
        hyMark();
        glitter(dt, t, '#f7d690');
      } else if (fx === 'luatrang') {
        silk(t, '#f4efe6', 'rgba(255,255,255,.95)', 'rgba(205,190,165,.55)');
        glitter(dt, t, '#d4b06a');
      } else if (fx === 'hoadao') {
        var gg = ctx.createLinearGradient(0, 0, W, H);
        gg.addColorStop(0, '#fff4f1'); gg.addColorStop(0.5, '#fde3e6'); gg.addColorStop(1, '#f7d3dc');
        ctx.fillStyle = gg;
        ctx.fillRect(0, 0, W, H);
        glow(W * 0.85, H * 0.1, Math.max(W, H) * 0.4, 'rgba(255,255,255,A)', 0.7);
        drawPetals(dt, t);
      }
    }
    return { resize: resize, frame: frame, setCfg: function (c) { var re = c.fx !== fx || c.density !== cfg.density; cfg = c; fx = c.fx; if (re) seed(); } };
  }

  // ===== Gắn màn LED vào một phần tử =====
  function mount(host, cfg, opts) {
    opts = opts || {};
    cfg = clean(cfg);
    host.classList.add('led-stage');
    host.innerHTML = '';
    var canvas = h('canvas', { class: 'led-bg', 'aria-hidden': 'true' });
    var layer = h('div', { class: 'led-layer' });
    host.appendChild(canvas);
    host.appendChild(layer);
    var painter = Painter(canvas, cfg);
    var raf = 0, idx = 0, timer = 0, alive = true, visible = true, paused = false;
    var slides = [];
    var photos = opts.photos || [];
    // ảnh riêng của đôi ưu tiên; không có thì ảnh mẫu nếu đã chọn "Dùng ảnh mẫu"
    var photoList = function () { return !cfg.ph ? [] : photos.length ? photos : cfg.sp ? SAMPLE : []; };

    function applyTheme() {
      var f = FX[cfg.fx];
      host.dataset.fx = cfg.fx;
      host.dataset.ratio = cfg.ratio;
      host.classList.toggle('led-light', !f.dark);
      host.style.setProperty('--led-ink', cfg.ink || f.ink);
      host.style.setProperty('--led-acc', cfg.acc || f.acc);
      host.style.setProperty('--led-script', '"' + cfg.font + '", "Great Vibes", cursive');
      host.style.setProperty('--led-sec', cfg.sec + 2 + 's');
    }
    function render() {
      applyTheme();
      layer.innerHTML = '';
      slides = buildSlides(cfg, photoList());
      // Chế độ cố định: chỉ khung tên đôi
      if (!cfg.slides || opts.fixed) slides = slides.slice(0, 1);
      if (opts.only != null) {
        // only: 0 / 'couple' = khung tên, 1 / 'date' = khung ngày (cột đứng)
        var key = typeof opts.only === 'number' ? ['couple', 'date'][opts.only] : opts.only;
        var one = slides.filter(function (s) { return s.dataset.k === key; })[0];
        if (one) slides = [one];
      }
      slides.forEach(function (s) { layer.appendChild(s); });
      idx = 0;
      show(0, true);
      schedule();
    }
    function show(i, instant) {
      slides.forEach(function (s, k) {
        s.classList.toggle('on', k === i);
        if (instant) s.classList.add('instant');
        else s.classList.remove('instant');
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (slides.length < 2 || paused) return;
      timer = setTimeout(function () { next(); }, cfg.sec * 1000);
    }
    function next(step) {
      if (slides.length < 2) return;
      idx = (idx + (step || 1) + slides.length) % slides.length;
      show(idx);
      schedule();
    }
    function loop(now) {
      if (!alive) return;
      if (visible) painter.frame(now);
      raf = requestAnimationFrame(loop);
    }
    var ro = new ResizeObserver(function () { painter.resize(); if (reduced) painter.frame(performance.now()); });
    ro.observe(host);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; });
    io.observe(host);
    painter.resize();
    render();
    if (reduced) painter.frame(performance.now());
    else raf = requestAnimationFrame(loop);

    return {
      update: function (c, ph) { cfg = clean(c); if (ph) photos = ph; painter.setCfg(cfg); render(); },
      next: next,
      pause: function (v) { paused = v == null ? !paused : v; if (paused) clearTimeout(timer); else schedule(); return paused; },
      destroy: function () { alive = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); host.innerHTML = ''; },
    };
  }

  // ===== Ảnh lưu trên máy (IndexedDB) – không tải lên máy chủ =====
  var store = {
    open: function () {
      return new Promise(function (res, rej) {
        if (!window.indexedDB) return rej(new Error('no-idb'));
        var r = indexedDB.open('soba-led', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
    },
    /** → Promise<[{ id, blob }]> */
    load: function () {
      return store.open().then(function (db) {
        return new Promise(function (res) {
          var q = db.transaction('kv').objectStore('kv').get('photos');
          q.onsuccess = function () { res(Array.isArray(q.result) ? q.result : []); };
          q.onerror = function () { res([]); };
        });
      }).catch(function () { return []; });
    },
    save: function (list) {
      return store.open().then(function (db) {
        return new Promise(function (res) {
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(list, 'photos');
          tx.oncomplete = res;
          tx.onerror = res;
        });
      }).catch(function () {});
    },
  };
  /** Thu ảnh về cạnh dài tối đa max px (JPEG) cho màn LED */
  function shrink(file, max) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bmp) {
      var k = Math.min(1, max / Math.max(bmp.width, bmp.height));
      var c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close && bmp.close();
      return new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.86); });
    });
  }

  window.SobaLED = { mount: mount, encode: encode, decode: decode, clean: clean, FX: FX, RATIOS: RATIOS, defaults: defaults, initials: initials, PHOTO_LAYOUTS: PHOTO_LAYOUTS, SAMPLE: SAMPLE, store: store, shrink: shrink };
})();
