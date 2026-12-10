# GD3-58 — Admin Cover letters: dòng phụ của thẻ thư không lặp tiêu đề

> **Trạng thái:** GIAO CODE (làm **sau** GD3-57) · **Nhánh:** `gd3/58-cover-letter-the-thu` từ `main` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

Sổ #84 (W-113), [ADR-075](../../decisions/ADR-REGISTER.md): thẻ thư trong danh sách (ngăn kéo "Cover letters") có tiêu đề nội bộ "vị trí - công ty" và **dòng phụ lặp lại đúng chữ đó** (vị trí · công ty), cả hai bị cắt "…". Đích: dòng phụ = **người nhận · ngày ứng tuyển** (ví dụ "Jane Doe · 29 Sep 2026"); thiếu người nhận thì chỉ ngày; dòng "Updated …" giữ nguyên.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` §14, `docs/92-ui-rules.md` UI-14 (cắt "…" có tooltip), UI-16, UI-18, [AGENTS §5, §6](../../AGENTS.md) (**test dùng tên giả**, không tên thật). Mã: `src/admin/coverLetterWorkspace.ts` (dựng thẻ thư trong danh sách), `formatAdminDate` (`src/admin/ui.ts`). **Không thêm CSS Admin** (còn ~0,2 kB).

## 3. Phạm vi và bước

1. Hàm thuần dựng dòng phụ từ `recipientName` và `applicationDate` (định dạng ngày như các chỗ khác của Admin); test: đủ, thiếu người nhận, thiếu ngày, chuỗi rất dài.
2. Thẻ dùng hàm đó; một dòng, cắt "…" có `title` đầy đủ; bỏ dòng phụ cũ (vị trí · công ty).
3. Tìm kiếm trong ngăn kéo vẫn khớp công ty, vị trí, tiêu đề (không đổi).
4. `verify:admin`, checklist admin-ui §14 từng mục và `docs/92` §2; ảnh danh sách ở 1440, 1180, 390 (mở xem).

**Không làm:** đổi tiêu đề nội bộ, tìm kiếm, bố cục thẻ, migration.

## 4. Tiêu chí nghiệm thu

- [ ] Dòng phụ là người nhận · ngày, không còn lặp tiêu đề; không tràn, có tooltip khi bị cắt.
- [ ] `npm run verify:admin` đạt, CSS Admin không tăng.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3 và 4. Kiểm trong Chromium bằng dữ liệu giả: tìm theo công ty, vị trí và tiêu đề đều trả đúng thẻ ở cả ba chiều rộng. Tìm theo người nhận vẫn không khớp như trước.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`: Đạt TypeScript, 78 file / 642 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip. CSS 27,8 / 28,0 kB gzip, giữ nguyên asset CSS Admin `admin-BJ6VyLaJ.css`.
- Công cụ đo (mốc → sau): Chromium qua Playwright, dữ liệu giả, container Admin thật, múi giờ America/Los_Angeles. Ở 1440 / 1180 / 390 px, dòng dài có bề rộng nội dung 1.252 → 1.089 px trong khung 208 / 208 / 166 px, thẻ cao 91 → 91 px. Cả hai mật độ header đều giữ `nowrap`, `overflow: hidden` và `text-overflow: ellipsis`, giống dòng phụ của thẻ Project trong Trash. Hộp dòng phụ và thẻ đều nằm trong khung, tooltip khớp toàn văn. Đã mở ảnh ngăn kéo ở cả ba chiều rộng, lưu ảnh giả ngoài Git.
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
