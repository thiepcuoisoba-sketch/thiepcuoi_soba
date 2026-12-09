/* SOBA – trang khách xem thiệp thiết kế tự do */
(function () {
  'use strict';
  var CV = window.SobaCV;
  var boot = JSON.parse(document.getElementById('cv-boot').textContent);
  var doc = boot.doc;
  var viewport = document.getElementById('cv-viewport');
  var stage = document.getElementById('cv-stage');
  var ctx = { doc: doc, guestName: boot.guestName, mode: 'view', wishes: boot.wishes, signatures: boot.signatures || [], demo: boot.demo, noGift: !boot.gift };
  var readOnly = boot.preview || boot.demo;

  if (boot.preview && window.self === window.top) viewport.parentNode.insertBefore(CV.h('div', { class: 'cv-preview-bar', text: boot.demo ? 'Bản xem thử mẫu thiệp' : 'Bản xem trước – khách mời sẽ thấy thiệp như thế này' }), viewport);

  doc.sections.forEach(function (s) {
    stage.appendChild(CV.renderSection(s, ctx));
  });
  // Bản xem mẫu: watermark chữ chéo rất mờ, không chặn thao tác
  if (boot.demo) {
    var mark = CV.h('div', { class: 'cv-demo-mark', 'aria-hidden': 'true' });
    for (var mi = 0; mi < 9; mi++) mark.appendChild(CV.h('span', { style: 'top:' + (mi * 12 - 4) + '%', text: Array(7).join('SOBA · MẪU THIỆP      ') }));
    document.body.appendChild(mark);
  }
  if (boot.watermark) viewport.appendChild(CV.h('a', { class: 'cv-watermark', href: '/', target: '_blank', rel: 'noopener', text: 'Thiệp được tạo miễn phí tại SOBA ♥' }));

  // Co giãn khung thiết kế 420px theo màn hình
  var total = doc.sections.reduce(function (a, s) {
    return a + s.h;
  }, 0);
  function fit() {
    var w = viewport.clientWidth;
    var s = w / CV.W;
    stage.style.transform = 'scale(' + s + ')';
    stage.style.height = total + 'px';
    stage.parentNode.style.height = total * s + 'px';
  }
  fit();
  window.addEventListener('resize', fit);

  // Đếm ngược
  CV.tickCountdowns(stage);
  setInterval(function () {
    CV.tickCountdowns(stage);
  }, 1000);

  // Hiệu ứng xuất hiện (08/12/2026: học theo các thiệp mở mượt) –
  // • các phần tử cùng lọt vào màn hình hiện LẦN LƯỢT (cách nhau ~0.09s, theo thứ tự trên → dưới, trái → phải),
  //   trừ phần tử đã đặt độ trễ riêng trong trình thiết kế;
  // • thiệp có màn mở thì CHỜ màn mở bắt đầu tan mới chạy, để bìa thiệp "diễn" ngay khi khách mở thay vì đứng yên.
  var anims = stage.querySelectorAll('.cv-anim');
  function revealBatch(els) {
    els
      .sort(function (a, b) {
        var ra = a.getBoundingClientRect(),
          rb = b.getBoundingClientRect();
        return Math.round(ra.top / 24) - Math.round(rb.top / 24) || ra.left - rb.left;
      })
      .forEach(function (el, i) {
        if (boot.smooth && !el.style.transitionDelay && i) el.style.transitionDelay = Math.min(i * 0.09, 0.72).toFixed(2) + 's';
        el.classList.add('in');
      });
  }
  var revealStarted = false;
  function startReveal() {
    if (revealStarted) return;
    revealStarted = true;
    if (!('IntersectionObserver' in window)) {
      anims.forEach(function (a) {
        a.classList.add('in');
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        var batch = [];
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            batch.push(en.target);
            io.unobserve(en.target);
          }
        });
        if (batch.length) revealBatch(batch);
      },
      { threshold: 0.12 }
    );
    anims.forEach(function (a) {
      io.observe(a);
    });
  }
  // Thiệp cũ (không có cờ smooth): hiện ngay như trước, không chờ màn mở
  if (boot.smooth) document.body.classList.add('cv-smooth');
  if (!boot.opener || !boot.smooth) startReveal();

  function toast(msg) {
    var t = CV.h('div', { class: 'cv-toast', role: 'status', text: msg });
    document.body.appendChild(t);
    setTimeout(function () {
      t.remove();
    }, 3200);
  }

  function post(path, data) {
    return fetch('/t/' + encodeURIComponent(boot.slug) + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error(j.error || 'Có lỗi xảy ra.');
        return j;
      });
    });
  }
  function formData(form) {
    var o = {};
    new FormData(form).forEach(function (v, k) {
      o[k] = v;
    });
    return o;
  }

  // Xác nhận tham dự
  stage.addEventListener('submit', function (ev) {
    var form = ev.target;
    var isRsvp = form.hasAttribute('data-rsvp');
    var isWish = form.hasAttribute('data-wish');
    if (!isRsvp && !isWish) return;
    ev.preventDefault();
    if (readOnly) return toast('Đây là bản xem trước – khách mời sẽ gửi được khi thiệp được xuất bản.');
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    var data = formData(form);
    post(isRsvp ? '/rsvp' : '/loi-chuc', data)
      .then(function (j) {
        if (isRsvp) {
          form.replaceWith(CV.h('p', { class: 'cv-empty', style: 'padding:20px', text: j.message || 'Cảm ơn bạn!' }));
        } else {
          var list = form.parentNode.querySelector('[data-wish-list]');
          if (j.wish) {
            var empty = list.querySelector('.cv-empty');
            if (empty) empty.remove();
            list.insertBefore(CV.wishItem(j.wish), list.firstChild);
          }
          form.reset();
          toast(j.private ? 'Lời chúc đã được gửi riêng tới cô dâu, chú rể 💌' : 'Cảm ơn bạn đã gửi lời chúc!');
        }
      })
      .catch(function (e) {
        toast(e.message);
      })
      .finally(function () {
        btn.disabled = false;
      });
  });

  // Lời chúc gợi ý (nút ✨ trong sổ lời chúc + bảng "Gửi lời chúc")
  var WISH_IDEAS = [
    'Chúc hai bạn trăm năm hạnh phúc! 💕',
    'Chúc mừng hạnh phúc! 🎉',
    'Đồng tâm đồng lòng, xây tổ ấm thịnh vượng ✨',
    'Sớm có tin vui nha! 👶',
    'Mãi yêu thương nhau như ngày đầu 🥰',
    'Chúc hai bạn bách niên giai lão, sắt son trọn đời 💍',
    'Chúc cô dâu chú rể luôn nắm tay nhau qua mọi mùa của cuộc đời 🌸',
    'Hạnh phúc ngập tràn, tiếng cười đầy nhà nhé! 🏡',
  ];
  var ideaIdx = Math.floor(Math.random() * WISH_IDEAS.length);

  // Khách chọn "không tham dự" → ẩn chọn số người / khách của
  stage.addEventListener('change', function (ev) {
    if (ev.target.name !== 'attending') return;
    var f = ev.target.form;
    if (f && f.hasAttribute('data-rsvp')) f.classList.toggle('cv-rsvp-no', ev.target.value === 'no');
  });

  // Sao chép số tài khoản, album, gợi ý lời chúc
  var albumImgs = [];
  var lbIndex = 0;
  var lb;
  function showLb(i) {
    lbIndex = (i + albumImgs.length) % albumImgs.length;
    lb.querySelector('img').src = albumImgs[lbIndex];
  }
  stage.addEventListener('click', function (ev) {
    var gb = ev.target.closest('[data-giftbox]');
    if (gb) {
      gb.parentNode.classList.toggle('open');
      return;
    }
    if (ev.target.closest('[data-sign]')) return openSignPad();
    if (ev.target.closest('.cv-anim-spin')) return toggleMusic();
    var sg = ev.target.closest('[data-suggest]');
    if (sg) {
      var ta = sg.parentNode.querySelector('textarea');
      ta.value = WISH_IDEAS[ideaIdx++ % WISH_IDEAS.length];
      ta.focus();
      return;
    }
    var c = ev.target.closest('[data-copy]');
    if (c) {
      var v = c.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(
        function () {
          toast('Đã sao chép số tài khoản ' + v);
        },
        function () {
          toast('Số tài khoản: ' + v);
        }
      );
      return;
    }
    var a = ev.target.closest('[data-album]');
    if (a) {
      albumImgs = Array.prototype.map.call(a.parentNode.querySelectorAll('img'), function (i) {
        return i.src;
      });
      lb = CV.h('div', { class: 'cv-lightbox', role: 'dialog', 'aria-label': 'Xem ảnh' }, [
        CV.h('img', { alt: '' }),
        CV.h('button', { class: 'cv-lb-close', type: 'button', 'aria-label': 'Đóng', text: '×' }),
        CV.h('button', { class: 'cv-lb-prev', type: 'button', 'aria-label': 'Ảnh trước', text: '‹' }),
        CV.h('button', { class: 'cv-lb-next', type: 'button', 'aria-label': 'Ảnh sau', text: '›' }),
      ]);
      document.body.appendChild(lb);
      showLb(Number(a.getAttribute('data-album')));
      lb.addEventListener('click', function (e2) {
        if (e2.target.classList.contains('cv-lb-prev')) showLb(lbIndex - 1);
        else if (e2.target.classList.contains('cv-lb-next')) showLb(lbIndex + 1);
        else if (e2.target.tagName !== 'IMG') lb.remove();
      });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.isConnected) return;
    if (e.key === 'Escape') lb.remove();
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
  });

  // Nhạc nền
  var playMusic = function () {};
  var toggleMusic = function () {};
  var musicOn = function () {
    return false;
  };
  if (doc.music && doc.music.url) {
    var melody = window.SobaMusic && window.SobaMusic.keyOf(doc.music.url);
    var audio = melody ? window.SobaMusic.create(melody) : new Audio(doc.music.url);
    audio.loop = true;
    var disc = firstPhoto();
    var mbtn = CV.h('button', { class: 'cv-music' + (boot.toolbar ? ' cv-music-top' : '') + (disc ? ' cv-disc' : ''), type: 'button', 'aria-label': 'Bật/tắt nhạc nền' }, [disc ? CV.h('img', { src: disc, alt: '' }) : null, CV.h('span', { class: 'cv-music-ic', 'aria-hidden': 'true', text: '♫' })]);
    document.body.appendChild(mbtn);
    // Thẻ "Bài hát đã được phát cho bạn nghe" – hiện một lần khi nhạc bắt đầu (lấy từ thiệp 91)
    var songShown = false;
    var songToast = function () {
      if (songShown || !boot.songName) return;
      songShown = true;
      var card = CV.h('div', { class: 'cv-song', role: 'status' }, [
        disc ? CV.h('img', { class: 'cv-song-th', src: disc, alt: '' }) : null,
        CV.h('div', { class: 'cv-song-tx' }, [CV.h('b', { text: boot.songName }), CV.h('span', { text: 'Bài hát đã được phát cho bạn nghe ♪' })]),
        CV.h('div', { class: 'cv-song-eq', 'aria-hidden': 'true' }, [CV.h('i'), CV.h('i'), CV.h('i'), CV.h('i')]),
      ]);
      document.body.appendChild(card);
      setTimeout(function () {
        card.classList.add('show');
      }, 600);
      setTimeout(function () {
        card.classList.remove('show');
        setTimeout(function () {
          card.remove();
        }, 800);
      }, 5200);
    };
    playMusic = function () {
      return audio.play().then(
        function () {
          mbtn.classList.add('on');
          document.body.classList.add('cv-playing');
          songToast();
        },
        function () {}
      );
    };
    toggleMusic = function () {
      if (audio.paused) playMusic();
      else {
        audio.pause();
        mbtn.classList.remove('on');
        document.body.classList.remove('cv-playing');
      }
    };
    musicOn = function () {
      return !audio.paused;
    };
    mbtn.addEventListener('click', function () {
      toggleMusic();
    });
    if (doc.music.autoplay && !boot.opener) {
      var once = function () {
        playMusic();
        document.removeEventListener('pointerdown', once);
        document.removeEventListener('scroll', once);
      };
      document.addEventListener('pointerdown', once);
      document.addEventListener('scroll', once, { passive: true });
    }
  }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var h = CV.h;
  // Lễ vu quy (nhà gái): tên cô dâu đứng trước
  var coupleName = doc.brideFirst ? ((doc.bride && doc.bride.name) || 'Cô dâu') + ' & ' + ((doc.groom && doc.groom.name) || 'Chú rể') : ((doc.groom && doc.groom.name) || 'Chú rể') + ' & ' + ((doc.bride && doc.bride.name) || 'Cô dâu');
  var md = CV.mainDate(doc);
  var dateDots = md ? CV.pad(md.getDate()) + ' · ' + CV.pad(md.getMonth() + 1) + ' · ' + md.getFullYear() : '';

  // ===== Màn mở thiệp (gói Basic trở lên) =====
  function firstPhoto() {
    var best = null;
    (doc.sections[0] ? doc.sections[0].els : []).forEach(function (e) {
      if (e.type === 'image' && e.src && (!best || e.w * e.h > best.w * best.h)) best = e;
    });
    return best ? best.src : '';
  }
  var FP_PATHS = ['M30 44a18 18 0 0 1 36 0', 'M24 50a24 24 0 0 1 48-6', 'M36 50c0-8 5-13 12-13s12 5 12 13c0 9-2 16-6 22', 'M42 52c0-4 2-7 6-7s6 3 6 7c0 10-3 18-9 25', 'M48 54c0 10-2 18-8 26', 'M30 56c0 9 3 17 8 24', 'M66 52c0 8-1 15-4 21', 'M20 62c1 6 3 11 6 15', 'M33 22a30 30 0 0 1 38 14'];
  function fingerprintSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 96 96');
    ['cvo-fp-base', 'cvo-fp-ink'].forEach(function (cls) {
      var g = document.createElementNS(ns, 'g');
      g.setAttribute('class', cls);
      FP_PATHS.forEach(function (d) {
        var p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        g.appendChild(p);
      });
      s.appendChild(g);
    });
    return s;
  }
  function openerPhoto() {
    return (boot.opener && boot.opener.photo) || firstPhoto();
  }
  var gName = function () {
    return doc.brideFirst ? (doc.bride && doc.bride.name) || 'Cô dâu' : (doc.groom && doc.groom.name) || 'Chú rể';
  };
  var bName = function () {
    return doc.brideFirst ? (doc.groom && doc.groom.name) || 'Chú rể' : (doc.bride && doc.bride.name) || 'Cô dâu';
  };
  /** Nơ lụa vẽ bằng SVG (màu theo màu chính) */
  function bowSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 120 90');
    s.setAttribute('class', 'cvo-bow');
    [
      ['M60 40C44 18 14 8 10 24s22 30 50 16', 1],
      ['M60 40C76 18 106 8 110 24s-22 30-50 16', 1],
      ['M56 44C46 58 36 76 26 86l14-4 6 8C52 76 58 60 60 46', 0.85],
      ['M64 44C74 58 84 76 94 86l-14-4-6 8C68 76 62 60 60 46', 0.85],
      ['M52 34h16v14H52z', 1],
    ].forEach(function (d) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d[0]);
      p.setAttribute('fill', 'var(--cvo-c)');
      p.setAttribute('fill-opacity', d[1]);
      p.setAttribute('stroke', 'rgba(0,0,0,.18)');
      p.setAttribute('stroke-width', '1');
      s.appendChild(p);
    });
    return s;
  }
  function openerContent(o) {
    var guest = boot.guestName ? h('div', { class: 'cvo-guest' }, ['Trân trọng kính mời', h('b', { text: boot.guestName })]) : null;
    var names = h('div', { class: 'cvo-names', text: coupleName });
    var date = h('div', { class: 'cvo-date', text: dateDots });
    var hint = h('div', { class: 'cvo-hint', text: o.style === 'fingerprint' ? 'Chạm vào vân tay để mở thiệp' : 'Chạm để mở thiệp' });
    if (o.style === 'envelope') {
      return [
        h('div', { class: 'cvo-env' }, [
          h('div', { class: 'cvo-env-letter' }, [h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }), names, date]),
          h('div', { class: 'cvo-env-back' }),
          h('div', { class: 'cvo-env-flap' }),
          h('div', { class: 'cvo-env-front' }, [guest]),
          h('div', { class: 'cvo-seal' }, [h('span', { text: '♥' })]),
        ]),
        hint,
      ];
    }
    if (o.style === 'fingerprint') {
      return [h('div', { class: 'cvo-card' }, [h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }), names, date, h('div', { class: 'cvo-fp' }, [fingerprintSvg(), h('span', { class: 'cvo-fp-bar' })]), guest, hint])];
    }
    if (o.style === 'doors') {
      return [
        h('div', { class: 'cvo-door l' }, [h('span', { class: 'cvo-knob' })]),
        h('div', { class: 'cvo-door r' }, [h('span', { class: 'cvo-knob' })]),
        h('div', { class: 'cvo-card' }, [h('div', { class: 'cvo-hy', text: '囍' }), h('div', { class: 'cvo-pre', text: 'Lễ thành hôn' }), names, date, guest, hint]),
      ];
    }
    if (o.style === 'curtain') {
      // Rèm lụa hai bên + khung vòm: ảnh trái tim, "Kính gửi" tên khách, nút mở thiệp
      var pic = openerPhoto();
      return [
        h('div', { class: 'cvo-cur l' }),
        h('div', { class: 'cvo-cur r' }),
        h('div', { class: 'cvo-card cvo-arch' }, [
          h('div', { class: 'cvo-pre', text: 'Kính gửi' }),
          h('div', { class: 'cvo-to', text: boot.guestName || 'Quý Khách' }),
          pic ? h('div', { class: 'cvo-heart' }, [h('img', { src: pic, alt: '' })]) : null,
          h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
          h('span', { class: 'cvo-btn', text: 'Ấn mở thiệp' }),
        ]),
      ];
    }
    if (o.style === 'stars') {
      // Bầu trời sao lấp lánh + sao băng
      var sky = h('div', { class: 'cvo-sky', 'aria-hidden': 'true' });
      for (var i = 0; i < 70; i++) {
        sky.appendChild(h('span', { class: 'cvo-star', style: 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;--s:' + (1 + Math.random() * 2.2).toFixed(1) + 'px' }));
      }
      for (var k = 0; k < 3; k++) sky.appendChild(h('span', { class: 'cvo-shoot', style: 'top:' + (8 + k * 18) + '%;left:' + (55 + k * 12) + '%;animation-delay:' + (k * 2.3 + 0.6) + 's' }));
      return [
        sky,
        h('div', { class: 'cvo-card cvo-night' }, [
          h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }),
          names,
          date,
          h('div', { class: 'cvo-guest' }, ['Kính mời', h('b', { text: boot.guestName || 'Quý Khách' })]),
          h('span', { class: 'cvo-btn', text: 'Mở thiệp' }),
        ]),
      ];
    }
    var to = boot.guestName || 'Quý Khách';
    var photo = openerPhoto();
    var img = function (cls) {
      return photo ? h('div', { class: cls }, [h('img', { src: photo, alt: '' })]) : h('div', { class: cls });
    };
    if (o.style === 'stamp') {
      // Hai cánh cửa giấy + dải lụa ngang + ấn tròn có ảnh ở giữa
      return [
        h('div', { class: 'cvo-door l' }),
        h('div', { class: 'cvo-door r' }),
        h('div', { class: 'cvo-band' }),
        h('div', { class: 'cvo-card cvo-seal-top' }, [h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }), h('div', { class: 'cvo-names', text: coupleName }), h('div', { class: 'cvo-sub', text: 'Chạm vào ấn để mở cánh cửa' })]),
        img('cvo-medal'),
        h('div', { class: 'cvo-card cvo-seal-bot' }, [h('div', { class: 'cvo-sub', text: 'Trân trọng kính mời' }), h('div', { class: 'cvo-to', text: to }), h('span', { class: 'cvo-btn', text: 'Mở thiệp' })]),
      ];
    }
    if (o.style === 'letter') {
      // Phong thư: tấm ảnh nằm trong phong bì, chạm thì trượt lên
      return [
        h('div', { class: 'cvo-card cvo-lt-head' }, [h('div', { class: 'cvo-names', text: 'Wedding Invitation' }), h('div', { class: 'cvo-date', text: dateDots })]),
        h('div', { class: 'cvo-lt' }, [
          h('div', { class: 'cvo-lt-back' }),
          h('div', { class: 'cvo-lt-card' }, [img('cvo-lt-pic'), h('div', { class: 'cvo-sub', text: 'Thân gửi' }), h('div', { class: 'cvo-to', text: to })]),
          h('div', { class: 'cvo-lt-front' }),
          h('span', { class: 'cvo-btn', text: 'Ấn vào để xem' }),
        ]),
        h('div', { class: 'cvo-lt-from', text: 'From: ' + gName() + ' – ' + bName() }),
      ];
    }
    if (o.style === 'ribbon') {
      // Thiệp buộc nơ lụa: chạm để tháo nơ
      return [
        h('div', { class: 'cvo-card cvo-rb' }, [
          h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }),
          h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
          img('cvo-rb-pic'),
          h('div', { class: 'cvo-sub', text: 'Kính gửi' }),
          h('div', { class: 'cvo-to', text: to }),
        ]),
        h('div', { class: 'cvo-rb-v' }),
        h('div', { class: 'cvo-rb-h' }),
        bowSvg(),
        h('div', { class: 'cvo-hint', text: 'Chạm để tháo nơ mở thiệp' }),
      ];
    }
    if (o.style === 'news') {
      // Tờ báo tin vui, chạm để mở
      return [
        h('div', { class: 'cvo-np' }, [
          h('div', { class: 'cvo-np-top' }, [h('span', { text: 'Số đặc biệt' }), h('span', { text: 'Giá: một lời chúc' })]),
          h('div', { class: 'cvo-np-mast', text: 'BẢN TIN HẠNH PHÚC' }),
          h('div', { class: 'cvo-np-line', text: dateDots }),
          h('span', { class: 'cvo-np-tag', text: 'Tin vui' }),
          h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
          h('div', { class: 'cvo-np-head', text: 'Sắp về chung một nhà' }),
          h('div', { class: 'cvo-np-note' }, [h('small', { text: 'Kính gửi' }), h('b', { text: to })]),
        ]),
        h('span', { class: 'cvo-btn', text: 'Đọc tin vui' }),
        h('div', { class: 'cvo-hint', text: 'Chạm để mở tờ báo' }),
      ];
    }
    if (o.style === 'oval') {
      // Khung ảnh oval, hoa lá nét mảnh ở góc
      return [
        h('img', { class: 'cvo-leaf tl', src: '/img/deco/hoa-net.svg', alt: '' }),
        h('img', { class: 'cvo-leaf br', src: '/img/deco/hoa-net.svg', alt: '' }),
        h('div', { class: 'cvo-card cvo-ov' }, [
          h('div', { class: 'cvo-ov-frame' }, [photo ? h('img', { src: photo, alt: '' }) : null, h('div', { class: 'cvo-ov-txt' }, [h('div', { class: 'cvo-sub', text: 'Thân gửi' }), h('div', { class: 'cvo-to', text: to })])]),
          h('span', { class: 'cvo-btn', text: 'Ấn vào để xem' }),
          h('div', { class: 'cvo-ov-names', text: gName() + ' & ' + bName() }),
        ]),
      ];
    }
    if (o.style === 'vom') {
      // Vòm hai cánh (23/11/2026): khung vòm lồng nhau, ảnh trái tim viền mờ, "Kính gửi" tên khách, nút mở;
      // cả khung tách đôi trượt sang hai bên khi mở. Vẽ hai bản giống hệt nhau, mỗi nửa màn hình hiện một nửa.
      var art = function (copy) {
        return h('div', { class: 'cvo-vm-art', 'aria-hidden': copy ? 'true' : null }, [
          h('span', { class: 'cvo-vm-ring r1' }),
          h('span', { class: 'cvo-vm-ring r2' }),
          h('span', { class: 'cvo-vm-ring r3' }),
          h('img', { class: 'cvo-vm-leaf l', src: '/img/deco/hoa-net.svg', alt: '' }),
          h('img', { class: 'cvo-vm-leaf r', src: '/img/deco/hoa-net.svg', alt: '' }),
          h('div', { class: 'cvo-vm-card' }, [
            h('div', { class: 'cvo-vm-pre', text: 'Kính gửi' }),
            h('div', { class: 'cvo-to', text: to }),
            photo ? h('div', { class: 'cvo-vm-pic' }, [h('img', { src: photo, alt: '' })]) : null,
            h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
            h('span', { class: 'cvo-btn', text: 'Ấn mở thiệp' }),
          ]),
        ]);
      };
      return [h('div', { class: 'cvo-vm-half l' }, [art(false)]), h('div', { class: 'cvo-vm-half r' }, [art(true)])];
    }
    if (o.style === 'thiepmoi') {
      // Phong bì "Thiệp mời" dọc (04/12/2026, tham khảo ziulove.com – vẽ lại bằng CSS của SOBA):
      // nắp phong bì in chữ, dấu sáp chữ cái đầu tên hai bạn, hoa sen nét mảnh; mở thì nắp lật lên,
      // tấm thiệp có ảnh tròn trượt ra rồi cả màn mờ dần
      var ini = (gName().trim().charAt(0) || 'G').toUpperCase() + (bName().trim().charAt(0) || 'B').toUpperCase();
      return [
        h('div', { class: 'cvo-tm' }, [
          h('div', { class: 'cvo-tm-pre', text: 'Một mùa chung đôi' }),
          h('div', { class: 'cvo-tm-env' }, [
            h('div', { class: 'cvo-tm-back' }),
            h('div', { class: 'cvo-tm-card' }, [img('cvo-tm-pic'), h('div', { class: 'cvo-names', text: coupleName })]),
            h('div', { class: 'cvo-tm-front' }, [
              h('img', { class: 'cvo-tm-lotus', src: '/img/deco/sen-net.svg', alt: '' }),
              h('div', { class: 'cvo-tm-to' }, [h('span', { text: 'Trân trọng kính mời' }), h('b', { text: to })]),
            ]),
            h('div', { class: 'cvo-tm-flap' }, [h('span', { text: 'Thiệp mời' })]),
            h('div', { class: 'cvo-tm-seal', text: ini }),
          ]),
          h('div', { class: 'cvo-tm-names' }, [h('span', { text: coupleName }), h('small', { text: dateDots.replace(/ · /g, '.') })]),
          h('div', { class: 'cvo-hint', text: 'Chạm để mở thiệp' }),
        ]),
      ];
    }
    // ===== 4 kiểu mở mượt (08/12/2026) – học cách dàn nhịp của các thiệp chủ dự án gửi, vẽ lại hoàn toàn bằng CSS của SOBA =====
    if (o.style === 'cuaan' || o.style === 'cuaantim') {
      // Hai cánh cửa giấy dán dải lụa, ấn tròn giữa (chia đôi theo khe cửa). Chạm: chữ tan, ấn loé sáng,
      // vòng sáng lan ra, hạt bung, rồi hai cánh trượt êm sang hai bên.
      var mark = o.style === 'cuaan' ? '囍' : '♥';
      var half = function (side) {
        return h('div', { class: 'cvo-ca-half ' + side }, [
          h('div', { class: 'cvo-ca-bg' }),
          h('div', { class: 'cvo-ca-frame' }),
          h('div', { class: 'cvo-ca-band' }),
          h('div', { class: 'cvo-ca-seal' }, [h('span', { text: mark })]),
        ]);
      };
      return [
        half('l'),
        half('r'),
        h('div', { class: 'cvo-ca-flare' }),
        photo ? h('div', { class: 'cvo-ca-pic' }, [h('img', { src: photo, alt: '' })]) : null,
        h('div', { class: 'cvo-ca-txt top' }, [
          h('div', { class: 'cvo-ca-pre', text: 'Thiệp mời cưới' }),
          h('div', { class: 'cvo-ca-names', text: coupleName }),
          h('div', { class: 'cvo-ca-hint', text: 'Chạm vào ấn để mở cánh cửa' }),
        ]),
        h('div', { class: 'cvo-ca-txt bot' }, [h('div', { class: 'cvo-ca-hint', text: 'Trân trọng kính mời' }), h('div', { class: 'cvo-ca-to', text: to }), h('span', { class: 'cvo-ca-btn', text: 'Mở thiệp' })]),
      ];
    }
    if (o.style === 'gapthu' || o.style === 'gapthula') {
      // gapthula (08/12/2026): cùng cách mở, bản hiện đại – cành lá nét mảnh, khung chỉ mảnh, không dây hoa hai bên
      var fil = o.style === 'gapthula' ? '/img/deco/canh-la-net.svg' : '/img/deco/hoa-van-vang.svg';
      // Thiệp gập hai cánh giấy ngà (08/12/2026 – học cách mở mẫu "Ngà Xưa" của invio.click chủ dự án gửi, vẽ lại bằng
      // hoa văn/CSS của SOBA, đổi sang tông đỏ rượu). Cả bố cục vẽ trong MỖI cánh (rộng 200%, mỗi cánh cắt một nửa)
      // nên chữ và dấu sáp tách đôi theo nếp gập. Chạm: chữ gợi ý tan, dấu sáp nứt, hai cánh xoay mở như cửa sách.
      var gn = (doc.groom && doc.groom.name) || 'Chú rể';
      var bn = (doc.bride && doc.bride.name) || 'Cô dâu';
      var first = doc.brideFirst ? bn : gn;
      var second = doc.brideFirst ? gn : bn;
      var ini2 = (first.trim().split(/\s+/).pop().charAt(0) || 'A').toUpperCase() + '&' + (second.trim().split(/\s+/).pop().charAt(0) || 'B').toUpperCase();
      var face = function () {
        return h('div', { class: 'cvo-gt-in' }, [
          h('i', { class: 'cvo-gt-vine l' }),
          h('i', { class: 'cvo-gt-vine r' }),
          h('img', { class: 'cvo-gt-fil t', src: fil, alt: '' }),
          h('div', { class: 'cvo-gt-body' }, [
            h('div', { class: 'cvo-gt-pre', text: 'Thư mời cưới' }),
            h('div', { class: 'cvo-gt-name', text: first }),
            h('div', { class: 'cvo-gt-and', text: '&' }),
            h('div', { class: 'cvo-gt-name', text: second }),
            h('div', { class: 'cvo-gt-date', text: dateDots.replace(/ · /g, ' . ') }),
            h('div', { class: 'cvo-gt-seal' }, [h('span', { text: ini2 })]),
            h('div', { class: 'cvo-gt-hint', text: 'Chạm dấu sáp để mở thiệp' }),
            h('div', { class: 'cvo-gt-to' }, [h('span', { text: 'Trân trọng kính mời' }), h('b', { text: to })]),
          ]),
          h('img', { class: 'cvo-gt-fil b', src: fil, alt: '' }),
        ]);
      };
      return [h('div', { class: 'cvo-gt-flap l' }, [face()]), h('div', { class: 'cvo-gt-flap r', 'aria-hidden': 'true' }, [face()])];
    }
    if (o.style === 'ongkinh') {
      // Ống kính máy ảnh (09/12/2026 – mẫu "Thước Phim Lá Xanh"): ảnh cưới mờ sau khung ngắm (góc ngắm, ô lấy nét,
      // REC nhấp nháy, số khung hình). Chạm: ảnh lấy nét rõ dần, chớp đèn trắng, rồi màn mở nở vòng tròn lộ thiệp.
      return [
        photo ? h('div', { class: 'cvo-ok-bg' }, [h('img', { src: photo, alt: '' })]) : h('div', { class: 'cvo-ok-bg' }),
        h('div', { class: 'cvo-ok-vf' }, [
          h('i', { class: 'cvo-ok-c tl' }), h('i', { class: 'cvo-ok-c tr' }), h('i', { class: 'cvo-ok-c bl' }), h('i', { class: 'cvo-ok-c br' }),
          h('div', { class: 'cvo-ok-top' }, [h('span', { class: 'cvo-ok-rec', text: 'REC' }), h('span', { text: 'ISO 200  ·  1/125  ·  f2.8' })]),
          h('div', { class: 'cvo-ok-bot' }, [h('span', { text: 'KHUNG 01 / 36' }), h('span', { class: 'cvo-ok-stamp', text: dateDots.replace(/ · /g, ' ') })]),
          h('i', { class: 'cvo-ok-focus' }),
        ]),
        h('div', { class: 'cvo-ok-txt' }, [
          h('div', { class: 'cvo-ok-pre', text: 'Thước phim của chúng mình' }),
          h('div', { class: 'cvo-ok-name', text: gName() }),
          h('div', { class: 'cvo-ok-and', text: '&' }),
          h('div', { class: 'cvo-ok-name', text: bName() }),
          h('div', { class: 'cvo-ok-to' }, [h('span', { text: 'Thân gửi' }), h('b', { text: to })]),
        ]),
        h('div', { class: 'cvo-ok-shutter' }, [h('i'), h('span', { text: 'Chạm để bấm máy' })]),
        h('i', { class: 'cvo-ok-flash' }),
      ];
    }
    if (o.style === 'ruybang') {
      // Cửa vữa ngọc ruy băng (09/12/2026 – mẫu "Vườn Ngọc Ruy Băng"): hai cánh cửa màu nền, khung chỉ vàng đôi, hoa hồng
      // nét trắng hai góc, dải ruy băng ngang với ảnh tròn viền vàng ở giữa. Mỗi cánh vẽ cả bố cục (rộng 200%) nên ruy băng,
      // ảnh tròn và chữ tách đôi theo khe cửa. Chạm: chữ tan, ảnh tròn nảy nhẹ, hai cánh trượt sang hai bên.
      var rbFace = function () {
        return h('div', { class: 'cvo-rb-in' }, [
          h('img', { class: 'cvo-rb-rose tl', src: '/img/deco/hong-net-trang.svg', alt: '' }),
          h('img', { class: 'cvo-rb-rose br', src: '/img/deco/hong-net-trang.svg', alt: '' }),
          h('div', { class: 'cvo-rb-top' }, [
            h('div', { class: 'cvo-rb-pre', text: 'Thiệp mời cưới' }),
            h('div', { class: 'cvo-rb-name', text: gName() + ' & ' + bName() }),
            h('div', { class: 'cvo-rb-hint', text: 'Chạm vào ảnh để mở cánh cửa' }),
          ]),
          h('div', { class: 'cvo-rb-band' }),
          h('div', { class: 'cvo-rb-medal' }, [photo ? h('img', { src: photo, alt: '' }) : null]),
          h('div', { class: 'cvo-rb-bot' }, [
            h('div', { class: 'cvo-rb-sub', text: 'Trân trọng kính mời' }),
            h('div', { class: 'cvo-rb-to', text: to }),
            h('span', { class: 'cvo-rb-btn', text: 'Mở thiệp' }),
          ]),
        ]);
      };
      return [h('div', { class: 'cvo-rb-door l' }, [rbFace()]), h('div', { class: 'cvo-rb-door r', 'aria-hidden': 'true' }, [rbFace()])];
    }
    if (o.style === 'phongbi') {
      // Phong bì mở sẵn, thẻ ảnh cắm bên trong, các lớp lần lượt hiện vào. Chạm: chữ tan, thẻ ảnh rút lên khỏi phong bì
      // (nghiêng nhẹ), rồi cả màn mở nở lỗ tròn từ giữa để lộ thiệp.
      return [
        h('img', { class: 'cvo-pb-deco tl', src: '/img/deco/hoa-net.svg', alt: '' }),
        h('img', { class: 'cvo-pb-deco br', src: '/img/deco/la-net.svg', alt: '' }),
        h('div', { class: 'cvo-pb' }, [
          h('div', { class: 'cvo-pb-title', text: 'Thiệp Mời Cưới' }),
          h('div', { class: 'cvo-pb-date', text: dateDots.replace(/ · /g, '.') }),
          h('div', { class: 'cvo-pb-env' }, [
            h('img', { class: 'cvo-pb-back', src: '/img/deco/phong-bi-sau.svg', alt: '' }),
            img('cvo-pb-card'),
            h('div', { class: 'cvo-pb-label' }, [h('span', { text: 'Thân gửi' }), h('b', { text: to })]),
            h('img', { class: 'cvo-pb-front', src: '/img/deco/phong-bi-truoc.svg', alt: '' }),
            h('div', { class: 'cvo-pb-cta' }, [h('span', { class: 'cvo-pb-btn', text: 'Ấn vào để xem' }), h('small', { text: 'Từ: ' + coupleName })]),
          ]),
        ]),
      ];
    }
    if (o.style === 'vomkinh') {
      // Hai cánh cửa ngọc trai với ba vòm kính mờ lồng nhau, ảnh trái tim, tên chữ ánh nhũ, nút "thở".
      // Chạm: nội dung tan nhẹ, bướm bay lên, hai cánh trượt êm sang hai bên.
      var door = function (side) {
        return h('div', { class: 'cvo-vk-door ' + side }, [h('i', { class: 'cvo-vk-arch a1' }), h('i', { class: 'cvo-vk-arch a2' }), h('i', { class: 'cvo-vk-arch a3' })]);
      };
      return [
        door('l'),
        door('r'),
        h('div', { class: 'cvo-vk' }, [
          h('div', { class: 'cvo-vk-pre', text: 'Kính gửi' }),
          h('div', { class: 'cvo-vk-to', text: to }),
          photo ? h('div', { class: 'cvo-heart cvo-vk-pic' }, [h('img', { src: photo, alt: '' })]) : null,
          h('div', { class: 'cvo-vk-name', text: gName() }),
          h('div', { class: 'cvo-vk-and', text: '&' }),
          h('div', { class: 'cvo-vk-name', text: bName() }),
          h('span', { class: 'cvo-vk-btn', text: 'Ấn mở thiệp' }),
        ]),
      ];
    }
    if (o.style === 'ovalsang') {
      // Khung ảnh bầu dục, hai nửa viền trắng nảy đàn hồi, hoa góc mọc ra, vệt sáng quét chéo.
      // Chạm: khung phóng nhẹ, hoa dạt ra, màn mở nở lỗ tròn.
      return [
        h('div', { class: 'cvo-ov' }, [
          h('img', { class: 'cvo-ov-flower t', src: '/img/deco/hoa-net-dam.svg', alt: '' }),
          h('img', { class: 'cvo-ov-flower b', src: '/img/deco/hoa-net-dam.svg', alt: '' }),
          h('div', { class: 'cvo-ov-oval' }, [
            h('i', { class: 'cvo-ov-line l' }),
            h('i', { class: 'cvo-ov-line r' }),
            img('cvo-ov-pic'),
            h('div', { class: 'cvo-ov-to' }, [h('span', { text: 'Thân gửi' }), h('b', { text: to })]),
          ]),
          h('span', { class: 'cvo-ov-btn', text: 'Ấn vào để xem' }),
          h('div', { class: 'cvo-ov-names', text: gName().split(' ').pop() + ' & ' + bName().split(' ').pop() }),
        ]),
      ];
    }
    if (o.style === 'thanmoi' || o.style === 'thanmoihy') {
      // Thẻ "Thân mời" (08/12/2026, tham khảo chungdoi.com – vẽ lại bằng CSS của SOBA): thẻ giấy giữa nền màu,
      // huy hiệu tròn (tim / chữ Hỷ), tên hai bạn, ngày viết chữ, nút "Mở thiệp"; hoạ tiết tim / chữ Hỷ bay lơ lửng.
      // Mở thì thẻ phóng nhẹ rồi tan, nền mờ dần.
      var hy = o.style === 'thanmoihy';
      var floats = [];
      for (var fi = 0; fi < 14; fi++) {
        floats.push(
          h('span', {
            class: 'cvo-tmo-f',
            text: hy ? '囍' : fi % 3 ? '♥' : '❀',
            style: 'left:' + ((fi * 37) % 96) + '%;animation-delay:' + (-fi * 1.3).toFixed(1) + 's;animation-duration:' + (9 + (fi % 5) * 1.6).toFixed(1) + 's;font-size:' + (hy ? 14 + (fi % 4) * 5 : 10 + (fi % 4) * 4) + 'px',
          })
        );
      }
      var dText = md ? md.getDate() + ' tháng ' + CV.pad(md.getMonth() + 1) + ', ' + md.getFullYear() : '';
      return [
        h('div', { class: 'cvo-tmo-floats' }, floats),
        h('div', { class: 'cvo-tmo-card' }, [
          h('span', { class: 'cvo-tmo-corner tl' }),
          h('span', { class: 'cvo-tmo-corner br' }),
          h('span', { class: 'cvo-tmo-badge', text: hy ? '囍' : '♥' }),
          h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
          h('div', { class: 'cvo-tmo-rule' }, [h('i'), h('b', { text: '❦' }), h('i')]),
          h('div', { class: 'cvo-tmo-date', text: dText }),
          h('div', { class: 'cvo-tmo-to' }, [h('span', { text: 'Thân mời' }), boot.guestName ? h('b', { text: boot.guestName }) : null]),
          h('span', { class: 'cvo-tmo-btn', text: 'Mở thiệp' }),
        ]),
      ];
    }
    if (o.style === 'hyxua') {
      // Vòm đỏ Song Hỷ (04/12/2026, tham khảo ziulove.com "Hỷ Xưa" – vẽ lại): nền đỏ thắm, vòm chỉ vàng hai lớp ôm ảnh,
      // tên viết tay, dấu 囍 làm nút mở; mở thì vòm phóng to và mờ đi, hai dải đỏ kéo sang hai bên
      return [
        h('div', { class: 'cvo-hx-side l' }),
        h('div', { class: 'cvo-hx-side r' }),
        h('div', { class: 'cvo-hx' }, [
          h('div', { class: 'cvo-hx-pre', text: 'Lễ thành hôn' }),
          h('div', { class: 'cvo-hx-arch' }, [img('cvo-hx-pic')]),
          h('div', { class: 'cvo-names', text: coupleName }),
          h('div', { class: 'cvo-date', text: dateDots.replace(/ · /g, '.') }),
          h('div', { class: 'cvo-hx-to' }, [h('span', { text: 'Kính mời' }), h('b', { text: to })]),
          h('span', { class: 'cvo-hx-seal', text: '囍' }),
          h('div', { class: 'cvo-hint', text: 'Chạm chữ Hỷ để mở thiệp' }),
        ]),
      ];
    }
    if (o.style === 'poster') {
      // Ảnh lớn tràn màn hình kiểu bìa tạp chí (23/11/2026): Save the date, LỄ THÀNH HÔN, tên cô dâu chú rể;
      // mở thì cả tấm ảnh kéo lên như vén màn
      return [
        h('div', { class: 'cvo-ps' }, [
          photo ? h('img', { class: 'cvo-ps-img', src: photo, alt: '' }) : null,
          h('span', { class: 'cvo-ps-shade' }),
          h('div', { class: 'cvo-ps-top' }, [h('span', { text: 'Save the date' }), h('i'), h('span', { text: dateDots.replace(/ · /g, '.') })]),
          h('div', { class: 'cvo-ps-title', text: 'Lễ Thành Hôn' }),
          h('div', { class: 'cvo-ps-bot' }, [
            h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]),
            h('div', { class: 'cvo-sub', text: 'Trân trọng kính mời' }),
            h('div', { class: 'cvo-to', text: to }),
            h('span', { class: 'cvo-btn', text: 'Mở thiệp' }),
          ]),
        ]),
      ];
    }
    var stack = function () {
      return h('div', { class: 'cvo-names cvo-names-stack' }, [h('span', { text: gName() }), h('i', { text: '&' }), h('span', { text: bName() })]);
    };
    if (o.style === 'savedate') {
      // Tấm thiệp "Save the Date": ảnh khung vòm, hoa lá nét mảnh; mở thì tấm thiệp lật lên như bóc trang
      return [
        h('div', { class: 'cvo-sd' }, [
          h('img', { class: 'cvo-leaf tl', src: '/img/deco/hoa-net.svg', alt: '' }),
          h('img', { class: 'cvo-leaf br', src: '/img/deco/hoa-net.svg', alt: '' }),
          h('div', { class: 'cvo-card' }, [
            h('div', { class: 'cvo-sd-title', text: 'Save The Date' }),
            img('cvo-sd-pic'),
            stack(),
            h('div', { class: 'cvo-date', text: dateDots }),
            h('div', { class: 'cvo-sub', text: 'Kính mời' }),
            h('div', { class: 'cvo-to', text: to }),
            h('span', { class: 'cvo-btn', text: 'Mở thiệp' }),
          ]),
          h('span', { class: 'cvo-sd-curl', 'aria-hidden': 'true' }),
        ]),
      ];
    }
    if (o.style === 'scroll') {
      // Cuộn thư: hai trục gỗ trên dưới, giấy dó ở giữa; mở thì cuộn thư cuộn lại về giữa
      return [
        h('div', { class: 'cvo-sc' }, [
          h('div', { class: 'cvo-sc-rod t' }),
          h('div', { class: 'cvo-sc-paper' }, [
            h('img', { class: 'cvo-leaf tl', src: '/img/deco/la-net.svg', alt: '' }),
            h('img', { class: 'cvo-leaf br', src: '/img/deco/hoa-net.svg', alt: '' }),
            h('div', { class: 'cvo-card' }, [h('div', { class: 'cvo-sub', text: 'Thân gửi' }), h('div', { class: 'cvo-to', text: to }), img('cvo-sc-pic'), stack(), h('div', { class: 'cvo-date', text: dateDots }), h('span', { class: 'cvo-btn', text: 'Mở thiệp' }), h('div', { class: 'cvo-hint', text: 'Chạm để mở cuộn thư' })]),
          ]),
          h('div', { class: 'cvo-sc-rod b' }),
        ]),
      ];
    }
    if (o.style === 'cinema') {
      // Rạp chiếu phim: dải phim hai bên, đèn chiếu, khung phim có ảnh, vé mời
      return [
        h('div', { class: 'cvo-cn-film l' }),
        h('div', { class: 'cvo-cn-film r' }),
        h('div', { class: 'cvo-cn-beam' }),
        h('div', { class: 'cvo-card cvo-cn' }, [
          h('div', { class: 'cvo-pre', text: 'Buổi công chiếu đặc biệt' }),
          img('cvo-cn-pic'),
          stack(),
          h('div', { class: 'cvo-date', text: dateDots }),
          h('div', { class: 'cvo-cn-ticket' }, [h('div', {}, [h('small', { text: 'Vé mời dành cho' }), h('b', { text: to })]), h('div', { class: 'cvo-cn-seat' }, [h('small', { text: 'Hàng' }), h('b', { text: 'A' }), h('small', { text: 'Ghế' }), h('b', { text: '01' })])]),
          h('span', { class: 'cvo-btn', text: '▶  Mở thiệp' }),
          h('div', { class: 'cvo-hint', text: 'Chạm để bắt đầu trình chiếu' }),
        ]),
      ];
    }
    if (o.style === 'lantern') {
      // Đèn lồng, mây vàng, mặt trời mọc; mở thì mây tách đôi, mặt trời lên
      var lanterns = h('div', { class: 'cvo-ln-row', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(function (i) {
        return h('span', { class: 'cvo-ln l' + i }, [h('i')]);
      }));
      return [
        lanterns,
        h('div', { class: 'cvo-ln-sun' }),
        h('img', { class: 'cvo-ln-cloud l', src: '/img/deco/may-vang.svg', alt: '' }),
        h('img', { class: 'cvo-ln-cloud r', src: '/img/deco/may-vang.svg', alt: '' }),
        h('div', { class: 'cvo-card cvo-ln-card' }, [
          h('div', { class: 'cvo-pre', text: 'Thiệp mời lễ thành hôn' }),
          img('cvo-ln-pic'),
          stack(),
          h('div', { class: 'cvo-date', text: dateDots }),
          h('div', { class: 'cvo-sub', text: 'Kính gửi' }),
          h('div', { class: 'cvo-to', text: to }),
          h('span', { class: 'cvo-btn', text: 'Mở thiệp' }),
          h('div', { class: 'cvo-hint', text: 'Chạm để đón nắng hừng đông' }),
        ]),
      ];
    }
    if (o.style === 'pill') {
      // Ba khung viên thuốc lồng nhau, ảnh viền mềm; thiệp màu đậm có chữ Hỷ
      return [
        h('div', { class: 'cvo-pl-rings', 'aria-hidden': 'true' }, [h('span'), h('span'), h('span')]),
        h('div', { class: 'cvo-card cvo-pl' }, [
          h('div', { class: 'cvo-pl-mark', text: '囍' }),
          h('div', { class: 'cvo-pl-to' }, [h('b', { text: 'Kính gửi' }), h('span', { text: to })]),
          img('cvo-pl-pic'),
          stack(),
          h('span', { class: 'cvo-btn', text: 'Ấn mở thiệp' }),
        ]),
      ];
    }
    if (o.style === 'orbit') {
      // Quỹ đạo ngân hà: ảnh tròn giữa các vòng sáng xoay, sao lấp lánh
      var sky2 = h('div', { class: 'cvo-sky', 'aria-hidden': 'true' });
      for (var j = 0; j < 50; j++) sky2.appendChild(h('span', { class: 'cvo-star', style: 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;--s:' + (1 + Math.random() * 2).toFixed(1) + 'px' }));
      return [
        sky2,
        h('div', { class: 'cvo-card cvo-ob' }, [
          h('div', { class: 'cvo-pre', text: 'Thiệp mời cưới' }),
          h('div', { class: 'cvo-ob-sys' }, [h('span', { class: 'cvo-ob-ring a' }), h('span', { class: 'cvo-ob-ring b' }), img('cvo-ob-pic')]),
          stack(),
          h('div', { class: 'cvo-date', text: dateDots }),
          h('div', { class: 'cvo-sub', text: 'Kính mời' }),
          h('div', { class: 'cvo-to', text: to }),
          h('span', { class: 'cvo-btn', text: 'Mở thiệp' }),
          h('div', { class: 'cvo-hint', text: 'Chạm để mở thiệp mời' }),
        ]),
      ];
    }
    // book: bìa thiệp có ảnh, lật sang trái
    var src = openerPhoto();
    return [
      h('div', { class: 'cvo-bk' }, [
        h('div', { class: 'cvo-page' }, [h('div', { class: 'cvo-pre', text: 'Save the date' }), names, date, guest]),
        h('div', { class: 'cvo-cover' }, [src ? h('img', { src: src, alt: '' }) : null, h('div', { class: 'cvo-cover-txt' }, [h('div', { class: 'cvo-pre', text: 'Wedding Invitation' }), h('div', { class: 'cvo-names', text: coupleName })])]),
      ]),
      hint,
    ];
  }
  /** Bướm bay lên khi rèm mở (SVG tự vẽ, màu theo màu chính của thiệp) */
  function butterflies() {
    var ns = 'http://www.w3.org/2000/svg';
    var col = (boot.opener && boot.opener.color) || '#c9a46a';
    for (var i = 0; i < 14; i++) {
      var s = document.createElementNS(ns, 'svg');
      s.setAttribute('viewBox', '0 0 40 30');
      s.setAttribute('class', 'cvo-fly');
      ['M20 15C14 2 2 2 3 10s9 9 17 5', 'M20 15C26 2 38 2 37 10s-9 9-17 5', 'M20 15c-6 6-12 13-6 14s6-8 6-14', 'M20 15c6 6 12 13 6 14s-6-8-6-14'].forEach(function (d, j) {
        var p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', col);
        p.setAttribute('fill-opacity', j < 2 ? '.85' : '.6');
        p.setAttribute('class', j % 2 ? 'w-r' : 'w-l');
        s.appendChild(p);
      });
      var size = 22 + Math.random() * 22;
      s.style.cssText = 'left:' + (30 + Math.random() * 40) + 'vw;top:' + (45 + Math.random() * 30) + 'vh;width:' + size + 'px;height:' + size * 0.75 + 'px';
      document.body.appendChild(s);
      var dx = (Math.random() - 0.5) * 120;
      var anim = s.animate(
        [
          { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: 'translate(' + dx * 0.6 + 'vw,-45vh) rotate(' + (dx > 0 ? 18 : -18) + 'deg)', opacity: 1, offset: 0.7 },
          { transform: 'translate(' + dx + 'vw,-80vh) rotate(' + (dx > 0 ? 30 : -30) + 'deg)', opacity: 0 },
        ],
        { duration: 2600 + Math.random() * 1600, delay: i * 70, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }
      );
      anim.onfinish = s.remove.bind(s);
    }
  }
  // ===== Nhịp mở thiệp (08/12/2026) =====
  // IRIS: ms sau khi chạm thì màn mở nở lỗ tròn · REVEAL_AT: ms sau khi chạm thì bìa thiệp bắt đầu hiện
  // BURST: hạt bung ra từ giữa lúc chạm (cánh hoa / lấp lánh / tim)
  var IRIS = { phongbi: 950, ovalsang: 350, ongkinh: 1050 };
  var REVEAL_AT = { cuaan: 600, cuaantim: 600, phongbi: 1100, vomkinh: 450, ovalsang: 500, gapthu: 700, gapthula: 700, ongkinh: 1150, ruybang: 650 };
  var BURST = { gapthu: ['❀', '✦', '❁', '✧'], gapthula: ['✦', '✧', '·'], cuaan: ['✦', '❀', '✧', '❁'], cuaantim: ['♥', '✦', '❤', '✧'], ovalsang: ['✦', '✧', '♥'], ruybang: ['❀', '✿', '✦', '·'] };
  function burst(root, chars) {
    var n = 22;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      var d = 120 + Math.random() * 190;
      var el = h('i', { class: 'cvo-burst', text: chars[i % chars.length], style: 'font-size:' + (10 + Math.random() * 14).toFixed(0) + 'px' });
      root.appendChild(el);
      el.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(0) + 'px), calc(-50% + ' + (Math.sin(a) * d + 60).toFixed(0) + 'px)) rotate(' + ((Math.random() - 0.5) * 300).toFixed(0) + 'deg) scale(1)', opacity: 0 },
        ],
        { duration: 1800 + Math.random() * 900, delay: Math.random() * 160, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }
      );
    }
  }
  // Lỗ tròn nở từ giữa (iris): cập nhật mask từng khung hình bằng JS để chạy giống nhau trên mọi điện thoại
  // (Safari iPhone không vẽ lại mask khi biến @property đổi). Đường cong "chậm – nhanh – chậm" 1.6s.
  function irisOpen(root) {
    root.classList.add('iris');
    var hasMask = window.CSS && CSS.supports && (CSS.supports('mask-image', 'radial-gradient(#000, #000)') || CSS.supports('-webkit-mask-image', 'radial-gradient(#000, #000)'));
    if (!hasMask || reduced) return; // không có mask: chỉ mờ dần (lớp .iris)
    var t0 = 0, dur = 1600;
    var ease = function (x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    };
    function frame(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var r = (ease(k) * 104).toFixed(2);
      var m = 'radial-gradient(circle farthest-corner at 50% 46%, transparent ' + Math.max(0, r - 1) + '%, #000 ' + r + '%)';
      root.style.webkitMaskImage = m;
      root.style.maskImage = m;
      if (k < 1 && root.isConnected) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var afterOpen = [];
  function showOpener() {
    var o = boot.opener;
    var rgb = [1, 3, 5].map(function (i) {
      return parseInt(o.paper.substr(i, 2), 16) / 255;
    });
    var dark = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] < 0.45;
    var root = h('div', { class: 'cvo cvo-' + o.style + (o.style === 'gapthula' ? ' cvo-gapthu' : '') + (dark ? ' cvo-dark' : ' cvo-light'), role: 'button', tabindex: '0', 'aria-label': 'Mở thiệp cưới', style: '--cvo-c:' + o.color + ';--cvo-paper:' + o.paper + ';--cvo-font:' + CV.font(o.font) }, openerContent(o));
    document.body.appendChild(root);
    document.body.classList.add('cvo-lock');
    var opened = false;
    function open() {
      if (opened) return;
      opened = true;
      if (doc.music && doc.music.autoplay) playMusic(); // trình duyệt cho phát vì đây là thao tác của khách
      root.classList.add('opening');
      if ((o.style === 'curtain' || o.style === 'vomkinh') && !reduced) butterflies();
      if (!reduced && BURST[o.style]) burst(root, BURST[o.style]);
      // Màn mở "vòng tròn" (iris): lỗ tròn từ giữa nở to dần để lộ thiệp
      if (IRIS[o.style] != null) setTimeout(function () { irisOpen(root); }, reduced ? 0 : IRIS[o.style]);
      // Bìa thiệp bắt đầu chạy hiệu ứng ngay lúc màn mở hé ra
      setTimeout(startReveal, reduced ? 0 : REVEAL_AT[o.style] != null ? REVEAL_AT[o.style] : 350);
      var WAIT = { fingerprint: 1100, doors: 1100, curtain: 700, stars: 700, stamp: 900, letter: 1100, ribbon: 1000, news: 1000, oval: 800, savedate: 900, scroll: 1000, cinema: 900, lantern: 1100, pill: 800, orbit: 900, vom: 1100, poster: 1000, thiepmoi: 1500, hyxua: 1000, thanmoi: 700, thanmoihy: 700, cuaan: 2000, cuaantim: 2000, phongbi: 2300, vomkinh: 1700, ovalsang: 1500, gapthu: 2200, gapthula: 2200, ongkinh: 2200, ruybang: 2100 };
      var wait = reduced ? 50 : WAIT[o.style] || 250;
      setTimeout(function () {
        root.classList.add('open');
        document.body.classList.remove('cvo-lock');
        window.scrollTo(0, 0);
      }, wait);
      setTimeout(function () {
        root.remove();
        afterOpen.forEach(function (fn) {
          fn();
        });
      }, wait + (reduced ? 50 : 1500));
    }
    root.addEventListener('click', open);
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  }

  // ===== Thanh tiện ích nổi: RSVP, lời chúc, bắn tim, hộp quà, thả tim =====
  var store = {
    key: 'soba_' + (boot.slug || 'demo') + '_',
    get: function (k, d) {
      try {
        var v = localStorage.getItem(this.key + k);
        return v ? JSON.parse(v) : d;
      } catch (_) {
        return d;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(this.key + k, JSON.stringify(v));
      } catch (_) {}
    },
  };
  var HEARTS = ['❤️', '💕', '💖', '💗', '💘', '🌸'];
  function hearts(x, y, n) {
    if (reduced) n = Math.min(n, 4);
    for (var i = 0; i < n; i++) {
      var el = h('div', { class: 'cvt-fh', text: HEARTS[(Math.random() * HEARTS.length) | 0], style: 'left:' + x + 'px;top:' + y + 'px;font-size:' + (16 + Math.random() * 22) + 'px' });
      document.body.appendChild(el);
      var dx = (Math.random() - 0.5) * 260;
      var dy = -(260 + Math.random() * 420);
      var rot = (Math.random() - 0.5) * 90;
      var anim = el.animate(
        [
          { transform: 'translate(0,0) scale(.4)', opacity: 1 },
          { transform: 'translate(' + dx * 0.5 + 'px,' + dy * 0.5 + 'px) scale(1.1) rotate(' + rot / 2 + 'deg)', opacity: 1, offset: 0.5 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9) rotate(' + rot + 'deg)', opacity: 0 },
        ],
        { duration: 1400 + Math.random() * 1300, easing: 'cubic-bezier(.2,.6,.3,1)', delay: i * 35 }
      );
      anim.onfinish = el.remove.bind(el);
    }
  }
  var sheetBg = null;
  var openSheetEl = null;
  function closeSheet() {
    if (openSheetEl) openSheetEl.classList.remove('open');
    if (sheetBg) sheetBg.classList.remove('open');
    openSheetEl = null;
  }
  function sheet(title, sub, body) {
    if (!sheetBg) {
      sheetBg = h('div', { class: 'cvt-sheet-bg' });
      sheetBg.addEventListener('click', closeSheet);
      document.body.appendChild(sheetBg);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSheet();
      });
    }
    var x = h('button', { class: 'cvt-x', type: 'button', 'aria-label': 'Đóng', text: '×' });
    x.addEventListener('click', closeSheet);
    var el = h('div', { class: 'cvt-sheet', role: 'dialog', 'aria-label': title }, [h('div', { class: 'cvt-grab' }), x, h('h3', { text: title }), sub ? h('p', { class: 'cvt-sub', text: sub }) : null].concat(body));
    document.body.appendChild(el);
    return {
      el: el,
      show: function () {
        closeSheet();
        openSheetEl = el;
        el.classList.add('open');
        sheetBg.classList.add('open');
      },
    };
  }
  function giftAccounts() {
    if (!boot.gift) return [];
    var list = [];
    doc.sections.forEach(function (s) {
      s.els.forEach(function (e) {
        if (e.type === 'widget' && e.widget === 'gift' && e.accounts) list = list.concat(e.accounts);
      });
    });
    if (!list.length && boot.demo) list = CV.demoAccounts(ctx);
    return list;
  }
  function buildToolbar() {
    var accent = (boot.opener && boot.opener.color) || '#d6456c';
    document.body.style.setProperty('--cvt-c', accent);
    document.body.classList.add('cvt-on');
    var bar = h('div', { class: 'cvt-bar' });
    var wishBox = h('div', { class: 'cvt-wishes', 'aria-live': 'polite' });
    document.body.appendChild(wishBox);
    document.body.appendChild(bar);

    // Nút xác nhận tham dự → cuộn tới form RSVP trên thiệp
    var rsvpForm = stage.querySelector('[data-rsvp]');
    if (rsvpForm) {
      var bR = h('button', { class: 'cvt-b cvt-red', type: 'button', 'aria-label': 'Xác nhận tham dự', text: '✉' });
      bR.addEventListener('click', function () {
        rsvpForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      bar.appendChild(bR);
    }

    // Gửi lời chúc (bottom sheet) + lời chúc bay
    var chips = WISH_IDEAS.slice(0, 5);
    var wf = h('form', { class: 'cvt-form' }, [
      h('input', { name: 'name', placeholder: 'Tên của bạn *', maxlength: '120', required: true, value: boot.guestName || '' }),
      h('textarea', { name: 'message', rows: '3', placeholder: 'Viết lời chúc của bạn…', maxlength: '1000', required: true }),
      wishPrivacy ? h('select', { name: 'visibility', 'aria-label': 'Ai sẽ thấy lời nhắn này?' }, [h('option', { value: 'public', text: 'Ai thấy: Tất cả mọi người' }), h('option', { value: 'private', text: 'Ai thấy: Chỉ cô dâu, chú rể' })]) : null,
      h('input', { name: 'website', class: 'cv-hp', tabindex: '-1', autocomplete: 'off' }),
      h(
        'div',
        { class: 'cvt-chips' },
        chips.map(function (c) {
          return h('button', { type: 'button', text: c });
        })
      ),
      h('button', { class: 'cvt-send', type: 'submit', text: 'Gửi lời chúc' }),
    ]);
    wf.querySelector('.cvt-chips').addEventListener('click', function (e) {
      if (e.target.tagName === 'BUTTON') wf.elements.message.value = e.target.textContent;
    });
    var wSheet = sheet('Gửi lời chúc', 'tới ' + coupleName, [wf]);
    var pill = h('button', { class: 'cvt-pill', type: 'button' }, [h('span', { text: 'Gửi lời chúc…' }), h('span', { 'aria-hidden': 'true', text: '💬' })]);
    pill.addEventListener('click', wSheet.show);
    bar.appendChild(pill);

    var pool = (boot.wishes || []).slice(0, 30).map(function (w) {
      return { n: w.name, m: w.message };
    });
    var coupleMsgs = [{ n: coupleName, m: 'Cảm ơn bạn đã mở thiệp cưới của chúng mình 💕' }, { n: coupleName, m: dateDots ? 'Hẹn gặp bạn ngày ' + dateDots.replace(/ · /g, '.') + ' nhé! 🎉' : 'Hẹn gặp bạn trong ngày vui nhé! 🎉' }, { n: coupleName, m: 'Bấm “Gửi lời chúc” để gửi lời yêu thương tới chúng mình ✨' }];
    // Ít lời chúc thì trộn thêm lời nhắn của cô dâu chú rể cho đỡ lặp
    if (pool.length < 4) pool = coupleMsgs.slice(0, 1).concat(pool, coupleMsgs.slice(1));
    function bubble(w, mine) {
      var d = h('div', { class: 'cvt-wb' + (mine ? ' mine' : '') }, [h('b', { text: w.n }), ': ', h('span', { text: w.m })]);
      wishBox.appendChild(d);
      while (wishBox.children.length > 2) wishBox.firstElementChild.remove();
      setTimeout(function () {
        d.classList.add('out');
        setTimeout(function () {
          d.remove();
        }, 500);
      }, 6000);
    }
    var wi = 0;
    bubble(pool[wi++ % pool.length]);
    setInterval(function () {
      if (!document.hidden) bubble(pool[wi++ % pool.length]);
    }, 4000);

    wf.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var r = pill.getBoundingClientRect();
      if (readOnly) {
        closeSheet();
        return toast('Đây là bản xem trước – khách mời sẽ gửi được khi thiệp được xuất bản.');
      }
      var btn = wf.querySelector('.cvt-send');
      btn.disabled = true;
      post('/loi-chuc', formData(wf))
        .then(function (j) {
          var w = { n: wf.elements.name.value.trim(), m: wf.elements.message.value.trim() };
          if (!j.private) {
            pool.push(w);
            bubble(w, true);
          }
          var list = stage.querySelector('[data-wish-list]');
          if (list && j.wish) {
            var empty = list.querySelector('.cv-empty');
            if (empty) empty.remove();
            list.insertBefore(CV.wishItem(j.wish), list.firstChild);
          }
          wf.elements.message.value = '';
          closeSheet();
          hearts(r.left + r.width / 2, r.top, 14);
          toast(j.private ? 'Lời chúc đã được gửi riêng tới cô dâu, chú rể 💌' : 'Cảm ơn bạn đã gửi lời chúc!');
        })
        .catch(function (e) {
          toast(e.message);
        })
        .finally(function () {
          btn.disabled = false;
        });
    });

    // Bắn tim
    var bS = h('button', { class: 'cvt-shoot', type: 'button' }, [h('span', { 'aria-hidden': 'true', text: '💘' }), 'Bắn tim']);
    bS.addEventListener('click', function () {
      var r = bS.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top, 28);
      if (!reduced) {
        var big = h('div', { class: 'cvt-big', text: '💖' });
        document.body.appendChild(big);
        setTimeout(function () {
          big.remove();
        }, 1300);
      }
    });
    bar.appendChild(bS);

    // Hộp mừng cưới QR
    var accs = giftAccounts();
    if (accs.length) {
      var items = accs.map(function (a) {
        var cp = a.accountNo ? h('button', { class: 'cvt-copy', type: 'button', 'data-copy': a.accountNo.replace(/\s/g, ''), text: 'Sao chép số tài khoản' }) : null;
        return h('div', { class: 'cvt-qr' }, [
          h('div', { class: 'cvt-qr-l', text: a.label }),
          h('img', { src: a.qr, alt: 'Mã QR ' + a.label, loading: 'lazy' }),
          h('div', { class: 'cvt-qr-bank', text: a.bankName }),
          h('div', { class: 'cvt-qr-name', text: a.accountName }),
          a.accountNo ? h('div', { class: 'cvt-qr-no', text: a.accountNo }) : null,
          a.branch ? h('div', { class: 'cvt-qr-bank', text: a.branch }) : null,
          cp,
          a.demo ? h('small', { class: 'cvt-demo', text: 'QR minh hoạ – thiệp thật hiện QR ngân hàng của bạn' }) : null,
        ]);
      });
      var gSheet = sheet('Hộp mừng cưới', 'Gửi gắm món quà chúc phúc tới cô dâu & chú rể', [h('div', { class: 'cvt-qrs' }, items)]);
      gSheet.el.addEventListener('click', function (e) {
        var c = e.target.closest('[data-copy]');
        if (!c) return;
        var v = c.getAttribute('data-copy');
        (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(
          function () {
            c.textContent = 'Đã sao chép ✓';
          },
          function () {
            c.textContent = 'STK: ' + v;
          }
        );
      });
      var bG = h('button', { class: 'cvt-b', type: 'button', 'aria-label': 'Hộp mừng cưới', text: '🎁' });
      bG.addEventListener('click', gSheet.show);
      bar.appendChild(bG);
    }

    // Thả tim (đếm trên máy khách)
    var likes = store.get('likes', 0);
    var cnt = h('span', { class: 'cvt-cnt', text: String(likes) });
    var bL = h('button', { class: 'cvt-b cvt-like', type: 'button', 'aria-label': 'Thả tim' }, [h('span', { 'aria-hidden': 'true', text: '❤' }), cnt]);
    bL.addEventListener('click', function () {
      likes++;
      store.set('likes', likes);
      cnt.textContent = String(likes);
      bL.classList.remove('pop');
      void bL.offsetWidth;
      bL.classList.add('pop');
      var r = bL.getBoundingClientRect();
      hearts(r.left + 20, r.top, 6);
    });
    bar.appendChild(bL);
    requestAnimationFrame(function () {
      document.body.classList.add('cvt-show');
    });
  }

  // ===== Ký tên lưu bút: bảng vẽ chữ ký =====
  var wishPrivacy = doc.sections.some(function (sec) {
    return sec.els.some(function (e) {
      return e.widget === 'wishes' && e.privacy;
    });
  });
  var signSheet = null;
  function openSignPad() {
    if (!signSheet) {
      var pad = h('canvas', { class: 'cvs-pad', width: '600', height: '300', 'aria-label': 'Vùng ký tên – dùng ngón tay hoặc chuột để ký' });
      var nameIn = h('input', { name: 'name', placeholder: 'Tên của bạn *', maxlength: '60', value: boot.guestName || '' });
      var again = h('button', { type: 'button', class: 'cvs-clear', text: 'Ký lại' });
      var send = h('button', { type: 'button', class: 'cvt-send', text: 'Gửi chữ ký' });
      var g = pad.getContext('2d');
      var drawing = false;
      var dirty = false;
      var last = null;
      var setPen = function () {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.lineWidth = 5;
        g.strokeStyle = '#2b2622';
      };
      setPen();
      var pos = function (e) {
        var r = pad.getBoundingClientRect();
        return { x: ((e.clientX - r.left) * pad.width) / r.width, y: ((e.clientY - r.top) * pad.height) / r.height };
      };
      pad.addEventListener('pointerdown', function (e) {
        drawing = true;
        last = pos(e);
        pad.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      pad.addEventListener('pointermove', function (e) {
        if (!drawing) return;
        var p = pos(e);
        g.beginPath();
        g.moveTo(last.x, last.y);
        g.lineTo(p.x, p.y);
        g.stroke();
        last = p;
        dirty = true;
        pad.parentNode.classList.add('signed');
      });
      ['pointerup', 'pointercancel'].forEach(function (t) {
        pad.addEventListener(t, function () {
          drawing = false;
        });
      });
      again.addEventListener('click', function () {
        g.clearRect(0, 0, pad.width, pad.height);
        setPen();
        dirty = false;
        pad.parentNode.classList.remove('signed');
      });
      send.addEventListener('click', function () {
        var name = nameIn.value.trim();
        if (!name) return nameIn.focus();
        if (!dirty) return toast('Bạn hãy ký vào khung trước nhé!');
        if (readOnly) {
          closeSheet();
          return toast('Đây là bản xem trước – khách mời sẽ ký được khi thiệp được xuất bản.');
        }
        send.disabled = true;
        post('/ky-ten', { name: name, data: pad.toDataURL('image/png') })
          .then(function (j) {
            if (j.signature) {
              stage.querySelectorAll('[data-sign-wall]').forEach(function (w) {
                var em = w.querySelector('.cv-sign-empty');
                if (em) em.remove();
                w.insertBefore(CV.signItem(j.signature, 0), w.firstChild);
              });
            }
            again.click();
            closeSheet();
            toast('Cảm ơn bạn đã ký tên chúc phúc! ✍');
          })
          .catch(function (e) {
            toast(e.message);
          })
          .finally(function () {
            send.disabled = false;
          });
      });
      signSheet = sheet('Ký tên lưu bút', 'Chữ ký của bạn sẽ được lưu trên thiệp như một cuốn sổ kỷ niệm', [
        h('div', { class: 'cvt-form' }, [nameIn, h('div', { class: 'cvs-wrap' }, [pad, h('span', { class: 'cvs-hint', 'aria-hidden': 'true', text: 'Ký vào đây' })]), h('div', { class: 'cvs-row' }, [again, send])]),
      ]);
    }
    signSheet.show();
  }

  if (boot.toolbar) {
    if (boot.opener) afterOpen.push(buildToolbar);
    else buildToolbar();
  }
  // ===== Tự cuộn thiệp: nút nổi, khách vuốt / lăn chuột thì tạm dừng =====
  function autoScroll() {
    var cfg = boot.autoscroll;
    var btn = h('button', { class: 'cv-auto' + (boot.toolbar ? ' cv-auto-top' : ''), type: 'button', 'aria-label': 'Tự cuộn thiệp', title: 'Tự cuộn thiệp' }, [h('span', { class: 'cv-auto-ic', 'aria-hidden': 'true', text: '⇣' })]);
    document.body.appendChild(btn);
    var on = false;
    var last = 0;
    var acc = 0;
    var SPEED = 46; // px mỗi giây
    var atEnd = function () {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    };
    function step(t) {
      if (!on) return;
      if (last) {
        acc += ((t - last) / 1000) * SPEED;
        if (acc >= 1) {
          var d = Math.floor(acc);
          acc -= d;
          window.scrollBy(0, d);
        }
      }
      last = t;
      if (atEnd()) return stop();
      requestAnimationFrame(step);
    }
    function start() {
      if (on) return;
      on = true;
      last = 0;
      btn.classList.add('on');
      requestAnimationFrame(step);
    }
    function stop() {
      on = false;
      btn.classList.remove('on');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (on) stop();
      else {
        if (atEnd()) window.scrollTo(0, 0);
        start();
      }
    });
    ['wheel', 'touchstart'].forEach(function (ev) {
      window.addEventListener(
        ev,
        function (e) {
          if (on && !btn.contains(e.target) && !(e.target.closest && e.target.closest('.cvt-bar'))) stop();
        },
        { passive: true }
      );
    });
    if (cfg.start && !reduced) setTimeout(start, boot.opener ? 1200 : 2500);
  }
  if (boot.autoscroll) {
    if (boot.opener) afterOpen.push(autoScroll);
    else autoScroll();
  }

  if (boot.opener) showOpener();

  // Hiệu ứng rơi: cánh hoa / lá / tim / lấp lánh / tuyết
  if (boot.petals && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var n = 0;
    var kind = boot.fall || 'petals';
    var GLYPH = { hearts: '♥', sparkle: '✦' };
    var timer = setInterval(function () {
      if (++n > 40) return clearInterval(timer);
      var size = kind === 'snow' ? 4 + Math.random() * 5 : kind === 'sparkle' ? 8 + Math.random() * 10 : 10 + Math.random() * 6;
      var p = CV.h('span', { class: 'cv-petal cv-fall-' + kind, text: GLYPH[kind] || '', style: 'left:' + Math.random() * 100 + 'vw;animation-duration:' + (6 + Math.random() * 5) + 's;--dx:' + (Math.random() * 120 - 60) + 'px;--sz:' + size.toFixed(1) + 'px' });
      document.body.appendChild(p);
      setTimeout(function () {
        p.remove();
      }, 12000);
    }, 450);
  }
})();
