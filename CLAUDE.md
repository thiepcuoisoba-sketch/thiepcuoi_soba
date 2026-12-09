# CLAUDE.md – SOBA

Nền tảng tạo thiệp cưới online (thị trường Việt Nam). Đọc `HANDOFF.md` để biết tình trạng hiện tại, `README.md` để deploy.

## Giao tiếp
- Người dùng viết tiếng Việt → trả lời bằng tiếng Việt. Toàn bộ UI, nội dung và comment code bằng tiếng Việt.
- Người dùng muốn được **hỏi làm rõ trước khi xây dựng** tính năng lớn.

## Stack & lệnh
- Node.js ≥20 (dev cần ≥22.5 cho `node:sqlite`), Express 5, EJS + express-ejs-layouts, Passport, multer, helmet.
- `npm run dev` (watch) · `npm start` · `npm run migrate` · `npm run make-admin -- email`.
- Dev dùng SQLite (`DB_CLIENT=sqlite`, file `data/soba.sqlite`); production MySQL trên Hostinger.
- Preview server của Claude: cấu hình `soba` trong `D:\Claude_1\.claude\launch.json` (chạy `soba/server.js`, cổng 3000).
- Không có test tự động: kiểm tra bằng cách chạy server và mở trình duyệt (cả khổ 375px và ≥1280px).

## Cấu trúc
- `server.js` → chạy migration rồi `src/app.js`.
- `src/db.js`: lớp DB tự viết (`all/get/run/exec`, placeholder `?`) – **chỉ viết SQL tương thích cả MySQL và SQLite**. Thời gian lưu dạng số ms (`Date.now()`).
- `src/migrations.js`: schema khai báo một lần, sinh DDL theo dialect. **Thêm migration mới vào cuối mảng, không sửa migration đã chạy.**
- `src/routes/`: `public` (marketing + kho mẫu), `invitation` (trang thiệp khách – không session, mount trước session), `auth`, `dashboard` (editor, khách mời, upload), `billing`, `admin` (`/quan-tri`), `webhooks` (SePay).
- `src/services/`: `templates.js` (30 mẫu, danh mục, font, `FEATURED`), `plans.js` (giá & giới hạn gói – Basic 129k, Premium 249k; `features.effects` = mở thiệp/thanh tiện ích/cánh hoa, `features.gift` = QR mừng cưới, cả hai tắt ở Free), `cards.js` (dữ liệu thiệp, sanitize, `buildView`), `orders.js`, `banks.js` (VietQR), `util.js`.
- Thiệp kéo thả (`cards.kind = 'canvas'`): `src/services/canvas.js` (hằng số, `sanitizeDoc`, `STARTERS`, `pageLocals`), `canvas-starters.js` (39 mẫu ảnh ghép từ thư viện bố cục `COVERS`/`COUPLE`/`EVENT`/`GALLERY`/`secStory`/`secSchedule`/`secLetter`…, `DEFS`), editor `views/dashboard/designer.ejs` + `public/js/designer.js` + `css/designer.css`, hiển thị dùng chung `public/js/cv-render.js` + `css/canvas.css`, trang khách `views/invitation/canvas.ejs` + `js/canvas-guest.js`, nhạc gốc `js/soba-music.js` (`builtin:<key>`), thư viện bài hát `public/music` + `SONGS` trong `canvas.js` (`/music/<tệp>`). Trang dựng sẵn mới: `secFamily` (hai gia đình + lễ tư gia), `secEnvelope` (phong bì ảnh, `anim: 'rise'`) – chèn tự động trong `buildAll`. Chữ tự động `{am_lich}` (âm lịch, `cv-render.js`). Mẫu phong cách kính mờ: thư viện `GL` + `glassBuild(p, ph, o)` (8 mẫu a32–a39, `noAuto: true`, câu văn riêng ở `p.t`). Bộ mẫu thứ hai (8 mẫu a40, a42–a46) ở `canvas-starters-b.js` (thư viện `B.*` + hàm dựng từng mẫu, nối vào `DEFS`); kiểu mở `stamp|letter|ribbon|news|oval`, `effects.autoscroll/autostart/fall`. Tiện ích `signature` (bảng `signatures`, `POST /t/:slug/ky-ten`), `dresscode`, `addcal`; kiểu mở thiệp `curtain`, `stars`. Route: `/thiep/tao-thiet-ke`, `/thiep/:id/thiet-ke`, `/api/thiep/:id/thiet-ke`, `/demo-thiet-ke/:key`.
- Bộ mẫu thứ ba `canvas-starters-c.js` (a47–a50, dùng lại thư viện `B.*` qua `defs.lib` của bộ b): `COVERS` 6 bìa mới đi cùng 6 kiểu mở `savedate|scroll|cinema|lantern|pill|orbit`; `RESTYLE` thay bìa + kiểu mở của mẫu cũ (áp dụng trong `buildAll`). Thẻ mẫu ở trang chủ/kho mẫu vẽ trang đầu thật bằng `public/js/cv-thumbs.js` (`GET /api/mau-thiet-ke/:key/bia`), rê chuột thì cuộn. Mẫu đỏ xen kẽ lên đầu: `RED_KEYS` trong `routes/public.js`. Bản demo có watermark mờ (`.cv-demo-mark`).
- Bố cục "Thiệp 91" `canvas-starters-d.js` (`build91(ảnh theo SLOTS, chữ ghi đè)`): mẫu `love-story-do-son` (a51, `want: 'basic'` cố định gói) + thiệp thật của chủ dự án tạo bằng `scripts/tao-thiep-91.js <email>` (slug `huy-hoang-lan-nhi`, ảnh `public/img/khach/huy-hoang-lan-nhi/`, đặt nổi bật). Mục "Thiệp khách hàng" hiện cả thiệp canvas (`partials/show-thumb.ejs`).
- Bộ mẫu ảnh lớn `canvas-starters-e.js` (23/11/2026, a52–a56, 5 mẫu Basic `want: 'basic'`, `featured: 5`): 5 bìa ảnh lớn `COVERS` (`magazine` – bìa tạp chí theo ảnh chủ dự án gửi, `poster`, `block`, `ribbon`, `palace`) + trang `story/family/tiles/events/vinyl/breakQ/mosaic`; tham khảo invio.click & ziulove.com (chủ dự án đồng ý). Kiểu mở mới `vom` (vòm hai cánh tách đôi, ảnh trái tim mặt nạ `/img/deco/tim-mo.svg`) và `poster` (ảnh lớn kéo lên).
- Bộ mẫu `canvas-starters-f.js` (04/12/2026, a57–a60, `featured: 6`): bìa `nguyet|phim|hengay|vomdo`, trang `about`/`filmDay`, dùng lại trang bộ e qua `SET_E.lib`; kiểu mở mới `thiepmoi` (phong bì dọc dấu sáp) và `hyxua` (vòm đỏ Song Hỷ). Thứ tự mẫu ở mọi nơi lấy từ `canvas.orderedStarters()` (mẫu đỏ ưu tiên: `canvas.RED_KEYS`).
- Bộ mẫu `canvas-starters-g.js` (08/12/2026, a61–a66, `featured: 7`, theo chungdoi/ziulove): khung trang `chungdoi()` / `ziu()`, bìa `phongthu|moclan|camthach|songhy|married|lamngoc`; kiểu mở mới `thanmoi` / `thanmoihy`; album `style:'slide'` (trượt ngang, `slideAlbum` trong `cv-render.js`).
- Bộ mẫu `canvas-starters-h.js` (09/12/2026, a67–a70, `featured: 8`): trang letter/numbers/booth/contact/vows/spread/duo/archDate; kiểu mở `ongkinh`, `ruybang`. Tiện ích miễn phí chạy hoàn toàn phía trình duyệt (không DB): Màn hình LED `/man-hinh-led` (`public/js/led.js`, `led-editor.js`, `led-show.js`, cấu hình trong hash URL; ảnh cưới lưu IndexedDB, chiếu máy khác bằng file `.html` tải về) và Thiết kế album `/thiet-ke-album` (`public/js/album.js`, bố cục thường `LAYOUTS` + bố cục thiết kế `DESIGN`, xuất JPG 300dpi chỉ gói Basic+); route `src/routes/tools.js`.
- Trình thiết kế: chữ có biến tên/ngày bị khoá với khách (`isLockedText`, chỉ admin sửa – `boot.admin`), tên nhập ở mục Thông tin; xuất bản lần đầu phải qua hộp xác nhận `confirmPublish()` (slug tạo từ tên lúc xuất bản lần đầu, không đổi sau đó). File mẫu danh sách khách mời: `tai-lieu/danh-sach-moi-cuoi-soba.xlsx`, tải qua `/danh-sach-khach-moi/tai-ve` (Basic+); không để file này vào `public/`.
- Màn mở thiệp & thanh tiện ích (lời chúc bay, bắn tim, hộp quà QR, thả tim) của thiệp canvas: `doc.opener.style` (`none|envelope|fingerprint|doors|book|curtain|stars`) + `doc.effects.toolbar`, chỉ hiện khi gói chủ thiệp có `features.effects` (Basic+); hộp mừng cưới QR cần `features.gift` (Basic+). Code ở `canvas-guest.js` (lớp `cvo-*`, `cvt-*`). Bản demo mẫu dùng gói của chính mẫu đó và QR ảo `/img/qr-mau.svg`.
- Gói của mẫu ảnh **tự tính theo số ảnh** (`countPhotos`/`tierByPhotos` trong `buildAll`: ≤10 Free, ≤50 Basic, >50 Premium – khớp `limits.photos` 10/50/100). Mẫu vốn Premium được lặp ảnh trong trang “Bộ sưu tập” (`secCollection`, album `collection: true`) cho đủ >50; đặt `collect: n` trong DEFS để cố định số ảnh bộ sưu tập. Ảnh khách tải thêm (không chọn phần tử) tự vào album bộ sưu tập. Vị trí ảnh của mẫu đồng bộ đúng 10/50/100 theo gói. Gói Free không có sổ lời chúc (`stripWishes` trong canvas.js). Ảnh thẻ mẫu: trường `thumb` trong DEFS. 30 mẫu vẽ dạng form + 3 mẫu SVG đã gỡ khỏi kho mẫu (vẫn hiển thị cho thiệp cũ).
- Mẫu ảnh mới: thêm một mục vào `DEFS` trong `canvas-starters.js`; ảnh đầu tiên trong `photos` là ảnh bìa và **phải có đủ cô dâu chú rể**; `featured: 2` (chủ dự án chọn) hoặc `featured: true` để đưa lên đầu hàng “Mẫu thiết kế phổ biến”; nhãn `tags` quyết định mẫu hiện ở hàng/danh mục nào (`TAG_CAT` trong `routes/public.js`); mẫu trả phí đặt `opener`.
- Ảnh mẫu canvas: `public/img/mau/aN/NN.jpg` (đã nén ≤1400px bằng `scripts/nen-anh-mau.js`; `sharp` cài tạm ngoài dự án, không thêm vào `dependencies`). Xem ảnh tổng hợp đánh số trong `data/anh-tong-hop/` để chọn ảnh, bỏ ảnh xoay ngang/quảng cáo. Giới hạn: 20 trang, 80 phần tử/trang – thêm phần tử trang trí thì gộp lại (vd. lỗ phim là một dòng chữ).
- Plan Cưới (07/12/2026): `src/services/wedding-plan.js` (việc/ngân sách/nhà cung cấp/tài liệu, `access`, `sanitize` whitelist theo chế độ `full|free|demo`), `src/routes/plan.js` (`/plan-cuoi`, `/api/plan-cuoi`, `/plan-cuoi/tai-lieu/:key`, `/plan-cuoi/kim-lau`, `/plan-cuoi/xem-tuoi`), bảng `wedding_plans`, view `views/plan/` (tài liệu in ở `plan/docs/`), JS `public/js/plan.js` + `plan-tools.js` + `plan-doc.js`, CSS `public/css/plan.css`. Thêm trường mới phải khai báo trong `cleanAll`/`sanitize`. Mở hết cho Basic+ (`features.plan`).
- Danh bạ nhà cung cấp `/nha-cung-cap` (07/12/2026): `src/services/vendors.js` (danh mục + `planKey`, 34 tỉnh có toạ độ, `sanitize`, CSV), `src/routes/vendors.js` (khám phá, chi tiết, so sánh, đăng ký/sửa, quản trị `/quan-tri/nha-cung-cap`), bảng `vendors`. **Không cào dữ liệu/ảnh từ site khác** – chỉ nhập dữ liệu nhà cung cấp tự gửi hoặc admin nhập. Express 5: không dùng regex trong tham số route (`:id(\\d+)`) – kiểm tra số trong handler.
- Đăng nhập Google dạng nút hiện tên tài khoản: `views/auth/social.ejs` + `public/js/gsi.js` + `POST /auth/google/token`; cần `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`.
- `src/content.js`: FAQ, tính năng, cẩm nang, `TESTIMONIALS` (chỉ thêm cảm nhận thật).
- Views: layout `explore` (trang chủ, kho mẫu), `main` (trang marketing khác), `app` (dashboard/admin); trang thiệp `invitation/show.ejs` dùng `layout: false`.
- CSS: `public/css/app.css` (design tokens `:root` + component chung), `explore.css` (header/footer mới, trang chủ, thẻ mẫu), `invite.css` (trang thiệp, theme qua biến CSS).

## Quy ước quan trọng
- Mẫu thiệp: thêm một dòng vào `RAW` trong `templates.js`. Thumbnail vẽ bằng CSS (`partials/mini.ejs`, đơn vị `cqw` theo container) – không dùng ảnh ngoài.
- **Không sao chép thiết kế/ảnh/thiệp của site khác** (Hunbei, TheDays, CineLove…) – chỉ tham khảo bố cục/phong cách, tạo mẫu gốc. Ngoại lệ duy nhất: ảnh trong `D:\Claude_1\anh_thiep_mau\a1–a39` (chủ dự án xác nhận đã có thoả thuận; a18–a31 xác nhận 16/11/2026, a32–a39 ngày 17/11/2026). Không dùng ảnh quảng cáo/logo studio hay ảnh có in tên thật của cặp đôi (vd. a29 #17, a27 #4 #14, a26 #16 #17). Nhạc nền: chỉ dùng bài trong `public/music` (chủ dự án xác nhận có giấy phép 17/11/2026) hoặc giai điệu tự soạn; thêm bài mới phải được chủ dự án xác nhận quyền.
- JSON khởi tạo cho JS đặt trong `<script type="application/json">` (đọc bằng `JSON.parse(el.textContent)`), tạo bằng `canvas.safeJson` / `tplJson`.
- Không bịa số liệu/cảm nhận khách hàng.
- Mọi form ghi dữ liệu có đăng nhập phải gửi `_csrf` (hoặc header `x-csrf-token` cho fetch/multipart).
- JSON nhúng vào HTML phải escape `<` (xem `app.locals.tplJson`).
- Màu: dùng biến CSS trong `:root` của `app.css` (tên biến `--pink-*`, `--primary`, `--olive`… giữ nguyên dù tông màu đã đổi nhiều lần).
- CSP chỉ cho script `'self'` → không dùng inline script/handler (`onclick`…).
- Khi đổi CSS/JS, khởi động lại server để `assetVersion` đổi (cache-busting). Preview server của Claude không tự nạp lại `src/` → dừng và chạy lại.
- Thêm trường mới vào thiệp canvas: khai báo trong `sanitizeDoc` (whitelist) – trường không khai báo sẽ bị xoá khi lưu.
- Tài khoản thử localhost: thông tin trong `data/dev-test-account.txt` (gitignore) – không ghi mật khẩu vào tài liệu/chat. Tài khoản này là Premium + admin trong DB dev (admin không giới hạn số thiệp; gói Free thường chỉ tạo được 1 thiệp).

## Mẹo môi trường (máy Windows của chủ dự án)
- Không có Python – viết script phụ bằng Node. Shell Bash là Git Bash; heredoc có dấu nháy/`\n` dễ hỏng → ghi script ra file tạm rồi chạy `node file.js`.
- Hiệu ứng lỗ tròn của màn mở thiệp chạy bằng JS (`irisOpen`) – không dùng `@property` cho mask (Safari iPhone không vẽ lại).
- Khung xem trước (Browser pane) bị ẩn thì trình duyệt tạm dừng animation → màn mở thiệp/hiệu ứng có thể đứng ở trạng thái mờ khi chụp; dùng `el.getAnimations().forEach(a => a.finish())` để kiểm tra, không phải lỗi thiệp.
- Giả lập khổ điện thoại trong khung xem trước đôi khi chụp ảnh ghép lệch; khổ máy tính vẫn hiện thiệp trong cột 480px nên dùng để chụp kiểm tra.
- Mẫu kính mờ chạy nhanh: `/demo-thiet-ke/ngan-ha-sao-roi`, `/demo-thiet-ke/buom-hong-studio`.

## Bí mật
- `.env` không commit; mẫu ở `.env.example`. Không đưa key/mật khẩu vào file được commit hay tài liệu.
