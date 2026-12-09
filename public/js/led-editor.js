/* SOBA – trình tạo màn hình LED (/man-hinh-led). Lưu cấu hình ở localStorage, đường dẫn trình chiếu mang cấu hình trong phần #. */
(function () {
  'use strict';
  var L = window.SobaLED;
  if (!L) return;
  var KEY = 'soba-led-v1';
  var form = document.getElementById('led-form');
  var cfg;
  try { cfg = L.clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { cfg = L.defaults(); }
  if (!localStorage.getItem(KEY)) cfg = L.defaults();

  // ===== Sân khấu minh hoạ đầu trang (màn chính chạy slide, hai cột đứng chỉ khung ngày cưới) =====
  document.querySelectorAll('[data-led-demo]').forEach(function (el) {
    var only = el.dataset.only != null ? Number(el.dataset.only) : null;
    // sân khấu minh hoạ luôn dùng ảnh mẫu của SOBA
    L.mount(el, Object.assign({}, cfg, { ratio: el.dataset.ratio, sec: 6, ph: true, sp: true }), { only: only });
  });

  // ===== Ô chọn phông nền (mỗi ô là một màn LED thu nhỏ, cố định khung tên) =====
  var grid = document.getElementById('led-fx-grid');
  var fxBtns = {};
  Object.keys(L.FX).forEach(function (k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'led-fx';
    b.dataset.fx = k;
    b.title = L.FX[k].note;
    var st = document.createElement('div');
    b.appendChild(st);
    var cap = document.createElement('b');
    cap.textContent = L.FX[k].name;
    b.appendChild(cap);
    grid.appendChild(b);
    L.mount(st, Object.assign({}, cfg, { fx: k, ink: '', acc: '' }), { fixed: true });
    fxBtns[k] = b;
    b.addEventListener('click', function () { cfg.fx = k; cfg.ink = ''; cfg.acc = ''; sync(); changed(); });
  });

  // ===== Ảnh cô dâu chú rể: lưu trong IndexedDB của trình duyệt (không tải lên máy chủ) =====
  var MAXP = 12;
  var photos = []; // [{ id, blob, url }]
  var plBox = document.getElementById('led-pl');
  Object.keys(L.PHOTO_LAYOUTS).forEach(function (k) {
    var lb = document.createElement('label');
    lb.className = 'led-chk';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.name = 'pl.' + k;
    lb.appendChild(cb);
    lb.appendChild(document.createTextNode(' ' + L.PHOTO_LAYOUTS[k]));
    plBox.appendChild(lb);
  });
  var thumbs = document.getElementById('led-thumbs');
  var urls = function () { return photos.map(function (p) { return p.url; }); };
  function drawThumbs() {
    thumbs.innerHTML = '';
    photos.forEach(function (p, i) {
      var d = document.createElement('div');
      d.className = 'led-thumb';
      var im = document.createElement('img');
      im.src = p.url;
      im.alt = '';
      var x = document.createElement('button');
      x.type = 'button';
      x.textContent = '×';
      x.setAttribute('aria-label', 'Bỏ ảnh ' + (i + 1));
      x.addEventListener('click', function () {
        URL.revokeObjectURL(p.url);
        photos.splice(i, 1);
        savePhotos();
      });
      var n = document.createElement('small');
      n.textContent = String(i + 1);
      d.appendChild(im); d.appendChild(x); d.appendChild(n);
      thumbs.appendChild(d);
    });
    document.getElementById('led-clear-photo').hidden = !photos.length;
    document.getElementById('led-add-photo').textContent = photos.length ? '＋ Thêm ảnh (' + photos.length + '/' + MAXP + ')' : '＋ Thêm ảnh';
  }
  function savePhotos() {
    drawThumbs();
    L.store.save(photos.map(function (p) { return { id: p.id, blob: p.blob }; }));
    stage.update(cfg, urls());
  }
  var fileIn = document.getElementById('led-file');
  document.getElementById('led-add-photo').addEventListener('click', function () {
    if (photos.length >= MAXP) return say('Tối đa ' + MAXP + ' ảnh – bỏ bớt ảnh trước khi thêm');
    fileIn.click();
  });
  fileIn.addEventListener('change', function () {
    var list = Array.prototype.slice.call(fileIn.files, 0, MAXP - photos.length);
    fileIn.value = '';
    if (!list.length) return;
    say('Đang xử lý ' + list.length + ' ảnh…');
    Promise.all(list.map(function (f) { return L.shrink(f, 1920).catch(function () { return null; }); })).then(function (bs) {
      bs.forEach(function (b) { if (b) photos.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), blob: b, url: URL.createObjectURL(b) }); });
      cfg.ph = true;
      cfg.sp = false;
      sync();
      savePhotos();
      changed();
      say('Đã thêm ảnh – xem các khung ảnh bên phải');
    });
  });
  document.getElementById('led-clear-photo').addEventListener('click', function () {
    if (!window.confirm('Xoá hết ảnh đã chọn khỏi màn hình LED?')) return;
    photos.forEach(function (p) { URL.revokeObjectURL(p.url); });
    photos = [];
    savePhotos();
  });
  document.getElementById('led-sample').addEventListener('click', function () {
    cfg.ph = true;
    cfg.sp = true;
    changed();
    if (photos.length) say('Bạn đã có ảnh riêng – màn hình dùng ảnh của bạn trước');
    else say('Đang dùng ảnh mẫu của SOBA – thay bằng ảnh cưới của bạn khi sẵn sàng');
  });

  // ===== Xem trước chính =====
  var pv = document.getElementById('led-preview');
  var stage = L.mount(pv, cfg);
  L.store.load().then(function (list) {
    photos = list.filter(function (p) { return p && p.blob; }).map(function (p) { return { id: p.id, blob: p.blob, url: URL.createObjectURL(p.blob) }; });
    drawThumbs();
    if (photos.length) stage.update(cfg, urls());
  });
  document.getElementById('led-next').addEventListener('click', function () { stage.next(); });
  var ratioBtns = document.querySelectorAll('#led-ratio button');
  ratioBtns.forEach(function (b) {
    b.addEventListener('click', function () { cfg.ratio = b.dataset.r; changed(); });
  });

  // ===== Form ↔ cấu hình =====
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, cfg); }
  function set(path, v) {
    var ks = path.split('.');
    var o = cfg;
    for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]];
    o[ks[ks.length - 1]] = v;
  }
  function sync() {
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      var v = get(el.name);
      if (el.type === 'checkbox') el.checked = !!v;
      else if (el.type === 'color') el.value = v || (el.name === 'ink' ? L.FX[cfg.fx].ink : L.FX[cfg.fx].acc);
      else el.value = v == null ? '' : v;
    });
    Object.keys(fxBtns).forEach(function (k) { fxBtns[k].setAttribute('aria-pressed', String(k === cfg.fx)); });
    ratioBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === cfg.ratio)); });
    document.getElementById('led-sec-v').textContent = cfg.sec;
    var auto = document.getElementById('led-lunar-auto');
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cfg.date || '');
    auto.textContent = m && window.SobaCV ? '– tự tính: ' + window.SobaCV.lunarText(new Date(+m[1], +m[2] - 1, +m[3])) : '';
  }
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.name) return;
    var v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    set(el.name, v);
    if (el.name === 'sec') document.getElementById('led-sec-v').textContent = v;
    changed(el.type === 'range' || el.type === 'color');
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('led-reset-color').addEventListener('click', function () { cfg.ink = ''; cfg.acc = ''; sync(); changed(); });

  // ===== Đường dẫn trình chiếu =====
  var urlIn = document.getElementById('led-url');
  function links() {
    var base = location.origin + '/man-hinh-led/trinh-chieu#d=';
    var main = base + L.encode(cfg);
    var col = base + L.encode(Object.assign({}, cfg, { ratio: '9:16' })) + '&k=1';
    urlIn.value = main;
    document.getElementById('led-play').href = main;
    document.getElementById('led-play-col').href = col;
  }
  var tmr = 0;
  function changed(light) {
    cfg = L.clean(cfg);
    sync();
    pv.dataset.r = cfg.ratio;
    clearTimeout(tmr);
    // thanh trượt / màu: chờ một nhịp rồi mới dựng lại chữ cho mượt
    tmr = setTimeout(function () {
      stage.update(cfg);
      links();
      try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* bộ nhớ đầy */ }
    }, light ? 120 : 250);
  }
  var toast = document.getElementById('led-toast');
  function say(t) {
    toast.textContent = t;
    toast.classList.add('on');
    setTimeout(function () { toast.classList.remove('on'); }, 2200);
  }
  document.getElementById('led-copy').addEventListener('click', function () {
    urlIn.select();
    (navigator.clipboard ? navigator.clipboard.writeText(urlIn.value) : Promise.reject())
      .then(function () { say('Đã sao chép đường dẫn trình chiếu'); })
      .catch(function () { document.execCommand('copy'); say('Đã sao chép đường dẫn trình chiếu'); });
  });

  // ===== Tải file trình chiếu .html (kèm ảnh, chạy không cần mạng trên máy nối màn LED) =====
  function toDataUrl(blob) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); });
  }
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
  var js = function (o) { return JSON.stringify(o).replace(/</g, '\\u003c'); };
  document.getElementById('led-dl').addEventListener('click', function () {
    var btn = this;
    btn.disabled = true;
    say('Đang đóng gói file trình chiếu…');
    var c2 = L.clean(cfg);
    // âm lịch tính sẵn (file tải về không kèm bộ lịch)
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c2.date || '');
    if (!c2.lunar && m && window.SobaCV) c2.lunar = window.SobaCV.lunarText(new Date(+m[1], +m[2] - 1, +m[3]));
    var srcs = !c2.ph ? [] : photos.length ? photos.map(function (p) { return p.blob; }) : c2.sp ? L.SAMPLE : [];
    var pics = Promise.all(srcs.map(function (x) {
      return (typeof x === 'string' ? fetch(x).then(function (r) { return r.blob(); }) : Promise.resolve(x)).then(toDataUrl);
    }));
    Promise.all([
      fetch('/css/led.css').then(function (r) { return r.text(); }),
      fetch('/js/led.js').then(function (r) { return r.text(); }),
      pics,
    ]).then(function (all) {
      var boot = '(function(){var cfg=' + js(c2) + ',ph=' + js(all[2]) + ';var L=window.SobaLED;document.body.style.setProperty("--ar",String(L.RATIOS[cfg.ratio]));' +
        'var st=L.mount(document.getElementById("led-show-stage"),cfg,{photos:ph});' +
        'function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(function(){});}' +
        'document.addEventListener("dblclick",full);window.addEventListener("keydown",function(e){if(e.key==="f"||e.key==="F")full();else if(e.key==="ArrowRight")st.next(1);else if(e.key==="ArrowLeft")st.next(-1);else if(e.key===" "){e.preventDefault();st.pause();}});' +
        'if("wakeLock" in navigator)navigator.wakeLock.request("screen").catch(function(){});})();';
      var html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<title>Màn hình LED – ' + esc(c2.g + ' & ' + c2.b) + '</title>' +
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Alex+Brush&family=Dancing+Script:wght@500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500&family=Playfair+Display:wght@500&family=Noto+Serif:wght@500&family=Be+Vietnam+Pro:wght@500;600&display=swap">' +
        '<style>' + all[0] + '\n.led-file-hint{position:fixed;left:0;right:0;bottom:14px;text-align:center;font:500 13px/1.4 sans-serif;color:#fff;opacity:.8;animation:ledHintOut 1s ease 6s forwards;pointer-events:none}@keyframes ledHintOut{to{opacity:0}}</style></head>' +
        '<body class="led-show"><div id="led-show-stage"></div><p class="led-file-hint">Nhấp đúp hoặc phím F: toàn màn hình · ← → chuyển khung · phím cách: tạm dừng</p>' +
        '<script>' + all[1].replace(/<\/script/gi, '<\\/script') + '<\/script><script>' + boot + '<\/script></body></html>';
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      var slug = (c2.g + '-' + c2.b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
      a.download = 'man-hinh-led-' + (slug || 'soba') + '.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      say('Đã tải file – mở bằng Chrome/Edge trên máy nối màn LED');
    }).catch(function () { say('Chưa đóng gói được file, thử lại'); }).then(function () { btn.disabled = false; });
  });

  // Mở lại từ đường dẫn trình chiếu (nút "Sửa")
  var hm = /[#&]d=([^&]+)/.exec(location.hash);
  if (hm) {
    var c = L.decode(hm[1]);
    if (c) cfg = c;
  }
  pv.dataset.r = cfg.ratio;
  sync();
  stage.update(cfg);
  links();
})();
