# HANDOFF – SOBA (bàn giao để tiếp tục trên máy khác)

> Cập nhật: 21/11/2026 (tối) · commit cuối trước khi bàn giao: xem `git log`. Web đang chạy thật tại https://thiepcuoisoba.com (Hostinger, deploy tự động khi push `master`).
> File này **không** chứa mật khẩu, API key hay thông tin bí mật. Bí mật nằm trong `.env` (không vào git).

---

## 1. Mục tiêu dự án

**SOBA** là nền tảng SaaS tạo **thiệp cưới online** cho thị trường Việt Nam (tham khảo ZenLove, CineLove, Hunbei, Hotwedding, TheDays, 27biggroup).
Luồng chính: khách đăng ký → chọn mẫu → tự chỉnh thiệp (editor form **hoặc** trình thiết kế kéo thả) → gửi link có tên riêng từng khách → nhận xác nhận tham dự, lời chúc, chữ ký lưu bút, mừng cưới qua QR. Có gói trả phí; thanh toán chuyển khoản VietQR, tự kích hoạt qua webhook SePay.

- Stack: **Node.js (≥20, dev ≥22.5) · Express 5 · EJS (render server, SEO) · MySQL (production) / SQLite có sẵn trong Node (dev)**.
- Deploy dự kiến: **GitHub → Hostinger Business/Cloud “Node.js Web App” + MySQL** (hướng dẫn chi tiết trong `README.md` mục 3–7).
- Giao diện website: tông hồng nhạt + be trắng, thẻ ảnh lớn kiểu TheDays, nét dễ thương kiểu Hunbei. Toàn bộ UI tiếng Việt.

---

## 2. Chức năng đã hoàn thành (đã chạy thử trên trình duyệt)

### 2.1. Website công khai
- Trang chủ `/` (layout `explore`): hero nền khảm ảnh mẫu + 3 thiệp ảnh xếp quạt; hàng **“Mẫu thiết kế phổ biến”** (39 mẫu ảnh, mẫu `featured` đứng đầu); các hàng **SOBA tuyển chọn / Đang thịnh hành / Truyền thống Việt / Phong cách Hàn Quốc / Miễn phí / Sang trọng & điện ảnh** – mỗi hàng hiện **mẫu ảnh thật trước (lặp cho đủ 10 thẻ)** rồi tới mẫu vẽ cũ; 3 bước, tiện ích, CTA.
- Kho mẫu `/mau-thiep`: lọc danh mục (`?dm=`), gói (`?goi=`), tìm không dấu (`?q=`), mẫu đã lưu (`?luu=1`, localStorage). Hiện cả mẫu ảnh (theo nhãn → danh mục, `TAG_CAT` trong `src/routes/public.js`) lẫn mẫu vẽ.
- Popup xem trước (iframe `/demo/:key` hoặc `/demo-thiet-ke/:key` với mã `cv:<key>`), danh sách “Có trong mẫu này”, nút “Dùng mẫu này”, nút tim lưu mẫu.
- Trang: `/gioi-thieu`, `/mau-thiep/:key`, `/bang-gia`, `/tinh-nang`, `/huong-dan`, `/cam-nang(/:slug)`, `/cau-hoi-thuong-gap`, `/lien-he` (lưu DB), `/thiep-khach-hang`, `/dieu-khoan`, `/chinh-sach-bao-mat`, `sitemap.xml`, `robots.txt`.
- Header/footer dùng chung, menu ngăn kéo + thanh điều hướng đáy trên điện thoại, nút Zalo/hotline nổi. Responsive đã kiểm tra 320 / 375 / 820 / 1366–1440px.

### 2.2. Thiệp dạng form (30 mẫu vẽ gốc – `src/services/templates.js`)
- 11 Free · 10 Basic · 9 Premium; thumbnail vẽ bằng CSS (`partials/mini.ejs`), 6 kiểu bìa mở thiệp, hình cô dâu chú rể vector tự vẽ.
- Trang khách `/t/:slug?to=Tên`: bìa mở thiệp, tên khách riêng, đếm ngược, lịch, chuyện tình, sự kiện + Google Maps, album + lightbox, RSVP, sổ lời chúc, mừng cưới VietQR, nhạc nền, cánh hoa. Đếm lượt xem, khoá khi hết lượt xem/hết hạn lưu trữ.
- Editor `/thiep/:id/sua`: tự lưu, xem trước iframe, đổi mẫu/màu, tải ảnh, sự kiện, chuyện tình, ngân hàng, nhạc (Basic+), bật/tắt mục, xuất bản.

### 2.3. Thiệp thiết kế tự do – kéo thả (`cards.kind = 'canvas'`)
- Dữ liệu JSON trong `cards.data`, nhiều trang xếp dọc, rộng thiết kế 420px; server lọc chặt bằng `sanitizeDoc` (whitelist).
- **Editor** `/thiep/:id/thiet-ke` (`views/dashboard/designer.ejs`, `public/js/designer.js`): kéo thả, đổi cỡ, xoay, căn dóng, khoá, lớp, nhân bản, Ctrl+Z/Y/C/V/D, sửa chữ trực tiếp, chữ tự động `{ten_khach} {chu_re} {co_dau} {ngay} {gio} {thu} {ngay_so} {thang} {nam} {am_lich}`; ảnh (tải lên tự nén ≤2000px, cắt/phóng, khung vuông/tròn/vòm, viền, bộ lọc kể cả **làm mờ**); hình dạng; nền trang; nhạc; trang; “Thay ảnh nhanh”; hiệu ứng xuất hiện (kể cả `rise` – trồi lên từ phong bì, `spin` – đĩa than xoay khi phát nhạc); tự lưu; xuất bản. Điện thoại: thanh công cụ dưới đáy.
- **Tiện ích (widget)**: đếm ngược, lịch, bản đồ (đầy đủ hoặc **chỉ nút “Xem chỉ đường”**), RSVP (nút tròn có/không, **số người 1–10**, khách của nhà trai/gái), sổ lời chúc (nút ✨ **gợi ý lời chúc**, tuỳ chọn **“Chỉ cô dâu, chú rể xem”**), mừng cưới QR (hiện sẵn hoặc **hộp quà chạm để mở**), album, nút gọi, **Ký tên lưu bút**, **Dresscode**, **Thêm vào lịch** (Google Calendar).
- **6 kiểu mở thiệp** (gói Basic+): phong bì dấu sáp, chạm vân tay – rèm, cửa hai cánh chữ Hỷ, lật bìa có ảnh, **rèm lụa & bướm bay**, **bầu trời sao rơi**. Tên khách riêng trên màn mở; nhạc phát khi khách chạm mở.
- **Thanh tiện ích nổi** (Basic+): RSVP, gửi lời chúc (bảng trượt + câu gợi ý), lời chúc bay, bắn tim, hộp mừng cưới QR, thả tim. Nút nhạc là **đĩa nhạc xoay có ảnh bìa**.
- **Ngày âm lịch** tự tính (thuật toán thiên văn, múi giờ +7, có tháng nhuận) – `toLunar`, `lunarText` trong `cv-render.js`.
- Trang khách `views/invitation/canvas.ejs` + `public/js/canvas-guest.js` (co giãn theo màn hình, lightbox, nhạc, cánh hoa, bảng vẽ chữ ký). Demo mẫu `/demo-thiet-ke/:key` dùng **đúng gói của mẫu** và QR ảo `/img/qr-mau.svg`.

### 2.4. 39 mẫu ảnh thật (`src/services/canvas-starters.js`) – 11 Free · 16 Basic · 12 Premium
- **a1–a31** (bố cục “cổ điển”, thư viện `COVERS` / `COUPLE` / `EVENT` / `GALLERY` / `secStory` / `secSchedule` / `secLetter` / `secForms`…). Mỗi mẫu tự được chèn thêm trang **“Hai gia đình”** (`secFamily`: bố mẹ hai bên, lễ Vu Quy / Thành Hôn tại tư gia, âm lịch, nút chỉ đường) và **“Phong bì ảnh”** (`secEnvelope`, trừ 3 mẫu bìa phong bì có `noEnvelope`).
- **a32–a39** (phong cách **“kính mờ”**, thư viện `GL` + `glassBuild`, cờ `noAuto`): bìa ảnh vòm có chữ dọc HAPPY WEDDING + ngày lớn, hoặc bìa tràn ảnh + thẻ kính mờ; hai họ; lễ thành hôn trên thẻ kính mờ đặt trên ảnh làm mờ (ngày 3 cột, âm lịch, thêm vào lịch, lễ vu quy); chú rể / cô dâu riêng; đĩa than; thư mời nhà hàng; timeline có biểu tượng; đếm ngược; ký tên lưu bút; love story theo năm; album so le; xác nhận / lời nhắn riêng tư / dresscode / hộp quà; thank you. Câu văn, dresscode, timeline riêng từng mẫu (`p.t`).
  - Ngân Hà Sao Rơi (a35, Premium, sao), Pháo Hoa Champagne (a36, Premium, rèm), Cung Điện Ánh Vàng (a38, Premium, rèm), Bướm Hồng Studio (a32, Basic, rèm), Vườn Lụa Trắng (a33, Basic, rèm), Hoàng Hôn Sân Thượng (a39, Basic, sao), Mây Trắng Tinh Khôi (a34, Free), Kiến Trúc Trắng (a37, Free).
- 3 mẫu ảnh giữ chỗ (SVG) cũ: `do-ruou-vang`, `kem-anh-kim`, `hong-pastel` + thiệp trống.
- `featured: 2` = chủ dự án chọn đẩy lên đầu (Đồng Cỏ Mùa Hạ, Hồng Pastel Ngọt Ngào, Hỷ Sự Vui Nhộn, Đỏ Son Song Hỷ, Phong Bì Đỏ Nhung, Phiêu Lưu Núi Tuyết, Báo Cưới, Đỏ Đô Chữ Vàng); `featured: 1` = mẫu mới nổi bật.

### 2.4b. Bộ mẫu thứ hai – 8 mẫu Basic (18/11/2026, `src/services/canvas-starters-b.js`)
- Ảnh `a40, a42–a46` (**không có thư mục a41**), mỗi thiệp 14–20 ảnh (có lặp). Bố cục tham khảo 8 mẫu của 27biggroup (21, A1, A9, 17‑V2, 15‑V2, A11, 18‑V2, 20) nhưng câu chữ và hoạ tiết SVG (`public/img/deco`, `public/img/nen`) là của SOBA.
- Trúc Xanh Ấn Đỏ (a46, mở `stamp`), Thư Xanh Hoa Cỏ (a43, `letter`), Nơ Lụa Nâu (a44, `ribbon`), Bản Tin Hạnh Phúc (a40, `news`, lá bay), Ô Liu Thanh Lịch (a42, `oval`), Vòm Trắng Song Hỷ (a45, `letter`), Sao Băng Đêm Xanh (a42, `stars`, lấp lánh), Hồng Trân Châu (a40, `curtain`, dùng lại `glassBuild`).
- `featured: 3` → đứng đầu hàng “Mẫu thiết kế phổ biến” và “SOBA tuyển chọn”.
- Engine mới: 5 kiểu mở thiệp `stamp | letter | ribbon | news | oval` (ảnh lấy từ `opener.photo`), **nút tự cuộn** (`effects.autoscroll`, `effects.autostart` – mọi gói; mẫu mới tự cuộn ngay sau khi mở thiệp), kiểu rơi `effects.fall` = `petals | leaves | hearts | sparkle | snow`. Bảng Thông tin của trình thiết kế có ô chỉnh các mục này.
- Lưu ý: tên lớp `cvo-seal` đã dùng cho dấu sáp của kiểu phong bì → kiểu cửa giấy ấn đỏ đặt khoá `stamp`.

### 2.4c. Sắp xếp lại gói & kho mẫu (18/11/2026, lần 2 – chủ dự án chốt)
- **Số ảnh theo gói**: Free 10 · Basic 30 · Premium 60 (`plans.js` `limits.photos`).
- **Gói của mẫu ảnh tính tự động theo số ảnh** trong `buildAll` (`countPhotos`, `tierByPhotos`: ≤10 Free, ≤30 Basic, còn lại Premium; không tính hoạ tiết `/img/deco`, `/img/nen`; có tính ảnh trong album). Trường `tier` trong `DEFS` chỉ còn là gợi ý ban đầu. Kết quả hiện tại: **10 Free · 28 Basic · 9 Premium**. Muốn mẫu lên Premium thì thêm ảnh (>30).
- **Nâng 8 mẫu lên Premium** (`PREMIUM_MORE` trong `canvas-starters.js`): Lâu Đài Ánh Nến, Hoa Trắng Tinh Khôi, Lễ Cưới Trên Đồi, Đồng Hoa Mùa Hạ, Thư Xanh Hoa Cỏ, Vòm Trắng Song Hỷ, Ô Liu Thanh Lịch (+ trang “Khoảnh khắc” 6 ảnh và album “Khung hình yêu thương” 12 ảnh), Trúc Xanh Ấn Đỏ (chỉ thêm album vì đã 19 trang). Trang thêm chèn ngay trước trang xác nhận tham dự; ảnh lấy vòng lại trong bộ ảnh của mẫu.
- **Gỡ khỏi kho mẫu** 30 mẫu vẽ dạng form và 3 mẫu ảnh giữ chỗ SVG (`LEGACY_STARTERS` trong `canvas.js`). Thiệp đã tạo từ các mẫu này vẫn xem/sửa bình thường; `/mau-thiep/<mẫu form>` chuyển hướng 301 về `/mau-thiep`; `LISTED = []` trong `routes/public.js`.
- **Làm lại 3 mẫu** (giữ khoá cũ, nay ở `canvas-starters-b.js`): Đỏ Son Song Hỷ (theo Mẫu 15 – đỏ lưới vàng, khung viền đôi), Đỏ Đô Chữ Vàng (theo Mẫu 3 – mây vàng, nhẫn, ruy băng ngày), Báo Cưới (theo Mẫu A17 – hỷ thiếp giấy cổ, 3 ảnh xoè quạt, mở bằng tờ báo).
- **Màn mở `doors`** đổi sang hai cánh cửa hoạ tiết lưới, dải vàng, **trượt sang hai bên**. Các mẫu dùng “lật sách” (`book`) đã chuyển sang `news / letter / oval / curtain` (kiểu `book` vẫn còn trong editor).
- Nhạc: chủ dự án xoá Sweet Dreams và Say Sóng → gỡ khỏi `SONGS`/`public/music` (còn 18 bài); Sao Băng Đêm Xanh dùng Beautiful in White, Bản Tin Hạnh Phúc dùng Marry You.

### 2.4d. Bộ mẫu thứ ba & làm mới kho mẫu (19/11/2026, `src/services/canvas-starters-c.js`)
- **Gói theo số ảnh mới: Free 10 · Basic 50 · Premium 100** (`plans.js` `limits.photos`, `tierByPhotos` ≤10 / ≤50 / >50). Mẫu vốn Premium (cách tính cũ hoặc `PREMIUM_MORE`) được lặp ảnh trong trang **“Bộ sưu tập”** cho đủ 52 ảnh; mẫu Basic thêm 6–9 ảnh lặp; mẫu Free giữ ≤10 ảnh. Kết quả: **10 Free · 32 Basic · 9 Premium** (51 mẫu).
- **Trang “Bộ sưu tập”** (`secCollection`, album 3 cột cờ `collection: true`, chèn trước trang xác nhận tham dự). Trong trình thiết kế, ảnh tải lên khi **không chọn phần tử nào** tự vào album này (chưa có thì tạo trang mới), album tự cao thêm theo số ảnh. Album tối đa 60 ảnh (`LIMITS.album`).
- **4 mẫu Basic mới (~40 ảnh, 20 trang)**, `featured: 4`: Khu Vườn Lời Hứa (a47, mở `savedate`), Biển Xanh Jeju (a48, `pill`), Đèn Lồng Hanok (a49, `lantern`, nhạc Thành Thân), Buổi Công Chiếu Tình Yêu (a50, `cinema`). Ảnh a47/a48/a50 có vài tấm in chữ KOREA WEDDING PLEDGE / BRIDE (đã tránh dùng phần lớn), a49 toàn bộ có chữ WONKYU.
- **6 kiểu mở thiệp mới** (tham khảo 27biggroup, vẽ lại bằng CSS/SVG của SOBA): `savedate` (lật trang), `scroll` (cuộn thư trục gỗ), `cinema` (rạp phim + vé mời), `lantern` (đèn lồng, mây, mặt trời mọc), `pill` (khung viên thuốc, có chữ Hỷ khi nền đậm), `orbit` (quỹ đạo ngân hà). Mỗi kiểu có trang bìa tương ứng (`COVERS` trong canvas-starters-c.js).
- **Làm mới 8 mẫu cũ** (`RESTYLE`: thay bìa + kiểu mở): Mùa Yêu Đen Trắng → cinema, Đêm Thành Phố → orbit, Lễ Cưới Trên Đồi → scroll, Hanbok Xuân Thì → lantern, Hoa Hồng Đỏ → pill đỏ chữ Hỷ, Hoàng Hôn Sân Thượng → pill tím, Vườn Lụa Trắng & Sắc Màu Thành Phố → savedate.
- **Nhạc**: thêm Golden Hour, In Love (Low G), One Day at a Time (21 bài).
- **Watermark** chữ chéo rất mờ “SOBA · MẪU THIỆP” chỉ ở bản xem mẫu (`/demo-thiet-ke`, popup xem trước).
- **Thẻ mẫu** ở trang chủ/kho mẫu vẽ đúng trang đầu của thiệp (`public/js/cv-thumbs.js` + `GET /api/mau-thiet-ke/:key/bia` trả tối đa 5 trang đầu); rê chuột thì thiệp tự cuộn xuống. Trên điện thoại (không có hover) chỉ hiện trang đầu.
- **Mẫu đỏ xen kẽ lên đầu** (`RED_KEYS`, `interleaveRed` trong `routes/public.js`): Đỏ Son Song Hỷ, Hoa Hồng Đỏ, Đỏ Đô Chữ Vàng, Phong Bì Đỏ Nhung, Hỷ Sự Vui Nhộn, Báo Cưới.

### 2.4e. Điều chỉnh 19/11/2026 (lần 2)
- **Gói Miễn phí không còn sổ lời chúc** (`plans.js` `features.wishes: false`): `stripWishes` trong `canvas.js` gỡ tiện ích lời chúc + tiêu đề, dồn phần dưới lên (trang chỉ còn tiêu đề thì bỏ). Áp dụng cho mẫu Free và khi hiển thị thiệp của chủ gói Free; `POST /t/:slug/loi-chuc` trả 403; trình thiết kế khoá tiện ích Sổ lời chúc ở gói Free.
- **Đồng bộ vị trí ảnh đúng bằng gói**: mọi mẫu Free có đúng 10, Basic 50, Premium 100 vị trí ảnh (phần thiếu lặp ảnh trong trang “Bộ sưu tập”, >36 ảnh thì 4 cột). Album tối đa 100 ảnh.
- **Ảnh thẻ mẫu** là ảnh cô dâu chú rể (trường `thumb` = số ảnh trong thư mục, mặc định ảnh bìa); rê chuột mới hiện thiệp thật và cuộn xuống.
- **Liên hệ**: thiepcuoisoba@gmail.com · 0326 409 003 (Zalo cùng số) – trong `.env` và mặc định ở `config.js`.

### 2.4f. Thiệp 91 của chủ dự án & mẫu Love Story (19/11/2026, `src/services/canvas-starters-d.js`)
- Thiệp HTML `D:\Claude_1\thiep_cuoi_91_premium` (Huy Hoàng & Lan Nhi, 12/12/2026) dựng lại thành thiệp canvas bằng `build91(ảnh, chữ)`: giữ thứ tự trang, bố cục ảnh/chữ, mở thiệp vân tay, nhạc Love Story (`nhac-cuoi-nhe-nhang.mp3` – chính là music.mp3 của thiệp 91, tên hiển thị đổi thành "Love Story (piano)").
- Thêm chức năng SOBA mà bản HTML chưa có: tên khách mời trên bìa, RSVP lưu về máy chủ, sổ lời chúc, ký tên lưu bút, bản đồ nhúng, nút thêm vào lịch, âm lịch tự động, QR mừng cưới VietQR (Vietcombank) thay ảnh qr.png.
- Thiệp thật: `node scripts/tao-thiep-91.js <email chủ thiệp>` → `/t/huy-hoang-lan-nhi`, đã xuất bản, `is_showcase = 1`. Ảnh nén ở `public/img/khach/huy-hoang-lan-nhi/`. Dev DB: thiệp id 22 thuộc tester@soba.local. **Production: đăng ký tài khoản của chủ dự án, nâng Basic/Premium rồi chạy lại script với email đó.**
- Mẫu `love-story-do-son` (ảnh a51, ảnh bìa a51 #12, Basic 50 ảnh – `want: 'basic'` cố định gói, 16 trang). Bỏ ảnh a51 có chữ/logo studio (#5, #18, #20–25, #29).
- Mục "Thiệp khách hàng" (trang chủ + /thiep-khach-hang) hiện được thiệp canvas: ảnh bìa + tên cặp đôi (`partials/show-thumb.ejs`).
- Trang khách canvas: thẻ "Bài hát đã được phát cho bạn nghe" hiện một lần khi nhạc bắt đầu (`boot.songName`, lớp `.cv-song`).

### 2.4g. Bộ mẫu ảnh lớn a52–a56 (23/11/2026, `src/services/canvas-starters-e.js`)
- 5 mẫu Basic (50 ảnh, 20 trang), `featured: 5` → đứng đầu hàng phổ biến: Tình Ca Trắng Đen (a52, bìa `magazine` đúng kiểu ảnh chủ dự án gửi, mở `poster`, Canon In Love), Phố Đêm Hẹn Ước (a53, bìa `poster`, mở `vom`, Beautiful in White), Tim Đỏ Rực Rỡ (a54, bìa `block`, mở `poster`, Thành Thân), Vườn Đèn Lấp Lánh (a55, bìa `ribbon` kiểu ziulove, mở `vom`, Canon In Love), Nắng Vàng Lâu Đài (a56, bìa `palace`, mở `vom`, Beautiful in White).
- Ảnh bìa theo đúng tệp chủ dự án chỉ định: a52 #16, a53 #11, a54 #1, a55 #22, a56 #11. Nhiều ảnh a52/a53 có chữ studio (VIVIENDA, AOUD, MELEVO, YVES ROSE), a54 có SIEN MARGE.
- Kiểu mở mới: `vom` (vòm lồng nhau, ảnh trái tim viền mờ, nút Ấn mở thiệp, tách đôi sang hai bên – theo invio.click), `poster` (ảnh tràn màn hình Save the date / Lễ Thành Hôn, kéo lên – theo ziulove.com).

### 2.4h. Bộ mẫu a57–a60 & quản lý thiệp (04/12/2026, `src/services/canvas-starters-f.js`)
- 4 mẫu Basic (50 ảnh, 20 trang), `featured: 6` → đứng đầu kho mẫu, trang chủ và trang chọn mẫu `/thiep/tao`: **Song Hỷ Đỏ Thắm** (a60, bìa `vomdo` – vòm chỉ vàng ôm ảnh in viền trắng giữ trọn ảnh ghép, mở `hyxua`, nhạc Sweet Dream), **Cửa Nguyệt Hoa Sen** (a57, bìa `nguyet` – ảnh tròn, hoa sen, lục bát, mở `thiepmoi`, One Day – Marry Me), **Thước Phim Hẹn Ước** (a58, bìa `phim` – khung phim nền tối + ngày ba cột, mở `poster`, Call of Silence), **Khu Vườn Hẹn Ngày** (a59, bìa `hengay` – SAVE THE DATE trên ảnh, mở `vom`, Ordinary).
- Ảnh bìa đúng tệp chủ dự án chỉ định: a57 #1, a58 #18, a59 #9, a60 #4. Ảnh bỏ không dùng: a57 #9–14, 21, 25 (chữ Trung in trên ảnh); a59 #1–3 (logo người đăng lại), 16, 18, 23 (ROI HOUSE); a60 #12–20 (PRINCE VISION), 22–24 (chữ in ảnh). a57 #1/#2/#4/#5 có chữ nhỏ SOUVENIR PHOTO.
- Trang mới: `about` (chú rể / cô dâu khung vòm so le), `filmDay` (ảnh trong khung phim + giờ tiệc + ngày ba cột + nhà hàng); dùng lại trang của bộ e qua `SET_E.lib`. Hoạ tiết mới `/img/deco/sen-net.svg`, `/img/deco/vom-vang.svg`.
- Kiểu mở mới (tham khảo ziulove.com Sen Ngọc / Hỷ Xưa – vẽ lại): `thiepmoi` (phong bì dọc chữ "Thiệp mời", dấu sáp chữ cái đầu tên, hoa sen; mở nắp, thiệp ảnh tròn trượt lên), `hyxua` (nền đỏ, vòm chỉ vàng ôm ảnh, nút 囍; vòm phóng to, hai dải đỏ tách đôi).
- **Thứ tự mẫu dùng chung**: `canvas.orderedStarters()` (featured giảm dần, mẫu đỏ xen kẽ theo `canvas.RED_KEYS`) cho kho mẫu, trang chủ và `/thiep/tao`. `RED_KEYS` đổi sang mẫu đỏ mới: Song Hỷ Đỏ Thắm, Tim Đỏ Rực Rỡ, Love Story Đỏ Son, Đỏ Son Song Hỷ, Đỏ Đô Chữ Vàng, Hoa Hồng Đỏ (bỏ Phong Bì Đỏ Nhung, Hỷ Sự Vui Nhộn, Báo Cưới khỏi nhóm ưu tiên).
- **Thiệp của tôi** (`/tai-khoan`): mỗi thẻ có hàng nút hiện sẵn **Copy thiệp để sửa** (nhân bản → mở ngay trình chỉnh sửa bản sao, `POST /thiep/:id/nhan-ban` với `edit=1`) và **Xoá thiệp** (hỏi xác nhận). Menu ⋯ vẫn có "Sao chép (giữ ở danh sách)".
- Sửa lỗi hiển thị: khung ngoài phần tử chữ từng cao bằng cả trang (`.cv-text { min-height: 100% }`) nên dòng chữ cuối trang (vd. tên khách ở bìa) không chạy hiệu ứng xuất hiện → `.cv-el.cv-text { min-height: 0 }`.
- **Khoá chữ chứa tên (04/12/2026, lần 2)**: trong trình thiết kế, khách (không phải admin) không sửa được nội dung dòng chữ có biến tên/ngày (`{chu_re}`, `{co_dau}`… – `autoTokens`/`isLockedText` trong `designer.js`). Bấm đúp / nút sửa → báo và mở mục **Thông tin**; khung "Nội dung" hiện ô 🔒 "Chữ tự động" + nút "Sửa tên cô dâu, chú rể…" (vẫn đổi phông, cỡ, màu, vị trí được). Admin vẫn sửa bình thường (`boot.admin`).
- **Hỏi lại trước khi xuất bản lần đầu**: hộp "Kiểm tra lần cuối trước khi xuất bản" hiện tên chú rể, cô dâu, ngày cưới, link thiệp dự kiến (`/t/<tên>-xxxx`); cảnh báo nếu tên trống hoặc còn tên mẫu (`boot.sampleNames`). Nút Huỷ / Sửa thông tin / Đúng rồi, xuất bản.
- **Danh sách khách mời (Excel / Google Sheets)**: menu đầu trang "Danh sách khách" → `/danh-sach-khach-moi` (hướng dẫn, mở bằng Google Sheets: Tệp → Nhập → Tải lên). Tải file: `GET /danh-sach-khach-moi/tai-ve` – cần đăng nhập và gói Basic trở lên (admin luôn được), gói Free được chuyển tới `/nang-cap?goi=basic`. File nằm ở `tai-lieu/danh-sach-moi-cuoi-soba.xlsx` (ngoài `public/`, chỉ tải qua route) – làm từ file của chủ dự án, đã xoá dữ liệu cũ, chỉ để 1 dòng mẫu (dòng 5), công thức tự tính lại khi mở.

### 2.4i. Plan Cưới – lập kế hoạch đám cưới (07/12/2026)
- Tham khảo chức năng plancuoi.com (chỉ học chức năng; toàn bộ chữ, danh sách việc, tài liệu đều viết mới – chủ dự án đồng ý). Menu đầu trang: mục "Danh sách khách" được thay bằng dropdown **Plan cưới** (badge "Mới") gồm các tab + Kim Lâu + Xem tuổi, mục cuối vẫn là **File Excel mời cưới** (`/danh-sach-khach-moi`); drawer điện thoại có nhóm tương tự.
- Dữ liệu: `src/services/wedding-plan.js` (6 giai đoạn, 50 việc `t01–t50`, 12 hạng mục ngân sách, 17 loại nhà cung cấp, lịch trình ngày cưới mặc định, 8 tài liệu in, `TRIAL`, `access(user)`, `sanitize(raw, mode, prev)` whitelist). Bảng `wedding_plans` (migration `005_wedding_plans`, 1 dòng/người dùng, cột `data` JSON).
- Route `src/routes/plan.js`: `GET /plan-cuoi` (ứng dụng 7 tab: tổng quan, việc cần làm, ngân sách, nhà cung cấp, khách mời & mâm cỗ, lịch hẹn, tài liệu), `POST /api/plan-cuoi` (lưu, CSRF), `GET /plan-cuoi/tai-lieu/:key` (trang in, `plan/doc.ejs` + `plan/docs/*.ejs`), `GET /plan-cuoi/kim-lau`, `GET /plan-cuoi/xem-tuoi` (miễn phí). Plan mới tự lấy tên, ngày, giờ, link từ thiệp gần nhất. JS `public/js/plan.js`, `plan-tools.js`, `plan-doc.js`; CSS `public/css/plan.css`. Âm lịch dùng `SobaCV.toLunar` trong `cv-render.js`.
- Phân quyền (`access`): `full` = Basic/Premium/admin; `free` = đăng nhập gói Free – dùng đếm ngược, Kim Lâu, xem tuổi, tick việc giai đoạn 1, tối đa 5 khoản chi, 1 tài liệu (tin nhắn mời); phần bị khoá server giữ nguyên dữ liệu cũ; `demo` = chưa đăng nhập, lưu `localStorage` (`soba-plan-demo`). Tab nhà cung cấp / khách mời / lịch hẹn khoá với free & demo.
- Bảng giá: dải ưu đãi "mua Basic/Premium tặng kèm trọn bộ Plan Cưới", hộp quà trên từng thẻ gói, nhóm "Plan Cưới" trong bảng so sánh (`COMPARE_ROWS` dòng `plan: true`, neo `#plan-cuoi`), `features.plan`. Trang chủ: khối giới thiệu `.hw-plan` ngay dưới hero. Sitemap thêm 3 URL.
- Đã chạy thử 1366px và 375px (demo, free giới hạn, tài khoản Premium lưu/đọc lại, 8 tài liệu in, Kim Lâu/xem tuổi). **Chưa đẩy lên production** – khi deploy migration 005 tự chạy trên MySQL.

### 2.4j. Danh bạ nhà cung cấp, đăng nhập Google, Plan cưới lần 2 (07/12/2026)
- **Danh bạ `/nha-cung-cap`** (tham khảo chức năng plancuoi.com/explore): 14 danh mục, lọc 34 tỉnh thành (sau sắp xếp 2025), tìm theo tên/khu vực (gõ tên tỉnh → tự lọc tỉnh), nút **Gần tôi** (định vị trình duyệt → tỉnh gần nhất, toạ độ gần đúng trong `PROVINCES`), lưu yêu thích + so sánh tối đa 3 (localStorage `soba-vendor-fav` / `soba-vendor-cmp`, thuộc tính `data-vfav` – **không dùng `data-fav`** vì trùng "Mẫu đã lưu" của explore.js), trang chi tiết (ảnh, liên hệ điện thoại/Zalo/Facebook/website, bản đồ, nhà cung cấp tương tự, **Thêm vào Plan cưới** → `POST /api/plan-cuoi/them-ncc`, ghi vào mục tương ứng `planKey` trong bảng nhà cung cấp, chỉ Basic+). Chưa có dữ liệu thì hiện nút mở Google Maps theo danh mục + tỉnh.
- **Nguồn dữ liệu**: KHÔNG cào từ plancuoi.com hay Google Maps (chủ dự án muốn chép, Claude từ chối: ảnh là của studio, số sao/đánh giá là dữ liệu Google). Dữ liệu vào bằng: nhà cung cấp tự đăng ký `/nha-cung-cap/dang-ky` (cần đăng nhập, tối đa 5/tài khoản, tải ≤8 ảnh, chờ duyệt; sửa lại → chờ duyệt lại), admin thêm/sửa/duyệt/ẩn/nổi bật/xoá ở `/quan-tri/nha-cung-cap`, nhập CSV (dán nội dung, cột `CSV_COLS`, dấu phân cách `,` `;` hoặc tab tự nhận theo dòng tiêu đề, file mẫu `/quan-tri/nha-cung-cap/mau.csv`).
- Code: `src/services/vendors.js`, `src/routes/vendors.js`, view `views/vendors/*` + `views/admin/vendors.ejs`, `public/js/vendors.js`, `public/css/vendors.css`. Bảng `vendors` (migration `006_vendors`). Ảnh tải lên đi qua `storage.mirror`; `referencedFiles()` đã tính cả ảnh nhà cung cấp để tự khôi phục sau deploy.
- **Đăng nhập Google kiểu "Đăng nhập với tên …"** (Google Identity Services): `views/auth/social.ejs` + `public/js/gsi.js` → `POST /auth/google/token` (xác minh ID token qua `oauth2.googleapis.com/tokeninfo`, kiểm tra `aud`, `iss`, hạn, email đã xác minh → `upsertSocial`). Nếu thư viện Google không tải được thì hiện nút "Tiếp tục với Google" (chuyển hướng OAuth cũ). CSP đã mở `accounts.google.com/gsi/*`. **Chưa chạy được cho tới khi chủ dự án tạo OAuth Client và dán khoá** (xem §6).
- **Plan cưới (tham khảo chức năng minmin.love)**: lọc việc Tất cả / Chưa xong / Tuần này / Quá hạn; hạn mỗi việc có thêm ngày âm lịch; Tổng quan có thẻ **Sắp đến hạn thanh toán** (khoản còn nợ có hạn trả trong 30 ngày hoặc quá hạn); **Sổ tiền mừng** trong tab Khách mời (tiền mặt / chuyển khoản / vàng / quà, theo nhà trai/gái, tìm tên, trường `gifts` trong `cleanAll`, tối đa 1500); nút **Xuất Excel** (CSV UTF-8) cho khoản chi và sổ tiền mừng. Chưa làm: cùng lập kế hoạch bằng mã mời, bộ việc theo phong tục từng miền, cài như app (PWA).
- **Gợi ý nhà cung cấp trong Plan** (07/12/2026, lần 3): thông tin cưới có thêm "Tỉnh, thành tổ chức cưới" (`info.province`); thẻ "Gợi ý nhà cung cấp tại …" ở Tổng quan và đầu tab Nhà cung cấp (mọi chế độ, kể cả demo) gọi `GET /api/nha-cung-cap/goi-y?tinh=&bo=` – ưu tiên đúng tỉnh, bỏ danh mục đã đặt cọc, mỗi danh mục tối đa 2, tối đa 8. Chưa có dữ liệu thì gợi ý mở Google Maps.
- Chủ dự án yêu cầu lấy liên hệ + ảnh từ plancuoi.com/explore ("đã được cho phép"): **không làm** – trang có Cloudflare chống bot, dữ liệu qua API nội bộ `/api/q`; cách đúng là xin plancuoi.com file xuất dữ liệu (CSV/Excel/JSON) rồi nhập qua `/quan-tri/nha-cung-cap` (viết bộ chuyển đổi nếu định dạng khác `CSV_COLS`).

### 2.4k. Bộ mẫu a61–a66 theo chungdoi.com / ziulove.com (08/12/2026, `src/services/canvas-starters-g.js`)
- Chủ dự án gửi 5 mẫu chungdoi.com + 3 mẫu ziulove.com (đã có bản quyền) → học bố cục, cách đặt ảnh, hiệu ứng; **không chép ảnh/SVG**, mọi hình trang trí SOBA tự vẽ: `public/img/deco/` mau-don-do, moc-lan, canh-kho, pha-le, phong-bi-sau, phong-bi-truoc, khung-hy (khung vòm 320×450: ảnh đặt x+12, y+14, rộng −24, mask arch) và `public/img/nen/cam-thach.svg`.
- 6 mẫu (đều `want:'basic'` = 50 vị trí ảnh, `featured:7`, `noAuto`, tự cuộn): **phong-thu-do-ruou** (a65, Call of Silence), **moc-lan-trang** (a62, Beautiful In White), **cam-thach-ngoc-bich** (a63, Canon In Love), **song-hy-kim-tuyen** (a66, Thành Thân), **nang-am-co-nhau** (a61, Low G – In Love), **hien-nang-xanh-lam** (a64, bài có sẵn Golden Hour). 4 mẫu đầu dựng bằng khung `chungdoi()`, 2 mẫu sau bằng `ziu()`. Ảnh tránh dùng (logo studio): ghi trong comment từng mẫu.
- **Kiểu mở thiệp mới** `thanmoi` (tim/hoa bay) và `thanmoihy` (chữ 囍 bay): thẻ giữa màn hình có huy hiệu, tên đôi, ngày, "Thân mời {khách}", nút "Mở thiệp" (`canvas-guest.js openerContent`, CSS `.cvo-tmo-*` trong `canvas.css`).
- **Album kiểu trượt ngang** (`album.style = 'slide'`, sanitize cho phép `grid|slide`): ảnh giữa nổi bật, chấm + "i / n", tự chạy 3.5s khi đang hiện, dừng 7s khi khách chạm; vẫn mở lightbox. Designer: ô "Kiểu hiển thị" trong bảng thuộc tính album.
- Chức năng SOBA có mà mẫu tham khảo không có, đã gắn vào: tên khách riêng, đếm ngược, lịch + thêm vào Google Calendar, bản đồ, RSVP, sổ lưu bút + lời chúc bay, hộp mừng cưới QR, ký tên chúc phúc, đĩa nhạc, bộ sưu tập ảnh, âm lịch.

- **Mở thiệp mượt (08/12/2026, lần 2 – học 4 mẫu s.27biggroup.com chủ dự án gửi, vẽ lại bằng CSS của SOBA):**
  - **Chỉ thiệp có `effects.smooth`** (mọi mẫu từ 08/12/2026 đặt cờ này; thiệp khách đã tạo trước đó KHÔNG có → giữ nguyên hiệu ứng cũ 0.9s, hiện ngay; CSS mới nằm dưới `.cv-smooth`): hiệu ứng hiện ra 1.2–1.4s đường cong expo-out + mờ → rõ; phần tử cùng lọt màn hình hiện lần lượt (cách 0.09s, `revealBatch` trong `canvas-guest.js`); thiệp có màn mở thì bìa CHỜ màn mở hé ra mới chạy hiệu ứng (`startReveal`, mốc `REVEAL_AT`).
  - Kiểu hiện mới (sanitize `ANIMS` + trình thiết kế): `blur`, `pop`, `write` (chữ viết dần), `curtain` (kéo rèm), `sweep` (quét ngang), `slowzoom`. **clip-path đặt ở phần tử con** – nếu đặt ở chính `.cv-anim`, IntersectionObserver coi phần tử bị cắt kín là vô hình và không bao giờ hiện.
  - 5 kiểu mở mới: `cuaan` / `cuaantim` (hai cánh cửa giấy + ấn tròn chia đôi, loé sáng, hạt bung), `phongbi` (thẻ ảnh rút khỏi phong bì rồi nở lỗ tròn – `@property --cvo-r` + mask), `vomkinh` (hai cánh ngọc trai ba vòm kính mờ, ảnh tim, bướm), `ovalsang` (bầu dục nảy đàn hồi, vệt sáng quét, lỗ tròn). Nhịp: `IRIS`, `BURST`, `WAIT`.
  - Áp vào 4 mẫu chủ dự án khoanh: phong-thu-do-ruou → phongbi, song-hy-kim-tuyen → cuaan, cam-thach-ngoc-bich → vomkinh, tim-do-ruc-ro → ovalsang; cờ `smooth: { tex }` trong định nghĩa mẫu chạy `polish()` (canvas-starters.js) đổi hiệu ứng theo loại phần tử + phủ texture. Texture mới tự vẽ: `/img/nen/giay-vien.svg` (giấy hạt, vân loang, hai mép tối), `/img/nen/lua-do.svg` (lụa đỏ – chủ dự án chê "xước khó nhìn", không còn mẫu nào dùng). Sửa bìa Song Hỷ: elip kem đè lên dòng ngày.
  - Lần 3 (cùng ngày, góp ý chủ dự án + học màu đỏ hunbei.com – chỉ học bảng màu/cách tạo chiều sâu, không lấy ảnh): `polish()` giảm còn tối đa 1 ảnh kéo rèm/trang, bỏ quét ngang. Ba nền đỏ cùng tông tự vẽ (lớp phủ trong suốt: hoa văn đỏ sẫm mờ + vân loang + sáng giữa/tối viền + hạt): `do-mau-don.svg` (mẫu đơn cắt giấy), `do-may.svg` (mây cát tường), `do-hy-chim.svg` (chữ Hỷ chìm vẽ bằng khối). Làm lại mẫu đỏ: song-hy-kim-tuyen (nền mẫu đơn), do-son-song-hy (đỏ son #b3141d + vàng sâm panh, mở `thanmoihy`), do-do-chu-vang (đỏ rượu + mây, mở `scroll`), song-hy-do-tham (đỏ thắm sáng hơn + Hỷ chìm).
  - Đa dạng kiểu mở mẫu Basic trùng (bảng `MIX` trong `canvas-starters.js`, áp sau `RESTYLE`): hong-pastel → `cuaantim` + tim rơi, hy-su-vui-nhon → `stamp`, may-trang → `book` + tuyết, kien-truc-trang → `vomkinh`, hanok-co-dien → `lantern`, nang-trang-thang-nam → `ovalsang`, vuon-den-lap-lanh → `stars`; vài mẫu vườn đổi hiệu ứng rơi sang lá. Phong bì còn 3 mẫu, vòm 4.
  - Phong Thư Đỏ Rượu làm lại (cùng ngày, chủ dự án gửi mẫu "Ngà Xưa" invio.click – chỉ học cách mở, hoa văn tự vẽ): kiểu mở mới `gapthu` (thiệp gập giấy ngà, khung chỉ vàng đôi, hoa văn cuộn vàng `/img/deco/hoa-van-vang.svg`, dây hoa hai bên `/img/deco/day-hoa-vang.svg`, dấu sáp đỏ rượu chữ cái đầu; cả bố cục vẽ trong mỗi cánh rộng 200% nên chữ + dấu sáp tách đôi theo nếp gập, hai cánh trượt sang hai bên – chủ dự án không muốn kiểu xoay 3D). Bìa mới: ảnh cưới lớn tràn trang thu phóng chậm, khung chỉ vàng, chữ dồn xuống dải đỏ rượu phía dưới (không che mặt). Kiểu mở `phongbi` vẫn giữ cho thiệp khách đã dùng.
  - Hiên Nắng Xanh Lam làm lại toàn bộ (cùng ngày; chủ dự án gửi invio "Ngà Xưa" + ziulove "Sương Sớm" – chỉ học bố cục): kiểu mở `gapthula` (cùng cơ chế `gapthu`, gốc lớp thêm `cvo-gapthu`; giấy sương xanh, cành lá nét mảnh `/img/deco/canh-la-net.svg`, khung chỉ mảnh, dấu sáp xanh lam ánh bạc, vệt sáng lướt mặt giấy). Khung trang mới `suong()` trong `canvas-starters-g.js`: bìa `hiennang` (ảnh lớn tan vào sương, tên chữ hoa giãn cách), `welcomeMist`, `framedInfo` (khung chỉ đôi kiểu thiệp in), `poemOverlap`, `storyChapter` (ảnh so le), `homeOverlap`; nền `/img/nen/suong-xanh.svg`. Lưu ý: gần như mọi ảnh bộ a64 có watermark nhỏ "wonkyutaiwan.com" (có sẵn từ trước).
  - Lỗi có sẵn chưa sửa: màn mở `letter` – dòng ngày bị thẻ ảnh che (CSS dùng chung, cần xem thiệp khách nào đang dùng trước khi sửa).

### 2.4l. Bộ mẫu a67–a70 + Màn hình LED + Thiết kế album (09/12/2026, đã push commit 6fb5a4e)
- **4 mẫu Basic** `src/services/canvas-starters-h.js` (nối vào `DEFS` sau bộ g, dùng lại thư viện bộ b/e/g; đều `want:'basic'`, `featured: 8`, `noAuto`, `autostart`, có `smooth: { tex }`). Học bố cục s.27biggroup / ziulove / invio (chủ dự án gửi), mọi hình trang trí tự vẽ. Trang mới: `letter`, `numbers`, `booth` (dải photobooth), `contact` (contact sheet nền tối – trang tối phải có khối màu đặc đầu tiên để che texture của `polish()`), `vows`, `spread`, `duo`, `archDate`.
  - **thuoc-phim-la-xanh** (a67, mở `ongkinh` – ống kính máy ảnh, nền `giay-la`, nhạc Rest Of My Life, lá rơi). Tránh ảnh #14–19 (in chữ "Minimalist").
  - **bach-hong-thanh-lich** (a68, mở `thiepmoi`, nền `nga-hoa`, nhạc Canon in D). **Mọi ảnh a68 có logo nhỏ "WEDDING PLEDGE"** (đã báo chủ dự án).
  - **mai-me-khoi-xam** (a69, mở `ovalsang`, nền `khoi-xam`, nhạc Mải Mê). Tránh ảnh #1, 7–10, 12, 15, 19, 20, 23 (logo/chữ).
  - **vuon-ngoc-ruy-bang** (a70, mở `ruybang` – hai cánh cửa ngọc thắt ruy băng, nền `cam-thach`, nhạc Bến Đỗ Hạnh Phúc – bài thứ 3 "mới thêm" trùng y hệt tệp đã có). `ngoc-vua.svg` chỉ dùng cho cánh cửa (làm nền trang thì quá tối).
  - Nhạc mới: `rest-of-my-life`, `mai-me` (thêm vào `SONGS`).
- **Màn hình LED** `/man-hinh-led` (thay mục "Tiện ích" trên header): `public/js/led.js` (`SobaLED.mount`, 6 phông chuyển động vẽ canvas: saobang, nganha, kimtuyen, luado có 囍, luatrang, hoadao; 4 tỉ lệ 16:9/4:3/9:16/3:4; slide tên đôi → ngày + âm lịch → hai gia đình → lời nhắn), `led-editor.js` (lưu localStorage `soba-led-v1`), trình chiếu `/man-hinh-led/trinh-chieu#d=<base64url>` (`led-show.js`: toàn màn hình, F/←/→/space, giữ màn hình sáng). Cấu hình nằm trong hash URL – **không gửi lên máy chủ, không dùng DB**.
- **Thiết kế album** `/thiet-ke-album` (thay mục "Cẩm nang"): `public/js/album.js` + `css/album.css`. Chạy hoàn toàn trên trình duyệt: khổ 25×35 / 30×30 / 35×25 / bài đăng 2:3, 4 màu giấy, 15 bố cục trang + 3 bố cục tràn hai trang + 3 kiểu bìa, tự dàn trang (ảnh ngang → tràn đôi), kéo đổi ảnh, chạm chọn rồi kéo để căn/zoom, lật xem 3D, xuất JPG xem trước hoặc bản in 300dpi (dùng tệp gốc). Không tải ảnh lên máy chủ.
- Route `src/routes/tools.js` (mount trong `app.js`), header/footer/sitemap đã thêm 2 link; `explore.css` thu gọn nav ở 1320–1440px và ẩn "Cách tạo thiệp" dưới 1320px để không tràn ngang.
- Đã kiểm tra trên trình duyệt (1280px + 375px): 4 mẫu, 6 phông LED + trang trình chiếu, album (dàn trang, đổi bố cục, lật, xuất 11 ảnh). Chủ dự án chốt: bản in 300dpi chỉ cho Basic+ (gói Free thấy nút 🔒 dẫn sang /nang-cap); còn lại miễn phí. Hero trang chủ dùng 3 mẫu mới (`heroFan` trong `explore/home.ejs`).
- Lần 2 (cùng ngày, chủ dự án chọn): ảnh bìa mới a67 #14, a68 #01, a69 #22, a70 #06; 4 mẫu đứng đầu `PIN_KEYS` (đầu mọi mục), thêm nhãn `Tươi sáng` (hiện ở hàng Đang thịnh hành). **Hạn chế màu đen**: trang contact sheet + lời hứa chuyển nền sáng, dải photobooth màu nhấn, bỏ lọc đen trắng; a68 đổi sang trắng – hồng phấn (hoa hồng nét hồng `/img/deco/hong-net-hong.svg`, dấu sáp hồng), a69 nhấn hồng đất. Bìa a68 phóng 1.25 lấy phần dưới để cắt logo; ảnh thẻ mẫu a68 là `/img/mau/a68/the-mau.jpg` (đã cắt logo) – `thumb` trong DEFS nay nhận cả chuỗi đường dẫn. Bìa a69 làm lại: chữ MẢI MÊ ngang phía trên + ảnh rộng. Ảnh bìa a67 có sẵn chữ "Minimalist" nhỏ (chủ dự án chọn).
- Lần 3 (09/12/2026): **Sửa lỗi mở thiệp trên điện thoại** (Mải Mê / Thước Phim, cả `phongbi`): hiệu ứng lỗ tròn `iris` trước dùng mask + biến `@property --cvo-r` → Safari iPhone / nhiều máy Android không vẽ lại mask. Nay `irisOpen()` trong `canvas-guest.js` cập nhật mask bằng JS từng khung hình (không có mask thì chỉ mờ dần). Màn `ongkinh` đổi ảnh nền sang a67 #6 (ảnh đôi – ảnh #4 cắt dọc chỉ còn chú rể), nền sáng hơn. **Album**: 7 bố cục thiết kế `DESIGN` trong `album.js` theo ảnh chủ dự án gửi (lưới 9 tên giữa, 4 ảnh tiêu đề giữa, ảnh nền + 3 khung, ảnh nền + 3 dải, 3 dải dọc, 1 lớn + tên + 3 ảnh, 3 ô vòm) – thuộc tính ô `shp/fr/fd`, chữ `tc`, `noShade`; tự dàn trang xen 1 trang thiết kế mỗi 2 tờ; xuất JPG vẽ theo thứ tự ô (ảnh nền trước). **Màn LED**: ảnh cô dâu chú rể (≤12, lưu IndexedDB `soba-led`, không lên máy chủ) với 5 khung tự chạy `ken/trio/strip/grid/col` (`PHOTO_LAYOUTS`, cấu hình `ph/sp/pl`), ảnh mẫu a70 (`sp`, sân khấu minh hoạ luôn dùng); nút tải file trình chiếu `.html` kèm ảnh (nhúng led.css + led.js, chạy không cần mạng) để chiếu ở máy khác. Cột đứng `only: 1` nay tìm khung theo `data-k`.
- Lần 4 (09/12/2026, học phong cách các mẫu album Canva – không sao chép mẫu): album có 8 màu giấy `THEMES` (thêm be kem, hồng phấn, xanh xô thơm, xanh rêu, đỏ rượu; bỏ nền đen) với màu nhấn `acc` + thẻ tên `card`; trang trí trang `S.orn` (viền mảnh / viền đôi / hoa góc `hong-net-hong.svg` tô màu nhấn – vẽ dưới ảnh); hệ chữ chung `STY` + `textRows` cho bản xem và bản xuất (dòng nhỏ in hoa giãn chữ `k`, tên xếp hai dòng quanh `&` khi `tc.stack`, ngày giãn chữ); vùng chữ phụ `tb2` (`q` câu trích / `motto` ngày + khẩu hiệu / `big` tiêu đề lớn); bố cục mới `d-card`, `d-edit`, `d-frame`, `w-oval` (ô bầu dục giữa tờ mở), `w-card`, bìa `cover-card` (mặc định). Thứ tự tự dàn: `AUTO_D`. Lớp thẻ là `alb-card` (không dùng `card` – trùng CSS chung).

### 2.5. Nhạc nền
- **Thư viện 18 bài** trong `public/music/` (~74MB; 5 bài thêm 18/11/2026: Bến Đỗ Hạnh Phúc, Love Like a Dream, Thế Giới Của Anh, Thành Thân, Canon In Love), khai báo `SONGS` trong `src/services/canvas.js`, lưu `music.url = '/music/<tệp>'`. Chủ dự án xác nhận **đã có giấy phép** (17/11/2026). Mỗi mẫu ảnh gắn 1 bài (`song:` trong `DEFS`, lặp lại giữa các mẫu). Editor có nhóm “Nhạc cưới” (chọn + nghe thử), mọi gói đều dùng được.
- **04/12/2026** thêm 5 bài (chủ dự án xác nhận có bản quyền): One Day – Marry Me (`one-day-wedding`), Your Name × Suzume (`your-name-wedding`, chưa gắn mẫu nào), Ordinary (`ordinary-wedding`), Call of Silence (`call-of-silence`), Sweet Dream (`sweet-dream`) → 26 bài.
- 7 giai điệu gốc phát bằng Web Audio (`public/js/soba-music.js`, `builtin:<key>`) vẫn giữ.
- Nhạc tự tải lên: gói Basic+.

### 2.6. Tài khoản, bảng điều khiển, thanh toán, quản trị
- Đăng ký/đăng nhập email, quên/đặt lại mật khẩu (SMTP; chưa cấu hình thì in link ra log), Google & Facebook (tự ẩn nút nếu thiếu key).
- `/tai-khoan`: danh sách thiệp, thống kê, nhân bản/xoá. `/thiep/tao`: chọn mẫu (khoá theo gói), mục “Thiết kế tự do”.
- `/thiep/:id/khach-moi`: tạo link tên riêng hàng loạt, tab **Phản hồi** (RSVP, tổng số người, xuất CSV UTF‑8 BOM chống CSV injection), tab **Lời chúc** (ẩn/hiện; lời chúc riêng tư hiện “Đang ẩn khỏi thiệp”), tab **Chữ ký** (xem/xoá chữ ký lưu bút).
- Thanh toán `/nang-cap?goi=basic|premium`: VietQR + tự kiểm tra; webhook `POST /api/webhooks/sepay` (API key, chống xử lý trùng, kiểm tra số tiền).
- Quản trị `/quan-tri`: doanh thu, người dùng (đổi gói/quyền), đơn hàng, thiệp (nổi bật), liên hệ. **Tài khoản admin không giới hạn số thiệp**.
- Giá: Free 0đ · **Basic 129.000đ** · **Premium 249.000đ** / 12 tháng (giá gạch 299k/599k).

### 2.7. Bảo mật
bcrypt, CSRF token, Helmet + CSP (script chỉ `'self'`), rate limit, honeypot, kiểm tra loại/kích thước upload, escape nội dung người dùng, chữ ký chỉ nhận PNG data URL ≤80KB, tối đa 500 chữ ký/thiệp.

---

## 3. Chức năng đang phát triển / công việc còn dang dở

### Phiên 21/11/2026 – đã làm xong
- **Thanh toán tự động SePay chạy thật:** QR checkout ra MB 0326409003 – VU HUY HOANG (VietQR động: số tiền + mã đơn); webhook #74706 kích hoạt gói thành công (đơn thử SOBAF9CRBR). Chi tiết ở mục SePay bên dưới.
- **Sự cố mất ảnh khách & cách chống** (chi tiết mục 4): ảnh lưu ở `UPLOAD_DIR` tuyệt đối ngoài thư mục deploy + bản sao trong DB (`upload_blobs`) + tự phục hồi + chặn nhận ảnh khi cấu hình sai + sao lưu/nhập ảnh ở `/quan-tri`. Đã lấy lại đủ 27/27 ảnh thiệp `/t/huy-hoang-lan-nhi-eqqk` (link giữ nguyên).
- **Ảnh mất không tính vào hạn mức** ảnh của gói (`usage()` chỉ đếm tệp còn trên đĩa/DB).
- **Xoá thiệp** không còn xoá ảnh mà thiệp nhân bản đang dùng.
- **Lỗi bìa thiệp trống:** ảnh lưu bằng `https://www.thiepcuoisoba.com/...` bị chặn (CORP) khi xem ở tên miền không www → `canvas.js` `url()` đổi địa chỉ của chính SOBA về đường dẫn tương đối. Bìa thiệp eqqk (id 6, chủ: thiepcuoisoba@gmail.com) = `public/img/khach/huy-hoang-lan-nhi-eqqk/bia-dsc04186.jpg` (ảnh DSC04186 trong `D:\Claude_1\ANH_CHON`, cắt dọc 1320×2000).

### Việc đang chờ chủ dự án trả lời (làm tiếp ngày mai)
- [ ] **Rà soát chân trang + trang chính sách** để đủ điều kiện **thông báo website TMĐT** (Luật TMĐT 122/2025/QH15 + NĐ 248/2026, hiệu lực 01/07/2026; nộp online.gov.vn hoặc Cổng DVC – cần xác minh). Cần chủ dự án trả lời 2 câu: (1) **chính sách hoàn tiền** gói Basic/Premium (đề xuất: hoàn 100% trong 7 ngày nếu chưa xuất bản thiệp); (2) **đã có đăng ký hộ kinh doanh/MST chưa**. Kế hoạch: thêm biến `BUSINESS_*` (tên, MST, địa chỉ, người chịu trách nhiệm, link logo "Đã thông báo") hiện ở chân trang khi có giá trị; viết lại `views/pages/legal.ejs` (hiện là **bản mẫu**) thành các trang: điều khoản, thanh toán, cung cấp dịch vụ, hoàn tiền, khiếu nại, bảo mật/dữ liệu cá nhân.

### Danh sách cũ
- [x] **Đã push GitHub** (19/11/2026): https://github.com/thiepcuoisoba-sketch/thiepcuoi_soba – nhánh `master`, remote `origin`. Sau khi sửa: `git push`.
- [x] Đã deploy Hostinger + MySQL (19/11/2026); migration 001–004 đã chạy trên MySQL thật.
- [ ] Chưa duyệt kỹ 4 mẫu mới a47–a50 và 8 bìa làm mới trên điện thoại thật (đã xem màn mở thiệp + bìa trên khổ máy tính).
- [ ] Thẻ chọn mẫu trong `/thiep/tao` (dashboard) vẫn dùng ảnh tĩnh, chưa dùng bìa vẽ trực tiếp như trang chủ.
- [ ] Chưa duyệt **từng trang** của mọi mẫu ảnh trên điện thoại. Đã xem kỹ: Hanok Tinh Khôi, Hoa Trắng Tinh Khôi, Phim Đen Trắng, Hỷ Sự Vui Nhộn, Bướm Hồng Studio, Ngân Hà Sao Rơi. 8 mẫu mới (18/11) đã xem tổng quan trên khổ máy tính, chưa xem kỹ từng trang trên điện thoại thật. Còn lại cần xem: 6 mẫu kính mờ (a33, a34, a36–a39) và các trang “Hai gia đình” / “Phong bì ảnh” của a1–a31.
- [ ] Tên bố mẹ, địa chỉ lễ tư gia, tên nhà hàng, timeline trong mẫu là **chữ mẫu** – chủ thiệp sửa bằng nhấp đúp; chưa có ô nhập riêng ở bảng Thông tin.
- [ ] Thiệp dạng **form** (30 mẫu cũ): chưa có thanh tiện ích nổi, ký tên, dresscode, thư viện nhạc; màn mở thiệp form vẫn hiện với gói Free.
- [ ] Google/Facebook login, SMTP **chưa cấu hình/test với key thật** (SePay đã chạy thật).
- [x] **SePay – xong 21/11/2026:**
  - Chủ dự án đã liên kết tài khoản **MB 0326409003 – VU HUY HOANG** với SePay (đã xác nhận là MB).
  - `.env` trên máy đã đổi: `BANK_ID=MB`, `BANK_ACCOUNT_NO=0326409003`, `BANK_ACCOUNT_NAME=VU HUY HOANG`.
  - **Xong 21/11/2026:** Hostinger đã đổi `BANK_ID=MB`, `BANK_ACCOUNT_NO=0326409003`, `BANK_ACCOUNT_NAME=VU HUY HOANG`, `APP_URL` đúng, đã thêm `SEPAY_WEBHOOK_KEY` (cùng giá trị dòng 36 `.env` máy) → đã redeploy; `/nang-cap?goi=basic` trên web thật ra QR MB 0326409003, số tiền 129.000đ, nội dung `SOBAxxxxxx`. QR là VietQR động theo từng đơn – **không** thay bằng ảnh QR tĩnh (mất số tiền/mã đơn → SePay không tự kích hoạt).
  - **Webhook SePay chạy thật (21/11/2026 17:03):** webhook #74706 `thiepcuoisoba` (API Key) đã lưu; chuyển thử thật 129.000đ đơn `SOBAF9CRBR` → HTTP 200 "Đã kích hoạt gói", tài khoản lên Basic. Lỗi 401 trước đó do `SEPAY_WEBHOOK_KEY` bị xoá khỏi hPanel – khoá phải giống hệt API Key trong SePay. Lưu ý hPanel: sửa biến chỉ có hiệu lực sau **Áp dụng thay đổi** (tự redeploy); tải lại trang thì mất thay đổi chưa áp dụng.
  - Cấu hình webhook: URL `https://thiepcuoisoba.com/api/webhooks/sepay`, Tiền vào, JSON, chứng thực **API Key** = đúng `SEPAY_WEBHOOK_KEY`. Kiểm tra ở my.sepay.vn → Webhooks → Lịch sử gửi (phát lại được).
  - Claude không đăng nhập hộ và không tự nhập số tài khoản/khoá bí mật trên trang thật: chủ dự án tự đăng nhập (khung trình duyệt app Claude, Ctrl+Shift+B) và tự dán khoá; Claude sửa các biến khác và bấm áp dụng.
- [ ] Chưa có ảnh **og:image** cho website; logo/liên hệ/mạng xã hội là tạm (`.env` `CONTACT_*`, `partials/logo.ejs`); điều khoản & chính sách là **bản mẫu** cần rà soát pháp lý; `TESTIMONIALS` rỗng (chỉ thêm cảm nhận thật).
- [ ] Trình thiết kế: chưa chọn nhiều phần tử cùng lúc, chưa có kho sticker/hoạ tiết.
- [ ] Chưa có test tự động.

---

## 4. Lỗi / hạn chế đang tồn tại

- Nhiều ảnh mẫu còn **chữ ký studio** in trong ảnh: WONKYU (a6–a8, a18–a21, a27, a29), deFarang (a23–a25), THE CLASSY (a31), VC STUDIO (a16 ảnh 1), WEDDING PLEDGE / FIA / LAENDY / MELEVO / VIVIENDA / BRIDE / KOREA WEDDING PLEDGE (a32–a39).
- Repo nặng: `public/img/mau` ~67MB (543 ảnh), `public/music` ~56MB, thư mục `.git` ~120MB. Ổn với GitHub/Hostinger nhưng tránh thêm tệp lớn bừa bãi.
- Ảnh khách tải lên **không được nén phía server** (chỉ trình thiết kế canvas nén ở trình duyệt), giới hạn 12MB/tệp.
- `public/css/app.css` còn CSS cũ không dùng (`.site-header`, `.nav`, `.mobile-nav`, `.site-footer`, `.fab-contact`); `partials/tpl-card.ejs` (thẻ mẫu cũ) vẫn dùng ở `/gioi-thieu`, `/mau-thiep/:key`.
- Head nạp nhiều họ font Google để thumbnail đúng → hơi nặng.
- Mẫu đã lưu & số “thả tim” chỉ lưu localStorage, không đồng bộ server.
- Thời hạn lưu thiệp tính theo **gói hiện tại** của chủ thiệp.
- Hiệu ứng (mở thiệp, xuất hiện) chỉ chạy khi tab đang hiển thị – trong khung xem trước bị ẩn của Claude, thẻ mở thiệp có thể đứng ở trạng thái mờ (không phải lỗi thiệp).
- **Ảnh tải lên (đã sửa 21/11/2026):** trước đây `UPLOAD_DIR=./uploads` → mỗi lần deploy lại mất sạch ảnh khách (thiệp `/t/huy-hoang-lan-nhi-eqqk` mất 27/27 ảnh, `/t/minh-anh-thu-ha-53ka` mất 1 ảnh). Hostinger dựng mỗi lần deploy trong `.../hbuilds/versions/<mã>/` nên `../soba-uploads` cũng không an toàn. Hiện đặt `UPLOAD_DIR=/home/u671684285/domains/thiepcuoisoba.com/soba-uploads`; `/quan-tri` có ô "Lưu trữ ảnh tải lên" (ghi được?, giữ qua deploy ✓, danh sách thiệp thiếu ảnh) – đã kiểm chứng ✓ qua nhiều lần redeploy. **Không** dùng "Khôi phục cả trang" của Hostinger (mất thay đổi mới).
  - **Lớp 2 – bản sao trong DB (21/11/2026, migration `004_upload_blobs`):** mỗi ảnh/nhạc tải lên được chép vào bảng `upload_blobs`; `/uploads/...` mất trên đĩa thì tự lấy lại từ DB (`services/storage.js` → `selfHeal`). Lúc khởi động và nút **"Khôi phục ảnh bị mất ngay"** ở `/quan-tri` chạy `maintain()`: cứu ảnh thiệp đang dùng từ DB hoặc từ thư mục deploy cũ `hbuilds/versions/*/…/uploads`, và sao lưu vào DB mọi ảnh trên đĩa. Xoá thiệp chỉ xoá tệp khi không thiệp nào khác (thiệp nhân bản) còn dùng.
  - **Đã lấy lại 27/27 ảnh thiệp eqqk (21/11/2026 22:30):** "Khôi phục tệp" của Hostinger thất bại với đường dẫn trong hbuilds, nên đã tải bản sao lưu 20/11 (tar.gz 1,5 GB) về máy, lấy riêng `hbuilds/versions/01a1f3bf…/nodejs/uploads/202611` (47 ảnh), đóng thành `D:/Claude_1/soba-anh-khoi-phuc.tar` và nhập qua **/quan-tri → Nhập lại ảnh từ bản sao lưu** (`POST /quan-tri/nhap-anh`, giữ nguyên tên tệp → thiệp hiện lại ở link cũ, đồng thời lưu vào DB). Cách này dùng lại được cho mọi lần mất ảnh sau.
  - Chống tái diễn: production **từ chối nhận ảnh** (lỗi 409, báo khách) nếu `UPLOAD_DIR` nằm trong thư mục deploy – không bao giờ nhận ảnh rồi để mất; `/quan-tri` hiện cảnh báo đỏ khi đang chặn. Nút **"Tải bản sao lưu toàn bộ ảnh (.tar)"** (`GET /quan-tri/sao-luu-anh`) để chủ dự án sao lưu định kỳ ra ngoài máy chủ.

---

## 5. Quyết định kỹ thuật đã thống nhất

| Chủ đề | Quyết định |
|---|---|
| Phạm vi | Nền tảng đầy đủ như ZenLove (tài khoản, editor, gói trả phí) |
| Editor | Hai editor song song theo `cards.kind`: `form` (30 mẫu vẽ) và `canvas` (kéo thả tự do, máy tính + điện thoại) |
| Thiệp canvas | JSON trong `cards.data`, rộng 420px; server lọc bằng `sanitizeDoc` (whitelist – trường mới phải khai báo); editor và trang khách dùng chung `cv-render.js` |
| Mẫu ảnh | Khai báo trong `DEFS` (`canvas-starters.js`); ảnh đầu tiên phải **có đủ cô dâu & chú rể**; mẫu trả phí đặt `opener`; `noAuto` cho mẫu tự có hai họ |
| Bản quyền | Không sao chép thiết kế/ảnh/thiệp của site khác – chỉ tham khảo bố cục, luồng, tiện ích. Ngoại lệ: ảnh `D:\Claude_1\anh_thiep_mau\a1–a39` và nhạc `D:\Claude_1\nhac_cuoi` – chủ dự án xác nhận có quyền |
| Nhạc | Thư viện `public/music` (`SONGS`) + giai điệu tự soạn Web Audio |
| Hosting | Hostinger Business/Cloud Node.js Web App + MySQL |
| DB | Lớp `src/db.js` tự viết, SQL tương thích MySQL & SQLite; migration tự chạy khi khởi động – **thêm migration mới vào cuối, không sửa cái cũ** (đang có 001–004; 004 = `upload_blobs` bản sao ảnh) |
| Ảnh khách | `UPLOAD_DIR` tuyệt đối ngoài thư mục deploy (production: `/home/u671684285/domains/thiepcuoisoba.com/soba-uploads`) + bản sao DB; logic ở `src/services/storage.js` |
| Thanh toán | VietQR + webhook SePay (không dùng VNPay/MoMo) |
| Đăng nhập | Email + mật khẩu, Google, Facebook (Passport); session lưu bảng `sessions` |
| Trang thiệp khách | Không tạo session (mount trước middleware session) |
| Giá gói | Free 0đ · Basic 129.000đ · Premium 249.000đ / 12 tháng |
| Phân quyền tính năng | Free: thiệp + RSVP + lời chúc + chữ ký + đếm ngược/lịch/bản đồ, có logo SOBA. Basic/Premium: thêm mở thiệp, thanh tiện ích, hộp mừng cưới QR, cánh hoa, nhạc tự tải, bỏ logo. Mẫu Premium chỉ gói Premium dùng. Admin không giới hạn số thiệp |
| QR trong demo | QR ảo tự vẽ `/img/qr-mau.svg` + STK minh hoạ – không dùng STK thật |
| Giao diện web | Hồng nhạt `#FFF1F3` + be trắng `#FFFAF7`, nút `#D6456C`; Be Vietnam Pro, Great Vibes, Cormorant Garamond; Alex Brush cho mẫu kính mờ |
| Ngôn ngữ | Toàn bộ UI, nội dung, comment code bằng tiếng Việt |

---

## 6. Bước tiếp theo đề xuất

0. **Bật đăng nhập Google (chủ dự án tự làm, 07/12/2026):** console.cloud.google.com → tạo dự án → "APIs & Services" → "OAuth consent screen" (External, tên app SOBA, email hỗ trợ, domain thiepcuoisoba.com) → "Credentials" → "Create credentials" → "OAuth client ID" → loại **Web application**; *Authorized JavaScript origins*: `https://thiepcuoisoba.com` (+ `https://www.thiepcuoisoba.com` nếu dùng, `http://localhost:3000` để thử); *Authorized redirect URIs*: `https://thiepcuoisoba.com/auth/google/callback`. Dán `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` vào biến môi trường hPanel rồi "Áp dụng thay đổi". Publish consent screen (In production) để mọi người đăng nhập được.
0b. **Danh bạ nhà cung cấp đang trống** khi lên production: chủ dự án nhập các nhà cung cấp đã có thoả thuận qua `/quan-tri/nha-cung-cap` (form hoặc CSV, ảnh do chính nhà cung cấp gửi), hoặc mời họ tự đăng ký.

1. **Ngày mai (22/11):** rà soát chân trang + trang chính sách cho thông báo website TMĐT – cần câu trả lời của chủ dự án (mục 3 "Việc đang chờ").
2. Sao lưu ảnh định kỳ: `/quan-tri` → "Tải bản sao lưu toàn bộ ảnh (.tar)" (tuần/lần, cất Google Drive). Chưa kiểm tra bản sao lưu tự động hằng ngày của Hostinger có chứa `soba-uploads` không.
3. Google/Facebook OAuth, SMTP Hostinger (`README.md` mục 5–7); xác minh email tên miền (hPanel còn nhắc).
3b. Repo GitHub nên để **riêng tư** (có ảnh cưới, thông tin chủ dự án). Mỗi lần `git push master` hoặc bấm "Áp dụng thay đổi" biến môi trường → Hostinger tự deploy lại.
4. Duyệt từng trang các mẫu còn lại trên điện thoại (mục 3); quyết định xử lý chữ ký studio trong ảnh.
5. Thêm ô nhập “Hai gia đình / lễ tư gia / nhà hàng / timeline” vào bảng Thông tin của trình thiết kế (hiện phải nhấp đúp sửa chữ).
6. Cân nhắc đưa thanh tiện ích, ký tên, thư viện nhạc sang thiệp dạng form.
7. Logo thật, og:image, thông tin liên hệ, điều khoản chính thức; chốt giá gạch.
8. Tối ưu: nén ảnh upload phía server, giảm font tải ở head, dọn CSS cũ.

---

## 7. Cài đặt & chạy trên máy mới

Yêu cầu: **Node.js 22.5+** (để dùng SQLite tích hợp khi dev; production MySQL chạy được từ Node 20), Git. Máy cũ dùng Node v26.13.1 trên Windows.

```bash
git clone <repo> soba        # hoặc chép nguyên thư mục soba
cd soba
npm install
cp .env.example .env         # rồi sửa: NODE_ENV=development, APP_URL=http://localhost:3000, DB_CLIENT=sqlite, SESSION_SECRET, ADMIN_EMAIL
npm run dev                  # http://localhost:3000 – migration tự chạy, bảng tự tạo
```

- Nếu chép theo `data/soba.sqlite*` và `uploads/` từ máy cũ → giữ nguyên dữ liệu thử (thiệp, khách, chữ ký). Không có thì DB mới tự tạo trống.
- **Preview server cho Claude**: tạo `<thư mục cha của soba>/.claude/launch.json`:
  `{"version":"0.0.1","configurations":[{"name":"soba","runtimeExecutable":"node","runtimeArgs":["soba/server.js"],"port":3000}]}`
- Đổi CSS/JS hoặc file trong `src/` xong phải **khởi động lại server** (cache-busting theo `assetVersion`; preview server của Claude chạy `node` không `--watch`).
- Thử nhanh: `/`, `/mau-thiep?dm=truyen-thong`, `/demo-thiet-ke/ngan-ha-sao-roi` (mở thiệp sao rơi), `/demo-thiet-ke/buom-hong-studio` (rèm & bướm), `/demo-thiet-ke/hanok-tinh-khoi`, `/demo-thiet-ke/dong-hoa-mua-ha` (mẫu Free), `/bang-gia`.
- Kiểm tra cú pháp: `for f in server.js src/*.js src/routes/*.js src/services/*.js scripts/*.js public/js/*.js; do node --check "$f"; done`
- Tài khoản thử dev: `tester@soba.local` (Premium đến 2036 + admin), mật khẩu trong `data/dev-test-account.txt` (không vào git). Tài khoản có email trùng `ADMIN_EMAIL` tự thành admin khi đăng ký; hoặc `npm run make-admin -- email@domain.com`.
- Giả lập thanh toán khi dev: `POST /api/webhooks/sepay` với header `Authorization: Apikey <SEPAY_WEBHOOK_KEY>` và nội dung chứa mã đơn `SOBAxxxxxx`.
- **Thêm bộ ảnh mẫu mới** (aN): cài `sharp` ngoài dự án (`mkdir ../tools && cd ../tools && npm init -y && npm i sharp`), rồi `NODE_PATH=../tools/node_modules node scripts/nen-anh-mau.js ../anh_thiep_mau <từ> [đến]` → `public/img/mau/aN/NN.jpg` + ảnh tổng hợp đánh số `data/anh-tong-hop/aN.jpg` để chọn ảnh.
- Git trên máy cũ đặt tên/email riêng cho repo (`git config user.name/user.email`) và `core.autocrlf=false` – máy mới cần đặt lại.

---

## 8. File cần sao lưu khi chuyển máy

| File / thư mục | Trong git? | Ghi chú |
|---|---|---|
| `soba/` (trừ `node_modules/`) | **Có** | Toàn bộ mã nguồn, ảnh mẫu, nhạc. Đã có trên GitHub (`git clone https://github.com/thiepcuoisoba-sketch/thiepcuoi_soba.git`) – chỉ cần chép thêm `.env` và DB |
| `soba/.git/` | – | Lịch sử commit (~120MB) – chép cùng thư mục `soba` nếu chưa push |
| `soba/.env` | **Không** | Cấu hình & bí mật – chép thủ công qua kênh an toàn |
| `soba/data/soba.sqlite`, `-shm`, `-wal` | Không | DB thử nghiệm (tài khoản, thiệp, chữ ký) – tuỳ chọn. Tắt server trước khi chép để file `-wal` gộp vào |
| `soba/uploads/` | Không | Ảnh đã tải lên khi thử (tuỳ chọn) |
| `D:\Claude_1\soba-anh-khoi-phuc.tar` | Không | 47 ảnh khách lấy lại từ bản sao lưu 20/11 – giữ làm dự phòng |
| `D:\Claude_1\ANH_CHON\` | Không | 135 ảnh gốc cưới của chủ dự án (nguồn ảnh bìa DSC04186) |
| `D:\Claude_1\tools\` | Không | `sharp` cài tạm để nén/cắt ảnh |
| `soba/data/dev-test-account.txt` | Không | Tài khoản thử localhost (tuỳ chọn) |
| `D:\Claude_1\.claude\launch.json` | Không (ngoài repo) | Cấu hình preview server của Claude (có thể tạo lại theo mục 7) |
| `D:\Claude_1\anh_thiep_mau\a1…a39` | Không (ngoài repo, ~320MB) | Ảnh gốc độ phân giải cao – cần khi nén lại/chọn ảnh khác. `a10` có tệp tên chứa ký tự đặc biệt → nên **nén zip** cả thư mục rồi chép để không sót tệp |
| `D:\Claude_1\nhac_cuoi\` | Không (ngoài repo, ~56MB) | Nhạc gốc – bản dùng thật đã chép vào `public/music` |
| `D:\Claude_1\thiep_cuoi_91_premium\` | Không | Mẫu thiệp HTML tham khảo của SOBA |
| `D:\Claude_1\tools\` | Không | Chỉ chứa `sharp` cài tạm – không cần sao lưu, cài lại được |
| `C:\Users\<tên>\.claude\projects\D--Claude-1\memory\` | Không | Bộ nhớ Claude của dự án (tuỳ chọn) |
| `soba/data/anh-tong-hop/` | Không | Ảnh tổng hợp đánh số – tạo lại được bằng script |
