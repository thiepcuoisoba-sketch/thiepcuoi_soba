'use strict';
// Danh bạ nhà cung cấp dịch vụ cưới (07/12/2026): /nha-cung-cap
const fs = require('fs');
const express = require('express');
const db = require('../db');
const storage = require('../services/storage');
const V = require('../services/vendors');
const { requireAuth, requireAdmin, upload, IMAGE_TYPES } = require('../middleware');
const { clean } = require('../services/util');

const router = express.Router();
const PER_PAGE = 24;
const OWNER_LIMIT = 5;
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const priceText = (v) => (v.price_from ? `Từ ${vnd(v.price_from)}` : '') + (v.price_note ? (v.price_from ? ' · ' : '') + v.price_note : '') || 'Liên hệ để nhận báo giá';
const locals = { V, vnd, priceText };

function listWhere({ cat, prov, q, ids }) {
  const where = ["status = 'approved'"];
  const args = [];
  if (ids && ids.length) { where.push(`id IN (${ids.map(() => '?').join(',')})`); args.push(...ids); }
  if (cat) { where.push('category = ?'); args.push(cat); }
  if (prov) { where.push('province = ?'); args.push(prov); }
  if (q) {
    where.push('(name LIKE ? OR district LIKE ? OR address LIKE ? OR description LIKE ?)');
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  return { sql: where.join(' AND '), args };
}

// ===== Trang khám phá =====
router.get('/nha-cung-cap', async (req, res) => {
  const cat = V.CAT[req.query.dm] ? req.query.dm : '';
  let prov = V.PROV[req.query.tinh] ? req.query.tinh : '';
  let q = clean(req.query.q, 80);
  // Gõ tên tỉnh vào ô tìm kiếm → lọc theo tỉnh
  if (q && !prov) {
    const m = V.matchProvince(q);
    if (m && q.length >= 3) { prov = m; q = ''; }
  }
  // ?ids=1,2,3 → danh sách đã lưu (lưu ở trình duyệt)
  const ids = String(req.query.ids || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0).slice(0, 60);
  const page = Math.max(1, Math.min(parseInt(req.query.trang, 10) || 1, 500));
  const w = listWhere({ cat, prov, q, ids });
  const [rows, cnt, catCounts] = await Promise.all([
    db.all(`SELECT * FROM vendors WHERE ${w.sql} ORDER BY featured DESC, updated_at DESC LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`, w.args),
    db.get(`SELECT COUNT(*) AS n FROM vendors WHERE ${w.sql}`, w.args),
    db.all("SELECT category, COUNT(*) AS n FROM vendors WHERE status = 'approved' GROUP BY category"),
  ]);
  const total = Number(cnt && cnt.n) || 0;
  const counts = Object.fromEntries(catCounts.map((r) => [r.category, Number(r.n)]));
  const qs = (o) => {
    const p = new URLSearchParams();
    const all = { dm: cat, tinh: prov, q, ids: ids.join(','), ...o };
    Object.entries(all).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return '/nha-cung-cap' + (s ? '?' + s : '');
  };
  const catObj = V.CAT[cat];
  const provObj = V.PROV[prov];
  res.render('vendors/index', {
    layout: 'layouts/explore',
    ...locals,
    meta: {
      title: `${catObj ? catObj.name : 'Nhà cung cấp dịch vụ cưới'}${provObj ? ' tại ' + provObj.name : ''} – SOBA`,
      description: 'Tìm nhà hàng tiệc cưới, studio, váy cưới, trang điểm, tráp ăn hỏi, xe cưới… gần bạn. Xem ảnh, giá tham khảo và liên hệ trực tiếp.',
    },
    vendors: rows.map(V.view),
    total, page, pages: Math.max(1, Math.ceil(total / PER_PAGE)),
    cat, prov, q, counts, qs, savedView: ids.length > 0,
    mapsUrl: V.mapsSearch(cat, prov),
  });
});

// ===== Gợi ý cho Plan cưới: ưu tiên đúng tỉnh, bỏ các danh mục đã chốt =====
router.get('/api/nha-cung-cap/goi-y', async (req, res) => {
  const prov = V.PROV[req.query.tinh] ? req.query.tinh : '';
  const skip = String(req.query.bo || '').split(',').filter((k) => V.CAT[k]).slice(0, 20);
  const where = ["status = 'approved'"];
  const args = [];
  if (skip.length) { where.push(`category NOT IN (${skip.map(() => '?').join(',')})`); args.push(...skip); }
  const rows = await db.all(
    `SELECT * FROM vendors WHERE ${where.join(' AND ')} ORDER BY ${prov ? '(province = ?) DESC, ' : ''}featured DESC, updated_at DESC LIMIT 40`,
    prov ? [...args, prov] : args
  );
  // Xen kẽ danh mục để gợi ý đa dạng (mỗi danh mục tối đa 2)
  const per = {};
  const items = [];
  for (const r of rows.map(V.view)) {
    if ((per[r.category] = (per[r.category] || 0) + 1) > 2) continue;
    items.push({ slug: r.slug, name: r.name, cover: r.cover, cat: r.cat.name, icon: r.cat.icon, area: r.area, near: Boolean(prov && r.province === prov), price: priceText(r) });
    if (items.length >= 8) break;
  }
  res.set('Cache-Control', 'public, max-age=120').json({ items, maps: V.mapsSearch('', prov) });
});

// ===== So sánh (tối đa 3) =====
router.get('/nha-cung-cap/so-sanh', async (req, res) => {
  const ids = String(req.query.ids || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0).slice(0, 3);
  const rows = ids.length ? await db.all(`SELECT * FROM vendors WHERE status = 'approved' AND id IN (${ids.map(() => '?').join(',')})`, ids) : [];
  res.render('vendors/compare', { layout: 'layouts/explore', ...locals, meta: { title: 'So sánh nhà cung cấp – SOBA' }, vendors: rows.map(V.view) });
});

// ===== Đăng ký / sửa thông tin nhà cung cấp =====
async function canEdit(req, id) {
  const row = await db.get('SELECT * FROM vendors WHERE id = ?', [id]);
  if (!row) return null;
  if (req.user.role === 'admin' || Number(row.owner_user_id) === Number(req.user.id)) return row;
  return null;
}

const formView = (res, extra) => res.render('vendors/form', {
  layout: 'layouts/explore', ...locals, meta: { title: 'Đăng ký nhà cung cấp dịch vụ cưới – SOBA' }, error: '', isAdmin: res.locals.user && res.locals.user.role === 'admin', ...extra,
});

router.get('/nha-cung-cap/dang-ky', (req, res) => {
  if (!req.user) {
    req.session.returnTo = '/nha-cung-cap/dang-ky';
    return formView(res, { needLogin: true, form: {}, vendor: null, mine: [] });
  }
  db.all('SELECT id, slug, name, status FROM vendors WHERE owner_user_id = ? ORDER BY id DESC', [req.user.id]).then((mine) => {
    formView(res, { needLogin: false, form: { photos: [] }, vendor: null, mine });
  });
});

router.get('/nha-cung-cap/sua/:id', requireAuth, async (req, res) => {
  const row = /^\d+$/.test(req.params.id) ? await canEdit(req, Number(req.params.id)) : null;
  if (!row) return res.status(404).render('errors/error', { status: 404, message: 'Không tìm thấy nhà cung cấp hoặc bạn không có quyền sửa.', meta: { title: 'Không tìm thấy' } });
  formView(res, { needLogin: false, form: V.view(row), vendor: row, mine: [] });
});

// Lưu (tạo mới hoặc sửa). multipart → token CSRF gửi qua ?_csrf=
router.post('/nha-cung-cap/luu', requireAuth, upload.array('photos', V.MAX_PHOTOS), async (req, res, next) => {
  const files = req.files || [];
  const drop = () => files.forEach((f) => fs.unlink(f.path, () => {}));
  try {
    const isAdmin = req.user.role === 'admin';
    const id = Number(req.body.id) || 0;
    const row = id ? await canEdit(req, id) : null;
    if (id && !row) { drop(); return res.status(403).send('Không có quyền sửa nhà cung cấp này.'); }
    if (!id && !isAdmin) {
      const n = await db.get('SELECT COUNT(*) AS n FROM vendors WHERE owner_user_id = ?', [req.user.id]);
      if (Number(n.n) >= OWNER_LIMIT) { drop(); req.flash('error', `Mỗi tài khoản đăng ký tối đa ${OWNER_LIMIT} nhà cung cấp.`); return res.redirect('/nha-cung-cap/dang-ky'); }
    }
    // Ảnh giữ lại + ảnh mới tải lên (+ link ảnh do admin dán)
    const keep = [].concat(req.body.keep || []);
    const links = isAdmin ? String(req.body.photo_links || '').split(/\s*\n\s*/) : [];
    const added = [];
    for (const f of files) {
      if (!IMAGE_TYPES[f.mimetype]) { fs.unlink(f.path, () => {}); continue; }
      const rel = `${f._sub}/${f.filename}`;
      await storage.mirror(rel, f.path);
      added.push(`/uploads/${rel}`);
    }
    const { v, error } = V.sanitize({ ...req.body, photos: keep.concat(links, added) });
    if (!error && !v.photos.length) {
      return formView(res.status(400), { needLogin: false, form: { ...v, id }, vendor: row, mine: [], error: 'Vui lòng tải lên ít nhất một ảnh.' });
    }
    if (error) return formView(res.status(400), { needLogin: false, form: { ...v, id }, vendor: row, mine: [], error });
    const now = Date.now();
    const cols = ['name', 'category', 'province', 'district', 'address', 'phone', 'zalo', 'facebook', 'website', 'email', 'price_from', 'price_note', 'description'];
    const vals = cols.map((c) => v[c]);
    if (row) {
      // Chủ nhà cung cấp sửa → chờ duyệt lại; admin sửa giữ nguyên trạng thái
      const status = isAdmin ? row.status : 'pending';
      await db.run(`UPDATE vendors SET ${cols.map((c) => c + ' = ?').join(', ')}, photos = ?, status = ?, updated_at = ? WHERE id = ?`, [...vals, JSON.stringify(v.photos), status, now, row.id]);
      req.flash('success', isAdmin ? 'Đã lưu nhà cung cấp.' : 'Đã gửi thông tin mới, SOBA sẽ duyệt lại trong thời gian sớm nhất.');
    } else {
      const status = isAdmin ? 'approved' : 'pending';
      await db.run(
        `INSERT INTO vendors (slug, ${cols.join(', ')}, photos, status, featured, views, owner_user_id, created_at, updated_at) VALUES (?, ${cols.map(() => '?').join(', ')}, ?, ?, 0, 0, ?, ?, ?)`,
        [V.newSlug(v.name), ...vals, JSON.stringify(v.photos), status, isAdmin ? null : req.user.id, now, now]
      );
      req.flash('success', isAdmin ? 'Đã thêm nhà cung cấp.' : 'Đã gửi đăng ký! SOBA sẽ kiểm tra và duyệt trong 1–2 ngày làm việc.');
    }
    res.redirect(isAdmin ? '/quan-tri/nha-cung-cap' : '/nha-cung-cap/dang-ky');
  } catch (e) {
    drop();
    next(e);
  }
});

// ===== Trang chi tiết =====
router.get('/nha-cung-cap/:slug', async (req, res, next) => {
  const slug = String(req.params.slug || '').slice(0, 90);
  const row = await db.get('SELECT * FROM vendors WHERE slug = ?', [slug]);
  const me = req.user;
  const canSee = row && (row.status === 'approved' || (me && (me.role === 'admin' || Number(row.owner_user_id) === Number(me.id))));
  if (!canSee) return next();
  if (row.status === 'approved') db.run('UPDATE vendors SET views = views + 1 WHERE id = ?', [row.id]).catch(() => {});
  const v = V.view(row);
  const similar = await db.all("SELECT * FROM vendors WHERE status = 'approved' AND category = ? AND id <> ? ORDER BY (province = ?) DESC, featured DESC, updated_at DESC LIMIT 4", [row.category, row.id, row.province]);
  res.render('vendors/show', {
    layout: 'layouts/explore',
    ...locals,
    meta: { title: `${v.name} – ${v.cat.name} ${v.provinceName} – SOBA`, description: (v.description || `${v.cat.name} tại ${v.area}`).slice(0, 160), image: v.cover },
    v,
    similar: similar.map(V.view),
    mapsUrl: v.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + ' ' + v.address + ' ' + v.provinceName)}` : V.mapsSearch(row.category, row.province),
    canEdit: me && (me.role === 'admin' || Number(row.owner_user_id) === Number(me.id)),
  });
});

// ===== Quản trị =====
const STATUS_LABEL = { pending: 'Chờ duyệt', approved: 'Đang hiện', hidden: 'Đã ẩn' };
router.get('/quan-tri/nha-cung-cap', requireAdmin, async (req, res) => {
  const st = STATUS_LABEL[req.query.st] ? req.query.st : '';
  const q = clean(req.query.q, 80);
  const where = [];
  const args = [];
  if (st) { where.push('v.status = ?'); args.push(st); }
  if (q) { where.push('(v.name LIKE ? OR v.phone LIKE ?)'); args.push(`%${q}%`, `%${q}%`); }
  const rows = await db.all(`SELECT v.*, u.email AS owner_email FROM vendors v LEFT JOIN users u ON u.id = v.owner_user_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY (v.status = 'pending') DESC, v.id DESC LIMIT 300`, args);
  const counts = Object.fromEntries((await db.all('SELECT status, COUNT(*) AS n FROM vendors GROUP BY status')).map((r) => [r.status, Number(r.n)]));
  res.render('admin/vendors', { layout: 'layouts/app', ...locals, meta: { title: 'Nhà cung cấp – Quản trị SOBA' }, vendors: rows.map(V.view), st, q, counts, STATUS_LABEL });
});

// Nhập CSV (dán nội dung). Bỏ qua dòng trùng tên + số điện thoại đã có.
router.post('/quan-tri/nha-cung-cap/nhap-csv', requireAdmin, async (req, res) => {
  const items = V.fromCsv(String(req.body.csv || '').slice(0, 2 * 1024 * 1024));
  const result = { added: 0, dup: 0, errors: [] };
  const now = Date.now();
  for (const it of items) {
    if (it.error) { result.errors.push(`Dòng ${it.line}: ${it.error}`); continue; }
    const v = it.v;
    const dup = await db.get('SELECT id FROM vendors WHERE name = ? AND (phone = ? OR province = ?)', [v.name, v.phone, v.province]);
    if (dup) { result.dup++; continue; }
    await db.run(
      'INSERT INTO vendors (slug, name, category, province, district, address, phone, zalo, facebook, website, email, price_from, price_note, description, photos, status, featured, views, owner_user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, NULL, ?, ?)',
      [V.newSlug(v.name), v.name, v.category, v.province, v.district, v.address, v.phone, v.zalo, v.facebook, v.website, v.email, v.price_from, v.price_note, v.description, JSON.stringify(v.photos), req.body.publish === 'on' ? 'approved' : 'pending', now, now]
    );
    result.added++;
  }
  req.flash(result.errors.length ? 'error' : 'success', `Nhập CSV: thêm ${result.added}, trùng bỏ qua ${result.dup}, lỗi ${result.errors.length}.${result.errors.length ? ' ' + result.errors.slice(0, 8).join(' · ') : ''}`);
  res.redirect('/quan-tri/nha-cung-cap');
});

router.post('/quan-tri/nha-cung-cap/:id', requireAdmin, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next();
  const id = Number(req.params.id);
  const act = String(req.body.act || '');
  if (act === 'approve') await db.run("UPDATE vendors SET status = 'approved', updated_at = ? WHERE id = ?", [Date.now(), id]);
  else if (act === 'hide') await db.run("UPDATE vendors SET status = 'hidden' WHERE id = ?", [id]);
  else if (act === 'feature') await db.run('UPDATE vendors SET featured = 1 - featured WHERE id = ?', [id]);
  else if (act === 'delete') await db.run('DELETE FROM vendors WHERE id = ?', [id]);
  req.flash('success', 'Đã cập nhật.');
  res.redirect('/quan-tri/nha-cung-cap' + (req.body.st ? '?st=' + encodeURIComponent(req.body.st) : ''));
});

// File CSV mẫu
router.get('/quan-tri/nha-cung-cap/mau.csv', requireAdmin, (req, res) => {
  const sample = ['Nhà hàng Hoa Mai (ví dụ)', 'nha-hang', 'Hà Nội', 'Cầu Giấy', '12 Đường Ví Dụ', '0900000000', '0900000000', '', '', '', '250000', 'mỗi khách', 'Sảnh 300 khách, có bãi đỗ xe.', 'https://example.com/anh1.jpg|https://example.com/anh2.jpg'];
  res.set('Content-Type', 'text/csv; charset=utf-8').set('Content-Disposition', 'attachment; filename="nha-cung-cap-mau.csv"');
  res.send('﻿' + V.CSV_COLS.join(',') + '\n' + sample.map((c) => `"${c.replace(/"/g, '""')}"`).join(',') + '\n');
});

module.exports = router;
