# GD3-25 — Trang chủ: ô SHEET luôn hiện trên điện thoại + header kiểu kính mờ (nhóm N24, N25)

> **Trạng thái:** ĐẠT (gộp 2026-11-28, người vận hành duyệt) · **Nhánh:** `gd3/25-trang-chu-sheet-hien-tren-dien-thoai` từ `main` (sau khi GD3-23 đã gộp, một thư mục làm việc) · **Ngày giao:** 2026-11-24 · **Cỡ:** Nhỏ (~4 file) · **Bổ sung 2026-11-28:** header kính mờ (ADR-042); làm **sau** GD3-26 · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt** trước khi gộp. Không có migration.

## 1. Mục tiêu

Sổ #37 / W-36: ở điện thoại 360 × 800 (và 320 × 568, 360 × 640, 375 × 667) ô "SHEET 01 / 01" của khung bản vẽ **không hiện**, trái quyết định giữ ô SHEET (ADR-040). Nguyên nhân: `.hero__cell--sheet` chỉ hiện khi `@media (min-height: 821px)` cho **mọi độ rộng**; quy tắc chỉ cần ở hero hai cột ≥ 651 px.

**Mục tiêu 2 (ADR-042, Sổ #39, W-38):** header ≤ 900 px hiện nền đặc nên ngay khi chưa cuộn đã là **khối trắng cắt ngang lưới**. Đổi thành kiểu kính mờ.

**Bổ sung 2026-11-28 (ADR-044, Sổ #41): ô SHEET hiện ở mọi cỡ màn hình**, kể cả máy tính thấp (1440 × 731). Thay câu "≥ 651 px giữ nguyên quy tắc chiều cao" ở mục 3 dưới đây: **bỏ hẳn quy tắc ẩn theo chiều cao** (`@media (min-height: 821px)` không còn quyết định hiện ô); ở hero hai cột, `--hero-titleblock` tính cả hàng SHEET (14rem) cho mọi chiều cao để ảnh co lại, hero vẫn trọn màn hình đầu (`first-screen`, `peek` ≥ 24 px ở 1440 × 731, 1920 × 940, 2560 × 1300 và preview). Phép `sheet-cell` nay đòi hiện ở **mọi** cỡ.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1 (đã sửa: "chỉ ở hero hai cột ≥ 651 px mới bỏ ô SHEET khi thấp hơn 821 px; ở ≤ 650 px luôn hiện"), ADR-034, ADR-040; [UI-16, UI-17](../92-ui-rules.md).
- **Công cụ đo:** `node tools/home-viewport-check.mjs` có phép mới `sheet-cell` (≤ 650 px: ô hiện, mọi chiều cao) và ma trận điện thoại thêm **360 × 800**. **Mốc trước khi làm: 4 FAIL** (320 × 568, 360 × 640, 360 × 800, 375 × 667). Thêm hai phép cho header (ADR-042): `header-top-clear` (chưa cuộn: alpha nền 0, không bóng) và `header-frosted` (đã cuộn: alpha 0,8 – 0,95, có `backdrop-filter: blur`, có bóng), ở mọi cỡ ≤ 900. **Mốc hiện tại tổng 31 FAIL** (`header-top-clear` 12, `header-frosted` 12, `sheet-cell` 7: gồm desktop 1440 × 731, preview 1280 × 800 và 900 × 800 theo ADR-044). Mục tiêu: **All PASS**; `header-sticky`, `anchor-clear`, `first-screen`, `peek`, `titleblock-fit`, `photo-fit` và các phép khác không xấu đi.
- Code: `src/styles/home.css` (`.hero__cell--sheet { display: none }` ~dòng 272; `@media (min-height: 821px)` ~dòng 670 hiện ô và đặt `--hero-titleblock`; `@media (min-width: 651px)` ~dòng 701 dùng `--hero-titleblock` để co ảnh theo `svh`).

## 3. Phạm vi

**Làm:**

1. Ở **≤ 650 px** ô `.hero__cell--sheet` luôn `display: block`, bất kể chiều cao. Ở **≥ 651 px** giữ nguyên quy tắc chiều cao 821 px (ví dụ đặt hai điều kiện: `display: none` mặc định ở ≥ 651, hiện ở `min-height: 821px`; hoặc đưa khối chiều cao vào `@media (min-width: 651px) and (min-height: 821px)` và để ô hiện mặc định ở ≤ 650). Giữ `--hero-titleblock: 14rem` chỉ ở tổ hợp hai cột cao.
2. Khung bản vẽ ôm sát nội dung (`titleblock-fit` vẫn PASS: không dải trống dưới bảng tên) khi có ô SHEET ở điện thoại; ô SHEET nằm dưới hàng cuối, trải hết bề ngang (`grid-column: 1 / -1` có sẵn); nhãn "Sheet" in hoa, VI cũng "SHEET" (GD3-22).
3. **Test CSS dương** (E-002) trong `homeHero.test.ts`: ô hiện ở khối ≤ 650 px (hoặc không bị ẩn bởi điều kiện chiều cao ở ≤ 650), quy tắc chiều cao 821 chỉ trong tổ hợp ≥ 651; không `!important`.
4. **Kiểm kê điều khiển (UI-17 điều 2) và checklist từng mục (ui-guidelines §9, docs/92 §2):** mục 5 có ảnh khung bản vẽ ở 320 × 568, 360 × 640, 360 × 800, 375 × 667 (EN) và 360 × 800 (VI), số đo chiều cao hero / hàng cuối, và xác nhận ≥ 651 px không đổi (đo 651 × 700 thấp hơn 821 vẫn không hiện ô, 1440 × 900 hiện).

5. **Header kính mờ (≤ 900 px):** chưa cuộn: `background: transparent`, không bóng. Đã cuộn (class do một trình nghe `scroll` `passive` hoặc `IntersectionObserver` đặt, trong mã trang chủ; không thư viện): nền `color-mix(in srgb, var(--color-surface) 88%, transparent)` (giữa 80 – 95 %), `backdrop-filter: blur(...)` kèm `-webkit-backdrop-filter`, bóng rất nhẹ (token màu); `@supports not (backdrop-filter: blur(1px))` → nền ≥ 95 %. Chuyển trạng thái ≤ 180 ms, tắt khi `prefers-reduced-motion`. Giữ `position: sticky`, không đường kẻ, `scroll-margin` như cũ. Preview Website trong Admin (iframe không tự cuộn) giữ header trong suốt, không lỗi. Chữ menu và nút ngôn ngữ đạt 4,5 : 1 trên nền mờ (đo trên ảnh khi cuộn qua nội dung tối: nút xanh, ảnh).
6. **Test** cho trạng thái class và CSS (dương, E-002), không `!important`.

**Không làm:** máy tính; nội dung ô; migration; dependency mới.

## 3b. Các bước

1. Sửa CSS; `sheet-cell` PASS.
2. `home-viewport-check` All PASS; ảnh; test CSS; `verify:admin` một lần; điền mục 5.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS** (mốc 4 FAIL → 0).
- [ ] 360 × 800 (EN và VI): thấy ô "SHEET 01 / 01" dưới bảng tên, khung ôm sát.
- [ ] ≥ 651 px không đổi (651 × 700 ẩn, 1440 × 900 hiện).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 – 2
- Người code · đã dùng trước / sau: Claude — cửa sổ code · chưa ghi token
- Nhánh, commit cuối: gd3/25-trang-chu-sheet-hien-tren-dien-thoai (commit feat(GD3-25))
- File đã đổi (ghi rõ file dùng chung): `src/styles/home.css` (trang chủ công khai và preview Website trong Admin), `src/main.ts`, mới `src/site/stickyHeader.ts`, `src/site/homeHero.test.ts`. Không đổi `tokens.css`, shell, trang khác, Admin.
- `verify:admin`: đạt, 48 file / 392 test; Admin JS 92,8 / 115,0 kB, CSS 27,0 / 28,0 kB.
- `tools/home-viewport-check.mjs`: mốc **31 FAIL** (237 PASS; đúng như đề bài: `header-top-clear` 12, `header-frosted` 12, `sheet-cell` 7) → **268 PASS, 0 FAIL**.
- **Đã làm:** ô SHEET hiện ở mọi cỡ (bỏ `display: none` và khối `@media (min-height: 821px)`); hai cột đặt `--hero-titleblock: 14rem` cho mọi chiều cao. Header ≤ 900: trong suốt, không bóng khi chưa cuộn; class `is-scrolled` (một trình nghe `scroll` `passive`) cho nền `--color-surface` 88 %, blur 10 px, bóng từ `--color-dark` 10 %; `@supports not` → 96 %; chuyển 0,18 s (global.css đã tắt khi `prefers-reduced-motion`).
- **Bảng kiểm kê / số đo:**

  | Cỡ | Ảnh (px) trước → sau | Khung cao | Ô SHEET | Đỉnh section kế |
  |---|---|---|---|---|
  | 320×568 · 360×640 · 360×800 · 375×667 (EN) | 284 · 324 · 324 · 339 (rộng khung hết cột) | 509 · 530 · 530 · 545 | 54 px | (điện thoại) |
  | 360×800 VI | 324 | 549 | 54 px | |
  | 651×700 | 201 → 172 | 445 → 525 | hiện | 572 (không đổi) |
  | 1024×600 · 1280×600 | 180 → 132 | 443 → 558 | hiện | 484 (không đổi) |
  | 1366×650 | 230 → 182 | 437 → 499 | hiện | 534 (không đổi) |
  | 1440×731 | 311 → 263 | 463 → 506 | hiện | 615 (không đổi) |
  | 1440×900 | 405 → 405 | 611 → 611 | hiện (như cũ) | 784 (không đổi) |

  Tương phản chữ header trên nền mờ (ẩn chữ, cuộn từng 40 px hết trang, lấy điểm ảnh tối nhất dưới mỗi mục; 360 EN, 768 EN, 390 VI): thấp nhất **8,20 : 1** (nút ngôn ngữ), mục menu ≥ 11,6 : 1. Đổi ngôn ngữ khi đang cuộn: header giữ trạng thái mờ. Preview Website trong Admin (1440): header trong suốt, ô SHEET hiện, 0 lỗi trang.
- **Checklist giao diện từng mục:**

  `ui-guidelines` §9: 1 đạt. 2 EN và `?lang=vi` đo ở điện thoại và qua công cụ ở desktop / ~900 / ≤ 650 (EN); **VI ở desktop và chỉ dùng bàn phím: chưa kiểm** (không thêm điều khiển nào; header mờ không đổi thứ tự focus). 3 `no-hscroll` PASS từ 320 px (không đo riêng 360 VI ngoài `nav-fit`); alt ảnh và tham số ngôn ngữ không đổi. 4, 5, 7 – 10 không áp dụng (tài liệu / Portfolio); theme: màu header lấy từ token. 6 preview Admin đồng bộ (đo ở trên); zoom Fit không bấm thử.

  `docs/92` §2: 1 như trên. 2 UI-16, UI-17: không thêm điều khiển, kiểm kê là bảng số trên. 3 hai trạng thái header (đầu trang / đã cuộn) và EN / VI đã đo. 4 dữ liệu thật đang đăng; **không** thử tên / địa điểm giả dài hơn. 5 có số đo. 6 file dùng chung: `home.css`. 7 lỗi màn ngang thấp (mục Câu hỏi) do người code tìm thấy.
  Ảnh đã xem: khung bản vẽ 320×568, 360×800 EN và VI; 1440×731; header đầu trang, đè lên nút, đè lên ảnh ở 360. Ảnh 360×640 và 375×667 đã chụp nhưng **chưa mở xem** (chỉ có số đo và `titleblock-fit`).
- Chỗ làm khác đề bài và lý do: theo **bổ sung ADR-044** (thay mục 3.1, 3.3 và tiêu chí "651×700 ẩn"): 651×700 nay **hiện** ô. Bỏ hẳn biến dự phòng `11rem`. Test cũ ADR-040 bỏ phép "header nền đặc" (ADR-042 thay). Trình nghe cuộn tách ra `stickyHeader.ts` để test được; class cũng được đặt ở máy tính nhưng không có CSS nào dùng.
- Câu hỏi: **Màn ngang rất thấp đã hỏng sẵn.** Ví dụ điện thoại xoay ngang 844×390: trên `main` khung bản vẽ chỉ rộng 4 px, cao 1136 px (900×500: 24 px; 932×430: 14 px); nhánh này vẫn hỏng như vậy (ảnh 0 px, khung cao 1263 px vì thêm ô SHEET; 900×500 từ 20 → 0 px). Nguyên nhân: cỡ ảnh tính theo `svh` ra số âm, ma trận đo không có cỡ nào cao dưới 731 px ở hai cột. **A (khuyến nghị):** mở đề bài nhỏ riêng đặt cỡ tối thiểu cho khung (ví dụ ≥ 12rem, hero được cao hơn màn hình ở màn thấp) và thêm 844×390 vào `home-viewport-check`; giá: ở màn thấp không còn "trọn màn hình đầu", vốn cũng không đạt được. **B:** sửa ngay trong GD3-25; nhanh hơn nhưng thêm một quyết định thiết kế vào nhánh đang chờ duyệt. Trả lời: "A" hoặc "B".

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-28, `c8f6069` (dev server cổng 5199 từ thư mục chính đang ở nhánh này).
- **Token:** dự báo ~4 % (3 – 6 %); người vận hành báo **22 % → 25 % = ~3 %**.
- **Checklist (UI-16; ui-guidelines §9, docs/92 §2), Claude chạy lại:**
  - §9 mục 1 đạt: `verify:admin` **392** test; Admin CSS 27,0 / 28,0 kB.
  - Mục 2, 3 đạt: `home-viewport-check` **All PASS, 268 dòng, 0 FAIL** (mốc 31 FAIL), gồm `sheet-cell` ở mọi cỡ, `header-top-clear`, `header-frosted`, `header-sticky`, `anchor-clear`, `first-screen`, `peek`.
  - **Đo trên trình duyệt:** 360 × 800, 390 × 844 VI, 768 × 1024: chưa cuộn header trong suốt, không blur, không bóng; đã cuộn nền trắng alpha 0,88, `blur(10px)`, có bóng; 1440 VI và 1920 không đổi header, ô SHEET hiện (ảnh 263 × 263 và 405 × 405).
  - **Bàn phím** (coder chưa thử): Tab 30 lần ở 360 × 800, không phần tử nào bị header che.
  - **Tiếng Việt máy tính** (coder chưa thử): 1440 × 731 hero đủ bốn nút, khung bản vẽ có ô SHEET, tiêu đề section kế tiếp lộ ra.
  - Ảnh đã xem: 360 chưa cuộn (lưới liền tới đỉnh), 360 đã cuộn (kính mờ), 1440 × 731 VI.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) hero hai cột thấp: ảnh nhỏ đi 48 px (1440 × 731: 311 → 263), đúng ADR-044. (2) **Lỗi có sẵn ở màn ngang rất thấp:** 844 × 390 và 900 × 500 khung bản vẽ rộng **4 px**, cao **1263 px**, ảnh 0 (tôi đo lại; coder báo `main` cũng hỏng, cao 1136 px). Điện thoại xoay ngang gặp lỗi này. Ghi W-43, đề bài riêng (phương án A, chờ người vận hành chốt).
- **Cần người vận hành chốt:** (a) **duyệt gộp**; (b) lỗi màn ngang: **A** đề bài riêng (khuyến nghị) hoặc **B** sửa trong nhánh này.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
