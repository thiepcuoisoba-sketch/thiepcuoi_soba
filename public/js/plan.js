/* Plan Cưới – ứng dụng lập kế hoạch đám cưới (SOBA, 07/12/2026)
 * mode: 'full' (Basic+), 'free' (gói Miễn phí – dùng thử), 'demo' (chưa đăng nhập – lưu trên máy) */
(function () {
  'use strict';
  var bootEl = document.getElementById('pl-boot');
  var root = document.getElementById('pl-app');
  if (!bootEl || !root) return;
  var B = JSON.parse(bootEl.textContent);
  var C = B.C;
  var mode = B.mode;
  var full = mode === 'full';
  var LS = 'soba-plan-demo';

  function empty() {
    return {
      info: { groom: '', bride: '', date: '', time: '', venue: '', address: '', budget: 0, groomFather: '', groomMother: '', brideFather: '', brideMother: '', mc: '', link: '', province: '' },
      done: {}, custom: [], hidden: [], expenses: [], catBudget: {}, vendors: {}, appts: [], dayplan: [], gifts: [],
      guests: { trai: 0, gai: 0, perTable: 10, reserve: 10, pricePerTable: 0, giftAvg: 0 },
    };
  }
  var P = B.plan;
  if (!P) {
    try { P = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { P = null; }
  }
  P = Object.assign(empty(), P || {});
  P.info = Object.assign(empty().info, P.info || {});
  P.guests = Object.assign(empty().guests, P.guests || {});
  if (!Array.isArray(P.gifts)) P.gifts = [];

  // ===== Tiện ích =====
  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'value') n.value = v;
      else if (k === 'checked') n.checked = !!v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function vnd(n) { return (Math.round(Number(n) || 0)).toLocaleString('vi-VN') + 'đ'; }
  function trieu(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';
    if (n >= 1e6) return (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu';
    return vnd(n);
  }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function parseD(s) { if (!s) return null; var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function fmtD(d) { return d ? ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() : ''; }
  function lunarShort(d) {
    if (!d || !window.SobaCV) return '';
    var l = window.SobaCV.toLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
    return l[0] + '/' + l[1] + (l[3] ? 'n' : '') + ' ÂL';
  }
  function downloadCsv(name, rows) {
    var esc = function (v) { v = String(v === undefined || v === null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var csv = '﻿' + rows.map(function (r) { return r.map(esc).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function daysLeft() { var d = parseD(P.info.date); return d ? Math.round((d - today()) / 86400000) : null; }
  function dueOf(days) { var d = parseD(P.info.date); if (!d) return null; return new Date(d.getTime() - days * 86400000); }
  function moneyInput(val, onchange, ph) {
    var inp = h('input', { type: 'text', inputmode: 'numeric', class: 'pl-in', placeholder: ph || '0', value: val ? Number(val).toLocaleString('vi-VN') : '' });
    inp.addEventListener('input', function () {
      var raw = inp.value.replace(/\D/g, '').slice(0, 13);
      inp.value = raw ? Number(raw).toLocaleString('vi-VN') : '';
      onchange(Number(raw) || 0);
    });
    return inp;
  }

  // ===== Lưu tự động =====
  var saveTimer = null;
  var statusEl = document.getElementById('pl-save');
  function setStatus(t) { if (statusEl) statusEl.textContent = t; }
  function save() {
    setStatus('Đang lưu…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      if (mode === 'demo') {
        try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) { /* đầy bộ nhớ */ }
        setStatus('Đã lưu trên máy này');
        return;
      }
      fetch('/api/plan-cuoi', { method: 'POST', headers: { 'content-type': 'application/json', 'x-csrf-token': B.csrf }, body: JSON.stringify({ plan: P }), credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); setStatus('Đã lưu ✓'); })
        .catch(function () { setStatus('Chưa lưu được – kiểm tra mạng'); });
    }, 700);
  }

  // ===== Khoá tính năng =====
  function lockBox(title, text) {
    var btns = mode === 'demo'
      ? [h('a', { class: 'btn btn-primary', href: '/dang-ky' }, ['Đăng ký miễn phí']), h('a', { class: 'btn btn-outline', href: '/bang-gia#plan-cuoi' }, ['Xem ưu đãi gói Basic'])]
      : [h('a', { class: 'btn btn-primary', href: '/nang-cap?goi=basic' }, ['Nâng cấp Basic – mở khoá tất cả']), h('a', { class: 'btn btn-outline', href: '/bang-gia#plan-cuoi' }, ['So sánh gói'])];
    return h('div', { class: 'pl-lock' }, [
      h('span', { class: 'pl-lock-ic', 'aria-hidden': 'true', text: '🔒' }),
      h('h3', { text: title }),
      h('p', { text: text }),
      h('div', { class: 'pl-lock-btns' }, btns),
    ]);
  }
  function lockTag() { return h('span', { class: 'pl-tag-lock', text: 'Basic' }); }

  // ===== Tab =====
  var TABS = [
    ['tong-quan', 'Tổng quan', '🏠'],
    ['viec-can-lam', 'Việc cần làm', '✅'],
    ['ngan-sach', 'Ngân sách', '💰'],
    ['nha-cung-cap', 'Nhà cung cấp', '📋'],
    ['khach-moi', 'Khách mời', '👥'],
    ['lich-hen', 'Lịch hẹn', '📅'],
    ['tai-lieu', 'Tài liệu in', '🖨️'],
  ];
  var LOCKED_TABS = { 'nha-cung-cap': 1, 'khach-moi': 1, 'lich-hen': 1 };
  var tab = (location.hash || '').slice(1);
  if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'tong-quan';
  var tabsEl = document.getElementById('pl-tabs');
  var body = h('div', { class: 'pl-body' });
  root.appendChild(body);

  function renderTabs() {
    tabsEl.innerHTML = '';
    TABS.forEach(function (t) {
      var b = h('button', { type: 'button', class: 'pl-tab' + (tab === t[0] ? ' is-on' : ''), role: 'tab', 'aria-selected': tab === t[0] ? 'true' : 'false', onclick: function () { go(t[0]); } }, [
        h('span', { 'aria-hidden': 'true', text: t[2] }), t[1], !full && LOCKED_TABS[t[0]] ? lockTag() : null,
      ]);
      tabsEl.appendChild(b);
    });
  }
  function go(t) {
    tab = t;
    if (history.replaceState) history.replaceState(null, '', '#' + t);
    render();
    var top = tabsEl.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  // ===== Đầu trang: đếm ngược + thông tin cưới =====
  var headEl = document.getElementById('pl-head');
  function allTasks() {
    var hid = {};
    P.hidden.forEach(function (k) { hid[k] = 1; });
    var list = C.TASKS.filter(function (t) { return !hid[t.id]; }).map(function (t) { return { id: t.id, s: t.s, title: t.title, hint: t.hint, due: dueOf(t.days), base: true }; });
    P.custom.forEach(function (t) { list.push({ id: t.id, s: t.s, title: t.title, hint: '', due: parseD(t.due), base: false }); });
    return list;
  }
  function progress() {
    var l = allTasks();
    var d = l.filter(function (t) { return P.done[t.id]; }).length;
    return { done: d, total: l.length, pct: l.length ? Math.round((d / l.length) * 100) : 0 };
  }
  function renderHead() {
    headEl.innerHTML = '';
    var dl = daysLeft();
    var pr = progress();
    var names = (P.info.groom || 'Chú rể') + ' & ' + (P.info.bride || 'Cô dâu');
    var lunar = '';
    var wd = parseD(P.info.date);
    if (wd && window.SobaCV) lunar = 'Âm lịch: ' + window.SobaCV.lunarText(wd);
    var big = dl === null ? h('div', { class: 'pl-cd-empty' }, ['Chưa có ngày cưới']) : dl > 0 ? h('div', { class: 'pl-cd' }, [h('strong', { text: String(dl) }), h('span', { text: 'ngày nữa là tới ngày cưới' })]) : dl === 0 ? h('div', { class: 'pl-cd' }, [h('strong', { text: '💍' }), h('span', { text: 'Hôm nay là ngày cưới!' })]) : h('div', { class: 'pl-cd' }, [h('strong', { text: String(-dl) }), h('span', { text: 'ngày kể từ ngày cưới' })]);
    headEl.appendChild(h('div', { class: 'pl-hero-card' }, [
      h('div', { class: 'pl-hero-left' }, [
        h('p', { class: 'pl-names', text: names }),
        big,
        h('p', { class: 'pl-date', text: wd ? ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][wd.getDay()] + ', ' + fmtD(wd) + (P.info.time ? ' · ' + P.info.time : '') : 'Nhập ngày cưới để SOBA tự xếp hạn cho từng việc' }),
        lunar ? h('p', { class: 'pl-lunar', text: lunar }) : null,
      ]),
      h('div', { class: 'pl-hero-right' }, [
        h('div', { class: 'pl-ring', style: '--p:' + pr.pct }, [h('span', { text: pr.pct + '%' })]),
        h('p', { class: 'pl-ring-label', text: 'Đã xong ' + pr.done + '/' + pr.total + ' việc' }),
      ]),
    ]));
    headEl.appendChild(infoForm());
  }

  var infoOpen = !P.info.date;
  function field(label, key, type, ph, wide) {
    var inp = h('input', { class: 'pl-in', type: type || 'text', value: P.info[key] || '', placeholder: ph || '', maxlength: type ? null : 120 });
    inp.addEventListener('change', function () { P.info[key] = inp.value.trim(); save(); renderHead(); render(); });
    return h('label', { class: 'pl-field' + (wide ? ' wide' : '') }, [h('span', { text: label }), inp]);
  }
  function infoForm() {
    var det = h('details', { class: 'pl-info', open: infoOpen ? true : null });
    det.addEventListener('toggle', function () { infoOpen = det.open; });
    det.appendChild(h('summary', {}, ['✏️ Thông tin đám cưới', h('small', { text: 'Tên, ngày giờ, nơi tổ chức, bố mẹ hai bên – dùng để xếp lịch và điền sẵn vào tài liệu in' })]));
    var budget = h('label', { class: 'pl-field' }, [h('span', { text: 'Tổng ngân sách dự kiến (đ)' }), moneyInput(P.info.budget, function (v) { P.info.budget = v; save(); })]);
    budget.querySelector('input').addEventListener('change', function () { render(); });
    det.appendChild(h('div', { class: 'pl-grid' }, [
      field('Tên chú rể', 'groom', null, 'VD: Minh Anh'),
      field('Tên cô dâu', 'bride', null, 'VD: Thu Hà'),
      field('Ngày cưới (dương lịch)', 'date', 'date'),
      field('Giờ đón khách', 'time', 'time'),
      field('Nhà hàng / nơi tổ chức', 'venue', null, 'VD: Trung tâm tiệc cưới …'),
      field('Địa chỉ', 'address', null, 'Số nhà, đường, quận/huyện'),
      (function () {
        var sel = h('select', { class: 'pl-in' }, [h('option', { value: '', text: '– Chọn tỉnh, thành –' })].concat((C.PROVINCES || []).map(function (p) {
          return h('option', { value: p[0], selected: P.info.province === p[0] ? true : null, text: p[1] });
        })));
        sel.addEventListener('change', function () { P.info.province = sel.value; save(); render(); });
        return h('label', { class: 'pl-field' }, [h('span', { text: 'Tỉnh, thành tổ chức cưới' }), sel]);
      })(),
      budget,
      field('Link thiệp cưới online', 'link', 'url', 'https://thiepcuoisoba.com/t/…'),
      field('Bố chú rể', 'groomFather', null, 'Ông …'),
      field('Mẹ chú rể', 'groomMother', null, 'Bà …'),
      field('Bố cô dâu', 'brideFather', null, 'Ông …'),
      field('Mẹ cô dâu', 'brideMother', null, 'Bà …'),
      field('MC dẫn tiệc', 'mc', null, 'Tên MC'),
    ]));
    return det;
  }

  // ===== Tab Tổng quan =====
  function spentTotals() {
    var t = { amount: 0, paid: 0, trai: 0, gai: 0, chung: 0 };
    P.expenses.forEach(function (e) { t.amount += e.amount; t.paid += e.paid; t[e.side] += e.amount; });
    return t;
  }
  function statCard(ic, label, value, sub, go2) {
    return h('button', { type: 'button', class: 'pl-stat', onclick: go2 ? function () { go(go2); } : null }, [
      h('span', { class: 'pl-stat-ic', 'aria-hidden': 'true', text: ic }),
      h('span', { class: 'pl-stat-tx' }, [h('small', { text: label }), h('strong', { text: value }), sub ? h('em', { text: sub }) : null]),
    ]);
  }
  function upcoming(n) {
    var t0 = today();
    return allTasks().filter(function (t) { return !P.done[t.id] && (full || C.TRIAL.stages.indexOf(t.s) >= 0 || !t.base); })
      .sort(function (a, b) { return (a.due ? a.due.getTime() : 9e15) - (b.due ? b.due.getTime() : 9e15) || a.s - b.s; })
      .slice(0, n).map(function (t) { t.late = t.due && t.due < t0; return t; });
  }
  function renderOverview() {
    var s = spentTotals();
    var vb = C.VENDOR_GROUPS.reduce(function (a, g) { return a + g.items.length; }, 0);
    var booked = Object.keys(P.vendors).filter(function (k) { return P.vendors[k].st >= 2; }).length;
    var guests = P.guests.trai + P.guests.gai;
    body.appendChild(h('div', { class: 'pl-stats' }, [
      statCard('✅', 'Việc cần làm', progress().done + '/' + progress().total, 'đã xong', 'viec-can-lam'),
      statCard('💰', 'Đã chi / ngân sách', trieu(s.amount), P.info.budget ? 'trên ' + trieu(P.info.budget) : 'Chưa đặt ngân sách', 'ngan-sach'),
      statCard('📋', 'Nhà cung cấp đã đặt', full ? booked + '/' + vb : '🔒', full ? 'hạng mục' : 'Gói Basic', 'nha-cung-cap'),
      statCard('👥', 'Khách mời dự kiến', full ? String(guests) : '🔒', full ? 'người' : 'Gói Basic', 'khach-moi'),
    ]));
    var up = upcoming(6);
    var list = h('ul', { class: 'pl-up' });
    if (!up.length) list.appendChild(h('li', { class: 'pl-muted', text: 'Tuyệt vời! Không còn việc nào đang chờ.' }));
    up.forEach(function (t) {
      list.appendChild(h('li', { class: t.late ? 'late' : '' }, [
        checkBox(t),
        h('span', { class: 'pl-up-tx' }, [t.title, h('small', { text: t.due ? (t.late ? 'Quá hạn · ' : 'Hạn ') + fmtD(t.due) : 'Giai đoạn ' + t.s })]),
      ]));
    });
    body.appendChild(h('section', { class: 'pl-card' }, [
      h('div', { class: 'pl-card-head' }, [h('h2', { text: 'Việc nên làm sắp tới' }), h('button', { type: 'button', class: 'pl-link', onclick: function () { go('viec-can-lam'); } }, ['Xem tất cả →'])]),
      list,
    ]));
    var t1 = today();
    var dueSoon = P.expenses.filter(function (e) { return e.amount > e.paid && e.due && (parseD(e.due) - t1) / 86400000 <= 30; })
      .sort(function (a, b) { return parseD(a.due) - parseD(b.due); }).slice(0, 5);
    if (dueSoon.length) {
      var ul2 = h('ul', { class: 'pl-up' });
      dueSoon.forEach(function (e) {
        var dd = Math.round((parseD(e.due) - t1) / 86400000);
        ul2.appendChild(h('li', { class: dd < 0 ? 'late' : '' }, [
          h('span', { class: 'pl-up-ic', text: '💳' }),
          h('span', { class: 'pl-up-tx' }, [e.name + ' – còn ' + vnd(e.amount - e.paid), h('small', { text: (dd < 0 ? 'Quá hạn ' + (-dd) + ' ngày · ' : dd === 0 ? 'Hôm nay · ' : 'Còn ' + dd + ' ngày · ') + fmtD(parseD(e.due)) })]),
        ]));
      });
      body.appendChild(h('section', { class: 'pl-card' }, [
        h('div', { class: 'pl-card-head' }, [h('h2', { text: 'Sắp đến hạn thanh toán' }), h('button', { type: 'button', class: 'pl-link', onclick: function () { go('ngan-sach'); } }, ['Mở ngân sách →'])]),
        ul2,
      ]));
    }
    body.appendChild(suggestBox());
    body.appendChild(h('section', { class: 'pl-card pl-shortcuts' }, [
      h('h2', { text: 'Công cụ cho đám cưới' }),
      h('div', { class: 'pl-sc-grid' }, [
        h('a', { href: '/plan-cuoi/kim-lau' }, [h('span', { text: '🧮' }), h('b', { text: 'Tính Kim Lâu' }), h('small', { text: 'Năm cưới có phạm Kim Lâu, Tam Tai?' })]),
        h('a', { href: '/plan-cuoi/xem-tuoi' }, [h('span', { text: '☯️' }), h('b', { text: 'Xem tuổi vợ chồng' }), h('small', { text: 'Mệnh, thiên can, địa chi' })]),
        h('a', { href: '/thiep/tao' }, [h('span', { text: '💌' }), h('b', { text: 'Tạo thiệp cưới online' }), h('small', { text: 'Tên khách riêng, mừng cưới QR' })]),
        h('a', { href: '/danh-sach-khach-moi' }, [h('span', { text: '📊' }), h('b', { text: 'File Excel khách mời' }), h('small', { text: 'Danh sách & số mâm cỗ' })]),
      ]),
    ]));
  }

  // ===== Gợi ý nhà cung cấp (từ danh bạ /nha-cung-cap): đúng tỉnh tổ chức cưới, bỏ hạng mục đã đặt cọc =====
  var suggestCache = {};
  function suggestBox() {
    var prov = P.info.province || '';
    var provName = '';
    (C.PROVINCES || []).forEach(function (p) { if (p[0] === prov) provName = p[1]; });
    var bookedPlan = {};
    Object.keys(P.vendors).forEach(function (k) { if (P.vendors[k].st >= 2) bookedPlan[k] = 1; });
    var skip = (C.VCATS || []).filter(function (c) { return bookedPlan[c[3]]; }).map(function (c) { return c[0]; });
    var key = prov + '|' + skip.join(',');
    var sec = h('section', { class: 'pl-card pl-sug' }, [
      h('div', { class: 'pl-card-head' }, [
        h('h2', { text: 'Gợi ý nhà cung cấp' + (provName ? ' tại ' + provName : '') }),
        h('a', { class: 'pl-link', href: '/nha-cung-cap' + (prov ? '?tinh=' + prov : '') }, ['Xem tất cả →']),
      ]),
    ]);
    if (!prov) {
      var pick = h('select', { class: 'pl-in', 'aria-label': 'Tỉnh, thành tổ chức cưới' }, [h('option', { value: '', text: '📍 Chọn tỉnh, thành tổ chức cưới để gợi ý gần bạn' })].concat((C.PROVINCES || []).map(function (p) { return h('option', { value: p[0], text: p[1] }); })));
      pick.addEventListener('change', function () { P.info.province = pick.value; save(); render(); });
      sec.appendChild(pick);
    }
    var list = h('div', { class: 'pl-sug-list' }, [h('p', { class: 'pl-muted', text: 'Đang tải gợi ý…' })]);
    sec.appendChild(list);
    var paint = function (data) {
      list.innerHTML = '';
      if (!data.items.length) {
        list.appendChild(h('p', { class: 'pl-muted' }, ['SOBA đang cập nhật nhà cung cấp' + (provName ? ' tại ' + provName : '') + '. Trong lúc chờ, ', h('a', { href: data.maps, target: '_blank', rel: 'noopener', text: 'tìm dịch vụ cưới trên Google Maps' }), ' hoặc ', h('a', { href: '/nha-cung-cap', text: 'xem danh bạ' }), '.']));
        return;
      }
      data.items.forEach(function (v) {
        list.appendChild(h('a', { class: 'pl-sug-item', href: '/nha-cung-cap/' + v.slug }, [
          h('span', { class: 'pl-sug-img' }, [v.cover ? h('img', { src: v.cover, alt: '', loading: 'lazy' }) : h('span', { text: v.icon })]),
          h('small', { text: v.icon + ' ' + v.cat + (v.near ? ' · gần bạn' : ' · ' + v.area) }),
          h('b', { text: v.name }),
          h('span', { class: 'pl-sug-price', text: v.price }),
        ]));
      });
    };
    if (suggestCache[key]) paint(suggestCache[key]);
    else {
      fetch('/api/nha-cung-cap/goi-y?tinh=' + encodeURIComponent(prov) + '&bo=' + encodeURIComponent(skip.join(',')), { credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (d) { suggestCache[key] = d; paint(d); })
        .catch(function () { list.innerHTML = ''; list.appendChild(h('p', { class: 'pl-muted', text: 'Chưa tải được gợi ý.' })); });
    }
    return sec;
  }

  // ===== Tab Việc cần làm =====
  function canTick(t) { return full || !t.base || C.TRIAL.stages.indexOf(t.s) >= 0; }
  function checkBox(t) {
    var ok = canTick(t);
    var cb = h('input', { type: 'checkbox', class: 'pl-cb', checked: !!P.done[t.id], disabled: ok ? null : true, 'aria-label': t.title });
    cb.addEventListener('change', function () {
      if (cb.checked) P.done[t.id] = 1; else delete P.done[t.id];
      save(); renderHead(); render();
    });
    return cb;
  }
  var openStages = {};
  function currentStage() {
    var dl = daysLeft();
    if (dl === null) return 1;
    if (dl > 180) return 1; if (dl > 120) return 2; if (dl > 60) return 3; if (dl > 30) return 4; if (dl > 0) return 5; return 6;
  }
  var taskFilter = 'all';
  function renderTasks() {
    var list = allTasks();
    var cur = currentStage();
    var t0 = today();
    var wk = new Date(t0.getTime() + 7 * 86400000);
    var FILTERS = [['all', 'Tất cả'], ['todo', 'Chưa xong'], ['week', 'Tuần này'], ['late', 'Quá hạn']];
    var keep = function (t) {
      if (taskFilter === 'todo') return !P.done[t.id];
      if (taskFilter === 'week') return !P.done[t.id] && t.due && t.due >= t0 && t.due <= wk;
      if (taskFilter === 'late') return !P.done[t.id] && t.due && t.due < t0;
      return true;
    };
    var cnt = function (k) { var o = taskFilter; taskFilter = k; var n = list.filter(keep).length; taskFilter = o; return n; };
    body.appendChild(h('div', { class: 'pl-filter', role: 'group', 'aria-label': 'Lọc việc' }, FILTERS.map(function (f) {
      return h('button', { type: 'button', class: taskFilter === f[0] ? 'is-on' : '', onclick: function () { taskFilter = f[0]; render(); } }, [f[1] + (f[0] === 'all' ? '' : ' (' + cnt(f[0]) + ')')]);
    })));
    if (taskFilter !== 'all') list = list.filter(keep);
    if (taskFilter !== 'all' && !list.length) body.appendChild(h('p', { class: 'pl-note', text: taskFilter === 'late' ? 'Không có việc nào quá hạn. 🎉' : 'Không có việc nào trong mục này.' }));
    if (!full) body.appendChild(h('p', { class: 'pl-note' }, ['Bạn đang dùng thử: đánh dấu được các việc của ', h('b', { text: 'Giai đoạn 1' }), '. Gói Basic mở khoá đủ 6 giai đoạn, tự thêm việc riêng và in danh sách việc.']));
    C.STAGES.forEach(function (st) {
      var items = list.filter(function (t) { return t.s === st.n; });
      var d = items.filter(function (t) { return P.done[t.id]; }).length;
      var locked = !full && C.TRIAL.stages.indexOf(st.n) < 0;
      if (taskFilter !== 'all' && !items.length) return;
      var open = taskFilter !== 'all' || (openStages[st.n] !== undefined ? openStages[st.n] : st.n === cur || (!full && st.n === 1));
      var det = h('details', { class: 'pl-stage' + (st.n === cur ? ' is-now' : '') + (locked ? ' is-locked' : ''), open: open ? true : null });
      det.addEventListener('toggle', function () { openStages[st.n] = det.open; });
      det.appendChild(h('summary', {}, [
        h('span', { class: 'pl-st-n', text: String(st.n) }),
        h('span', { class: 'pl-st-tx' }, [h('b', { text: st.name }), h('small', { text: st.range + (st.n === cur && P.info.date ? ' · đang ở giai đoạn này' : '') })]),
        locked ? lockTag() : null,
        h('span', { class: 'pl-st-c', text: d + '/' + items.length }),
      ]));
      var ul = h('ul', { class: 'pl-tasks' });
      items.forEach(function (t) {
        var late = t.due && t.due < t0 && !P.done[t.id];
        ul.appendChild(h('li', { class: (P.done[t.id] ? 'done ' : '') + (late ? 'late' : '') }, [
          checkBox(t),
          h('span', { class: 'pl-t-tx' }, [t.title, t.hint ? h('small', { text: t.hint }) : null]),
          h('span', { class: 'pl-t-due' }, t.due ? [fmtD(t.due), h('small', { text: lunarShort(t.due) })] : []),
          full ? h('button', { type: 'button', class: 'pl-x', title: t.base ? 'Ẩn việc này' : 'Xoá việc', 'aria-label': 'Xoá việc', onclick: function () {
            if (t.base) P.hidden.push(t.id); else P.custom = P.custom.filter(function (c) { return c.id !== t.id; });
            delete P.done[t.id]; save(); renderHead(); render();
          } }, ['×']) : null,
        ]));
      });
      det.appendChild(ul);
      if (full) {
        var inp = h('input', { class: 'pl-in', placeholder: 'Thêm việc riêng vào giai đoạn này…', maxlength: 140 });
        var due = h('input', { class: 'pl-in pl-in-date', type: 'date', 'aria-label': 'Hạn' });
        var add = function () {
          var v = inp.value.trim(); if (!v) return;
          P.custom.push({ id: uid('c'), s: st.n, title: v, due: due.value || '' });
          openStages[st.n] = true; save(); renderHead(); render();
        };
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
        det.appendChild(h('div', { class: 'pl-add' }, [inp, due, h('button', { type: 'button', class: 'btn btn-outline btn-sm', onclick: add }, ['+ Thêm'])]));
      }
      body.appendChild(det);
    });
    if (full && P.hidden.length) body.appendChild(h('button', { type: 'button', class: 'pl-link', onclick: function () { P.hidden = []; save(); renderHead(); render(); } }, ['Hiện lại ' + P.hidden.length + ' việc đã ẩn']));
    body.appendChild(h('p', { class: 'pl-muted center' }, [h('a', { href: '/plan-cuoi/tai-lieu/danh-sach-viec', target: '_blank', rel: 'noopener' }, ['🖨️ In danh sách việc cần làm']), full ? null : ' (gói Basic)']));
  }

  // ===== Tab Ngân sách =====
  var SIDES = { trai: 'Nhà trai', gai: 'Nhà gái', chung: 'Hai bạn / chung' };
  function bar(pct, cls) { return h('span', { class: 'pl-bar ' + (cls || '') }, [h('i', { style: 'width:' + Math.min(100, Math.max(0, pct)) + '%' })]); }
  function renderBudget() {
    var s = spentTotals();
    var bud = P.info.budget;
    var pct = bud ? Math.round((s.amount / bud) * 100) : 0;
    body.appendChild(h('section', { class: 'pl-card pl-budget-sum' }, [
      h('div', { class: 'pl-bs-row' }, [
        h('div', {}, [h('small', { text: 'Tổng ngân sách' }), h('strong', { text: bud ? vnd(bud) : 'Chưa đặt' })]),
        h('div', {}, [h('small', { text: 'Dự kiến chi' }), h('strong', { text: vnd(s.amount) })]),
        h('div', {}, [h('small', { text: 'Đã thanh toán' }), h('strong', { class: 'ok', text: vnd(s.paid) })]),
        h('div', {}, [h('small', { text: 'Còn phải trả' }), h('strong', { class: 'warn', text: vnd(Math.max(0, s.amount - s.paid)) })]),
      ]),
      bud ? h('div', { class: 'pl-bs-bar' }, [bar(pct, pct > 100 ? 'over' : ''), h('span', { text: pct + '% ngân sách' + (pct > 100 ? ' – đang vượt ' + vnd(s.amount - bud) : '') })]) : h('p', { class: 'pl-muted', text: 'Nhập "Tổng ngân sách dự kiến" ở phần Thông tin đám cưới để theo dõi mức chi.' }),
      h('h3', { text: 'Chia chi phí hai nhà' }),
      h('div', { class: 'pl-sides' }, Object.keys(SIDES).map(function (k) {
        return h('div', { class: 'pl-side pl-side-' + k }, [h('small', { text: SIDES[k] }), h('strong', { text: trieu(s[k]) }), bar(s.amount ? (s[k] / s.amount) * 100 : 0)]);
      })),
    ]));

    // Theo danh mục
    var byCat = {};
    P.expenses.forEach(function (e) { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; });
    var grid = h('div', { class: 'pl-cats' });
    C.BUDGET_CATS.forEach(function (c) {
      var spent = byCat[c.key] || 0;
      var cb = P.catBudget[c.key] || 0;
      var mi = moneyInput(cb, function (v) { if (v) P.catBudget[c.key] = v; else delete P.catBudget[c.key]; save(); }, 'Ngân sách mục này');
      mi.addEventListener('change', function () { render(); });
      grid.appendChild(h('div', { class: 'pl-cat' }, [
        h('div', { class: 'pl-cat-top' }, [h('span', { 'aria-hidden': 'true', text: c.icon }), h('b', { text: c.name }), h('span', { class: 'pl-cat-v', text: trieu(spent) })]),
        cb ? bar((spent / cb) * 100, spent > cb ? 'over' : '') : null,
        mi,
      ]));
    });
    body.appendChild(h('section', { class: 'pl-card' }, [h('h2', { text: 'Chi tiêu theo danh mục' }), grid]));

    // Danh sách khoản chi
    var limit = full ? 300 : C.TRIAL.expenses;
    var tbl = h('div', { class: 'pl-exp' });
    P.expenses.forEach(function (e) { tbl.appendChild(expenseRow(e)); });
    if (!P.expenses.length) tbl.appendChild(h('p', { class: 'pl-muted', text: 'Chưa có khoản chi nào. Thêm khoản đầu tiên bên dưới (VD: đặt cọc nhà hàng).' }));
    var sec = h('section', { class: 'pl-card' }, [
      h('div', { class: 'pl-card-head' }, [h('h2', { text: 'Các khoản chi' }), h('span', { class: 'pl-muted' }, [
        P.expenses.length + (full ? '' : '/' + limit) + ' khoản',
        full && P.expenses.length ? h('button', { type: 'button', class: 'pl-link', style: 'margin-left:10px', onclick: function () {
          var catName = {}; C.BUDGET_CATS.forEach(function (c) { catName[c.key] = c.name; });
          downloadCsv('ngan-sach-cuoi.csv', [['Khoản chi', 'Danh mục', 'Bên chi', 'Số tiền', 'Đã trả', 'Còn lại', 'Hạn trả']].concat(P.expenses.map(function (e) {
            return [e.name, catName[e.cat] || e.cat, SIDES[e.side], e.amount, e.paid, Math.max(0, e.amount - e.paid), e.due ? fmtD(parseD(e.due)) : ''];
          })));
        } }, ['⬇ Xuất Excel']) : null,
      ])]),
      tbl,
    ]);
    if (P.expenses.length < limit) sec.appendChild(addExpenseForm());
    else if (!full) sec.appendChild(lockBox('Đã dùng hết 5 khoản chi dùng thử', 'Gói Basic ghi không giới hạn khoản chi, nhắc hạn thanh toán và in báo cáo ngân sách.'));
    body.appendChild(sec);
    body.appendChild(h('p', { class: 'pl-muted center' }, [h('a', { href: '/plan-cuoi/tai-lieu/bao-cao-ngan-sach', target: '_blank', rel: 'noopener' }, ['🖨️ In báo cáo ngân sách']), full ? null : ' (gói Basic)']));
  }
  function catSelect(val, onch) {
    var sel = h('select', { class: 'pl-in' }, C.BUDGET_CATS.map(function (c) { return h('option', { value: c.key, selected: c.key === val ? true : null, text: c.icon + ' ' + c.name }); }));
    sel.addEventListener('change', function () { onch(sel.value); });
    return sel;
  }
  function sideSelect(val, onch) {
    var sel = h('select', { class: 'pl-in' }, Object.keys(SIDES).map(function (k) { return h('option', { value: k, selected: k === val ? true : null, text: SIDES[k] }); }));
    sel.addEventListener('change', function () { onch(sel.value); });
    return sel;
  }
  function expenseRow(e) {
    var name = h('input', { class: 'pl-in', value: e.name, maxlength: 120, 'aria-label': 'Tên khoản chi' });
    name.addEventListener('change', function () { e.name = name.value.trim() || e.name; save(); });
    var due = h('input', { class: 'pl-in pl-in-date', type: 'date', value: e.due || '', 'aria-label': 'Hạn trả' });
    due.addEventListener('change', function () { e.due = due.value; save(); });
    var unpaid = e.amount > e.paid;
    var late = unpaid && e.due && parseD(e.due) < today();
    return h('div', { class: 'pl-exp-row' + (late ? ' late' : '') }, [
      h('div', { class: 'pl-exp-main' }, [name, catSelect(e.cat, function (v) { e.cat = v; save(); render(); }), sideSelect(e.side, function (v) { e.side = v; save(); render(); })]),
      h('div', { class: 'pl-exp-money' }, [
        h('label', {}, [h('small', { text: 'Số tiền' }), (function () { var m = moneyInput(e.amount, function (v) { e.amount = v; save(); }); m.addEventListener('change', render); return m; })()]),
        h('label', {}, [h('small', { text: 'Đã trả' }), (function () { var m = moneyInput(e.paid, function (v) { e.paid = v; save(); }); m.addEventListener('change', render); return m; })()]),
        h('label', {}, [h('small', { text: late ? 'Quá hạn trả!' : 'Hạn trả phần còn lại' }), due]),
        h('button', { type: 'button', class: 'pl-x', 'aria-label': 'Xoá khoản chi', onclick: function () { if (!confirm('Xoá khoản chi "' + e.name + '"?')) return; P.expenses = P.expenses.filter(function (x) { return x !== e; }); save(); render(); } }, ['×']),
      ]),
    ]);
  }
  function addExpenseForm() {
    var n = { cat: 'tiec', side: 'chung', amount: 0, paid: 0 };
    var name = h('input', { class: 'pl-in', placeholder: 'Tên khoản chi (VD: Đặt cọc nhà hàng)', maxlength: 120 });
    var add = function () {
      var v = name.value.trim(); if (!v) { name.focus(); return; }
      P.expenses.push({ id: uid('e'), cat: n.cat, name: v, amount: n.amount, paid: n.paid, side: n.side, due: '' });
      save(); render();
    };
    return h('div', { class: 'pl-exp-add' }, [
      name, catSelect(n.cat, function (v) { n.cat = v; }), sideSelect(n.side, function (v) { n.side = v; }),
      moneyInput(0, function (v) { n.amount = v; }, 'Số tiền'), moneyInput(0, function (v) { n.paid = v; }, 'Đã trả'),
      h('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: add }, ['+ Ghi khoản chi']),
    ]);
  }

  // ===== Tab Nhà cung cấp =====
  var openVendor = null;
  function renderVendors() {
    body.appendChild(suggestBox());
    if (!full) { body.appendChild(lockBox('Bảng nhà cung cấp', 'Theo dõi 17 hạng mục: nhà hàng, studio, váy cưới, MC, xe hoa… – trạng thái hỏi giá / đặt cọc / thanh toán đủ, số điện thoại và báo giá ở một nơi.')); body.appendChild(h('p', { class: 'pl-note' }, [h('a', { class: 'btn btn-outline btn-sm', href: '/nha-cung-cap', text: '🔎 Khám phá nhà cung cấp gần bạn' }), ' – xem ảnh, giá tham khảo; trên trang nhà cung cấp bấm “Thêm vào Plan cưới” để ghi vào bảng này.'])); return; }
    body.appendChild(h('p', { class: 'pl-note' }, [h('a', { class: 'btn btn-outline btn-sm', href: '/nha-cung-cap', text: '🔎 Khám phá nhà cung cấp gần bạn' }), ' – xem ảnh, giá tham khảo; trên trang nhà cung cấp bấm “Thêm vào Plan cưới” để ghi vào bảng này.']));
    body.appendChild(h('p', { class: 'pl-note', text: 'Bấm vào từng hạng mục để ghi tên nhà cung cấp, số điện thoại, báo giá và trạng thái. Báo giá đã đặt cọc có thể ghi tiếp sang mục Ngân sách.' }));
    C.VENDOR_GROUPS.forEach(function (g) {
      var bookedN = g.items.filter(function (it) { return (P.vendors[it[0]] || {}).st >= 2; }).length;
      var sec = h('section', { class: 'pl-card' }, [h('div', { class: 'pl-card-head' }, [h('h2', { text: g.name }), h('span', { class: 'pl-muted', text: 'Đã đặt ' + bookedN + '/' + g.items.length })])]);
      g.items.forEach(function (it) {
        var k = it[0];
        var v = P.vendors[k] || { st: 0, name: '', phone: '', price: 0, note: '' };
        var row = h('div', { class: 'pl-vd' + (openVendor === k ? ' is-open' : '') });
        row.appendChild(h('button', { type: 'button', class: 'pl-vd-head', 'aria-expanded': openVendor === k ? 'true' : 'false', onclick: function () { openVendor = openVendor === k ? null : k; render(); } }, [
          h('b', { text: it[1] }),
          h('span', { class: 'pl-vd-name', text: v.name ? v.name + (v.price ? ' · ' + trieu(v.price) : '') : '' }),
          h('span', { class: 'pl-st pl-st-' + v.st, text: C.VENDOR_STATUS[v.st] }),
        ]));
        if (openVendor === k) {
          var upd = function (f, val) { v[f] = val; P.vendors[k] = v; save(); };
          var inp = function (f, ph, type) { var x = h('input', { class: 'pl-in', type: type || 'text', value: v[f] || '', placeholder: ph, maxlength: 120 }); x.addEventListener('change', function () { upd(f, x.value.trim()); }); return x; };
          var st = h('div', { class: 'pl-seg', role: 'group', 'aria-label': 'Trạng thái' }, C.VENDOR_STATUS.map(function (lb, idx) {
            return h('button', { type: 'button', class: v.st === idx ? 'is-on' : '', onclick: function () { upd('st', idx); render(); } }, [lb]);
          }));
          var note = h('textarea', { class: 'pl-in', rows: 2, placeholder: 'Ghi chú: gói dịch vụ, ngày hẹn, điều khoản cọc…', maxlength: 300 });
          note.value = v.note || '';
          note.addEventListener('change', function () { upd('note', note.value.trim()); });
          var toBudget = h('button', { type: 'button', class: 'btn btn-outline btn-sm', onclick: function () {
            if (!v.price) { alert('Nhập báo giá trước nhé.'); return; }
            var cat = { v_nhahang: 'tiec', v_studio: 'anh', v_phongsu: 'anh', v_quayphim: 'anh', v_vay: 'trangphuc', v_vest: 'trangphuc', v_makeup: 'trangdiem', v_bome: 'trangphuc', v_nhan: 'nhan', v_trap: 'anhoi', v_trangtri: 'trangtri', v_hoa: 'trangtri', v_xe: 'xe', v_mc: 'amnhac', v_thiep: 'thiep', v_tranmat: 'tranmat' }[k] || 'khac';
            P.expenses.push({ id: uid('e'), cat: cat, name: it[1] + (v.name ? ' – ' + v.name : ''), amount: v.price, paid: 0, side: 'chung', due: '' });
            save(); go('ngan-sach');
          } }, ['→ Ghi vào ngân sách']);
          row.appendChild(h('div', { class: 'pl-vd-body' }, [
            st,
            h('div', { class: 'pl-grid' }, [
              h('label', { class: 'pl-field' }, [h('span', { text: 'Tên nhà cung cấp' }), inp('name', 'Tên cửa hàng / người liên hệ')]),
              h('label', { class: 'pl-field' }, [h('span', { text: 'Số điện thoại' }), inp('phone', '09…', 'tel')]),
              h('label', { class: 'pl-field' }, [h('span', { text: 'Báo giá (đ)' }), moneyInput(v.price, function (val) { upd('price', val); })]),
            ]),
            note,
            toBudget,
          ]));
        }
        sec.appendChild(row);
      });
      body.appendChild(sec);
    });
  }

  // ===== Tab Khách mời =====
  function renderGuests() {
    if (!full) { body.appendChild(lockBox('Tính khách mời & mâm cỗ', 'Nhập số khách nhà trai, nhà gái – SOBA tự tính số mâm cần đặt (có dự phòng), chi phí tiệc và tiền mừng dự kiến. Kèm file Excel danh sách khách mời.')); return; }
    var g = P.guests;
    var total = g.trai + g.gai;
    var tables = total ? Math.ceil((total * (1 + g.reserve / 100)) / g.perTable) : 0;
    var cost = tables * g.pricePerTable;
    var gift = total * g.giftAvg;
    var num = function (f, label, max) {
      var x = h('input', { class: 'pl-in', type: 'number', min: 0, max: max, value: g[f] || 0 });
      x.addEventListener('change', function () { g[f] = Math.max(0, Math.min(max, Math.round(Number(x.value) || 0))); save(); render(); });
      return h('label', { class: 'pl-field' }, [h('span', { text: label }), x]);
    };
    var money = function (f, label) {
      var m = moneyInput(g[f], function (v) { g[f] = v; save(); });
      m.addEventListener('change', render);
      return h('label', { class: 'pl-field' }, [h('span', { text: label }), m]);
    };
    body.appendChild(h('section', { class: 'pl-card' }, [
      h('h2', { text: 'Số khách & mâm cỗ' }),
      h('div', { class: 'pl-grid' }, [num('trai', 'Khách nhà trai (người)', 5000), num('gai', 'Khách nhà gái (người)', 5000), num('perTable', 'Số người mỗi mâm', 16), num('reserve', 'Dự phòng (%)', 50), money('pricePerTable', 'Giá mỗi mâm (đ)'), money('giftAvg', 'Tiền mừng trung bình/người (đ)')]),
      h('div', { class: 'pl-stats' }, [
        statCard('👥', 'Tổng khách', String(total), 'Trai ' + g.trai + ' · Gái ' + g.gai),
        statCard('🍽️', 'Số mâm nên đặt', String(tables), 'đã cộng ' + g.reserve + '% dự phòng'),
        statCard('💸', 'Chi phí tiệc ước tính', trieu(cost), g.pricePerTable ? vnd(g.pricePerTable) + '/mâm' : 'nhập giá mâm'),
        statCard('🧧', 'Tiền mừng dự kiến', trieu(gift), gift && cost ? (gift >= cost ? 'đủ bù tiền tiệc' : 'thiếu ' + trieu(cost - gift) + ' so với tiền tiệc') : ''),
      ]),
    ]));
    body.appendChild(giftLedger());
    body.appendChild(h('section', { class: 'pl-card pl-shortcuts' }, [
      h('h2', { text: 'Danh sách & gửi thiệp' }),
      h('div', { class: 'pl-sc-grid' }, [
        h('a', { href: '/danh-sach-khach-moi' }, [h('span', { text: '📊' }), h('b', { text: 'File Excel danh sách khách' }), h('small', { text: 'Hai nhà cùng điền, tự tính mâm' })]),
        h('a', { href: '/tai-khoan' }, [h('span', { text: '💌' }), h('b', { text: 'Link thiệp tên riêng' }), h('small', { text: 'Vào thiệp → Khách mời' })]),
        h('a', { href: '/plan-cuoi/tai-lieu/tin-nhan-khach-moi', target: '_blank', rel: 'noopener' }, [h('span', { text: '💬' }), h('b', { text: 'Mẫu tin nhắn mời' }), h('small', { text: 'Gửi kèm link thiệp' })]),
      ]),
    ]));
  }

  // ===== Sổ tiền mừng: ghi phong bì, vàng, quà sau tiệc =====
  var GIFT_KIND = { tien: '💵 Tiền mặt', ck: '🏦 Chuyển khoản', vang: '🪙 Vàng', qua: '🎁 Quà' };
  var giftQuery = '';
  function giftLedger() {
    var gifts = P.gifts;
    var sum = { trai: 0, gai: 0, chung: 0, all: 0 };
    gifts.forEach(function (g) { sum[g.side] += g.amount; sum.all += g.amount; });
    var sec = h('section', { class: 'pl-card' });
    sec.appendChild(h('div', { class: 'pl-card-head' }, [
      h('h2', { text: 'Sổ tiền mừng' }),
      h('span', { class: 'pl-muted' }, [gifts.length + ' người · ' + vnd(sum.all),
        gifts.length ? h('button', { type: 'button', class: 'pl-link', style: 'margin-left:10px', onclick: function () {
          downloadCsv('so-tien-mung.csv', [['Họ tên', 'Khách của', 'Hình thức', 'Giá trị (đ)', 'Ghi chú']].concat(gifts.map(function (g) { return [g.name, SIDES[g.side], GIFT_KIND[g.kind].slice(2).trim(), g.amount, g.note]; })));
        } }, ['⬇ Xuất Excel']) : null]),
    ]));
    sec.appendChild(h('p', { class: 'pl-note', text: 'Ghi ngay sau tiệc để cảm ơn đủ người và giữ làm kỷ niệm. Vàng, quà có thể ghi giá trị ước tính để cộng tổng.' }));
    sec.appendChild(h('div', { class: 'pl-sides' }, ['trai', 'gai', 'chung'].map(function (k) {
      return h('div', { class: 'pl-side' }, [h('small', { text: SIDES[k] }), h('strong', { text: vnd(sum[k]) })]);
    })));
    // Form thêm nhanh
    var n = { side: 'trai', kind: 'tien', amount: 0 };
    var name = h('input', { class: 'pl-in', placeholder: 'Họ tên khách', maxlength: 80 });
    var note = h('input', { class: 'pl-in', placeholder: 'Ghi chú (VD: 1 chỉ vàng, bạn đại học)', maxlength: 120 });
    var kind = h('select', { class: 'pl-in', 'aria-label': 'Hình thức' }, Object.keys(GIFT_KIND).map(function (k) { return h('option', { value: k, text: GIFT_KIND[k] }); }));
    kind.addEventListener('change', function () { n.kind = kind.value; });
    var money = moneyInput(0, function (v) { n.amount = v; }, 'Giá trị (đ)');
    var add = function () {
      var v = name.value.trim();
      if (!v) { name.focus(); return; }
      if (gifts.length >= 1500) return;
      gifts.unshift({ id: uid('g'), name: v, side: n.side, kind: n.kind, amount: n.amount, note: note.value.trim() });
      save(); render();
      setTimeout(function () { var x = root.querySelector('.pl-gift-add input'); if (x) x.focus(); }, 0);
    };
    name.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    sec.appendChild(h('div', { class: 'pl-add pl-gift-add' }, [name, sideSelect(n.side, function (v) { n.side = v; }), kind, money, note, h('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: add }, ['+ Ghi'])]));
    if (gifts.length > 8) {
      var q = h('input', { class: 'pl-in', type: 'search', placeholder: 'Tìm tên trong sổ…', value: giftQuery });
      q.addEventListener('input', function () { giftQuery = q.value; var pos = q.selectionStart; render(); var nq = root.querySelector('.pl-gift-q'); if (nq) { nq.focus(); nq.setSelectionRange(pos, pos); } });
      q.className += ' pl-gift-q';
      sec.appendChild(q);
    }
    var ql = giftQuery.trim().toLowerCase();
    var list = h('ul', { class: 'pl-gifts' });
    gifts.filter(function (g) { return !ql || g.name.toLowerCase().indexOf(ql) >= 0 || g.note.toLowerCase().indexOf(ql) >= 0; }).slice(0, 300).forEach(function (g) {
      list.appendChild(h('li', {}, [
        h('span', { class: 'pl-gift-n' }, [h('b', { text: g.name }), h('small', { text: SIDES[g.side] + ' · ' + GIFT_KIND[g.kind] + (g.note ? ' · ' + g.note : '') })]),
        h('strong', { text: g.amount ? vnd(g.amount) : '–' }),
        h('button', { type: 'button', class: 'pl-x', 'aria-label': 'Xoá ' + g.name, onclick: function () { if (!confirm('Xoá "' + g.name + '" khỏi sổ?')) return; P.gifts = gifts.filter(function (x) { return x !== g; }); save(); render(); } }, ['×']),
      ]));
    });
    if (!gifts.length) list.appendChild(h('li', { class: 'pl-muted', text: 'Chưa ghi ai. Gõ tên khách, chọn hình thức rồi bấm Enter để ghi nhanh.' }));
    sec.appendChild(list);
    return sec;
  }

  // ===== Tab Lịch hẹn =====
  function renderAppts() {
    if (!full) { body.appendChild(lockBox('Lịch hẹn chuẩn bị cưới', 'Ghi lịch thử váy, chụp ảnh, xem sảnh, gặp MC… sắp theo ngày, nhắc lịch hẹn sắp tới ngay ở trang tổng quan.')); return; }
    var t0 = today();
    var list = P.appts.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var ul = h('ul', { class: 'pl-appts' });
    if (!list.length) ul.appendChild(h('li', { class: 'pl-muted', text: 'Chưa có lịch hẹn nào.' }));
    list.forEach(function (a) {
      var d = parseD(a.date);
      ul.appendChild(h('li', { class: d < t0 ? 'past' : '' }, [
        h('span', { class: 'pl-ap-d' }, [h('b', { text: String(d.getDate()) }), h('small', { text: 'Th' + (d.getMonth() + 1) })]),
        h('span', { class: 'pl-ap-tx' }, [h('b', { text: a.title }), h('small', { text: [a.time, a.place].filter(Boolean).join(' · ') })]),
        h('button', { type: 'button', class: 'pl-x', 'aria-label': 'Xoá lịch hẹn', onclick: function () { P.appts = P.appts.filter(function (x) { return x !== a; }); save(); render(); } }, ['×']),
      ]));
    });
    var title = h('input', { class: 'pl-in', placeholder: 'Việc hẹn (VD: Thử váy lần 2)', maxlength: 140 });
    var date = h('input', { class: 'pl-in pl-in-date', type: 'date', 'aria-label': 'Ngày' });
    var time = h('input', { class: 'pl-in', type: 'time', 'aria-label': 'Giờ' });
    var place = h('input', { class: 'pl-in', placeholder: 'Địa điểm', maxlength: 160 });
    var add = function () {
      if (!title.value.trim() || !date.value) { alert('Nhập tên việc hẹn và ngày.'); return; }
      P.appts.push({ id: uid('a'), title: title.value.trim(), date: date.value, time: time.value, place: place.value.trim() });
      save(); render();
    };
    body.appendChild(h('section', { class: 'pl-card' }, [h('h2', { text: 'Lịch hẹn' }), ul, h('div', { class: 'pl-exp-add' }, [title, date, time, place, h('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: add }, ['+ Thêm lịch hẹn'])])]));
  }

  // ===== Tab Tài liệu in =====
  function renderDocs() {
    body.appendChild(h('p', { class: 'pl-note', text: 'Tài liệu tự điền tên cô dâu chú rể, ngày giờ, nhà hàng, bố mẹ hai bên theo phần Thông tin đám cưới. Mở ra rồi bấm "In / Lưu PDF".' }));
    var grid = h('div', { class: 'pl-docs' });
    C.DOCS.forEach(function (d) {
      var ok = full || d.free;
      grid.appendChild(h('a', { class: 'pl-doc' + (ok ? '' : ' is-locked'), href: ok ? '/plan-cuoi/tai-lieu/' + d.key : (mode === 'demo' ? '/dang-ky' : '/nang-cap?goi=basic'), target: ok ? '_blank' : null, rel: ok ? 'noopener' : null }, [
        h('span', { class: 'pl-doc-ic', 'aria-hidden': 'true', text: ok ? '📄' : '🔒' }),
        h('b', { text: d.name }),
        h('small', { text: d.desc }),
        h('em', { text: ok ? (d.free && !full ? 'Dùng thử miễn phí · Mở' : 'Mở & in') : 'Gói Basic trở lên' }),
      ]));
    });
    body.appendChild(grid);
    if (full) body.appendChild(dayplanEditor());
  }
  function dayplanEditor() {
    if (!P.dayplan.length) P.dayplan = C.DEFAULT_DAYPLAN.map(function (r) { return { time: r.time, text: r.text, who: r.who || '' }; });
    var ul = h('div', { class: 'pl-dp' });
    P.dayplan.forEach(function (r, idx) {
      var t = h('input', { class: 'pl-in', type: 'time', value: r.time, 'aria-label': 'Giờ' });
      var x = h('input', { class: 'pl-in', value: r.text, maxlength: 160, 'aria-label': 'Việc' });
      var w = h('input', { class: 'pl-in', value: r.who, maxlength: 60, placeholder: 'Người phụ trách', 'aria-label': 'Người phụ trách' });
      t.addEventListener('change', function () { r.time = t.value; save(); });
      x.addEventListener('change', function () { r.text = x.value.trim() || r.text; save(); });
      w.addEventListener('change', function () { r.who = w.value.trim(); save(); });
      ul.appendChild(h('div', { class: 'pl-dp-row' }, [t, x, w, h('button', { type: 'button', class: 'pl-x', 'aria-label': 'Xoá dòng', onclick: function () { P.dayplan.splice(idx, 1); save(); render(); } }, ['×'])]));
    });
    return h('section', { class: 'pl-card' }, [
      h('div', { class: 'pl-card-head' }, [h('h2', { text: 'Lịch trình ngày cưới (dùng cho tài liệu in)' }), h('button', { type: 'button', class: 'pl-link', onclick: function () { P.dayplan.push({ time: '', text: 'Việc mới', who: '' }); save(); render(); } }, ['+ Thêm dòng'])]),
      ul,
    ]);
  }

  // ===== Vẽ =====
  function render() {
    renderTabs();
    body.innerHTML = '';
    ({ 'tong-quan': renderOverview, 'viec-can-lam': renderTasks, 'ngan-sach': renderBudget, 'nha-cung-cap': renderVendors, 'khach-moi': renderGuests, 'lich-hen': renderAppts, 'tai-lieu': renderDocs })[tab]();
  }
  // Bấm menu "Plan cưới" (#viec-can-lam…) khi đang ở trang này
  window.addEventListener('hashchange', function () {
    var t = (location.hash || '').slice(1);
    if (t !== tab && TABS.some(function (x) { return x[0] === t; })) go(t);
  });
  renderHead();
  render();
  setStatus(mode === 'demo' ? 'Bản dùng thử – lưu trên máy này' : 'Tự động lưu');
})();
