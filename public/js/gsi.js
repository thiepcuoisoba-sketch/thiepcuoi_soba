// Đăng nhập Google bằng nút hiện sẵn tài khoản (Google Identity Services).
// Google trả ID token → gửi về /auth/google/token để server xác minh rồi tạo phiên đăng nhập.
(function () {
  'use strict';
  var box = document.querySelector('[data-gsi]');
  if (!box) return;
  var fallback = document.querySelector('[data-gsi-fallback]');
  var errEl = document.querySelector('[data-gsi-err]');
  var tries = 0;

  function showErr(msg) {
    if (!errEl) return;
    errEl.textContent = msg;
    errEl.hidden = false;
  }

  function onCredential(resp) {
    if (!resp || !resp.credential) return;
    fetch('/auth/google/token', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'x-csrf-token': box.getAttribute('data-csrf') },
      body: JSON.stringify({ credential: resp.credential }),
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok && x.j.to) location.href = x.j.to;
        else showErr(x.j.error || 'Đăng nhập Google không thành công.');
      })
      .catch(function () { showErr('Mất kết nối, vui lòng thử lại.'); });
  }

  function init() {
    var g = window.google && window.google.accounts && window.google.accounts.id;
    if (!g) {
      if (++tries < 40) return setTimeout(init, 150);
      return; // không tải được thư viện Google → giữ nút chuyển hướng
    }
    g.initialize({ client_id: box.getAttribute('data-client'), callback: onCredential, ux_mode: 'popup', context: 'signin', use_fedcm_for_prompt: true });
    var w = Math.min(400, Math.max(220, Math.round(box.getBoundingClientRect().width || 320)));
    g.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular', text: box.getAttribute('data-text') || 'continue_with', locale: 'vi', width: w, logo_alignment: 'left' });
    if (fallback) fallback.hidden = true;
  }
  init();
})();
