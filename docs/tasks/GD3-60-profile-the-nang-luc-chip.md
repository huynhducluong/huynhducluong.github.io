# GD3-60 — Portfolio trang Profile: mục trong thẻ năng lực là chip

> **Trạng thái:** GIAO CODE (làm **sau** GD3-59; tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/60-profile-chip` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #86 (W-115), [ADR-077](../../decisions/ADR-REGISTER.md) phương án A. Thẻ năng lực trang Profile in các mục thành một chuỗi cách nhau bằng dấu chấm giữa ("Autodesk Revit · Autodesk Civil 3D · …"), tên phần mềm dính nhau, khó đọc. Đích: **mỗi mục là một chip** có viền, cùng kiểu chip đang dùng ở trang công cụ (`portfolio-tags`, hàm `tagList`), xuống dòng được.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (đoạn ADR-077), §8.1 – §8.4, `docs/92-ui-rules.md` UI-21, UI-23, [AGENTS §5](../../AGENTS.md) mục 1, 3, 8. Mã: `src/portfolio/renderPortfolioV2.ts` (`capabilityCards` trong `renderProfile`, `tagList`, `PORTFOLIO_PROFILE_CARD_ITEMS` = 4), `src/styles/portfolio-screen.css` (thẻ `.portfolio-profile article`, `.portfolio-tags`).

**Chữ in mới:** không có chữ mới. Mỗi chip là một mục kỹ năng người vận hành nhập ở Professional Profile › Skills (đã có ô nhập).

## 3. Phạm vi và bước

1. `capabilityCards` dựng mỗi mục thành chip bằng `tagList` (hoặc cùng lớp `portfolio-tags`); giữ tối đa 4 mục mỗi thẻ và tối đa 3 thẻ; thứ tự và chữ không đổi; `escapeHtml` đúng một lần.
2. CSS dùng token `--document-*`; thẻ vẫn **cao bằng nhau** khi các thẻ có số chip khác nhau (như hiện nay); không tràn thẻ, không lấn vùng an toàn.
3. Áp cho mọi layout Profile có thẻ năng lực (Portrait và Capability); Classic không có thẻ, không đổi.
4. Test dựng (2 và 3 nhóm, nhóm có 1 và 4 mục, tên rất dài), `verify:admin`, ảnh trang Profile EN và VI (mở xem), `findPortfolioLayoutIssues` rỗng, **chữ in bằng chữ nguồn** (UI-23).

**Không làm:** đổi số thẻ hay số mục tối đa, thêm trường nhập, đổi chỉ số hay layout khác, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Mỗi mục là một chip; không còn dấu chấm giữa; EN và VI.
- [ ] Các thẻ cao bằng nhau, không tràn; `findPortfolioLayoutIssues` rỗng.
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
