/* SOBA – trang trình chiếu màn hình LED: /man-hinh-led/trinh-chieu#d=<cấu hình>[&k=1 (cột đứng: chữ lồng + ngày)] */
(function () {
  'use strict';
  var L = window.SobaLED;
  var host = document.getElementById('led-show-stage');
  var bar = document.getElementById('led-show-bar');
  var m = /[#&]d=([^&]+)/.exec(location.hash);
  var cfg = m && L ? L.decode(m[1]) : null;
  if (!cfg) {
    host.className = 'led-show-err';
    host.innerHTML = 'Đường dẫn trình chiếu không đúng hoặc đã bị cắt bớt.<br><a href="/man-hinh-led">Tạo màn hình LED mới</a>';
    bar.hidden = true;
    return;
  }
  var column = /[#&]k=1/.test(location.hash);
  document.body.style.setProperty('--ar', String(L.RATIOS[cfg.ratio]));
  var stage = L.mount(host, cfg, column ? { only: 1 } : {});
  // Ảnh cưới đã chọn trên máy này (IndexedDB) – máy khác không có ảnh thì dùng file .html tải về
  if (!column && cfg.ph) L.store.load().then(function (list) {
    var ph = list.filter(function (p) { return p && p.blob; }).map(function (p) { return URL.createObjectURL(p.blob); });
    if (ph.length) stage.update(cfg, ph);
  });
  document.getElementById('led-edit').href = '/man-hinh-led#d=' + m[1];

  // Thanh điều khiển chỉ hiện khi rê chuột / chạm, tự ẩn sau 2.5 giây
  var hideT = 0;
  function poke() {
    document.body.classList.add('ui');
    clearTimeout(hideT);
    hideT = setTimeout(function () { document.body.classList.remove('ui'); }, 2500);
  }
  ['mousemove', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, poke, { passive: true }); });
  poke();

  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  }
  var pauseBtn = bar.querySelector('[data-act="pause"]');
  function pause() { var p = stage.pause(); pauseBtn.textContent = p ? 'Chạy tiếp' : 'Tạm dừng'; }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.dataset.act;
    if (a === 'full') full();
    else if (a === 'next') stage.next(1);
    else if (a === 'prev') stage.next(-1);
    else if (a === 'pause') pause();
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'f' || e.key === 'F') full();
    else if (e.key === 'ArrowRight') stage.next(1);
    else if (e.key === 'ArrowLeft') stage.next(-1);
    else if (e.key === ' ') { e.preventDefault(); pause(); }
  });
  host.addEventListener('dblclick', full);

  // Giữ màn hình luôn sáng suốt buổi tiệc (trình duyệt hỗ trợ Wake Lock)
  var lock = null;
  function wake() {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', wake);
  wake();
})();
