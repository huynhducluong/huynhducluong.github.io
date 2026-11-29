# GD3-34 — Portfolio: khung ảnh trang dự án đồng nhất + trang Editorial lấp cột trái (nhóm N36)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt; Technical tên cực dài: phương án A, W-65) · **Nhánh:** `gd3/34-portfolio-khung-anh-du-an` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-052](../../decisions/ADR-REGISTER.md) (Sổ #58, "khung A"): mọi hình trên trang dự án dùng **cùng khung với trang Automation**.

**Mục tiêu 2 (ADR-053, Sổ #59 phương án B):** trang Editorial còn trống lớn dưới ảnh trên cột màu.

## 2. Căn cứ

- `docs/ui-guidelines.md` §8.1 – §8.4.
- Mẫu đã có: `src/styles/portfolio-screen.css` ~dòng 428 `.portfolio-page .portfolio-automation figure { padding: 4mm; border: .25mm solid var(--document-border); background: var(--document-surface); }` (dùng lại, không tạo bản thứ hai: tách thành một quy tắc chung).
- Claude đã dựng demo (chèn CSS, dữ liệu thật, Balanced / Editorial / Technical / Evidence): khung A **không tràn, 0 vấn đề bố cục** trên 4 layout đã thử.

## 3. Phạm vi

**Làm:**

1. Một quy tắc khung dùng chung cho `figure` của trang dự án và trang Automation (`box-sizing: border-box`, lề 4 mm, viền `.25mm` token, nền `--document-surface`), chú thích trong khung; mọi layout dự án có `figure` (kể cả Classic, Portrait, Structured, Dual… nếu có), cả trên cột màu (rail).
2. Ảnh co trong khung, giữ tỉ lệ / crop đang dùng; không tràn, không đè chữ / chrome; `findPortfolioLayoutIssues` sạch ở mọi layout × EN / VI với dữ liệu dài.
3. Overlay màu ảnh (`::after`) vẫn chỉ nhuộm ảnh, không nhuộm khung / chú thích (§9 mục 9).
4. Test CSS dương + snapshot cập nhật có chủ ý; công cụ `portfolio-detail-check` / `portfolio-video-link-check` không xấu đi; checklist §9 và `docs/92` §2 (mở ảnh).

5. **Editorial (ADR-053):** chuyển khối ba chỉ số (`.portfolio-project-facts`, trong `renderPortfolioV2.ts` nhánh `project.editorial`) sang **cột màu (section) ngay dưới `figure`** ảnh đại diện, nền trong suốt, chữ `--document-on-primary`, một đường kẻ `.25mm` ngăn; ảnh đại diện giữ tỉ lệ (không cắt); ảnh phụ ở cột phải rộng hết cột; cột phải bố trí lại sao cho thẻ công nghệ vẫn ở đáy, không đè footer. Không có chỉ số thì không để khung trống. Đủ cả EN / VI, `projectText` "story" và "summary". Demo của Claude: `D:\\wt\\demo-editorial\\B.png` (không vào Git).

**Không làm:** đổi layout, vị trí hay kích thước ảnh ngoài phần lề khung và ADR-053; thẻ index; CV; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Mọi hình trang dự án có khung giống trang Automation; không trang nào tràn (mọi layout × EN / VI).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3). Một tiêu chí còn hở (Technical, chữ cực dài), xem câu hỏi.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/34-portfolio-khung-anh-du-an`, code `c380ec1` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - `src/styles/portfolio-screen.css` (CSS dùng chung của Portfolio), `src/portfolio/renderPortfolioV2.ts`.
  - Test: `src/portfolio/projectFrames.test.ts` (mới), `detailN11.test.ts` (selector khung mới), 3 file snapshot (kiểm bằng máy: chỉ khác lớp bọc ảnh và vị trí chỉ số Editorial).
  - Không đổi token, theme, `vite.config.ts`; không migration, không dependency.
- Cách làm:
  - Một quy tắc khung cho `figure` của trang dự án và trang Automation (không còn bản thứ hai). Khung Editorial cũ (không viền) và Portrait cũ (nền nhạt, đệm 5 mm) dùng quy tắc chung. Classic không có `figure` nên không đổi.
  - Ảnh có thể co (`.portfolio-fit`, container query): Balanced, Editorial (hai ảnh), Technical (ảnh lớn). Chỉ co khi chữ trong cột dài; ảnh giữ nguyên tỉ lệ, nằm giữa khung, không cắt, lớp phủ màu chỉ trên ảnh. Sàn 24 mm.
  - Editorial: ba chỉ số xuống rail dưới ảnh đại diện, một đường kẻ `.25mm` on-primary; không có chỉ số thì không có khối.
  - Portrait: cột trái thu 1,5 mm để ảnh giữ nguyên cỡ; khung ôm sát ảnh và chú thích.
- `verify:admin`: đạt từ `D:\…`, 51 file / **425 test**; Admin JS 92,8 / 115,0 kB, CSS 27,1 / 28,0 kB (gzip).
- Đo tràn theo layout (`findPortfolioLayoutIssues`; 6 layout × EN / VI × dữ liệu thật, dài, cực dài × summary / story = 48 tổ hợp; "dài" = mọi tên ~105 ký tự, địa điểm / vai trò / tóm tắt / story dài; "cực dài" = thêm chỉ số rất dài):

| Layout | Mốc | Sau |
|---|---|---|
| Classic, Balanced, Portrait, Evidence | sạch | sạch |
| Editorial | tràn ở "story + cực dài" (đáy 204 mm) | **sạch cả 24** |
| Technical, dữ liệu thật | sạch | sạch |
| Technical, dài / cực dài | tràn, đáy 207 – 242 mm | **tràn y như mốc** (207 – 242 mm) |
| Tổng tổ hợp có lỗi | 10 / 48 | **8 / 48** (toàn bộ là Technical) |

- Rộng ảnh trên dữ liệu thật (mm, trước → sau; tỉ lệ không đổi): Balanced 176 → 167,5; Technical 189 → 180,5 và 95 → 86,5; Evidence 171,8 → 163,3 và 98,2 → 89,7; Portrait 113,3 → 113,2; Editorial chính 98 → 97,5, **phụ 82 → 138,5** (ADR-053). Phần hẹp đi đúng bằng lề khung, không ảnh nào co thêm.
- PDF (Editorial, Technical, Portrait): 26 / 26 trang; kích thước ảnh đọc từ file PDF khớp màn hình.
- Công cụ: `portfolio-detail-check`, `portfolio-video-link-check`, `portfolio-index-check`, `portfolio-edit-markers-check`, `portfolio-credentials-check`: **0 FAIL**.
- Checklist `ui-guidelines` §9: 1 đạt. 4 đạt trừ Technical chữ cực dài (như mốc). 5: không đổi màu, không kiểm hai preset. 6: preview Admin dùng cùng renderer; **không mở Admin để xem**. 7: EN và VI, dữ liệu dài: bảng trên. 8: kicker / tiêu đề không đổi vị trí. 9: overlay chỉ trên `.portfolio-media`, khung và chú thích không bị nhuộm. 10: không đổi kiểu chữ. 2, 3: Website không đổi.
- `docs/92` §2: UI-19 đã mở xem ảnh: Editorial (EN thật; EN và VI cực dài + story), Balanced (EN thật; VI cực dài), Technical (EN thật), Portrait, Evidence (EN thật). File dùng chung: liệt kê trên.
- Chỗ làm khác đề bài và lý do:
  - Demo B của Claude giữ ảnh phụ nhỏ; ADR-053 ghi "phóng rộng hết cột" nên làm theo ADR.
  - Thêm cơ chế ảnh co (`.portfolio-fit`), nếu không thì chuyển chỉ số và thêm khung làm tràn các tổ hợp đang sạch.
  - Với dữ liệu cực dài, ảnh đại diện Editorial co còn khoảng 46 mm rộng (vẫn nguyên ảnh).
- Cần Claude ghi vào docs khi review: `ui-guidelines` §8.4 (khung chung; ảnh được co trong khung; chỉ số Editorial trên rail).
- Câu hỏi: **Technical còn tràn với chữ cực dài, đề bài §4 đòi không trang nào tràn.**
  - Ví dụ: dự án tên ~105 ký tự trên layout Technical: tiêu đề trên cột màu cao tới 106 mm, đẩy chỉ số và tóm tắt xuống quá chân trang (đáy 207 – 242 mm). Có từ trước; không do ảnh; dữ liệu thật của bạn (tên dài nhất khoảng 50 ký tự) không bị. Admin có báo lỗi này.
  - A: nhận GD3-34 như hiện tại, ghi sổ, sửa chữ cột Technical bằng đề bài riêng. B: sửa luôn trong đề bài này (giảm cỡ tiêu đề rail hoặc cắt dòng tiêu đề / tóm tắt).
  - **Khuyến nghị A:** B đổi kiểu chữ và có thể cắt nội dung, ngoài "không đổi layout" của đề bài, cần bạn chọn kiểu trước. Cái giá của A: ai đặt tên dự án rất dài trên Technical vẫn bị tràn (có cảnh báo trước khi xuất).
  - Mẫu trả lời: "A" hoặc "B".

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `c5cfe7c` (dev server cổng 5199).
- **Token:** dự báo ~7 % (5 – 10 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` **425** test, Admin CSS 27,1 / 28,0 kB. **Dữ liệu thật, tám layout dự án × EN / VI:** 0 vấn đề bố cục; mọi `figure` (Balanced 19, Editorial / Technical / Evidence 38, Portrait 19) đều có khung, không hình nào thiếu viền (Classic, Structured, Dual không dùng `figure`). Năm công cụ `portfolio-detail / video-link / edit-markers / index / credentials` đều **0 FAIL** (`detail-check` trước đây 5 FAIL facts, W-42: giờ 0, chưa tìm nguyên nhân). **Ảnh đã mở:** Editorial (khung A, ba chỉ số trên cột xanh dưới ảnh, ảnh phụ rộng hết cột, thẻ công nghệ ở đáy), Technical (khung A).
- **Khác demo:** ảnh phụ Editorial phóng rộng hết cột đúng ADR-053 (demo chưa làm phần này): đúng.
- **Phải sửa:** không. **Nên sửa:** không.
- **Cần người vận hành chốt:** (a) **duyệt gộp** (đổi PDF); (b) Technical tràn khi tên dự án ~105 ký tự (tiêu đề cao 106 mm; có sẵn, dữ liệu thật tối đa ~50 ký tự, Admin có cảnh báo): **A** nhận và ghi sổ, sửa đề bài riêng (khuyến nghị); **B** sửa luôn bằng giảm cỡ / cắt dòng tiêu đề.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
