'use strict';
/**
 * Danh bạ nhà cung cấp dịch vụ cưới (07/12/2026).
 * Dữ liệu do nhà cung cấp tự đăng ký hoặc admin nhập (form / file CSV) – không lấy tự động từ site khác.
 * Trạng thái: pending (chờ duyệt) · approved (hiện công khai) · hidden (ẩn).
 */
const { clean, slugify, randomCode, isSafeUrl } = require('./util');

// [key, tên, biểu tượng, từ khoá tìm Google Maps, mục tương ứng trong bảng nhà cung cấp của Plan Cưới]
const CATEGORIES = [
  ['nha-hang', 'Nhà hàng tiệc cưới', '🏛️', 'nhà hàng tiệc cưới', 'v_nhahang'],
  ['studio', 'Studio ảnh cưới', '📸', 'studio chụp ảnh cưới', 'v_studio'],
  ['phong-su', 'Phóng sự & quay phim', '🎥', 'quay phim phóng sự cưới', 'v_phongsu'],
  ['vay-cuoi', 'Váy cưới', '👰', 'cho thuê váy cưới', 'v_vay'],
  ['trang-diem', 'Trang điểm cô dâu', '💄', 'trang điểm cô dâu', 'v_makeup'],
  ['ao-dai', 'Áo dài cưới', '🥻', 'may áo dài cưới', 'v_vay'],
  ['vest', 'Vest chú rể', '🤵', 'may vest chú rể', 'v_vest'],
  ['trang-suc', 'Nhẫn cưới & trang sức', '💍', 'nhẫn cưới', 'v_nhan'],
  ['trap', 'Tráp ăn hỏi & bê tráp', '🎁', 'tráp ăn hỏi', 'v_trap'],
  ['gia-tien', 'Trang trí gia tiên & rạp', '🏮', 'trang trí gia tiên cưới hỏi', 'v_trangtri'],
  ['hoa-cuoi', 'Hoa cưới', '💐', 'hoa cưới cầm tay', 'v_hoa'],
  ['xe-cuoi', 'Xe cưới', '🚗', 'cho thuê xe cưới', 'v_xe'],
  ['mc-nhac', 'MC & ban nhạc', '🎤', 'MC đám cưới ban nhạc', 'v_mc'],
  ['trang-mat', 'Tuần trăng mật', '🏝️', 'tour trăng mật', 'v_tranmat'],
].map(([key, name, icon, maps, planKey]) => ({ key, name, icon, maps, planKey }));
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

// 34 tỉnh, thành sau sắp xếp 2025 – toạ độ gần đúng (trung tâm hành chính) để gợi ý "gần tôi"
const PROVINCES = [
  ['Hà Nội', 21.03, 105.85], ['TP. Hồ Chí Minh', 10.78, 106.7], ['Hải Phòng', 20.86, 106.68], ['Đà Nẵng', 16.05, 108.2],
  ['Huế', 16.46, 107.59], ['Cần Thơ', 10.03, 105.78], ['Quảng Ninh', 20.95, 107.08], ['Bắc Ninh', 21.27, 106.19],
  ['Hưng Yên', 20.6, 106.2], ['Ninh Bình', 20.25, 105.97], ['Thái Nguyên', 21.59, 105.85], ['Phú Thọ', 21.32, 105.4],
  ['Tuyên Quang', 21.82, 105.21], ['Lào Cai', 22.1, 104.4], ['Lạng Sơn', 21.85, 106.76], ['Cao Bằng', 22.67, 106.26],
  ['Điện Biên', 21.39, 103.02], ['Lai Châu', 22.4, 103.46], ['Sơn La', 21.33, 103.91], ['Thanh Hóa', 19.81, 105.78],
  ['Nghệ An', 18.67, 105.68], ['Hà Tĩnh', 18.34, 105.9], ['Quảng Trị', 17.2, 106.8], ['Quảng Ngãi', 15.12, 108.8],
  ['Gia Lai', 13.9, 108.5], ['Đắk Lắk', 12.67, 108.04], ['Khánh Hòa', 12.24, 109.19], ['Lâm Đồng', 11.94, 108.44],
  ['Đồng Nai', 10.95, 106.82], ['Tây Ninh', 10.9, 106.3], ['Đồng Tháp', 10.36, 106.1], ['Vĩnh Long', 10.25, 105.97],
  ['An Giang', 10.2, 105.1], ['Cà Mau', 9.18, 105.15],
].map(([name, lat, lng]) => ({ name, slug: slugify(name), lat, lng }));
const PROV = Object.fromEntries(PROVINCES.map((p) => [p.slug, p]));

/** Tỉnh gần toạ độ nhất (dùng cho nút "Gần tôi") */
function nearestProvince(lat, lng) {
  let best = null;
  let bd = Infinity;
  for (const p of PROVINCES) {
    const d = (p.lat - lat) ** 2 + ((p.lng - lng) * Math.cos((lat * Math.PI) / 180)) ** 2;
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

/** Tìm tỉnh theo tên người dùng gõ (bỏ dấu, chấp nhận "HCM", "Sài Gòn") */
function matchProvince(name) {
  const s = slugify(String(name || ''));
  if (!s) return '';
  if (['hcm', 'tp-hcm', 'tphcm', 'sai-gon', 'ho-chi-minh', 'tp-ho-chi-minh'].includes(s)) return 'tp-ho-chi-minh';
  if (PROV[s]) return s;
  const hit = PROVINCES.find((p) => s.includes(p.slug) || p.slug.includes(s));
  return hit ? hit.slug : '';
}

const MAX_PHOTOS = 8;
const phoneOf = (v) => String(v || '').replace(/[^\d+]/g, '').slice(0, 15);
const urlOf = (v) => {
  let s = String(v || '').trim().slice(0, 300);
  if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
  return s && isSafeUrl(s) ? s : '';
};
const photoOf = (v) => {
  const s = String(v || '').trim();
  if (/^\/uploads\/[\w./-]+$/.test(s)) return s;
  return /^https:\/\/[^\s"'<>]+$/i.test(s) && s.length <= 500 ? s : '';
};

/** Làm sạch dữ liệu nhà cung cấp (form, CSV) – trả về { v, error } */
function sanitize(raw) {
  const v = {
    name: clean(raw.name, 120),
    category: CAT[raw.category] ? raw.category : '',
    province: PROV[raw.province] ? raw.province : matchProvince(raw.province),
    district: clean(raw.district, 80),
    address: clean(raw.address, 200),
    phone: phoneOf(raw.phone),
    zalo: phoneOf(raw.zalo),
    facebook: urlOf(raw.facebook),
    website: urlOf(raw.website),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw.email || '').trim()) ? String(raw.email).trim().toLowerCase().slice(0, 120) : '',
    price_from: Math.max(0, Math.min(Math.round(Number(String(raw.price_from || '').replace(/[^\d]/g, '')) || 0), 2e9)),
    price_note: clean(raw.price_note, 80),
    description: String(raw.description || '').replace(/\r/g, '').trim().slice(0, 3000),
    photos: (Array.isArray(raw.photos) ? raw.photos : String(raw.photos || '').split(/[|\n]/)).map(photoOf).filter(Boolean).slice(0, MAX_PHOTOS),
  };
  let error = '';
  if (!v.name) error = 'Vui lòng nhập tên nhà cung cấp.';
  else if (!v.category) error = 'Vui lòng chọn danh mục.';
  else if (!v.province) error = 'Vui lòng chọn tỉnh, thành phố.';
  else if (!v.phone && !v.zalo && !v.facebook && !v.website) error = 'Cần ít nhất một cách liên hệ (điện thoại, Zalo, Facebook hoặc website).';
  return { v, error };
}

const newSlug = (name) => `${slugify(name, 60) || 'ncc'}-${randomCode(4)}`;

/** Chuẩn hoá một dòng DB để hiển thị */
function view(row) {
  if (!row) return null;
  let photos = [];
  try { photos = JSON.parse(row.photos || '[]'); } catch { /* bỏ qua */ }
  const cat = CAT[row.category] || { name: row.category, icon: '•' };
  const prov = PROV[row.province];
  return {
    ...row,
    photos,
    cover: photos[0] || '',
    cat,
    provinceName: prov ? prov.name : row.province,
    area: [row.district, prov ? prov.name : row.province].filter(Boolean).join(', '),
    zaloLink: row.zalo ? `https://zalo.me/${row.zalo.replace(/^\+84/, '0')}` : '',
  };
}

/** Link Google Maps tìm loại dịch vụ quanh vị trí / tỉnh của khách (không lưu dữ liệu) */
function mapsSearch(catKey, provSlug) {
  const c = CAT[catKey];
  const p = PROV[provSlug];
  const q = `${c ? c.maps : 'dịch vụ cưới hỏi'} ${p ? p.name : 'gần đây'}`;
  return `https://www.google.com/maps/search/${encodeURIComponent(q)}`;
}

// ===== CSV (nhập hàng loạt từ quản trị) =====
const CSV_COLS = ['ten', 'danh_muc', 'tinh', 'quan_huyen', 'dia_chi', 'dien_thoai', 'zalo', 'facebook', 'website', 'email', 'gia_tu', 'ghi_chu_gia', 'mo_ta', 'anh'];

function parseCsv(text) {
  const rows = [];
  // Dấu phân cách lấy theo dòng tiêu đề (Excel tiếng Việt hay lưu bằng dấu ;)
  const first = String(text || '').split('\n')[0];
  const sep = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  let row = [];
  let cell = '';
  let q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

/** CSV → danh sách { v, error, line } (dòng đầu là tiêu đề theo CSV_COLS) */
function fromCsv(text) {
  const rows = parseCsv(text);
  if (!rows.length) return [];
  const head = rows[0].map((h) => slugify(h).replace(/-/g, '_'));
  const idx = (k) => head.indexOf(k);
  const catByName = (x) => {
    const s = slugify(x);
    if (!s) return '';
    if (CAT[s]) return s;
    const hit = CATEGORIES.find((c) => slugify(c.name) === s || slugify(c.name).includes(s) || s.includes(c.key));
    return hit ? hit.key : '';
  };
  return rows.slice(1).map((r, i) => {
    const g = (k) => (idx(k) >= 0 ? String(r[idx(k)] || '').trim() : '');
    const res = sanitize({
      name: g('ten'), category: catByName(g('danh_muc')), province: g('tinh'), district: g('quan_huyen'), address: g('dia_chi'),
      phone: g('dien_thoai'), zalo: g('zalo'), facebook: g('facebook'), website: g('website'), email: g('email'),
      price_from: g('gia_tu'), price_note: g('ghi_chu_gia'), description: g('mo_ta'), photos: g('anh'),
    });
    return { ...res, line: i + 2 };
  });
}

module.exports = { CATEGORIES, CAT, PROVINCES, PROV, MAX_PHOTOS, CSV_COLS, nearestProvince, matchProvince, sanitize, newSlug, view, mapsSearch, fromCsv };
