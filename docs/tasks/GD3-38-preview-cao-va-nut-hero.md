# GD3-38 — Preview Website không thừa khoảng trắng; nút hero không xếp 3 + 1 (nhóm N41)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/38-preview-cao-va-nut-hero` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai (nút hero) → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- W-69 (Sổ #61): trong Admin › Homepage, preview trang Projects / Automation / chi tiết dự án / công cụ có **khoảng trắng rất dài dưới chân trang**.
- W-70 (Sổ #62): ở cửa sổ 901 – ~970 px (Surface Pro 960 × 1440) bốn nút hero thành **3 + 1**.

## 2. Căn cứ

- `src/admin/embeddedPreview.ts`: `contentHeight` lấy `Math.max` gồm `documentElement.scrollHeight` / `offsetHeight`, hai giá trị này không nhỏ hơn chiều cao iframe hiện tại nên iframe **không co lại** (chế độ `scrollMode: "outer"`). Dùng chiều cao của `body` (nội dung), không của viewport iframe; giữ đúng cho preview CV / Portfolio / Cover Letter nếu dùng chung.
- `docs/ui-guidelines.md` §2.1 (đã sửa: một hàng khi đủ chỗ, nếu không thì 2 × 2, không bao giờ 3 + 1), ADR-050; code `.hero__actions` trong `home.css` (dùng **container query trên cột chữ**, không breakpoint viewport mới).
- **Công cụ đo:** `node tools/home-viewport-check.mjs` có phép mới `buttons-rows` (> 900) và cỡ 912 × 1368, 960 × 1440, 1024 × 1366. **Mốc:** đo trên web thật, EN xuống hàng ở 901 – 961 px, VI ở 901 px; chạy công cụ trước khi sửa và ghi số FAIL.

## 3. Phạm vi

**Làm:**

1. Preview: iframe cao đúng nội dung khi đổi trang preview (cả khi trang mới ngắn hơn trang trước).
2. Công cụ nhỏ `tools/website-preview-height-check.mjs` (mẫu công cụ có `.auth`): chọn lần lượt mọi trang trong "Website preview page" ở desktop và mobile, kiểm chiều cao iframe không vượt đáy nội dung quá 2 px; **ghi mốc FAIL trước khi sửa**.
3. Nút hero: container query để không bao giờ 3 + 1 (một hàng khi đủ, nếu không 2 × 2 đều nhau), EN và VI.
4. Test + checklist `ui-guidelines` §9, `docs/92` §2 (UI-19).

**Không làm:** đổi nội dung trang con; menu; header; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `website-preview-height-check` All PASS; `home-viewport-check` All PASS (gồm `buttons-rows`).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 / 1 (đề bài nhỏ, làm một bước).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/38-preview-cao-va-nut-hero` · `wip(GD3-38 bước 1)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/admin/embeddedPreview.ts`, `src/admin/embeddedPreview.test.ts` (mới, 4 test), `src/styles/home.css`, `src/site/homeHero.test.ts`, `tools/website-preview-height-check.mjs` (mới).
- File dùng chung đã đổi: `embeddedPreview.ts` (preview Website và preview CV trong Admin; Portfolio dùng chế độ cuộn trong, không đi qua phần đo này).
- Cách sửa preview: chiều cao = đáy của các khối con trong `body` (cộng margin / padding cuối), bỏ qua khối `position: fixed`; trang chưa hiện gì thì dùng `measurementHeight`. Theo dõi kích thước cả các khối con, vì `body` có `min-height: 100vh` nên không co khi nội dung ngắn lại. Đề bài ghi "chiều cao của `body`": đo đúng `body` không đủ, cùng lý do.
- Cách sửa nút hero: trên 900 px là lưới 2 × 2; container query `hero-copy ≥ 35rem` (560 px) thì một hàng. ≤ 900 px không đổi. Không breakpoint viewport mới.
- `verify:admin`: đạt từ `D:\…` (54 file, 442 test; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB).
- Công cụ đo (mốc → sau):
  - `website-preview-height-check` (mọi trang preview, đi xuôi rồi ngược, desktop và mobile): **88 FAIL / 6 PASS → 94 PASS / 0 FAIL**. Mốc ví dụ: Automation desktop thừa 6773 px, mobile thừa 13527 px.
  - `home-viewport-check`: **629 PASS / 3 FAIL** (`buttons-rows` ở 912 × 1368, 960 × 1440, 932 × 430) **→ 632 PASS / 0 FAIL**.
  - `preview-language-check`: All PASS.
  - Preview CV trong Admin: iframe 2270 px, đáy trang cuối 2269 px, đủ 2 trang.
  - Script tạm (ngoài repo), EN và VI: 901 – 980 px là 2 × 2 đều nhau (235 – 274 px mỗi nút), từ 1000 px một hàng; không nút nào cắt chữ, không cuộn ngang.
  - Ảnh đã **mở xem** (UI-19): hero EN 960 × 1440, VI 912 × 1368, EN 1024 × 600; Admin preview trang chủ và Automation ở 1440 × 900.
- Test cũ đã sửa: `homeHero.test.ts` đếm một chỗ khai báo lưới cho `.hero__actions`; nay là hai (≤ 900 và > 900, Sổ #62).
- Checklist `ui-guidelines` §9:
  1. `verify:admin`: đạt.
  2. EN / `?lang=vi`, desktop, ~900, ≤ 650: đạt. Bàn phím: thứ tự nút không đổi (chỉ đổi cách xếp), không đo riêng.
  3. Không cuộn ngang ở 360: đạt (`home-viewport-check`); alt, link: không đổi.
  4., 5. Tài liệu, theme: không áp dụng.
  6. Preview nhúng Admin đồng bộ: đạt (Website và CV). Zoom Fit: ảnh Admin đang ở Fit, hiển thị đúng; chưa bấm thử các mức zoom khác.
  7. – 10. Portfolio: không đổi.
- Checklist `docs/92` §2:
  1. Đã chạy §9 ở trên.
  2. UI-xx: UI-19 (mở xem ảnh, màn thấp và ngang), UI-01 (EN / VI, nhiều độ rộng), UI-02 (nhãn nút một dòng, không cắt).
  3. Container thật: đạt (web công khai và Admin thật).
  4. Dữ liệu dài: nhãn nút là chữ cố định; preview đo với mọi dự án và công cụ đang có.
  5. Số đo: ở trên.
  6. File dùng chung: đã liệt kê.
  7. Không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do:
  - **Một ngưỡng cho cả EN và VI** (35 rem). Tiếng Việt ngắn hơn (một hàng cần 488 px, tiếng Anh 542 px) nên ở khoảng 912 – 999 px bản VI giờ là 2 × 2 dù một hàng vẫn vừa. Đổi lại: đổi ngôn ngữ không đổi bố cục, và không sát mép (ở 912 px bản VI vừa khít 488 px).
  - Ngưỡng tính theo nhãn nút hiện tại; nhãn dài hơn nhiều thì phải đo lại.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `c6361fd` (dev server cổng 5199, nhánh `gd3/38-preview-cao-va-nut-hero`).
- **Token:** dự báo ~4 % (2 – 6 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` 442 test, Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB; `website-preview-height-check` 94 PASS, 0 FAIL; `home-viewport-check` 632 PASS, 0 FAIL (EN / VI, ≤ 650, ~900, desktop, ngang, thấp, 360 không cuộn ngang); `preview-language-check` 13 PASS. **Đo thêm:** 960 px → 2 × 2 (bốn nút rộng 264 px); 1024 px VI và 1440 px → một hàng. **Ảnh đã mở:** nút ở 960 / 1024 VI / 1440 (đều, không cắt chữ); Admin preview Automation 1440 × 900 (chân trang là đáy khung, hết khoảng trắng). **Diff:** chỉ phần đo của chế độ cuộn ngoài và CSS > 900 px; thứ tự nút trong DOM không đổi.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) `contentHeight` chỉ tính khối con trực tiếp của `body`; đúng với các trang hiện có (công cụ đo mọi trang preview). (2) Chưa bấm thử các mức zoom khác Fit. (3) Test CSS / mã nguồn kiểm theo chuỗi; phép đo thật nằm ở hai công cụ.
- **Cần người vận hành chốt:** (a) **duyệt gộp** (đổi trang công khai). (b) Ở khoảng 912 – 999 px bản VI xếp 2 × 2 dù một hàng vẫn vừa (một ngưỡng chung cho EN và VI): khuyến nghị **giữ**, vì đổi ngôn ngữ không đổi bố cục.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
- **Người vận hành (2026-11-29):** duyệt gộp; (b) chọn **A** (giữ một ngưỡng chung).
