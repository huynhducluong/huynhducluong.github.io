# GD3-36 — CV và Portfolio công khai co vừa màn hình điện thoại (nhóm N38)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/36-cv-portfolio-vua-dien-thoai` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-055](../../decisions/ADR-REGISTER.md) (W-67): nhà tuyển dụng mở `cv/`, `portfolio/` trên điện thoại chỉ thấy một góc trang. Co trang vừa bề ngang, **dọc và ngang**, PDF không đổi.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Màn hình điện thoại"), [AGENTS §5.8](../../AGENTS.md) (khổ cố định khi in).
- Code: `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, CSS `cv*.css`, `portfolio-screen.css`, `portfolio-print.css`, `cv-print.css`; công tắc EN / VI (GD3-35), thông báo ảnh hỏng (GD3-30); preview Admin dùng iframe riêng (**không được đổi**).
- **Công cụ đo:** `node tools/public-document-fit-check.mjs` (4 cỡ dọc, 2 cỡ ngang: `fit`, `ratio`, `zoom`, `print`). **Mốc trước khi làm: 10 FAIL `fit`** (trang rộng 794 px trên màn 320 – 430 px; Portfolio còn rộng hơn).

## 3. Phạm vi

**Làm:**

1. Trên màn hình hẹp hơn khổ giấy: co **cả trang** theo bề ngang (ví dụ `zoom` hoặc `transform: scale` có bù chiều cao, tính từ bề rộng khung; cập nhật khi xoay máy / đổi cỡ), giữ nguyên bố cục bên trong (không xếp lại cột); khoảng cách giữa trang gọn. Không cuộn ngang.
2. **In / PDF không đổi:** quy tắc co chỉ trong `@media screen`; `beforeprint` không để lại tỉ lệ; số trang PDF như cũ (CV 2, Portfolio như hiện nay).
3. Vẫn phóng to bằng hai ngón (không `user-scalable=no`, không `maximum-scale=1`).
4. Công tắc EN / VI và thông báo ảnh hỏng không đè mất nội dung trang trên điện thoại.
5. Không đổi preview Admin, trang xem trước khi in và màn hình rộng hơn khổ giấy.
6. Test + checklist `ui-guidelines` §9, `docs/92` §2 (UI-19: **mở xem ảnh** 360 × 800 dọc và 844 × 390 ngang cho cả hai tài liệu, EN và VI).

**Không làm:** bố cục lại cho điện thoại (không phải responsive layout); Cover Letter; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/public-document-fit-check.mjs` **All PASS** (mốc 10 → 0).
- [ ] PDF in từ điện thoại / máy tính không đổi khổ và số trang.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 / 1 (đề bài nhỏ, làm một bước).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/36-cv-portfolio-vua-dien-thoai` · `wip(GD3-36 bước 1)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/shared/documentFit.ts` (mới), `src/shared/documentFit.test.ts` (mới, 5 test), `src/styles/document-print-preview.css`, `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`. File dùng chung đổi: `document-print-preview.css` (quy tắc mới đều trong `@media screen` và dưới `html.document-fit`, chỉ hai trang công khai bật).
- Cách làm: co cả khối bằng `transform: scale`, bù bề ngang và chiều cao bằng margin âm. Không dùng `zoom` vì `zoom` dàn lại chữ theo cỡ đã co, có thể xuống dòng khác trong trang khổ cố định. Tỉ lệ = (bề rộng màn − 16 px) / bề rộng trang, không quá 1; tính lại khi `resize` (gồm xoay máy) và sau mỗi lần dựng lại.
- `verify:admin`: đạt từ `D:…` (53 file, 437 test; build; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB).
- Công cụ đo (mốc → sau):
  - `public-document-fit-check`: 10 FAIL → **All PASS**.
  - `public-document-language-check`, `document-images-check`, `preview-language-check`: All PASS.
  - Script tạm (ngoài repo): xoay 360 ↔ 800 và 844 ↔ 390 co lại đúng, quay về đúng số đo cũ; không cuộn ngang; dưới trang cuối còn đúng 8 px (không có khoảng trống thừa).
  - PDF (`preferCSSPageSize`): CV 2 trang, Portfolio 26 trang, giống nhau ở 360, 844, 820 và 1440 px; khi in trang rộng 794 px / 1123 px.
  - Ảnh đã **mở xem** (UI-19): CV và Portfolio, EN và VI, 360 × 800 và 844 × 390; ảnh hỏng: CV 360 × 800, Portfolio 844 × 390.
- Checklist `ui-guidelines` §9:
  1. `verify:admin`: đạt.
  2. EN / `?lang=vi`, desktop và hẹp, bàn phím: đạt (đổi ngôn ngữ bằng phím ở 1440 và 390).
  3. Không cuộn ngang ở 360 px: đạt (thêm 320 px); alt và link giữ ngôn ngữ: không đổi.
  4. Overflow / số trang in: đạt (0 trang tràn theo `public-document-language-check`, 2 và 26 trang). Lưu ý GD3-35 đã ghi "CV đang publish tràn trang 1": lần đo này không thấy trang tràn.
  5. Hai preset theme: không áp dụng (không đổi màu tài liệu).
  6. Preview nhúng Admin: không đổi (nhánh `embeddedPreview` thoát trước khi gắn co); `preview-language-check` đạt. Chưa đo riêng zoom Fit.
  7. – 10. Layout Portfolio, kicker, overlay, kiểu chữ: không áp dụng (không đổi bố cục bên trong trang).
- Checklist `docs/92` §2:
  1. Đã chạy §9 ở trên.
  2. UI-xx liên quan: UI-19 (mở xem ảnh, đo màn ngang), UI-01 (trạng thái bình thường và ảnh hỏng, EN / VI).
  3. Container thật, mọi trạng thái: đạt trên trang công khai thật.
  4. Dữ liệu dài: dùng dữ liệu đang publish; trang khổ cố định, co không đổi cách xuống dòng, không chạy thêm bộ chữ dài.
  5. Số đo: CV 360 px → trang 344 × 486 tại x = 8; Portfolio 360 px → 344 × 243; 844 px → CV 794 × 1123 (không co), Portfolio 828 × 585. Thanh EN / VI cao 52 px, trang bắt đầu y = 60; có thông báo thì y = 192 (360 px) / 148 (844 px), không đè trang.
  6. File dùng chung: đã liệt kê ở trên.
  7. Không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do:
  - **Dải rộng hơn khổ giấy dưới 64 px cũng đổi** (CV 794 – 857 px, Portfolio 1123 – 1186 px): bỏ lề 2 rem còn 0,5 rem, công tắc nằm trên trang, trang gần như giữ 100 %. Trước đây dải này cuộn ngang; công cụ đo cũng đòi 844 px (CV) không cuộn. Đề bài ghi "không đổi màn rộng hơn khổ giấy". Khuyến nghị giữ: bỏ đi thì điện thoại xoay ngang lại cuộn ngang.
  - Trên màn đã co, công tắc EN / VI và thông báo ảnh hỏng **không nổi cố định** mà nằm phía trên trang, cuộn theo trang (để không đè nội dung). Cái giá: người đang cuộn xa không thấy ngay thông báo hoặc công tắc. Thông báo vẫn ở cuối DOM nên thứ tự Tab của nút tải lại đi sau các link trong trang.
  - Chưa kiểm trên máy thật (iOS Safari, Chrome Android); mọi số đo là Chromium giả lập. Nên mở thử trên một điện thoại trước khi duyệt gộp.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `e89a8b9` (dev server cổng 5199).
- **Token:** dự báo ~5 % (3 – 8 %); người vận hành báo **0 % → 10 %** (hạn mức vừa làm mới; ~10 %).
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` **437** test, Admin CSS 27,1 / 28,0 kB; `public-document-fit-check` **38 PASS**; `public-document-language-check` 29 PASS; `document-images-check` All PASS sau khi Claude sửa công cụ (phép "notice fits 390 px" đo ngay sau khi đổi cỡ, trước khi co lại một khung hình: thêm chờ 600 ms; đo tay: thông báo 8 – 382 px, đúng). **Đổi cỡ / xoay máy sau khi tải** (1440 → 390, 932 × 430 ↔ 430 × 932, 844 × 390 ↔ 390 × 844): trang co đúng, không cuộn ngang. **PDF:** CV 2 trang, Portfolio 26 trang. **Ảnh đã mở:** CV VI 360 × 800 (trọn hai trang, đọc được khi phóng to), Portfolio 932 × 430.
- **Khác đề bài** (lề thu hẹp ở 794 – 857 px CV / 1123 – 1186 px Portfolio; công tắc và thông báo không nổi cố định trên màn đã co): chấp nhận; GD3-39 (thanh công cụ) thay công tắc nổi.
- **Phải sửa:** không. **Nên sửa:** không.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi trang công khai); nên thử trên điện thoại thật.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
