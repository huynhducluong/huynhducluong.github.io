# GD3-61 — Admin Trash: hàng Cover Letter dùng dòng phụ người nhận · ngày ứng tuyển

> **Trạng thái:** GIAO CODE (làm **sau** GD3-60; tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/61-trash-dong-phu` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

W-116, mở rộng [ADR-075](../../decisions/ADR-REGISTER.md). Sau GD3-58 danh sách thư hiện dòng phụ "người nhận · ngày ứng tuyển", nhưng hàng thư trong màn **Trash** (`src/admin/main.ts`, mục Cover Letter được thêm ở GD3-57) vẫn in dòng phụ cũ "vị trí · công ty" lặp lại tiêu đề. Đích: hàng thư trong Trash dùng **cùng** dòng phụ.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` §14, `docs/92-ui-rules.md` UI-14, UI-16; [AGENTS §5, §6](../../AGENTS.md) (**test dùng tên giả**). Mã: `src/admin/coverLetterCardSubtitle.ts` (hàm `coverLetterCardSubtitle` của GD3-58, **dùng lại, không viết bản sao**), `src/admin/main.ts` (khoảng dòng 691: ánh xạ thư vào mục Trash; dòng "slug" / phụ của hàng và chi tiết Trash), `src/admin/coverLetterTrash.ts`. **Không thêm CSS Admin** (còn ~0,2 kB).

## 3. Phạm vi và bước

1. Hàng thư trong Trash (danh sách và khung chi tiết, nơi hiện dòng phụ) dùng `coverLetterCardSubtitle`; thiếu cả hai thì ẩn dòng; Project và Tool không đổi.
2. Test: ánh xạ mục Trash của thư cho dòng phụ đúng (đủ, thiếu người nhận, thiếu ngày); `verify:admin`; checklist admin-ui §14 từng mục và `docs/92` §2; ảnh màn Trash ở 1440, 768 (mở xem; vì dữ liệu thật chưa có thư trong Trash, dùng dữ liệu giả trong bộ nhớ, không ghi Supabase).

**Không làm:** đổi tìm kiếm, bộ lọc, nút Restore / Delete, migration.

## 4. Tiêu chí nghiệm thu

- [ ] Hàng thư trong Trash hiện "người nhận · ngày ứng tuyển", không lặp tiêu đề; cắt "…" có tooltip.
- [ ] Project và Tool trong Trash không đổi.
- [ ] `npm run verify:admin` đạt, CSS Admin không tăng.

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
