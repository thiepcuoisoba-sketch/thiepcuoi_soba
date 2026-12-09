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
    L.mount(el, Object.assign({}, cfg, { ratio: el.dataset.ratio, sec: 6 }), { only: only });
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

  // ===== Xem trước chính =====
  var pv = document.getElementById('led-preview');
  var stage = L.mount(pv, cfg);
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
