# GD3-54 — Portfolio Input to Geometry: tên công cụ dài không đè footer

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/54-flow-ten-dai` từ `main` · **Ngày giao:** 2026-12-08 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Mục "Nên sửa" còn lại của [GD3-53](GD3-53-don-canh-bao-cover-letter-va-dong-trung-credential.md) (review 3): trang `automation.input-geometry` với tên công cụ ~75 ký tự (tiêu đề hai dòng) làm đáy dải ba cột **đè lên footer**: không Video lấn 5,5 mm; có Video và chữ ~230 ký tự + 7 thẻ lấn 7,7 mm. EN và VI.

## 2. Căn cứ

`docs/92-ui-rules.md` **UI-23** (nhường bằng ảnh, không bằng chữ; so chữ in với chữ nguồn), UI-21, `docs/ui-guidelines.md` §6 (Input to Geometry), ADR-062, ADR-066. Mã: `src/portfolio/renderPortfolioV2.ts` (nhánh `automation.input-geometry`), `src/styles/portfolio-screen.css` (`.portfolio-automation__media-flow`, biến thể có `.portfolio-video-link` 108 mm), `src/portfolio/textFit.ts` (bước chạy sau khi font và ảnh ổn định).

## 3. Phạm vi và bước

1. Bước đo trong trình duyệt (cùng chỗ gọi `fitPortfolioText`): nếu đáy dải `.portfolio-automation__flow-details` vượt vùng an toàn thì **thu bề rộng khung ảnh** từng nấc (biến CSS, ví dụ 120 → 108 → 96 → 84 mm, giữ 4 : 3, căn giữa) cho tới khi vừa. **Không** đụng chữ, không cho dải co lại, không `flex: 1; min-height: 0` trên dải.
2. Trang vừa sẵn (tên ngắn) giữ nguyên 120 mm (108 mm khi có Video) như hiện nay.
3. Test: hàm thuần chọn nấc; test dựng 5 ca (tên ngắn / dài × có / không Video, và dài + Video + chữ ~230 ký tự + 7 thẻ), EN và VI: **chữ in bằng chữ nguồn** và `findPortfolioLayoutIssues` rỗng; mở ảnh ca dài nhất.
4. `verify:admin`, báo cáo.

**Không làm:** đổi chữ, đổi cỡ chữ ca có ảnh, đổi layout khác, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Năm ca, EN và VI: chữ nguyên văn, không đè footer, `findPortfolioLayoutIssues` rỗng.
- [ ] Tên ngắn không đổi (khung 120 mm).
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
