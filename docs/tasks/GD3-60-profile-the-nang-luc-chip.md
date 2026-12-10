# GD3-60 — Portfolio trang Profile: mục trong thẻ năng lực là danh sách dọc (tên file giữ "chip" theo đề bài đầu)

> **Trạng thái:** GIAO CODE (tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/60-profile-chip` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #86 (W-115), [ADR-077](../../decisions/ADR-REGISTER.md) (đã **đổi sang phương án B sau demo**, 2026-12-10). Thẻ năng lực trang Profile in các mục thành một chuỗi cách nhau bằng dấu chấm giữa ("Autodesk Revit · Autodesk Civil 3D · …"), tên phần mềm dài bị bẻ giữa chừng, khó đọc. Đích: **mỗi mục một dòng** trong danh sách dọc, có **chấm tròn nhỏ màu chính** ở đầu dòng; chữ cỡ `--document-type-xs`, màu `--document-text`; khoảng cách dòng ~1,6 mm; khoảng cách từ tiêu đề thẻ tới danh sách ~3,5 mm. **Demo đã chốt:** `D:\wt\demo-chips\2-B-danh-sach-doc.png` (ngoài repo; người vận hành có thể gửi lại). **Không** dùng chip.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (đoạn ADR-077), §8.1 – §8.4, `docs/92-ui-rules.md` UI-21, UI-23, [AGENTS §5](../../AGENTS.md) mục 1, 3, 8. Mã: `src/portfolio/renderPortfolioV2.ts` (`capabilityCards` trong `renderProfile`, `tagList`, `PORTFOLIO_PROFILE_CARD_ITEMS` = 4), `src/styles/portfolio-screen.css` (thẻ `.portfolio-profile article`, `.portfolio-tags`).

**Chữ in mới:** không có chữ mới. Mỗi chip là một mục kỹ năng người vận hành nhập ở Professional Profile › Skills (đã có ô nhập).

## 3. Phạm vi và bước

1. `capabilityCards` (trong `renderProfile`) dựng các mục thành `<ul class="portfolio-profile__skills">` mỗi mục một `<li>`; giữ tối đa 4 mục mỗi thẻ và tối đa 3 thẻ; thứ tự và chữ không đổi; `escapeHtml` đúng một lần; **không** dùng `tagList`.
2. CSS dùng token `--document-*`: chấm tròn bằng `::before` (đường kính ~1,6 mm, màu `--document-primary`), chữ `--document-type-xs`; thẻ vẫn **cao bằng nhau** khi các thẻ có số mục khác nhau; không tràn thẻ, không lấn vùng an toàn; tên rất dài **xuống dòng trong cùng mục** (thụt vào sau chấm), không cắt chữ.
3. Áp cho mọi layout Profile có thẻ năng lực (Portrait và Capability); Classic không có thẻ, không đổi.
4. Test dựng (2 và 3 nhóm, nhóm có 1 và 4 mục, tên rất dài), `verify:admin`, ảnh trang Profile EN và VI (mở xem), `findPortfolioLayoutIssues` rỗng, **chữ in bằng chữ nguồn** (UI-23).

**Không làm:** đổi số thẻ hay số mục tối đa, thêm trường nhập, đổi chỉ số hay layout khác, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Mỗi mục một dòng có chấm tròn nhỏ; không còn dấu chấm giữa và không bị bẻ giữa tên (trừ khi tên dài hơn bề ngang thẻ); EN và VI.
- [ ] Các thẻ cao bằng nhau, không tràn; `findPortfolioLayoutIssues` rỗng.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3 và 4. Chromium xác nhận các thẻ cao bằng nhau và không lấn vùng an toàn trong ca hai và ba thẻ EN/VI. Test xác nhận Portrait và Capability dùng danh sách mới, Classic giữ tag cũ.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`: Đạt TypeScript, 79 file / 662 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Không thêm CSS Admin.
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
