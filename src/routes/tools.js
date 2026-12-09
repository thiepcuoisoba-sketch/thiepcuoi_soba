'use strict';
/**
 * Tiện ích ngày cưới (09/12/2026) – chạy hoàn toàn trên trình duyệt, không ghi DB:
 *  - /man-hinh-led: tạo phông nền màn LED sân khấu (học chức năng cinelove.me, hiệu ứng SOBA tự vẽ);
 *    /man-hinh-led/trinh-chieu#d=… trang trình chiếu toàn màn hình (cấu hình nằm trong phần #, không gửi lên máy chủ).
 *  - /thiet-ke-album: tự dàn trang album cưới từ ảnh trên máy (học chức năng design.tizino.com, layout SOBA tự dựng),
 *    lật xem, xuất ảnh JPG từng tờ. Ảnh không tải lên máy chủ.
 */
const express = require('express');
const plans = require('../services/plans');

const router = express.Router();

router.get('/man-hinh-led', (req, res) => {
  res.render('tools/led', {
    meta: {
      title: 'Màn hình LED đám cưới – phông nền sân khấu có tên cô dâu chú rể | SOBA',
      description: 'Tạo phông nền chuyển động cho màn LED tiệc cưới: sao băng, ngân hà, kim tuyến, lụa đỏ Song Hỷ, kèm tên đôi, ngày cưới, âm lịch, gia đình hai bên. Xem trước ngay, mở link là trình chiếu.',
    },
  });
});

router.get('/man-hinh-led/trinh-chieu', (req, res) => {
  res.render('tools/led-show', { layout: false });
});

router.get('/thiet-ke-album', (req, res) => {
  // Bản in 300dpi chỉ mở cho gói Basic trở lên (chủ dự án chốt 09/12/2026); xuất ảnh xem vẫn miễn phí.
  const printOk = plans.effectivePlanKey(req.user) !== 'free';
  res.render('tools/album', {
    printOk,
    meta: {
      title: 'Thiết kế album cưới online – tự dàn trang trong 1 phút | SOBA',
      description: 'Chọn ảnh cưới, SOBA tự dàn trang album 25×35, 30×30 hoặc bài đăng mạng xã hội; đổi bố cục, kéo thả đổi ảnh, thêm chữ, lật xem và xuất ảnh JPG để in. Ảnh xử lý ngay trên máy bạn.',
    },
  });
});

module.exports = router;
