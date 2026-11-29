# GD3-39 — CV và Portfolio công khai: thanh công cụ (quay lại, EN / VI, Tải PDF) (nhóm N40)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/39-thanh-cong-cu-cv-portfolio` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-056](../../decisions/ADR-REGISTER.md) (Sổ #60): người xem vào CV / Portfolio từ trang chủ có đường quay lại, đổi ngôn ngữ và tải PDF.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (thanh công cụ, màn điện thoại), [AGENTS §5](../../AGENTS.md) mục 1, 2, 6.
- Mẫu đã có: trang xem trước Cover Letter / Portfolio trong Admin (thanh tối "← Portfolios", trạng thái, tên; xem `src/shared/documentPrintPreview.ts`, CSS `document-print-preview.css`): **dùng lại, không tạo bản sao thứ ba**; `bindDocumentPrintButton` (chờ ảnh, chặn khi hỏng), công tắc EN / VI của GD3-35, `documentFit.ts` (GD3-36: thanh **không** bị co).

## 3. Phạm vi

**Làm:** thanh trên cùng (dính khi cuộn) ở `cv/` và `portfolio/`: "← Home" / "← Trang chủ" (`withWebsiteLanguage`), tên tài liệu qua `copy`, EN / VI (thay công tắc nổi), "Download PDF" / "Tải PDF" (in, theo quy tắc ảnh); không in ra; ở điện thoại gọn một hàng, mọi mục ≥ 44 × 44, có `:focus-visible`; không che trang đầu (đẩy nội dung xuống).
**Công cụ đo:** mở rộng `tools/public-document-fit-check.mjs` (thanh thấy, nút ≥ 44, không tràn, không in ra); ghi mốc FAIL.
**Test + checklist** `ui-guidelines` §9, `docs/92` §2 (UI-19: mở ảnh 360 × 800 và 1440).

**Không làm:** Admin; Cover Letter công khai; đổi bố cục trang tài liệu; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] "← Home" về đúng trang chủ cùng ngôn ngữ; EN / VI đổi ngôn ngữ; "Download PDF" mở in và chờ ảnh.
- [ ] Bản in không có thanh; số trang không đổi.
- [ ] Công cụ đo All PASS; `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 / 1 (đề bài nhỏ, làm một bước).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/39-thanh-cong-cu-cv-portfolio` · `wip(GD3-39 bước 1)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/shared/documentPrintPreview.ts` (thanh dùng chung nhận thêm tuỳ chọn; nút tải công khai theo trạng thái ảnh), `src/shared/documentLanguage.ts` (thanh công khai, chữ EN / VI), `src/styles/document-print-preview.css`, `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, `src/shared/documentLanguage.test.ts`, `tools/public-document-fit-check.mjs`.
- File dùng chung đã đổi: `documentPrintPreview.ts` và `document-print-preview.css` (Cover Letter, trang xem trước khi in cũng dùng). Thay đổi chạm tới họ: link quay lại có thêm `aria-label` bằng đúng chữ của nó (trước đây ở ≤ 720 px chữ bị ẩn nên link không có tên truy cập).
- Dùng lại: `renderDocumentPrintToolbar` (thêm biến thể `--public`, không có thanh thứ ba), `bindDocumentPrintButton`, công tắc EN / VI của GD3-35, `withWebsiteLanguage`.
- Nút tải: khóa (`disabled` + `aria-busy`) khi ảnh đang tải; khóa khi ảnh hỏng, mở lại sau khi "Reload images" thành công. Không có chữ "đang tải" (ADR-048).
- `verify:admin`: đạt từ `D:\…` (53 file, 438 test; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB).
- Công cụ đo (mốc → sau):
  - `public-document-fit-check` (mở rộng: `bar`, `targets`, `content`, `links`, `bar print`; 7 cỡ × EN / VI): mốc 38 PASS / **28 FAIL** (chưa có thanh) → **178 PASS / 0 FAIL**. Lần đo đầu sau khi code còn 1 FAIL (320 px, chữ "Portfolio" bị cắt), đã thu gọn nút tải ở ≤ 720 px.
  - `public-document-language-check`, `document-images-check`, `preview-language-check`: All PASS.
  - Script tạm (ngoài repo): ảnh chậm → nút khóa, tải xong bấm gọi in 1 lần; ảnh hỏng → khóa; thứ tự Tab Trang chủ → EN → Tải PDF (đều thấy viền focus); Enter gọi in; "Trang chủ" về `/?lang=vi`; PDF CV 2 trang, Portfolio 26 trang. `window.print` được thay bằng hàm đếm, chưa mở hộp thoại in thật.
  - Ảnh đã **mở xem** (UI-19): CV 360 và 1440, Portfolio 320, 360 (đã cuộn) và 1440, CV ảnh hỏng 360.
- Checklist `ui-guidelines` §9:
  1. `verify:admin`: đạt.
  2. EN / `?lang=vi`, 1440 và hẹp, bàn phím: đạt. Cỡ ~900 px đo bằng 844 và 932 px.
  3. Không cuộn ngang ở 360 (và 320): đạt; link giữ ngôn ngữ: đạt.
  4. Số trang in không đổi, không trang tràn: đạt.
  5. Hai preset theme: không áp dụng (thanh dùng màu cố định của thanh xem trước, không theo màu tài liệu).
  6. Preview nhúng Admin: không đổi (nhánh `embeddedPreview` thoát trước khi gắn thanh); `preview-language-check` đạt.
  7. – 10. Layout, kicker, overlay, kiểu chữ trong trang: không đổi.
- Checklist `docs/92` §2:
  1. Đã chạy §9 ở trên.
  2. UI-xx: UI-19 (mở xem ảnh, không bị che / cắt), UI-02 (chữ cố định một dòng, đo `scrollWidth` của tên), UI-17 (mọi mục ≥ 44 × 44), UI-01 (bình thường, đang tải ảnh, ảnh hỏng, EN / VI).
  3. Container thật, mọi trạng thái: đạt trên trang công khai thật.
  4. Dữ liệu dài: không áp dụng cho thanh (tên tài liệu là chữ cố định "CV" / "Portfolio").
  5. Số đo: thanh cao 61 px mọi cỡ; nút 44 × 44 (quay lại ở hẹp), 91 × 44 / 122 × 44 (1440, EN / VI), công tắc 44 × 44, tải 86 – 136 × 44; trang đầu cách thanh 8 px (đã co) và 32 px (1440).
  6. File dùng chung: đã liệt kê ở trên. So cạnh màn anh em (xem trước khi in): cùng nền, cùng kiểu nút quay lại và nút hành động; khác: tên ở giữa, có công tắc EN / VI, không có nhãn trạng thái và dòng meta. Chưa chụp riêng trang xem trước khi in; markup của nó chỉ thêm `aria-label`, CSS mới đều dưới `--public`.
  7. Không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do:
  - Ở ≤ 720 px nút quay lại **chỉ còn mũi tên** (tên truy cập "Home" / "Trang chủ"), như thanh xem trước hiện có; đủ chỗ cho một hàng ở 320 px.
  - Nút tải **khóa cho tới khi mọi ảnh tải xong** thay vì nhận bấm rồi chờ: lệnh in nằm đúng trong cú bấm (trình duyệt điện thoại có thể chặn in gọi trễ). Cái giá: mạng chậm thì Portfolio (hơn 60 ảnh) để nút mờ một lúc mà không có chữ giải thích.
  - Trang báo lỗi tải ("CV is not available") vẫn **không có thanh**, đề bài không nêu.
  - Chưa kiểm trên điện thoại thật.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29 (dev server cổng 5199, nhánh `gd3/39-thanh-cong-cu-cv-portfolio`).
- **Token:** dự báo ~7 % (5 – 11 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` **438** test, Admin CSS 27,1 / 28,0 kB; `public-document-fit-check` **178 PASS, 0 FAIL**; `public-document-language-check` 29 PASS; `document-images-check` 38 PASS. **Đo thêm:** ảnh chậm → nút "Download PDF" bị tắt, tải xong thì bật, Enter gọi in đúng **một lần**. **Ảnh đã mở:** 1440 (CV EN: "← Home", "CV", VI, Download PDF), 360 (CV VI: "←", "CV", EN, "Tải PDF"), 320 (Portfolio: một hàng, không chồng).
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) điện thoại nút quay lại chỉ còn mũi tên (có `aria-label` "Home" / "Trang chủ"): chấp nhận. (2) Nút tải mờ khi ảnh chưa xong, không chữ giải thích: chấp nhận như đề xuất. (3) Trang lỗi "CV is not available" chưa có thanh: ghi W-71. (4) Chưa mở hộp thoại in thật và chưa thử điện thoại thật.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
