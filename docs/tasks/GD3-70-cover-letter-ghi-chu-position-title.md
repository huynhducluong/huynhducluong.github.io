# GD3-70 — Cover Letter: ghi rõ vai trò của ô "Position title"

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/70-position-title-hint` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 file chính + test, chỉ đổi chữ Admin, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF (chỉ chữ trong Admin).

## 1. Mục tiêu

W-131 (sổ #97). Người vận hành thắc mắc ô **Position title** (Admin › Cover letters › Content › Application details) có dùng trong thư không. Mã nguồn: ô **không in ra thân thư**; dùng cho tên tệp PDF gợi ý và tiêu đề tab của trang in (GD3-45), tìm kiếm và thẻ trong danh sách thư, kiểm tra chữ giữ chỗ; bắt buộc nhập. Người vận hành chốt **phương án A** (2026-12-12): giữ ô, **ghi rõ vai trò ngay dưới ô**, bằng tiếng Anh như mọi chữ Admin, cùng kiểu với các ghi chú ô hiện có.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` §6 (form, ghi chú dưới ô `.admin-field-hint`; mẫu đang dùng: ô Hero tagline ở `src/admin/siteWorkspace.ts`, GD3-14), UI-16 (hai ô cùng hàng không lệch), UI-14 (chữ dài, một dòng), W-114 (ghi chú ngắn đủ **một dòng**), [AGENTS §5](../../AGENTS.md) mục 1, 2, 6. Mã: `src/admin/coverLetterWorkspace.ts` (hàm `input(...)` dòng ~94; dòng ~344 dựng lưới `admin-cl-application-grid`).

## 3. Phạm vi và bước

1. Thêm **ghi chú ngắn dưới ô Position title** (class `admin-field-hint`, màu và cỡ đúng mẫu hiện có), chữ chính: **`Used for the PDF file name. Not printed in the letter.`** Nếu ở độ rộng ô thực tế (1440, 1180, 768 px, và 390 px) ghi chú xuống **hai dòng**, rút theo thang: `Used for the PDF file name. Not printed.` → `For the PDF file name; not printed.`; chọn câu dài nhất vẫn **một dòng** ở 1440 và 1180 px; ghi câu đã chọn ở mục 5. Cho phép `input(...)` nhận tham số `hint` tùy chọn (không bắt các ô khác đổi).
2. **Không đổi** nhãn, thứ tự, tính bắt buộc, tên tệp PDF, bản in hay tìm kiếm. Hai ô nằm cạnh nhau trong lưới (Company name và Position title) **không lệch hàng** sau khi thêm ghi chú: đo chênh đầu hàng ≤ 1 px ở 1440, 1180, 768 px, thử cả khi thư bị khóa (Final / Archived, ô disabled): ghi chú vẫn hiện và đọc được.
3. Test: ghi chú có trong HTML dựng ra của ô `positionTitle` và **chỉ** ở ô đó; escape đúng một lần.
4. `verify:admin` (ngân sách CSS Admin nay 27,8 / 28,0 kB: **không thêm CSS**, dùng lớp `.admin-field-hint` có sẵn); mở ảnh Admin › Cover letters ở 1440 và 768 px.

**Không làm:** in dòng "Re:" ra thư (đã loại, phương án B); đổi tên ô; thêm ghi chú cho ô khác; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Dưới ô "Position title" có ghi chú một dòng nói rõ dùng cho tên tệp PDF và không in trong thư.
- [ ] Hàng "Company name | Position title" không lệch ở 1440, 1180, 768 px, cả khi thư khóa.
- [ ] Không đổi bản in, tên tệp, kiểm tra Finalize.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- Câu ghi chú đã chọn (và độ rộng đã đo):
- `verify:admin`:
- **Chữ in mới đến từ đâu (E-012):** (chữ Admin cố định, không in ra tài liệu)
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
