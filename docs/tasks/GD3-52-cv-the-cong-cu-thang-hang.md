# GD3-52 — CV: thẻ công cụ cao bằng nhau, hàng thẻ công nghệ thẳng hàng (nhóm N54)

> **Trạng thái:** ĐẠT (gộp 2026-12-08, người vận hành duyệt) · **Nhánh:** `gd3/52-cv-the-cong-cu` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF CV → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #79 (W-105), [ADR-069](../../decisions/ADR-REGISTER.md) phương án A. CV trang 2: hai thẻ công cụ xanh (`.cv-tool`, `src/cv/renderCv.ts` ~dòng 185, danh sách `.cv-tool__technologies`) có hàng thẻ công nghệ lệch nhau tùy số dòng Solution (thẻ "BIM Classification Engine" cao nhất). Các thẻ cùng hàng **cao bằng nhau**, hàng thẻ công nghệ **ghim xuống đáy thẻ**.

## 2. Căn cứ

`docs/ui-guidelines.md` §6, §9, `docs/92-ui-rules.md` UI-08, UI-16, UI-21, UI-22; [AGENTS §5](../../AGENTS.md) mục 1, 8. CSS CV: `src/styles/cv-*.css`. Công cụ: `tools/cv-close-check.mjs`, `tools/public-document-fit-check.mjs`.

## 3. Phạm vi

1. Lưới các thẻ công cụ kéo giãn bằng nhau (`align-items: stretch`); thẻ là cột flex, khối thẻ công nghệ `margin-top: auto`. Dùng token `--document-*`, không giá trị cứng; không đổi khoảng cách các khối khác.
2. Áp cho 1, 2 và 3 thẻ cùng hàng; thẻ một mình không bị kéo cao vô lý. Vẫn trong vùng an toàn A4, không tràn (`findPortfolioLayoutIssues`-tương đương của CV / `cv-close-check`).
3. Test CSS dương (E-002) cho quy tắc; ảnh CV trang 2 EN và VI (mở xem), so với mốc hiện tại.
4. `verify:admin`; checklist ui-guidelines §9 và docs/92 §2.

**Không làm:** đổi nội dung, thứ tự, số công cụ trên CV.

## 4. Tiêu chí nghiệm thu

- [ ] Hàng thẻ công nghệ của các thẻ cùng hàng thẳng nhau ở EN và VI; thẻ cao bằng nhau.
- [ ] CV vẫn đúng số trang, không tràn; `cv-close-check` PASS.
- [ ] `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước:
  1. CSS: lưới `.cv-selected-tools` kéo giãn theo hàng; `.cv-tool` là cột flex; `.cv-tool__technologies` ghim đáy bằng `margin-top: auto`.
  2. Test CSS dương và đo ca 1 / 2 / 3 thẻ; chụp, mở xem CV trang 2 EN / VI và so trước / sau.
  3. Chạy công cụ fit, kiểm preview Admin EN / VI, `verify:admin` và checklist giao diện.
  4. Sửa Review 1: giữ khe tối thiểu 2 mm phía trên hàng chip; dùng selector `.cv-page .cv-tool__technologies` để thắng reset `.cv-page ul`; mở lại ảnh và đo khe từng thẻ EN / VI.
- Người code · đã dùng trước / sau: Codex · phiên này không cung cấp chỉ số token trước / sau.
- Nhánh, commit cuối: `gd3/52-cv-the-cong-cu` · `be5412a` (sửa Review 1; `2ca154d` là bước thêm khe và test trước khi phép đo phát hiện cần tăng độ đặc hiệu selector).
- File đã đổi (ghi rõ file dùng chung): `src/styles/cv-screen.css` (dùng chung CV công khai và preview CV trong Admin); `src/cv/toolCards.test.ts`; file đề bài này (chỉ mục 5).
- `verify:admin`: PASS — TypeScript; 73 file / 595 test; build; ngân sách Admin JS 94,3 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - `npx.cmd vitest run src/cv/toolCards.test.ts`: PASS 1 / 1; test khóa `stretch`, cột flex, ghim đáy, selector thắng reset và khe 2 mm.
  - Đo Chrome CV trang 2 lượt đầu: EN lệch đỉnh / đáy hàng công nghệ `14,41 px → 0 px`; VI `0 px → 0 px`; chiều cao hai thẻ lệch `0 px → 0 px`. Ca 1 thẻ không bị kéo sang chiều cao hàng khác; ca 3 thẻ có hai hàng, hai thẻ hàng đầu lệch `0 px`.
  - Đo lại sau Review 1, đã mở ảnh EN / VI rồi xóa ảnh tạm: khe từ đáy Solution đến chip đầu tiên EN `[0; 14,41] px → [7,55; 21,95] px`, VI `[0; 0] px → [7,55; 7,55] px`; đỉnh hàng chip, đáy danh sách và chiều cao hai thẻ đều lệch `0 px`; cả hai ngôn ngữ vẫn 2 trang, 0 tràn.
  - `node tools/cv-close-check.mjs --section=years`: All PASS — CV EN / VI đều 2 trang, 0 trang tràn; các phép Year liên quan cũng đạt.
  - `node tools/public-document-fit-check.mjs`: All PASS — CV / Portfolio ở toàn bộ cỡ 320–1440 px; CV in rộng 794 px = 210 mm; không cuộn ngang, tỉ lệ và toolbar đạt.
  - `node tools/preview-language-check.mjs`: All PASS — preview Website, CV và Portfolio đổi EN / VI đúng; CV đạt cả bấm ngay sau tải, sau ổn định và hai lần bấm nhanh.
- **Checklist giao diện từng mục:**
  - `ui-guidelines.md` §9: (1) đạt `verify:admin`; (2)–(3) không áp dụng — không đổi Website; (4) đạt — CV EN / VI 2 trang, 0 tràn, ảnh trang 2 đã mở xem, khổ in 210 mm; (5) không áp dụng — không đổi theme / màu; (6) đạt — CSS CV dùng chung với preview Admin, kiểm EN / VI đạt, không đổi cơ chế Fit; (7)–(9) không áp dụng — không đổi layout Portfolio; (10) đạt — chỉ dùng typography / màu `--document-*`, CV EN / VI vẫn 2 trang.
  - `docs/92-ui-rules.md` §2: (1) đã chạy checklist §9; (2) UI-08 / UI-16 / UI-21 / UI-22 đã áp — hàng thẳng theo hàng, ảnh đã mở xem, đo cả khe trên chip, không cắt chữ, đo ca 1 / 2 / 3 thẻ; (3) đã kiểm trong trang CV thật, không có toggle liên quan; (4) đã kiểm dữ liệu publish thực tế, gồm BIM Classification Engine là Solution dài nhất; (5) đã ghi số đo khe, độ lệch và overflow ở trên; (6) file dùng chung là `src/styles/cv-screen.css`; (7) không phát hiện lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: Không.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-08, `bce2ce0`)

- **`verify:admin` đạt:** 73 file / 595 test; `cv-close-check --section=years` và `public-document-fit-check` All PASS.
- **Đo CV trang 2 (bản publish thật, chỉ đọc), EN và VI:** hai thẻ cao bằng nhau, hàng thẻ công nghệ thẳng nhau (lệch 0 px), 2 trang, 0 tràn. Mục tiêu của đề bài đạt.
- **Phải sửa (1) — hồi quy:** khoảng cách giữa đoạn Solution và hàng thẻ công nghệ còn **0 px** ở thẻ cao nhất (EN: [0 ; 14,4] px) và ở **cả hai thẻ** bản VI ([0 ; 0] px); trên `main` là `margin-top: 2mm`. Chữ "…to Google Sheets." dính sát chip "C#" (thấy rõ ở ảnh). Nguyên nhân: `margin-top: 2mm` bị thay bằng `auto`, mà `auto` bằng 0 khi thẻ không còn chỗ thừa. Sửa: giữ khoảng tối thiểu 2 mm cùng với ghim đáy (ví dụ `margin-top: auto !important; padding-top: 2mm;`, hoặc đặt khoảng cách ở đoạn chữ phía trên); sau sửa đo gap ≥ ~7 px ở mọi thẻ EN và VI, hàng thẻ vẫn thẳng, CV vẫn 2 trang không tràn. Thêm vào test CSS điều kiện giữ khoảng tối thiểu (E-002), và ghi số đo gap vào mục 5.
- **Nên sửa:** không. **Cần người vận hành chốt:** chưa (sau khi sửa: duyệt gộp vì đổi PDF CV).
- **Bài học đo (UI-16):** đo "thẳng hàng" mà không đo khoảng cách với khối phía trên nên Codex không thấy; đã mở ảnh nhưng không soi khe này. Claude sẽ đo cả khe trên / dưới khi review hàng ghim đáy.
- Kết luận: **PHẢI SỬA**.

### Review 2 (2026-12-08, `11a0bf8`)

- **Đã sửa đúng mục review 1:** khe từ đoạn Solution tới chip đầu tiên **7,5 px (= 2 mm)** ở thẻ cao nhất, EN [7,5 ; 22] px, VI [7,5 ; 7,5] px; hàng chip vẫn thẳng, hai thẻ cao bằng nhau (EN 164 px, VI 149,6 px); CV 2 trang, 0 tràn. Ảnh EN đã mở xem. (Phép đo dùng mép chip đầu tiên: khoảng cách nay nằm trong `padding-top` của danh sách.)
- `verify:admin` đạt (73 file / 595 test, JS 94,3 / 115,0 kB, CSS 27,8 / 28,0 kB); `cv-close-check --section=years` và `public-document-fit-check` All PASS.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF CV).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
