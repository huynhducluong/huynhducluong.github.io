# GD3-55 — Portfolio: thẻ Credential một kiểu; trang Workflow khung ảnh rộng bằng lưới bước

> **Trạng thái:** ĐẠT (gộp 2026-12-09, người vận hành duyệt) · **Nhánh:** `gd3/55-credential-va-workflow` từ `main` · **Ngày giao:** 2026-12-09 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- **Sổ #81 (W-107), [ADR-071](../../decisions/ADR-REGISTER.md):** hai thẻ Credential trình bày khác kiểu (TOEIC là một câu, bằng cấp là ba dòng nhãn / giá trị).
- **Sổ #82 (W-108), [ADR-072](../../decisions/ADR-REGISTER.md):** trang Automation Workflow, khung ảnh hẹp hơn lưới bước và đáy lưới không thẳng đáy cột trái.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 và §8.4 (hai đoạn ADR-071, ADR-072), `docs/92-ui-rules.md` **UI-23**, UI-21, UI-22, [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 8 và §6 (test dùng tên giả). Mã: `src/portfolio/credentialDescription.ts`, `src/portfolio/renderPortfolioV2.ts` (`credentialDescription`, `credentialFactLabels`, nhánh `automation.workflow`), `src/styles/portfolio-screen.css` (`.portfolio-automation__workflow-grid`, đang có `main:has(.portfolio-workflow-steps) > figure { width: min(100%, 120mm) }`; mẫu khung theo vùng chứa: `container-type: size` ở Credentials Dual).

**Số đo hiện tại (bản publish):** cột phải 193 mm; cột trái từ 61,1 đến 192 mm; khung ảnh 120 × 61,9 mm, ảnh 111,5 × 47,8 mm; đáy lưới cách đáy cột trái 7,7 mm.

**Demo đã chốt (A2):** khung 193 mm, ảnh ~145 × 62 mm, đáy lưới thẳng đáy cột trái, không chú thích mặc định. Ảnh demo ở `D:\wt\demo-workflow\2-A-bo-chu-thich.png` (ngoài repo).

## 3. Phạm vi và bước

1. **Credential một kiểu.** Câu "Nhãn: giá trị" luôn thành một dòng `<dl>`, **kể cả khi mô tả chỉ có một câu**; nhãn có chứa "score" (EN) hoặc "điểm" (VI) rút thành "Score" / "Điểm" qua `copy` (TOEIC: "Score · 570/990"). Câu không có nhãn in thành đoạn văn ở cùng vị trí, cùng cỡ. Áp cho **cả Bands và Dual** (Dual hiện bỏ mô tả một dòng: nay cũng in). Giữ các quy tắc cũ: dấu hai chấm trong giờ hoặc URL không tách, bỏ câu gần trùng tiêu đề. Test: một dòng có nhãn, một dòng không nhãn, ba dòng, EN và VI.
2. **Khung ảnh Workflow (chỉ khi trang có lưới bước).** Khung viền rộng hết cột phải; ảnh 21 : 9 căn giữa, **to nhất còn vừa** phần chiều cao còn lại (CSS theo vùng chứa, không số mm cứng cho ảnh); đáy lưới thẳng đáy cột trái (± 0,5 mm). Không in chú thích mặc định (`captionToolOutput`); chú thích người dùng nhập cho ảnh vẫn in và ảnh nhỏ lại. Trang không có bước, và bản không ảnh, giữ như hiện nay. Bản xem trong Admin (có chữ nhắc giữ chỗ) không vỡ.
3. **Ca đầy:** 1, 3, 4, 6 bước (nhiều hàng hơn thì ảnh nhỏ đi, không đè footer), tên công cụ dài hai dòng, có link Video, EN và VI: `findPortfolioLayoutIssues` rỗng, **chữ in bằng chữ nguồn** (UI-23), ảnh vẫn 21 : 9. Nếu ca nào ảnh thấp hơn ~35 mm thì ghi vào báo cáo.
4. Test, `verify:admin`, checklist `ui-guidelines` §9 và `docs/92` §2, ảnh các trang đã đổi (mở xem).

**Không làm:** đổi khổ crop, đổi Classic và Input to Geometry, đổi cách Admin sinh mô tả, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] TOEIC và bằng cấp cùng kiểu nhãn / giá trị ở Bands và Dual, EN và VI; không tràn.
- [ ] Trang Workflow dữ liệu thật: khung = bề ngang lưới; đáy lưới thẳng đáy cột trái; ảnh 21 : 9, rộng ≥ 140 mm.
- [ ] Các ca đầy ở bước 3 đạt.
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4. Mỗi bước đã có commit `wip` riêng.
- Người code · đã dùng trước / sau: Codex · môi trường không hiển thị số token trước / sau để ghi chính xác.
- Nhánh, commit cuối: `gd3/55-credential-va-workflow` · `f270723` (code, snapshot và verify; commit báo cáo mục 5 theo sau).
- File đã đổi (ghi rõ file dùng chung):
  - Dùng chung: `src/portfolio/credentialDescription.ts` (parser mô tả Credential), `src/portfolio/renderPortfolioV2.ts` (renderer Portfolio), `src/styles/portfolio-screen.css` (CSS tài liệu Portfolio).
  - Test: `src/portfolio/credentialDescription.test.ts`, `src/portfolio/layouts.test.ts`, `src/portfolio/__snapshots__/detailN11.test.ts.snap`, `src/portfolio/__snapshots__/editMarkers.test.ts.snap`.
- `verify:admin`: đạt — typecheck; 73 file / 610 test; build; Admin JS 94,5 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Lần đầu dừng ở snapshot wrapper Workflow cũ; đã cập nhật đúng hai bộ snapshot rồi cổng cuối đạt. Không migration; không tăng ngân sách bundle.
- Công cụ đo (mốc → sau):
  - Dữ liệu publish thật, Workflow 4 bước: khung `120 × 61,9 mm` → `193,01 mm` bề ngang; ảnh `111,5 × 47,8 mm` → `142,54 × 61,09 mm`; tỉ lệ `2,33` (21 : 9); đáy lưới cách đáy cột trái `7,7 mm` → lệch `0 mm`; `findPortfolioLayoutIssues = []`.
  - Fixture tên giả trên Chromium, EN / VI, tên công cụ hai dòng và có Video: 1 bước `164,89 × 70,67 mm`; 3 và 4 bước `87,99 × 37,71 mm`; 6 bước `27,63 × 11,84 mm`. Tất cả ảnh 21 : 9, đáy lệch `0 mm`, chữ in bằng chữ nguồn, `findPortfolioLayoutIssues = []`.
  - Theo yêu cầu phải báo nếu ảnh thấp hơn ~35 mm: ca 6 bước là `11,84 mm`; ca 4 bước có caption người dùng là `32,14 mm`. Caption vẫn in; bản Admin có placeholder đạt cùng khung 193,01 mm và đáy lệch 0 mm.
  - Đã mở xem ảnh Workflow publish thật và hai layout Credential Dual / Bands bằng fixture tên giả; file đo và ảnh chỉ ở `tmp/`, đã xóa, không vào Git.
- **Checklist giao diện từng mục:**
  - `ui-guidelines` §9.1: đạt `verify:admin` như trên.
  - §9.2–3: không áp dụng — không đổi Website hay breakpoint Website.
  - §9.4: đạt — các ca Workflow thật / đầy không chạm header, footer hay mép trang; số trang và snapshot toàn Portfolio đạt trong full test. Không có trang trắng do thay đổi này.
  - §9.5: đạt theo hợp đồng token và full test theme; thay đổi chỉ dùng `--document-*`, không thêm màu hay giá trị theme riêng.
  - §9.6: đạt — render embedded Admin với placeholder được đo trên Chromium, khung không vỡ; thay đổi không chạm cơ chế zoom Fit.
  - §9.7: đạt — cả Bands / Dual và Workflow 1 / 3 / 4 / 6 bước được kiểm EN / VI; dữ liệu dài giữ nguyên chữ nguồn; mọi `issues` rỗng.
  - §9.8: đạt — ảnh đã mở cho thấy kicker / tiêu đề theo chrome cũ; header / footer vẫn nằm trên nền trắng, đáy hai cột Workflow thẳng nhau.
  - §9.9: đạt — ảnh Workflow vẫn qua component `.portfolio-media` và bộ test overlay chung đạt; caption / placeholder nằm ngoài overlay, vị trí khung không phụ thuộc bật / tắt overlay.
  - §9.10: đạt — không thêm cỡ chữ cứng; toàn bộ full test tài liệu EN / VI và layout Portfolio đạt.
  - `docs/92` §2.1: đã chạy checklist §9 ở trên; không đổi UI Admin nên Admin §14 không áp dụng.
  - §2.2: đã áp UI-21 (không cắt chữ), UI-22 (ca đầy 1 / 3 / 4 / 6 bước) và UI-23 (so chữ in với chữ nguồn, ảnh / khoảng trắng nhường trước chữ).
  - §2.3: đã đo trong container A4 thật; thử ảnh có / không caption, public có ảnh và embedded Admin có placeholder.
  - §2.4: đã thử tên công cụ dài hai dòng theo đề bài, Video, EN / VI; test Credential hiện có tiếp tục phủ tiêu đề ba dòng. Ba mục liên kết không áp dụng cho hai màn này.
  - §2.5: số đo vị trí, tỉ lệ và `findPortfolioLayoutIssues` đã ghi ở mục Công cụ đo.
  - §2.6: file dùng chung đã đổi là `credentialDescription.ts`, `renderPortfolioV2.ts`, `portfolio-screen.css`; không đổi token, theme, Admin CSS hay `vite.config.ts`.
  - §2.7: không phát hiện lỗi giao diện hoặc quy tắc mới ngoài UI-21 / UI-22 / UI-23 đã có.
- Chỗ làm khác đề bài và lý do: không khác về code. Công cụ `portfolio-detail-check.mjs` không đọc được draft vì `.auth/admin.json` hiện bị Supabase coi là `anon` (`42501`); thay bằng đo bản publish công khai thật cho tiêu chí Workflow và fixture tên giả cho Credential / ca đầy, không ghi Supabase. Ảnh tạm đã mở xem rồi xóa.
- Câu hỏi: không có.

## 6. Review của Claude

### Review 1 (2026-12-09, `cdcea3f`)

- **`verify:admin` đạt:** 73 file / 610 test, JS 94,5 / 115,0 kB, CSS 27,8 / 28,0 kB.
- **Đo trên dữ liệu publish thật (chỉ đọc), EN và VI:** Workflow: khung 193 mm = bề ngang lưới, ảnh 142,5 × 61,1 mm (tỉ lệ 2,33), đáy lưới và mép trên thẳng cột trái (0 mm), không chú thích mặc định, 0 vấn đề, không thẻ nào bị cắt. Credential Bands và Dual: TOEIC "Score=570/990" / "Điểm=570/990", bằng cấp ba dòng, cùng một kiểu; 0 vấn đề. Ca nặng (tên hai dòng + Video): ảnh 88 × 37,7 mm, vẫn thẳng đáy, 0 vấn đề. Ảnh Credential Dual VI và ca nặng đã mở xem.
- **Ghi nhận:** ca "6 bước, ảnh 11,8 mm" trong báo cáo **không xảy ra được**: Admin cho tối đa 3 bước (`MAX_TOOL_WORKFLOW_STEPS`) cộng Outcome = 4 thẻ. Ca 4 thẻ + chú thích tự nhập: ảnh cao ~32 mm, chấp nhận.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
