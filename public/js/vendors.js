// Danh bạ nhà cung cấp: lưu yêu thích, so sánh (lưu trong trình duyệt), nút "Gần tôi", thư viện ảnh, thêm vào Plan cưới
(function () {
  'use strict';
  var FAV = 'soba-vendor-fav';
  var CMP = 'soba-vendor-cmp';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function read(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.map(String) : []; } catch (e) { return []; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* chế độ riêng tư */ } }

  // ===== Yêu thích =====
  function paintFav() {
    var fav = read(FAV);
    $$('[data-vfav]').forEach(function (b) {
      var on = fav.indexOf(b.getAttribute('data-vfav')) >= 0;
      b.classList.toggle('is-on', on);
      b.textContent = on ? '♥' : '♡';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var link = $('[data-vfav-link]');
    if (link) {
      link.hidden = !fav.length;
      $('[data-vfav-n]', link).textContent = fav.length;
      link.href = '/nha-cung-cap?ids=' + fav.join(',');
    }
  }
  $$('[data-vfav]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-vfav');
      var fav = read(FAV);
      var i = fav.indexOf(id);
      if (i >= 0) fav.splice(i, 1); else fav.unshift(id);
      write(FAV, fav.slice(0, 60));
      paintFav();
    });
  });

  // ===== So sánh (tối đa 3) =====
  function paintCmp() {
    var cmp = read(CMP);
    $$('[data-cmp]').forEach(function (b) { b.classList.toggle('is-on', cmp.indexOf(b.getAttribute('data-cmp')) >= 0); });
    var bar = $('[data-cmpbar]');
    if (bar) {
      bar.hidden = !cmp.length;
      $('[data-cmp-n]', bar).textContent = cmp.length;
      $('[data-cmp-go]', bar).href = '/nha-cung-cap/so-sanh?ids=' + cmp.join(',');
    }
  }
  $$('[data-cmp]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-cmp');
      var cmp = read(CMP);
      var i = cmp.indexOf(id);
      if (i >= 0) cmp.splice(i, 1);
      else { cmp.push(id); if (cmp.length > 3) cmp.shift(); }
      write(CMP, cmp);
      paintCmp();
    });
  });
  var clr = $('[data-cmp-clear]');
  if (clr) clr.addEventListener('click', function () { write(CMP, []); paintCmp(); });

  // ===== Lọc theo tỉnh: chọn là tìm luôn =====
  $$('[data-auto-submit]').forEach(function (s) { s.addEventListener('change', function () { s.form.submit(); }); });

  // ===== Gần tôi: định vị → tỉnh gần nhất =====
  var near = $('[data-near]');
  var provEl = document.getElementById('vd-provs');
  if (near && provEl) {
    var provs = JSON.parse(provEl.textContent);
    var msg = $('[data-near-msg]');
    var say = function (t) { if (msg) { msg.textContent = t; msg.hidden = false; } };
    near.addEventListener('click', function () {
      if (!navigator.geolocation) return say('Trình duyệt không hỗ trợ định vị – hãy chọn tỉnh, thành trong ô lọc.');
      near.disabled = true;
      near.textContent = '📍 Đang tìm vị trí…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var la = pos.coords.latitude;
        var lo = pos.coords.longitude;
        var best = null;
        var bd = Infinity;
        provs.forEach(function (p) {
          var d = Math.pow(p[1] - la, 2) + Math.pow((p[2] - lo) * Math.cos((la * Math.PI) / 180), 2);
          if (d < bd) { bd = d; best = p; }
        });
        var u = new URL(location.href);
        u.searchParams.set('tinh', best[0]);
        u.searchParams.delete('trang');
        u.searchParams.delete('ids');
        location.href = u.pathname + u.search;
      }, function () {
        near.disabled = false;
        near.textContent = '📍 Gần tôi';
        say('Không lấy được vị trí (bạn có thể đã chặn quyền định vị) – hãy chọn tỉnh, thành trong ô lọc.');
      }, { timeout: 10000, maximumAge: 600000 });
    });
  }

  // ===== Thư viện ảnh trang chi tiết =====
  var main = $('[data-gal-main]');
  $$('[data-gal]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (main) main.src = b.getAttribute('data-gal');
      $$('[data-gal]').forEach(function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  });

  // ===== Thêm vào bảng nhà cung cấp của Plan cưới =====
  var add = $('[data-plan-add]');
  var bootEl = document.getElementById('vd-boot');
  if (add && bootEl) {
    var boot = JSON.parse(bootEl.textContent);
    var pm = $('[data-plan-msg]');
    var show = function (t, err) { pm.innerHTML = ''; pm.appendChild(t); pm.classList.toggle('is-err', !!err); pm.hidden = false; };
    var txt = function (s, href, label) {
      var f = document.createDocumentFragment();
      f.appendChild(document.createTextNode(s + ' '));
      if (href) { var a = document.createElement('a'); a.href = href; a.textContent = label; f.appendChild(a); }
      return f;
    };
    add.addEventListener('click', function () {
      if (!boot.logged) return show(txt('Đăng nhập để lưu nhà cung cấp vào Plan cưới.', '/dang-nhap', 'Đăng nhập'), true);
      add.disabled = true;
      fetch('/api/plan-cuoi/them-ncc', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': boot.csrf },
        body: JSON.stringify({ id: add.getAttribute('data-plan-add') }),
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          add.disabled = false;
          if (x.ok) show(txt(x.j.message || 'Đã thêm vào Plan cưới.', '/plan-cuoi#nha-cung-cap', 'Mở bảng nhà cung cấp →'));
          else show(txt(x.j.error || 'Không lưu được.', x.j.upgrade ? '/nang-cap?goi=basic' : '', 'Nâng cấp Basic'), true);
        })
        .catch(function () { add.disabled = false; show(txt('Mất kết nối, vui lòng thử lại.'), true); });
    });
  }

  // ===== Quản trị: hỏi lại trước khi xoá =====
  $$('[data-confirm-delete]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (e.submitter && e.submitter.value === 'delete' && !confirm('Xoá hẳn nhà cung cấp này?')) e.preventDefault();
    });
  });

  paintFav();
  paintCmp();
})();
