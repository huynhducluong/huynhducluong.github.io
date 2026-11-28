# GD3-28 — Trang chủ: khung ảnh hero không sụp ở màn ngang rất thấp (nhóm N29)

> **Trạng thái:** ĐẠT (gộp 2026-11-28, người vận hành duyệt; ngắt giữa từ làm tiếp ở GD3-29) · **Nhánh:** `gd3/28-trang-chu-man-ngang-thap` từ `main` · **Ngày giao:** 2026-11-28 · **Cỡ:** Nhỏ (~2 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

W-43 (người vận hành chốt phương án A): ở màn ngang rất thấp (điện thoại xoay ngang 844 × 390, 900 × 500) khung bản vẽ của hero **rộng 4 px, cao hơn 1200 px, mất ảnh**.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1 (hero vừa màn hình đầu; **ảnh không co dưới 12 rem**, màn quá thấp thì hero cao hơn màn hình), §2.2, ADR-034, ADR-044.
- Code: `src/styles/home.css` khối `@media (min-width: 651px)` (`.hero` có `min-height` / `max-height` theo `100svh`; `--hero-photo-size: calc(100svh - …)` thành số âm khi màn thấp).
- **Công cụ đo:** `node tools/home-viewport-check.mjs` có bộ cỡ `landscape` (844 × 390, 900 × 500, 932 × 430) và phép `hero-frame` (ảnh ≥ 160 × 160 px ở mọi cỡ; bộ landscape không đòi `first-screen` / `peek`). **Mốc trước khi làm: 9 FAIL** (ở 844 × 390, 900 × 500, 932 × 430: `no-hscroll` (bảng tên tràn), `hero-frame` (ảnh 0 px), `photo-fit`); các cỡ khác đang PASS (317 dòng).

## 3. Phạm vi

**Làm:**

1. Cỡ ảnh hero hai cột có **sàn 12 rem**: `--hero-photo-size: max(12rem, calc(…))` (hoặc tương đương); khi màn không đủ cao, bỏ `max-height` ép hero để nội dung **cao hơn màn hình và cuộn bình thường**, không đè section kế tiếp, không cột nào sụp (cột khung bản vẽ giữ bề rộng hợp lý).
2. Không đổi gì ở các cỡ hiện đạt: `first-screen`, `peek`, `titleblock-fit`, `photo-fit`, `sheet-cell` ở desktop / preview / phone vẫn PASS; ảnh ở 1440 × 731 không đổi (263 px).
3. Test CSS dương (E-002), không `!important`, không breakpoint mới.
4. Checklist `ui-guidelines` §9, `docs/92` §2; ảnh 844 × 390 và 900 × 500 trước / sau.

**Không làm:** header; menu; nội dung hero; điện thoại dọc; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS**, gồm bộ `landscape`.
- [ ] 844 × 390: thấy ảnh và bảng tên, không cột 4 px; trang cuộn bình thường, không đè nội dung.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 – 4
- Người code · đã dùng trước / sau: Claude — cửa sổ code · chưa ghi token
- Nhánh, commit cuối: gd3/28-trang-chu-man-ngang-thap (commit fix(GD3-28))
- File đã đổi: `src/styles/home.css` (dùng chung trang chủ và preview Website trong Admin; chỉ khối `min-width: 651px`), `src/site/homeHero.test.ts`.
- `verify:admin`: đạt, 48 file / 393 test; Admin JS 92,8 / 115,0 kB, CSS 27,0 / 28,0 kB.
- `tools/home-viewport-check.mjs` (mốc → sau): **9 FAIL** (317 PASS) → **326 PASS, 0 FAIL**, gồm bộ `landscape` (ảnh 188 × 188 px).
- **Đã làm:** `--hero-photo-size: max(12rem, calc(…))` và **bỏ hẳn `max-height`** của `.hero` (còn `overflow: hidden`, giữ trần chiều cao thì phần cao hơn bị cắt). Không breakpoint mới, không `!important`.
- **Số đo (trước → sau; "cắt" = phần khung cao hơn hero, bị `overflow: hidden` giấu):**

  | Cỡ | Ảnh (px) | Cắt (px) | Đỉnh tiêu đề section kế |
  |---|---|---|---|
  | 844×390 EN / VI | 0 → 188 | 1157 / 1122 → 0 | 262 → 657 / 641 |
  | 900×500 · 932×430 · 651×500 | 0 → 188 | ~1050 → 0 | 314 – 372 → 609 – 657 |
  | 1280×600 · 1024×600 | 132 → 188 | **182 → 0** | 484 → 609 |
  | 1366×650 | 182 → 188 | **73 → 0** | 534 → 609 |
  | 651×700 | 172 → 188 | **109 → 0** | 572 → 657 |
  | 1440×731 | 263 → 263 | 0 → 0 | 615 → 630 |
  | 1440×900 · 1920×940 | 405 → 405 | 0 → 0 | không đổi |

- **Sai sót của GD3-25 (người code tự tìm thấy khi đo mốc):** ở 1280×600, 1024×600, 1366×650, 651×700, khung bản vẽ trên `main` bị cắt 73 – 182 px, tức **ô SHEET (và có cỡ cả hàng STACK) không nhìn thấy**, trong khi báo cáo GD3-25 ghi "hiện". Phép `sheet-cell` chỉ hỏi `display` / chiều cao, không hỏi ô có bị cắt không, và ma trận không có các cỡ này. Nhánh này sửa. Đề nghị Claude: thêm phép "ô SHEET nằm trong hero" và cỡ 1366×650 vào `home-viewport-check`; cân nhắc ghi `docs/91`.
- **Checklist giao diện từng mục:**

  `ui-guidelines` §9: 1 đạt. 2 đo 844×390 EN và VI, còn lại EN; công cụ có desktop / ~900 / ≤ 650; **chưa kiểm chỉ bàn phím** (không thêm điều khiển). 3 `no-hscroll` PASS từ 320 px; alt, tham số ngôn ngữ không đổi. 4, 5, 7 – 10 không áp dụng (không đổi tài liệu / Portfolio / màu). 6 preview Admin: dùng cùng CSS, công cụ đo bộ cỡ preview PASS; **không mở iframe Admin** lần này.

  `docs/92` §2: 1 như trên. 2 UI-01: đo trên trang thật. 3 không có toggle mới; EN / VI ở 844×390. 4 dữ liệu thật đang đăng; không thử chuỗi dài giả. 5 bảng số trên. 6 `home.css`. 7 lỗi: cắt khung ở GD3-25 (trên) và ngắt giữa từ (Câu hỏi).
  Ảnh đã xem: 844×390 trước / sau và trọn hero; 900×500 trước / sau; 1280×600 sau.
- Chỗ làm khác đề bài và lý do: không. Hệ quả cần biết: ở 1440×731 hero cao thêm 15 px (nội dung 538 px vốn cao hơn trần 523), tiêu đề section kế vẫn lộ 101 px. Ở các cỡ cao ~600 – 700 px, section kế tiếp không còn lộ ở màn hình đầu (đúng §2.1 "hero cao hơn màn hình").
- Câu hỏi: **Bảng tên ngắt giữa từ ở khung 12 rem.** Ví dụ laptop 1280×600 hoặc 1366×650 (và 844×390): ô ROLE in "BIM / Coordinat / or - / Infrastruct / ure", ô STACK "Naviswork / s". Trên `main` cũng ngắt ở các cỡ này, nhưng trước đây phần dưới còn bị cắt. Đo bằng cách đổi sàn tạm trong `home.css`: 14 rem còn ngắt "Infrastructure"; **15 rem hết ngắt** ở 844×390 (EN, VI), 1024×600, 1280×600, 1366×650 (khung 240 × 497 px, thấp hơn 20 px so với 517 px của sàn 12 rem); riêng 651×700 vẫn ngắt vì cột chỉ rộng 205 px. **A (khuyến nghị):** nâng sàn 12 → 15 rem (sửa một số và câu trong §2.1); chữ đọc được trên laptop, hero không cao thêm; giá: khung to hơn trong cột chữ, và chưa giải quyết 651 – 680 px. **B:** giữ 12 rem như đã chốt; không phải đổi gì, nhưng laptop màn thấp tiếp tục thấy từ bị chẻ. Trả lời: "A" hoặc "B".

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-28, `6e53ab8` (dev server cổng 5199; đo thêm web thật).
- **Token:** dự báo ~3 % (2 – 4 %); người vận hành báo **8 % → 14 % = ~6 %** (cao hơn dự báo).
- **Checklist (UI-16; ui-guidelines §9, docs/92 §2):** `verify:admin` **393** test, Admin CSS 27,0 / 28,0 kB; `home-viewport-check` 408 dòng PASS, còn **8 FAIL `block-words`** (phép mới của Claude, xem dưới); mọi phép cũ PASS, gồm `hero-frame`, `no-hscroll` ở bộ `landscape` (mốc 9 FAIL → 0) và `sheet-clip` ở mọi cỡ.
- **Lỗi đang có trên web thật (từ GD3-25), do review của Claude bỏ sót:** đo trên `huynhducluong.github.io`: ô SHEET **bị cắt** 180 px ở 1024 × 600 và 1280 × 600, 71 px ở 1366 × 650, 107 px ở 651 × 700; tên "HUYNH", "LUONG" cũng bị chẻ. Công cụ chỉ kiểm `display`, và khi review GD3-25 Claude không đo màn thấp. **Nhánh này sửa hết phần bị cắt.** Công cụ đã thêm `sheet-clip`, `block-words` và bộ cỡ `short`; quy tắc mới UI-19.
- **Phải sửa:** không. **Nên sửa:** không (ngắt giữa từ là việc cần chốt, và web thật hiện còn tệ hơn).
- **Cần người vận hành chốt:** (a) **duyệt gộp** (khuyến nghị gộp ngay: web đang cắt ô SHEET); (b) chữ trong bảng tên **ngắt giữa từ** ở cột hẹp (651 × 900 preview, màn thấp): Claude thử trên trình duyệt: sàn ảnh **15 rem** hết ngắt ở 844 / 900 / 1024 / 1280 / 1366 nhưng còn ngắt ở 651; **15 rem + bảng tên một cột khi khung hẹp hơn 13,5 rem (container query)** hết ngắt ở cả 8 cỡ đo và **1440 × 731 không đổi** (ảnh 263, khung 506 px). Phương án A (khuyến nghị): làm cả hai ở đề bài nhỏ sau khi gộp; B: giữ như nhánh này.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
