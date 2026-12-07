'use strict';
// Plan Cưới (07/12/2026) – route /plan-cuoi
const express = require('express');
const db = require('../db');
const config = require('../config');
const { requireAuth } = require('../middleware');
const WP = require('../services/wedding-plan');

const router = express.Router();
const json = (v) => JSON.stringify(v).split('<').join('\\u003c');

async function loadPlan(user) {
  const row = await db.get('SELECT data FROM wedding_plans WHERE user_id = ?', [user.id]);
  if (row) {
    try {
      return WP.sanitize(JSON.parse(row.data), 'full');
    } catch (e) {
      /* dữ liệu hỏng → bắt đầu lại */
    }
  }
  // Lần đầu: lấy tên cô dâu chú rể, ngày cưới, link từ thiệp mới nhất của người dùng
  const plan = WP.emptyPlan();
  const card = await db.get('SELECT slug, data, status FROM cards WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1', [user.id]);
  if (card) {
    try {
      const d = JSON.parse(card.data);
      plan.info.groom = String((d.groom && d.groom.name) || '').slice(0, 60);
      plan.info.bride = String((d.bride && d.bride.name) || '').slice(0, 60);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) plan.info.date = d.date;
      if (/^\d{2}:\d{2}$/.test(d.time || '')) plan.info.time = d.time;
      if (card.status === 'published') plan.info.link = `${config.appUrl}/t/${card.slug}`;
    } catch (e) {
      /* bỏ qua */
    }
  }
  return plan;
}

async function savePlan(user, plan) {
  const data = JSON.stringify(plan);
  const now = Date.now();
  const has = await db.get('SELECT id FROM wedding_plans WHERE user_id = ?', [user.id]);
  if (has) await db.run('UPDATE wedding_plans SET data = ?, updated_at = ? WHERE user_id = ?', [data, now, user.id]);
  else await db.run('INSERT INTO wedding_plans (user_id, data, updated_at) VALUES (?, ?, ?)', [user.id, data, now]);
}

const VS = require('../services/vendors');
const CONSTS = { PROVINCES: VS.PROVINCES.map((p) => [p.slug, p.name]), VCATS: VS.CATEGORIES.map((c) => [c.key, c.name, c.icon, c.planKey]), STAGES: WP.STAGES, TASKS: WP.TASKS, BUDGET_CATS: WP.BUDGET_CATS, VENDOR_GROUPS: WP.VENDOR_GROUPS, VENDOR_STATUS: WP.VENDOR_STATUS, DEFAULT_DAYPLAN: WP.DEFAULT_DAYPLAN, DOCS: WP.DOCS, TRIAL: WP.TRIAL };

router.get('/plan-cuoi', async (req, res) => {
  const mode = WP.access(req.user);
  const plan = req.user ? await loadPlan(req.user) : null;
  res.render('plan/index', {
    meta: {
      title: 'Plan Cưới – lập kế hoạch đám cưới cùng SOBA',
      description: 'Việc cần làm theo từng giai đoạn, ngân sách chia hai nhà, bảng nhà cung cấp, tính mâm cỗ và tài liệu in cho ngày cưới. Dùng thử miễn phí.',
    },
    mode,
    boot: json({ mode, plan, csrf: res.locals.csrfToken || '', C: CONSTS }),
  });
});

router.post('/api/plan-cuoi', requireAuth, async (req, res) => {
  const mode = WP.access(req.user);
  let prev = null;
  if (mode !== 'full') {
    const row = await db.get('SELECT data FROM wedding_plans WHERE user_id = ?', [req.user.id]);
    try {
      prev = row ? JSON.parse(row.data) : null;
    } catch (e) {
      prev = null;
    }
  }
  const plan = WP.sanitize(req.body && req.body.plan, mode, prev);
  await savePlan(req.user, plan);
  res.json({ ok: true, savedAt: Date.now() });
});

// ===== Thêm nhà cung cấp từ danh bạ /nha-cung-cap vào bảng nhà cung cấp của Plan =====
router.post('/api/plan-cuoi/them-ncc', requireAuth, async (req, res) => {
  const V = require('../services/vendors');
  if (WP.access(req.user) !== 'full') return res.status(403).json({ error: 'Bảng nhà cung cấp của Plan cưới có ở gói Basic trở lên.', upgrade: true });
  const row = await db.get("SELECT * FROM vendors WHERE id = ? AND status = 'approved'", [Number(req.body && req.body.id) || 0]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy nhà cung cấp.' });
  const v = V.view(row);
  const key = v.cat.planKey;
  const plan = await loadPlan(req.user);
  const cur = plan.vendors[key] || { st: 0, name: '', phone: '', price: 0, note: '' };
  const link = `${config.appUrl}/nha-cung-cap/${v.slug}`;
  const replaced = cur.name && cur.name !== v.name ? cur.name : '';
  plan.vendors[key] = {
    st: cur.name === v.name ? cur.st : 1,
    name: v.name,
    phone: v.phone || v.zalo || cur.phone,
    price: cur.name === v.name && cur.price ? cur.price : v.price_from || 0,
    note: [replaced ? `Trước đó: ${replaced}${cur.phone ? ' – ' + cur.phone : ''}` : '', link].filter(Boolean).join(' · ').slice(0, 300),
  };
  await savePlan(req.user, WP.sanitize(plan, 'full'));
  const group = WP.VENDOR_GROUPS.flatMap((g) => g.items).find((i) => i[0] === key);
  res.json({ ok: true, message: `Đã ghi vào mục “${group ? group[1] : v.cat.name}” trong Plan cưới (trạng thái: Đang hỏi giá).` });
});

// ===== Tài liệu in (mở trang riêng, bấm In / Lưu PDF) =====
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
router.get('/plan-cuoi/tai-lieu/:key', async (req, res, next) => {
  const doc = WP.DOCS.find((d) => d.key === req.params.key);
  if (!doc) return next();
  const mode = WP.access(req.user);
  if (mode !== 'full' && !doc.free) {
    req.flash('error', `Tài liệu "${doc.name}" dành cho gói Basic trở lên. Nâng cấp để in đủ ${WP.DOCS.length} tài liệu.`);
    if (!req.user) {
      req.session.returnTo = '/plan-cuoi';
      return res.redirect('/dang-ky');
    }
    return res.redirect('/nang-cap?goi=basic');
  }
  const plan = req.user ? await loadPlan(req.user) : WP.emptyPlan();
  const i = plan.info;
  res.render('plan/doc', {
    layout: false,
    doc,
    plan,
    i,
    G: i.groom || '(tên chú rể)',
    B: i.bride || '(tên cô dâu)',
    wd: i.date ? i.date.split('-').reverse().join('/') : '(ngày cưới)',
    vnd,
    WP,
    dayplan: plan.dayplan.length ? plan.dayplan : WP.DEFAULT_DAYPLAN,
    demo: !req.user,
    meta: { title: `${doc.name} – Plan Cưới SOBA` },
  });
});

// ===== Công cụ miễn phí cho mọi người =====
router.get('/plan-cuoi/kim-lau', (req, res) => {
  res.render('plan/kim-lau', {
    meta: { title: 'Tính tuổi Kim Lâu, Tam Tai khi cưới – Plan Cưới SOBA', description: 'Nhập ngày sinh cô dâu và ngày cưới, SOBA tự đổi sang âm lịch và cho biết năm đó có phạm Kim Lâu, Tam Tai không, năm gần nhất nên cưới.' },
  });
});
router.get('/plan-cuoi/xem-tuoi', (req, res) => {
  res.render('plan/xem-tuoi', {
    meta: { title: 'Xem tuổi vợ chồng: mệnh, thiên can, địa chi – Plan Cưới SOBA', description: 'Xem tuổi vợ chồng hợp hay khắc theo ngũ hành nạp âm, thiên can và địa chi (tam hợp, lục hợp, lục xung). Công cụ tham khảo miễn phí.' },
  });
});

module.exports = router;
