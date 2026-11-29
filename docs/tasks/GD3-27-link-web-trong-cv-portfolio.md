# GD3-27 — CV và Portfolio: dòng link web kèm icon (nhóm N28)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/27-link-web-trong-cv-portfolio` từ `main` · **Ngày giao:** 2026-11-28 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra PDF và trang công khai `/cv/` → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-045](../../decisions/ADR-REGISTER.md) (Sổ #42): thêm **một dòng link chữ kèm icon nhỏ** vào CV (trang chủ, Portfolio) và Portfolio (CV, trang chủ), để người đọc PDF vào được web.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6, §8 (đoạn "Link web"), §8.0 (thang chữ), §8.3 (vùng an toàn), [AGENTS §5](../../AGENTS.md) mục 3, 4, 6, 8.
- Đường công khai (vite input): trang chủ `/`, CV `/cv/`, Portfolio `/portfolio/` trên `https://huynhducluong.github.io` (dùng một hằng số / `BASE_URL` + origin, không rải chuỗi). VI thêm `?lang=vi`.
- Code: `src/cv/renderDynamicCv.ts` (đầu trang, link tel / mailto ~dòng 98; `renderCv.ts` nếu còn dùng), `src/portfolio/renderPortfolioV2.ts` (bìa; `renderClosing` ~dòng 325: classic, blue, white), CSS in `cv*.css`, `portfolio-screen.css`; token `--document-*`; mẫu link video của Portfolio (`videoLink`) để tham khảo cách đặt link trong PDF (`/URI`).

## 3. Phạm vi

**Làm:**

1. Một hàm dựng dòng link dùng chung (không tạo bản sao thứ ba): `[icon web] huynhducluong.github.io` · `[icon folder / document] Portfolio` (CV) và `CV` · trang chủ (Portfolio). Chữ nhãn qua `copy` EN / VI; icon SVG inline `aria-hidden`; `href` đầy đủ, thoát chuỗi một lần.
2. **CV:** đặt dưới tên / vai trò (trang 1), không làm tràn trang 1 và không đẩy nội dung sang trang 3 (đo với dữ liệu thật và dữ liệu dài).
3. **Portfolio:** bìa (mọi layout cover) và trang kết (classic, blue, white): vị trí đẹp, không đè ảnh / rail; ở nền màu đậm chữ theo token on-primary; không đè chrome header / footer (`findPortfolioLayoutIssues` sạch).
4. **PDF:** link thành `/URI` bấm được (kiểm như `portfolio-video-link-check`); chữ hiện đủ trên giấy.
5. **Công cụ đo mới `tools/document-web-links-check.mjs`:** dựng CV và Portfolio (mọi layout cover × closing, EN / VI) bằng trình dựng thật: có đúng link, đúng href (VI có `?lang=vi`), không tràn, `/URI` trong PDF. **Chạy trên mốc trước khi sửa, ghi số FAIL.**
6. Test thuần + snapshot cập nhật có chủ ý; checklist `ui-guidelines` §9 và `docs/92` §2 từng mục; ảnh bìa / trang kết / đầu CV.

**Không làm:** Cover Letter (đã có `portfolioUrl`); công tắc ẩn / hiện trong Admin; QR code; đổi trang chủ; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/document-web-links-check.mjs` All PASS; không tràn, CV vẫn 2 trang, Portfolio không thêm vấn đề.
- [ ] Link bấm được trong PDF; VI dẫn tới bản VI.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 2 / 2 (1: hàm dùng chung, đầu CV, công cụ đo; 2: Portfolio, test, chỉnh canh). Một tiêu chí chưa đạt trọn: xem "Câu hỏi".
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/27-link-web-trong-cv-portfolio` · `wip(GD3-27 bước 2)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/shared/documentWebLinks.ts` (mới), `src/shared/documentWebLinks.test.ts` (mới, 4 test), `src/cv/renderDynamicCv.ts`, `src/portfolio/renderPortfolioV2.ts`, `src/styles/cv-screen.css`, `src/styles/portfolio-screen.css`, `src/portfolio/__snapshots__/editMarkers.test.ts.snap`, `tools/document-web-links-check.mjs` (mới).
- File dùng chung: `cv-screen.css` (trang Portfolio cũng nạp; kiểu `.document-web-links` đặt ở đây, một chỗ cho cả hai) và `documentWebLinks.ts`. `renderCv.ts` không đổi: `cv/index.html` chạy `dynamicMain.ts`.
- Địa chỉ: một hằng `PUBLIC_SITE_ORIGIN` + `BASE_URL`; bản VI thêm `?lang=vi`. Chữ hiện: `huynhducluong.github.io`, `CV`, `Portfolio`.
- Vị trí: CV dưới chức danh; Portfolio bìa dưới khối tên / câu giới thiệu; trang kết Classic và Blue dưới lời kết, **White nằm trong khung "Let's connect"** (cột chữ bên trái đã sát ảnh).
- `verify:admin`: đạt từ `D:\…` (55 file, 446 test; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB).
- Công cụ đo (mốc → sau):
  - `document-web-links-check` (CV và 3 cover × 3 closing, EN / VI, dữ liệu thật và dữ liệu dài): mốc **40 PASS / 84 FAIL → 275 PASS / 1 FAIL** (`cv vi dài fits`).
  - PDF: CV 2 / 2 và Portfolio 4 / 4 hành động `/URI`, EN và VI.
  - `public-document-language-check` 29, `public-document-fit-check` 178, `portfolio-video-link-check` 121, `document-images-check` 38: 0 FAIL; `preview-language-check` All PASS.
  - Snapshot `editMarkers` cập nhật có chủ ý; đã kiểm bằng máy: khác biệt chỉ là khối `<nav class="document-web-links">`.
  - Trang 1 CV, dữ liệu thật: tiêu đề "Professional Summary" ở 208 px trước và sau (không bị đẩy); còn dư 17,9 mm (EN), 33,6 mm (VI).
  - Dữ liệu dài (đổi trong bộ nhớ: tên 37 – 38 ký tự, chức danh ~50 ký tự): khối tên đã cao 58,7 mm thay vì 40 mm khi **chưa** có link. EN đã tràn sẵn 9,8 mm (có link: 16,9 mm). VI chưa tràn; thêm link thì lấn **1,3 mm** vào lề đáy.
- **Checklist giao diện từng mục** (`ui-guidelines` §9):
  1. `verify:admin`: đạt.
  2. Website: không áp dụng (không đổi trang website).
  3. Website: không áp dụng.
  4. Không tràn, đúng số trang: đạt với dữ liệu thật (CV 2, Portfolio 26); dữ liệu cực dài còn một ca (trên).
  5. Hai preset: đạt, đo cả 5 preset: Portfolio trên nền Primary 5,31 – 11,67 : 1; CV (chữ muted trên trắng) 6,84 : 1.
  6. Preview nhúng Admin: `preview-language-check` đạt; chưa thử riêng zoom Fit.
  7. Layout cover / closing đã đổi: đạt cả 9 tổ hợp, EN / VI, `findPortfolioLayoutIssues` rỗng.
  8. Kicker, tiêu đề, header / footer: không đổi vị trí; link không vào dải header / footer.
  9. Overlay ảnh: không đổi.
  10. Chữ chỉ dùng token (`--document-type-xs`, `--document-weight-semibold`); test thang chữ đạt.
- Checklist `docs/92` §2:
  1. Đã chạy §9 ở trên.
  2. UI-xx: UI-19 (mở xem ảnh), UI-02 (dòng link không xuống hàng, đo `scrollWidth`), UI-01 (mọi layout, EN / VI).
  3. Dựng bằng trình dựng thật, CSS thật.
  4. Dữ liệu dài: có, kết quả ở trên.
  5. Số đo: dòng link nằm trong khối chứa, không đè chữ / ảnh / rail / số trang ở mọi tổ hợp.
  6. File dùng chung: đã liệt kê.
  7. Không thấy lỗi giao diện mới.
  - Ảnh đã mở xem: đầu CV EN, VI, VI dài; bìa Classic EN, Split VI, Horizontal VI dài; trang kết Classic EN, Blue VI, White EN.
- Chỗ làm khác đề bài và lý do:
  - Thêm `padding-bottom: 2.5mm` cho `.cv-identity`: tên dài thì dòng link dính sát tiêu đề kế tiếp (công cụ bắt được). Dữ liệu thật không đổi bố cục vì vẫn nằm trong chiều cao tối thiểu 40 mm.
  - Khoảng trên dòng link ở CV là 1,5 mm (gần chức danh hơn tiêu đề dưới), chỉnh sau khi xem ảnh.
  - Dòng link dùng thẻ `<nav aria-label="Web links" / "Liên kết web">`: để quy tắc `p`, `div`, `address` của từng trang không đè lên.
- Câu hỏi:
  - **Ca còn FAIL.** Ví dụ: nếu tên và chức danh trên CV cùng dài tới mức khối tên cao 66 mm (hiện tại 36 – 40 mm), dòng link làm trang 1 bản VI lấn 1,3 mm vào lề đáy và Admin báo "Content exceeds…".
    - **A (khuyến nghị): chấp nhận.** Tên của bạn không đổi; chức danh dài hơn nhiều so với hiện nay thì Admin đã báo trước khi in. Giá: tiêu chí "All PASS" còn một ca cực đoan.
    - B: thu khoảng trên / dưới dòng link còn 1,5 / 1 mm. Ca thử này sẽ qua, nhưng link dính sát tiêu đề dưới, và ca dài hơn chút vẫn tràn.
    - C: khi tràn thì tự ẩn dòng link. Giá: PDF mất link mà người in không biết.
    - Trả lời: "A", "B" hoặc "C".

### Bổ sung sau review 1 (mục "Nên sửa")

- Đã xong bước 3: link trong preview Portfolio của Admin mở **tab mới**, khung giữ nguyên bản nháp. Commit `wip(GD3-27 bước 3)`.
- File: `src/portfolio/previewLinks.ts` (mới), `src/portfolio/previewLinks.test.ts` (mới, 3 test), `src/portfolio/main.ts` (gắn trong nhánh `embeddedPreview`), `tools/document-web-links-check.mjs` (phép `preview`).
- Cách làm: bắt `click` trên `a[href^="http"]`, `preventDefault`, `window.open(…, "_blank", "noopener,noreferrer")`. `mailto:` / `tel:`, trang công khai và PDF không đổi. Bàn phím (Enter) đi cùng đường này; Ctrl / bấm giữa vẫn do trình duyệt xử lý.
- Đo: trước khi sửa, bấm link bìa → khung đổi sang web thật, không có tab mới (FAIL). Sau: link bìa và "▶ Video" đều giữ khung (26 trang) và mở tab mới. Bản nháp **không có link video**, công cụ chèn một link giả vào bìa trong khung để đo.
- `verify:admin`: đạt (56 file, 449 test; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB). `document-web-links-check` 277 PASS, 1 FAIL (vẫn ca `cv vi dài fits`, chờ người vận hành chọn A / B / C). `portfolio-edit-markers-check` 24 PASS, `preview-language-check` 13 PASS.
- Checklist giao diện: không đổi giao diện (chỉ hành vi khi bấm), các mục ở trên giữ nguyên; §9.6 preview nhúng: đạt.

## 6. Review của Claude

### Review 1 (2026-11-29, `dcc431a`)

- **Token:** dự báo ~7 % (5 – 10 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` 446 test; `document-web-links-check` **275 PASS, 1 FAIL** (`cv vi dài fits`, đúng như mục 5); `portfolio-video-link-check`, `public-document-fit-check`, `public-document-language-check`, `document-images-check`, `preview-language-check` đều PASS. **Ảnh đã mở:** CV EN (dữ liệu thật) và VI dữ liệu dài; bìa Classic EN, Split VI, Horizontal EN; trang kết Classic EN, Blue VI, White EN: dòng link một hàng, không đè, chữ trên nền đậm đọc được.
- **Phải sửa:** không.
- **Nên sửa:** (1) **Admin › Portfolio › preview: bấm dòng link thì khung preview nhảy sang web thật** (`/portfolio/?preview=1…` → `https://huynhducluong.github.io/cv/`), mất bản nháp đang xem tới khi tải lại. Link "▶ Video" có sẵn cùng cơ chế, nhưng link mới nằm ngay trang bìa. Preview CV không bị (khung có `pointer-events: none`). Sửa: trong nhánh `embeddedPreview` của `src/portfolio/main.ts`, chặn điều hướng của mọi `a[href^="http"]` và mở **tab mới** (`noopener`); `mailto:` / `tel:` giữ nguyên; không đổi trang công khai và PDF; thêm test; đo: bấm link bìa và "▶ Video" thì khung preview giữ nguyên địa chỉ.
- **Cần người vận hành chốt:** (a) ca tên và chức danh cực dài lấn 1,3 mm: khuyến nghị **A (chấp nhận)**; EN với dữ liệu đó đã tràn sẵn khi chưa có link, và Admin báo trước khi in. (b) Duyệt gộp (đổi PDF và `/cv/`) sau khi sửa xong.
- **Ghi nhận:** (1) Portfolio và CV chỉ in địa chỉ trang chủ thành chữ; đường tới tài liệu kia là nhãn bấm được, đúng ADR-045. (2) Chưa in ra giấy thật.
- Kết luận: **PHẢI SỬA** (một mục).

### Review 2 (2026-11-29, `7d2e883`)

- **Người vận hành (2026-11-29):** chọn **1A** (chấp nhận ca tên và chức danh cực dài) và **2A** (sửa preview trên nhánh).
- **Đã sửa:** mục Nên sửa (1). Chỉ nhánh `embeddedPreview` của Portfolio thêm xử lý bấm; trang công khai và PDF không đổi so với review 1.
- **Đo:** `verify:admin` 449 test; `document-web-links-check` 277 PASS, 1 FAIL (`cv vi dài fits`, đã chấp nhận), gồm `preview` link bìa và "▶ Video": khung giữ nguyên, mở tab mới, đủ 26 trang; `portfolio-video-link-check`, `preview-language-check` All PASS.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** bản nháp chưa có video nên phép "▶ Video" dùng link chèn giả (cùng bộ xử lý).
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF và `/cv/`).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
