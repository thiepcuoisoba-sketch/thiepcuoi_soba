'use strict';
/**
 * Plan Cưới – công cụ lập kế hoạch đám cưới của SOBA (07/12/2026).
 * Tham khảo chức năng của plancuoi.com (lịch việc theo giai đoạn, ngân sách chia hai nhà,
 * bảng nhà cung cấp, tài liệu in) – toàn bộ câu chữ, danh sách việc và tài liệu là của SOBA.
 *
 * Dữ liệu mỗi người dùng: 1 dòng JSON trong bảng `wedding_plans`.
 * Quyền: 'full' (Basic trở lên hoặc admin) · 'free' (tài khoản miễn phí – dùng thử một phần) · 'demo' (chưa đăng nhập, lưu trên máy).
 */
const { effectivePlanKey } = require('./plans');

/** Giai đoạn chuẩn bị – tính theo số ngày còn lại tới ngày cưới */
const STAGES = [
  { n: 1, name: 'Khởi động', range: 'Trước 6 – 12 tháng' },
  { n: 2, name: 'Chốt địa điểm & ê-kíp', range: 'Trước 4 – 6 tháng' },
  { n: 3, name: 'Trang phục, nhẫn cưới & lễ hỏi', range: 'Trước 2 – 4 tháng' },
  { n: 4, name: 'Thiệp mời & khách mời', range: 'Trước 1 – 2 tháng' },
  { n: 5, name: 'Tháng cuối – kiểm tra lần cuối', range: '30 ngày cuối' },
  { n: 6, name: 'Ngày cưới & sau cưới', range: 'Ngày cưới trở đi' },
];

/** Việc mẫu: [mã, giai đoạn, số ngày trước cưới (hạn), tên việc, gợi ý] */
const TASK_ROWS = [
  ['t01', 1, 330, 'Hai bạn thống nhất thời gian cưới dự kiến và quy mô đám cưới', 'Cưới ở quê hay thành phố, tổ chức một hay hai bên, khoảng bao nhiêu khách.'],
  ['t02', 1, 320, 'Ước tính tổng ngân sách và bàn cách chia chi phí giữa hai nhà', 'Ghi vào mục Ngân sách để theo dõi suốt quá trình.'],
  ['t03', 1, 310, 'Xem tuổi, tính Kim Lâu – Tam Tai và chọn năm cưới', 'Dùng công cụ Tính Kim Lâu / Xem tuổi vợ chồng của SOBA để tham khảo.'],
  ['t04', 1, 300, 'Thưa chuyện với bố mẹ hai bên', 'Hỏi ý kiến về ngày giờ, phong tục từng nhà, người đại diện họ hàng.'],
  ['t05', 1, 280, 'Tổ chức lễ dạm ngõ (chạm ngõ)', 'Nhà trai sang nhà gái xin phép cho đôi trẻ tìm hiểu và bàn chuyện cưới.'],
  ['t06', 1, 260, 'Nhờ người xem ngày lành tháng tốt cho lễ ăn hỏi và lễ cưới', ''],
  ['t07', 1, 240, 'Lên danh sách khách mời sơ bộ của hai bên', 'Tải file Excel danh sách khách mời của SOBA để hai nhà cùng điền.'],
  ['t08', 1, 200, 'Tham khảo và lưu lại các nhà hàng tiệc cưới phù hợp', 'Ghi vào Bảng nhà cung cấp ở trạng thái "Đang hỏi giá".'],
  ['t09', 2, 175, 'Đi xem sảnh, nếm thử thực đơn và đặt cọc nhà hàng tiệc cưới', 'Hỏi rõ số bàn tối thiểu, phí phát sinh, chính sách đổi ngày.'],
  ['t10', 2, 165, 'Chọn studio, concept và lịch chụp ảnh cưới', ''],
  ['t11', 2, 155, 'Đặt ê-kíp chụp phóng sự / quay phim ngày cưới', ''],
  ['t12', 2, 150, 'Chọn MC, ban nhạc hoặc DJ cho tiệc cưới', ''],
  ['t13', 2, 145, 'Chọn đơn vị trang trí gia tiên, rạp cưới và cổng hoa', ''],
  ['t14', 2, 140, 'Chọn chuyên viên trang điểm cô dâu (hẹn trang điểm thử)', ''],
  ['t15', 2, 130, 'Đặt xe hoa và xe đưa đón họ hàng', ''],
  ['t16', 2, 125, 'Lên ý tưởng chủ đề và màu sắc chủ đạo của đám cưới', 'Màu này dùng chung cho thiệp, hoa cưới và trang phục phù dâu, phù rể.'],
  ['t17', 3, 115, 'Thử và chọn váy cưới, áo dài cưới cho cô dâu', ''],
  ['t18', 3, 110, 'May hoặc thuê vest cho chú rể', ''],
  ['t19', 3, 105, 'Chọn nhẫn cưới và chuẩn bị vàng cưới', ''],
  ['t20', 3, 100, 'Chụp ảnh cưới', 'Chọn ảnh đẹp nhất để làm thiệp cưới online trên SOBA.'],
  ['t21', 3, 95, 'Chọn áo dài, trang phục cho bố mẹ hai bên', ''],
  ['t22', 3, 90, 'Đặt tráp ăn hỏi và thuê đội bê tráp', 'Số tráp thường là số lẻ: 5, 7, 9 hoặc 11 tráp tuỳ phong tục.'],
  ['t23', 3, 80, 'Chuẩn bị giấy tờ và đi đăng ký kết hôn', 'Mang căn cước của hai bạn; hỏi trước UBND xã/phường nơi đăng ký.'],
  ['t24', 3, 70, 'Tổ chức lễ ăn hỏi', ''],
  ['t25', 3, 65, 'Chốt người làm phù dâu, phù rể và người bê tráp', ''],
  ['t26', 4, 58, 'Tạo thiệp cưới online trên SOBA', 'Thêm ảnh cưới, giờ đón khách, bản đồ, hộp mừng cưới QR.'],
  ['t27', 4, 55, 'In thiệp giấy cho người lớn tuổi (nếu cần)', ''],
  ['t28', 4, 50, 'Chốt danh sách khách mời và số bàn dự kiến', 'Xem mục Khách mời của Plan Cưới để tính số mâm có dự phòng.'],
  ['t29', 4, 45, 'Tạo link thiệp tên riêng và gửi lời mời qua Zalo, Messenger', 'Mục Khách mời của thiệp SOBA tạo link tên riêng hàng loạt.'],
  ['t30', 4, 42, 'Đi trao thiệp tận tay họ hàng, thầy cô, người lớn', ''],
  ['t31', 4, 40, 'Đặt chỗ tuần trăng mật (vé máy bay, khách sạn)', ''],
  ['t32', 4, 38, 'Chọn bài hát cho lễ cưới, lễ rước dâu và phần khiêu vũ', ''],
  ['t33', 4, 35, 'Mua sắm đồ dùng phòng tân hôn', ''],
  ['t34', 5, 28, 'Theo dõi xác nhận tham dự, gọi hỏi khách chưa phản hồi', 'Xem tab Phản hồi trong mục Khách mời của thiệp.'],
  ['t35', 5, 25, 'Chốt thực đơn và số bàn chính thức với nhà hàng', ''],
  ['t36', 5, 21, 'Lên lịch trình chi tiết ngày cưới và gửi cho người hỗ trợ', 'In tài liệu "Lịch trình ngày cưới" trong Plan Cưới.'],
  ['t37', 5, 18, 'Gửi kịch bản dẫn tiệc cho MC, thống nhất cách xưng hô', ''],
  ['t38', 5, 14, 'Thử váy, vest lần cuối; nhận trang phục', ''],
  ['t39', 5, 12, 'Xếp chỗ ngồi cho khách hai họ', ''],
  ['t40', 5, 10, 'Chuẩn bị sổ ghi tiền mừng và người trông bàn tiền mừng', 'In tài liệu "Lưu ý cho bàn nhận tiền mừng".'],
  ['t41', 5, 7, 'Thanh toán đợt tiếp theo cho các nhà cung cấp', 'Xem các khoản chưa trả trong mục Ngân sách.'],
  ['t42', 5, 5, 'Làm tóc, chăm sóc da và nghỉ ngơi đủ giấc', ''],
  ['t43', 5, 3, 'Kiểm tra lại xe hoa, hoa cầm tay, nhẫn, giấy tờ', ''],
  ['t44', 5, 1, 'Chuẩn bị túi đồ ngày cưới (kim chỉ, kẹp, thuốc, sạc dự phòng…)', ''],
  ['t45', 6, 0, 'Giao nhẫn cưới và phong bì cho người giữ hộ', ''],
  ['t46', 6, -3, 'Kiểm đếm tiền mừng, đối chiếu sổ ghi chép', ''],
  ['t47', 6, -7, 'Thanh toán nốt các khoản còn lại cho nhà cung cấp', ''],
  ['t48', 6, -10, 'Nhắn tin cảm ơn khách mời (kèm ảnh cưới)', ''],
  ['t49', 6, -20, 'Lễ lại mặt và thăm hỏi họ hàng hai bên', ''],
  ['t50', 6, -30, 'Nhận ảnh, phim ngày cưới và lưu trữ kỷ niệm', ''],
];
const TASKS = TASK_ROWS.map(([id, s, days, title, hint]) => ({ id, s, days, title, hint }));

/** Danh mục chi tiêu */
const BUDGET_CATS = [
  { key: 'tiec', name: 'Tiệc cưới (nhà hàng)', icon: '🍽️' },
  { key: 'anh', name: 'Ảnh cưới & quay phim', icon: '📷' },
  { key: 'trangphuc', name: 'Váy cưới, áo dài, vest', icon: '👗' },
  { key: 'trangdiem', name: 'Trang điểm & làm tóc', icon: '💄' },
  { key: 'nhan', name: 'Nhẫn cưới & vàng cưới', icon: '💍' },
  { key: 'anhoi', name: 'Dạm ngõ, ăn hỏi & tráp', icon: '🎁' },
  { key: 'trangtri', name: 'Trang trí gia tiên, rạp, hoa', icon: '💐' },
  { key: 'xe', name: 'Xe hoa & xe đưa đón', icon: '🚗' },
  { key: 'amnhac', name: 'MC, ban nhạc, âm thanh', icon: '🎤' },
  { key: 'thiep', name: 'Thiệp cưới', icon: '💌' },
  { key: 'tranmat', name: 'Tuần trăng mật', icon: '✈️' },
  { key: 'khac', name: 'Khác', icon: '📌' },
];

/** Bảng nhà cung cấp: nhóm → hạng mục */
const VENDOR_GROUPS = [
  { name: 'Lễ cưới', items: [['v_nhahang', 'Nhà hàng tiệc cưới'], ['v_trap', 'Tráp ăn hỏi & đội bê tráp'], ['v_trangtri', 'Trang trí gia tiên, rạp cưới'], ['v_xe', 'Xe hoa, xe đưa đón'], ['v_mc', 'MC & ban nhạc'], ['v_dieuphoi', 'Người điều phối ngày cưới']] },
  { name: 'Ảnh & phim', items: [['v_studio', 'Studio chụp ảnh cưới'], ['v_phongsu', 'Chụp phóng sự ngày cưới'], ['v_quayphim', 'Quay phim ngày cưới']] },
  { name: 'Trang phục & làm đẹp', items: [['v_vay', 'Váy cưới / áo dài cưới'], ['v_vest', 'Vest chú rể'], ['v_makeup', 'Trang điểm cô dâu'], ['v_bome', 'Áo dài & trang điểm cho bố mẹ']] },
  { name: 'Khác', items: [['v_nhan', 'Nhẫn cưới & trang sức'], ['v_hoa', 'Hoa cầm tay'], ['v_thiep', 'Thiệp cưới (SOBA)'], ['v_tranmat', 'Tuần trăng mật']] },
];
const VENDOR_KEYS = VENDOR_GROUPS.flatMap((g) => g.items.map((i) => i[0]));
const VENDOR_STATUS = ['Chưa chọn', 'Đang hỏi giá', 'Đã đặt cọc', 'Đã thanh toán đủ'];

/** Lịch trình ngày cưới mặc định (người dùng sửa được) */
const DEFAULT_DAYPLAN = [
  ['05:00', 'Cô dâu trang điểm, làm tóc tại nhà gái'],
  ['07:00', 'Nhà trai làm lễ gia tiên, chuẩn bị tráp, xe hoa'],
  ['08:00', 'Đoàn nhà trai xuất phát sang nhà gái'],
  ['08:30', 'Lễ xin dâu, lễ gia tiên nhà gái, trao quà cưới'],
  ['09:30', 'Rước dâu về nhà trai, lễ gia tiên nhà trai'],
  ['10:30', 'Nghỉ ngơi, chụp ảnh gia đình, chuẩn bị sang nhà hàng'],
  ['17:00', 'Có mặt tại nhà hàng, chụp ảnh đón khách'],
  ['18:00', 'Đón khách'],
  ['18:45', 'Khai tiệc: cô dâu chú rể tiến vào lễ đường'],
  ['19:00', 'Phát biểu của đại diện gia đình, rót rượu, cắt bánh'],
  ['19:20', 'Nhập tiệc, văn nghệ, cô dâu chú rể đi chào bàn'],
  ['21:00', 'Tiễn khách, chụp ảnh lưu niệm'],
].map(([t, x]) => ({ time: t, text: x, who: '' }));

/** Tài liệu in – `free: true` là tài liệu cho dùng thử với tài khoản miễn phí */
const DOCS = [
  { key: 'tin-nhan-khach-moi', name: 'Tin nhắn mời & hướng dẫn khách', desc: 'Mẫu tin nhắn gửi kèm link thiệp, nhắc giờ, chỉ đường, cảm ơn.', free: true },
  { key: 'lich-trinh-ngay-cuoi', name: 'Lịch trình ngày cưới', desc: 'Mốc giờ từ sáng tới tối, người phụ trách – in phát cho người hỗ trợ.' },
  { key: 'kich-ban-mc', name: 'Kịch bản MC dẫn tiệc', desc: 'Lời dẫn từng phần, điền sẵn tên cô dâu chú rể và bố mẹ.' },
  { key: 'cam-nang-phu-dau-phu-re', name: 'Cẩm nang phù dâu, phù rể', desc: 'Việc cần làm trước, trong và sau lễ; đồ cần mang theo.' },
  { key: 'ban-tien-mung', name: 'Lưu ý cho bàn nhận tiền mừng', desc: 'Cách ghi sổ, giữ phong bì, bàn giao cuối buổi.' },
  { key: 'cam-nang-bo-me', name: 'Cẩm nang cho bố mẹ hai bên', desc: 'Các mốc nghi lễ, lời phát biểu gợi ý, việc nên nhờ người thân.' },
  { key: 'bao-cao-ngan-sach', name: 'Báo cáo ngân sách', desc: 'Tổng hợp chi tiêu theo danh mục và phần chia của hai nhà.' },
  { key: 'danh-sach-viec', name: 'Danh sách việc cần làm', desc: 'Toàn bộ việc theo giai đoạn, có ô đánh dấu để in dán tường.' },
];

/** Giới hạn khi dùng thử (tài khoản miễn phí / chưa đăng nhập) */
const TRIAL = { stages: [1], expenses: 5, docs: DOCS.filter((d) => d.free).map((d) => d.key) };

function access(user) {
  if (!user) return 'demo';
  if (user.role === 'admin') return 'full';
  return effectivePlanKey(user) === 'free' ? 'free' : 'full';
}

// ===== Lọc dữ liệu người dùng gửi lên (whitelist, giới hạn độ dài) =====
const str = (v, n) => (typeof v === 'string' ? v.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
const num = (v) => {
  const x = Math.round(Number(v));
  return Number.isFinite(x) && x >= 0 && x <= 1e12 ? x : 0;
};
const date = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const time = (v) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : '');
const id = (v) => (typeof v === 'string' && /^[a-z0-9_]{1,24}$/i.test(v) ? v : '');
const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
// Tỉnh tổ chức cưới (dùng để gợi ý nhà cung cấp gần) – danh sách lấy từ danh bạ nhà cung cấp
const PROV_SLUGS = new Set(require('./vendors').PROVINCES.map((p) => p.slug));
const STAGE_OF = Object.fromEntries(TASKS.map((t) => [t.id, t.s]));

function cleanInfo(i) {
  i = obj(i);
  const out = { date: date(i.date), time: time(i.time), budget: num(i.budget), province: PROV_SLUGS.has(i.province) ? i.province : '' };
  const texts = [['groom', 60], ['bride', 60], ['venue', 160], ['address', 200], ['groomFather', 60], ['groomMother', 60], ['brideFather', 60], ['brideMother', 60], ['mc', 60], ['link', 200]];
  for (const [k, n] of texts) out[k] = str(i[k], n);
  return out;
}

function cleanAll(d) {
  d = obj(d);
  const cats = new Set(BUDGET_CATS.map((c) => c.key));
  const custom = arr(d.custom)
    .slice(0, 150)
    .map((t) => ({ id: id(t && t.id), s: Math.min(6, Math.max(1, num(t && t.s) || 1)), title: str(t && t.title, 140), due: date(t && t.due) }))
    .filter((t) => t.id && t.title && !STAGE_OF[t.id]);
  const customIds = new Set(custom.map((t) => t.id));
  const done = {};
  for (const k of Object.keys(obj(d.done)).slice(0, 400)) if (d.done[k] && (STAGE_OF[k] || customIds.has(k))) done[k] = 1;
  const catBudget = {};
  const cb = obj(d.catBudget);
  for (const c of BUDGET_CATS) if (cb[c.key]) catBudget[c.key] = num(cb[c.key]);
  const vendors = {};
  const vs = obj(d.vendors);
  for (const k of VENDOR_KEYS) {
    const v = vs[k];
    if (v && typeof v === 'object') vendors[k] = { st: Math.min(3, num(v.st)), name: str(v.name, 120), phone: str(v.phone, 30), price: num(v.price), note: str(v.note, 300) };
  }
  const g = obj(d.guests);
  return {
    info: cleanInfo(d.info),
    done,
    custom,
    hidden: arr(d.hidden).filter((k) => STAGE_OF[k]).slice(0, 100),
    expenses: arr(d.expenses)
      .slice(0, 300)
      .map((e) => ({ id: id(e && e.id), cat: cats.has(e && e.cat) ? e.cat : 'khac', name: str(e && e.name, 120), amount: num(e && e.amount), paid: num(e && e.paid), side: ['trai', 'gai', 'chung'].includes(e && e.side) ? e.side : 'chung', due: date(e && e.due) }))
      .filter((e) => e.id && e.name),
    catBudget,
    vendors,
    appts: arr(d.appts)
      .slice(0, 120)
      .map((a) => ({ id: id(a && a.id), date: date(a && a.date), time: time(a && a.time), title: str(a && a.title, 140), place: str(a && a.place, 160) }))
      .filter((a) => a.id && a.title && a.date),
    dayplan: arr(d.dayplan)
      .slice(0, 40)
      .map((r) => ({ time: time(r && r.time), text: str(r && r.text, 160), who: str(r && r.who, 60) }))
      .filter((r) => r.text),
    // Sổ tiền mừng (tiền mặt / chuyển khoản / vàng / quà)
    gifts: arr(d.gifts)
      .slice(0, 1500)
      .map((x) => ({ id: id(x && x.id), name: str(x && x.name, 80), side: ['trai', 'gai', 'chung'].includes(x && x.side) ? x.side : 'chung', kind: ['tien', 'ck', 'vang', 'qua'].includes(x && x.kind) ? x.kind : 'tien', amount: num(x && x.amount), note: str(x && x.note, 120) }))
      .filter((x) => x.id && x.name),
    guests: {
      trai: Math.min(num(g.trai), 5000),
      gai: Math.min(num(g.gai), 5000),
      perTable: Math.min(Math.max(num(g.perTable) || 10, 4), 16),
      reserve: g.reserve === undefined ? 10 : Math.min(num(g.reserve), 50),
      pricePerTable: num(g.pricePerTable),
      giftAvg: num(g.giftAvg),
    },
  };
}

/**
 * mode 'full': nhận toàn bộ. 'free' (dùng thử): chỉ nhận thông tin cưới, việc giai đoạn 1, tối đa 5 khoản chi, ngân sách danh mục;
 * phần bị khoá giữ nguyên dữ liệu đã lưu (`prev`) – nâng cấp lại không mất gì.
 */
function sanitize(raw, mode, prev) {
  const next = cleanAll(raw);
  if (mode === 'full') return next;
  const out = cleanAll(prev);
  out.info = next.info;
  out.catBudget = next.catBudget;
  for (const k of Object.keys(STAGE_OF)) {
    if (!TRIAL.stages.includes(STAGE_OF[k])) continue;
    if (next.done[k]) out.done[k] = 1;
    else delete out.done[k];
  }
  if (out.expenses.length <= TRIAL.expenses) out.expenses = next.expenses.slice(0, TRIAL.expenses);
  return out;
}

const emptyPlan = () => cleanAll({});

/** Ngày còn lại tới ngày cưới (theo giờ Việt Nam); null nếu chưa có ngày */
function daysLeft(dateStr) {
  if (!dateStr) return null;
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const [y, m, dd] = dateStr.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, dd) - today) / 86400000);
}

module.exports = { STAGES, TASKS, BUDGET_CATS, VENDOR_GROUPS, VENDOR_KEYS, VENDOR_STATUS, DEFAULT_DAYPLAN, DOCS, TRIAL, access, sanitize, emptyPlan, daysLeft };
