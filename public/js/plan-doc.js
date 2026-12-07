/* Plan Cưới – nút In / Lưu PDF trên trang tài liệu */
(function () {
  var b = document.querySelector('[data-print]');
  if (b) b.addEventListener('click', function () { window.print(); });
})();
