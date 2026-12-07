/* Plan Cưới – công cụ Tính Kim Lâu & Xem tuổi vợ chồng (tính trên trình duyệt, dùng âm lịch của cv-render.js) */
(function () {
  'use strict';
  var CV = window.SobaCV;
  if (!CV) return;
  var CAN = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
  var CHI = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
  var CON = { 'Tý': 'chuột', 'Sửu': 'trâu', 'Dần': 'hổ', 'Mão': 'mèo', 'Thìn': 'rồng', 'Tỵ': 'rắn', 'Ngọ': 'ngựa', 'Mùi': 'dê', 'Thân': 'khỉ', 'Dậu': 'gà', 'Tuất': 'chó', 'Hợi': 'lợn' };
  function canChi(y) { return CAN[((y % 10) + 10) % 10] + ' ' + CHI[((y % 12) + 12) % 12]; }
  function chiOf(y) { return CHI[((y % 12) + 12) % 12]; }
  function canOf(y) { return CAN[((y % 10) + 10) % 10]; }
  function lunarYearOf(v) {
    if (!v) return null;
    var a = v.split('-').map(Number);
    return CV.toLunar(a[2], a[1], a[0])[2];
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }

  // ===== Kim Lâu & Tam Tai =====
  var KL = { 1: ['Kim Lâu Thân', 'ảnh hưởng tới bản thân người con gái'], 3: ['Kim Lâu Thê', 'theo dân gian ảnh hưởng tới người chồng'], 6: ['Kim Lâu Tử', 'theo dân gian ảnh hưởng tới con cái'], 8: ['Kim Lâu Lục Súc', 'theo dân gian ảnh hưởng tới kinh tế, tài sản'] };
  var TAM_TAI = [
    [['Thân', 'Tý', 'Thìn'], ['Dần', 'Mão', 'Thìn']],
    [['Dần', 'Ngọ', 'Tuất'], ['Thân', 'Dậu', 'Tuất']],
    [['Tỵ', 'Dậu', 'Sửu'], ['Hợi', 'Tý', 'Sửu']],
    [['Hợi', 'Mão', 'Mùi'], ['Tỵ', 'Ngọ', 'Mùi']],
  ];
  function tamTaiYears(birthChi) {
    for (var i = 0; i < TAM_TAI.length; i++) if (TAM_TAI[i][0].indexOf(birthChi) >= 0) return TAM_TAI[i][1];
    return [];
  }
  function checkYear(by, wy) {
    var age = wy - by + 1;
    var r = age % 9;
    return { age: age, kl: KL[r] || null, tt: tamTaiYears(chiOf(by)).indexOf(chiOf(wy)) >= 0 };
  }
  var klForm = $('kl-form');
  if (klForm) {
    klForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var out = $('kl-out');
      var bd = $('kl-birth').value;
      var wdv = $('kl-wdate').value;
      var wyv = Number($('kl-wyear').value);
      if (!bd) { out.innerHTML = '<p class="pt-err">Nhập ngày sinh dương lịch của cô dâu.</p>'; return; }
      var by = lunarYearOf(bd);
      var wy = wdv ? lunarYearOf(wdv) : wyv;
      if (!wy) { out.innerHTML = '<p class="pt-err">Chọn năm cưới hoặc ngày cưới.</p>'; return; }
      var name = ($('kl-name').value || 'Cô dâu').trim();
      var c = checkYear(by, wy);
      var ok = !c.kl && !c.tt;
      var html = '<div class="pt-result ' + (c.kl ? 'bad' : ok ? 'good' : 'warn') + '">';
      html += '<p class="pt-big">' + (c.kl ? 'Phạm ' + c.kl[0] : 'Không phạm Kim Lâu') + '</p>';
      html += '<p>' + esc(name) + ' sinh năm âm lịch <b>' + by + ' (' + canChi(by) + ' – tuổi con ' + CON[chiOf(by)] + ')</b>, cưới năm âm lịch <b>' + wy + ' (' + canChi(wy) + ')</b> → tuổi mụ <b>' + c.age + '</b>. ' + c.age + ' chia 9 dư <b>' + (c.age % 9) + '</b>' + (c.kl ? ' – ' + c.kl[1] + '.' : ' – không rơi vào các số dư 1, 3, 6, 8.') + '</p>';
      html += '<p>Tam Tai: ' + (c.tt ? '<b>năm ' + chiOf(wy) + ' là năm Tam Tai</b> của tuổi ' + chiOf(by) + ' (các năm ' + tamTaiYears(chiOf(by)).join(', ') + ').' : 'không phạm (tuổi ' + chiOf(by) + ' gặp Tam Tai vào các năm ' + tamTaiYears(chiOf(by)).join(', ') + ').') + '</p>';
      html += '</div>';
      var rows = '';
      var firstGood = null;
      for (var y = wy; y < wy + 10; y++) {
        var k = checkYear(by, y);
        if (!k.kl && !k.tt && firstGood === null) firstGood = y;
        rows += '<tr class="' + (k.kl ? 'bad' : k.tt ? 'warn' : 'good') + '"><td>' + y + '</td><td>' + canChi(y) + '</td><td>' + k.age + '</td><td>' + (k.kl ? k.kl[0] : '—') + '</td><td>' + (k.tt ? 'Tam Tai' : '—') + '</td></tr>';
      }
      if (!ok && firstGood) html += '<p class="pt-tip">💡 Năm gần nhất không phạm Kim Lâu và Tam Tai: <b>' + firstGood + ' (' + canChi(firstGood) + ')</b>.</p>';
      html += '<h3>10 năm tới</h3><div class="pt-table"><table><thead><tr><th>Năm âm lịch</th><th>Can chi</th><th>Tuổi mụ</th><th>Kim Lâu</th><th>Tam Tai</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      if (wdv) html += '<p class="pt-note">Ngày cưới ' + wdv.split('-').reverse().join('/') + ' là ngày ' + esc(CV.lunarText(new Date(wdv + 'T00:00:00'))) + ' âm lịch.</p>';
      out.innerHTML = html;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ===== Xem tuổi vợ chồng =====
  var NAP_AM = [
    ['Hải Trung Kim', 'Kim'], ['Lư Trung Hỏa', 'Hỏa'], ['Đại Lâm Mộc', 'Mộc'], ['Lộ Bàng Thổ', 'Thổ'], ['Kiếm Phong Kim', 'Kim'],
    ['Sơn Đầu Hỏa', 'Hỏa'], ['Giản Hạ Thủy', 'Thủy'], ['Thành Đầu Thổ', 'Thổ'], ['Bạch Lạp Kim', 'Kim'], ['Dương Liễu Mộc', 'Mộc'],
    ['Tuyền Trung Thủy', 'Thủy'], ['Ốc Thượng Thổ', 'Thổ'], ['Tích Lịch Hỏa', 'Hỏa'], ['Tùng Bách Mộc', 'Mộc'], ['Trường Lưu Thủy', 'Thủy'],
    ['Sa Trung Kim', 'Kim'], ['Sơn Hạ Hỏa', 'Hỏa'], ['Bình Địa Mộc', 'Mộc'], ['Bích Thượng Thổ', 'Thổ'], ['Kim Bạch Kim', 'Kim'],
    ['Phú Đăng Hỏa', 'Hỏa'], ['Thiên Hà Thủy', 'Thủy'], ['Đại Trạch Thổ', 'Thổ'], ['Thoa Xuyến Kim', 'Kim'], ['Tang Đố Mộc', 'Mộc'],
    ['Đại Khê Thủy', 'Thủy'], ['Sa Trung Thổ', 'Thổ'], ['Thiên Thượng Hỏa', 'Hỏa'], ['Thạch Lựu Mộc', 'Mộc'], ['Đại Hải Thủy', 'Thủy'],
  ];
  function napAm(y) { var i = (((y - 4) % 60) + 60) % 60; return NAP_AM[Math.floor(i / 2)]; }
  var SINH = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' };
  var KHAC = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' };
  function menhRel(a, b) {
    if (a === b) return [1, 'Bình hoà – cùng mệnh ' + a + ', dễ đồng cảm.'];
    if (SINH[a] === b || SINH[b] === a) return [2, 'Tương sinh – ' + (SINH[a] === b ? a + ' sinh ' + b : b + ' sinh ' + a) + ', hỗ trợ nhau rất tốt.'];
    return [0, 'Tương khắc – ' + (KHAC[a] === b ? a + ' khắc ' + b : b + ' khắc ' + a) + ', cần nhường nhịn nhiều hơn.'];
  }
  var CAN_HOP = [['Giáp', 'Kỷ'], ['Ất', 'Canh'], ['Bính', 'Tân'], ['Đinh', 'Nhâm'], ['Mậu', 'Quý']];
  var CAN_XUNG = [['Giáp', 'Canh'], ['Ất', 'Tân'], ['Bính', 'Nhâm'], ['Đinh', 'Quý'], ['Mậu', 'Giáp'], ['Kỷ', 'Ất'], ['Canh', 'Bính'], ['Tân', 'Đinh'], ['Nhâm', 'Mậu'], ['Quý', 'Kỷ']];
  function pair(list, a, b) { return list.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function canRel(a, b) {
    if (pair(CAN_HOP, a, b)) return [2, 'Thiên can tương hợp (' + a + ' – ' + b + ').'];
    if (pair(CAN_XUNG, a, b)) return [0, 'Thiên can tương phá (' + a + ' – ' + b + ').'];
    return [1, 'Thiên can bình hoà (' + a + ' – ' + b + ').'];
  }
  var TAM_HOP = [['Thân', 'Tý', 'Thìn'], ['Dần', 'Ngọ', 'Tuất'], ['Tỵ', 'Dậu', 'Sửu'], ['Hợi', 'Mão', 'Mùi']];
  var LUC_HOP = [['Tý', 'Sửu'], ['Dần', 'Hợi'], ['Mão', 'Tuất'], ['Thìn', 'Dậu'], ['Tỵ', 'Thân'], ['Ngọ', 'Mùi']];
  var LUC_XUNG = [['Tý', 'Ngọ'], ['Sửu', 'Mùi'], ['Dần', 'Thân'], ['Mão', 'Dậu'], ['Thìn', 'Tuất'], ['Tỵ', 'Hợi']];
  var LUC_HAI = [['Tý', 'Mùi'], ['Sửu', 'Ngọ'], ['Dần', 'Tỵ'], ['Mão', 'Thìn'], ['Thân', 'Hợi'], ['Dậu', 'Tuất']];
  function chiRel(a, b) {
    if (a !== b && TAM_HOP.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; })) return [2, 'Địa chi Tam hợp (' + a + ' – ' + b + ').'];
    if (pair(LUC_HOP, a, b)) return [2, 'Địa chi Lục hợp (' + a + ' – ' + b + ').'];
    if (pair(LUC_XUNG, a, b)) return [0, 'Địa chi Lục xung (' + a + ' – ' + b + ').'];
    if (pair(LUC_HAI, a, b)) return [0, 'Địa chi Lục hại (' + a + ' – ' + b + ').'];
    return [1, 'Địa chi bình hoà (' + a + ' – ' + b + ').'];
  }
  var xtForm = $('xt-form');
  if (xtForm) {
    xtForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var out = $('xt-out');
      var g = $('xt-groom').value, b = $('xt-bride').value;
      if (!g || !b) { out.innerHTML = '<p class="pt-err">Nhập ngày sinh dương lịch của cả hai người.</p>'; return; }
      var gy = lunarYearOf(g), byy = lunarYearOf(b);
      var gm = napAm(gy), bm = napAm(byy);
      var r1 = menhRel(gm[1], bm[1]), r2 = canRel(canOf(gy), canOf(byy)), r3 = chiRel(chiOf(gy), chiOf(byy));
      var score = Math.round(((r1[0] * 2 + r2[0] + r3[0] * 2) / 10) * 10);
      var verdict = score >= 8 ? 'Rất hợp' : score >= 6 ? 'Khá hợp' : score >= 4 ? 'Bình thường' : 'Cần lưu ý';
      var card = function (who, y, m) { return '<div class="pt-person"><small>' + who + '</small><b>' + y + ' · ' + canChi(y) + '</b><span>Tuổi con ' + CON[chiOf(y)] + ' · Mệnh ' + m[1] + ' (' + m[0] + ')</span></div>'; };
      var html = '<div class="pt-people">' + card('Chồng', gy, gm) + '<span class="pt-heart">❤</span>' + card('Vợ', byy, bm) + '</div>';
      html += '<div class="pt-result ' + (score >= 6 ? 'good' : score >= 4 ? 'warn' : 'bad') + '"><p class="pt-big">' + verdict + ' · ' + score + '/10 điểm</p>';
      html += '<ul class="pt-list"><li><b>Ngũ hành mệnh:</b> ' + r1[1] + '</li><li><b>Thiên can:</b> ' + r2[1] + '</li><li><b>Địa chi:</b> ' + r3[1] + '</li></ul></div>';
      html += '<p class="pt-note">Điểm tham khảo: mệnh và địa chi tính hệ số 2, thiên can hệ số 1. Năm sinh đã đổi sang âm lịch (người sinh trước Tết tính vào năm âm lịch trước).</p>';
      out.innerHTML = html;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
})();
