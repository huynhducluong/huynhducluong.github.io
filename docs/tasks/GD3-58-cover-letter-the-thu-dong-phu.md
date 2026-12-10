# GD3-58 — Admin Cover letters: dòng phụ của thẻ thư không lặp tiêu đề

> **Trạng thái:** ĐẠT (gộp 2026-12-10, review sạch) · **Nhánh:** `gd3/58-cover-letter-the-thu` từ `main` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/58-cover-letter-the-thu`. Commit WIP cuối `87ffc2a`, tiếp theo là commit báo cáo này.
- File đã đổi (ghi rõ file dùng chung): `src/admin/coverLetterCardSubtitle.ts` và test cùng tên, `src/admin/coverLetterWorkspace.ts`, mục 5 của đề bài. Dùng lại `formatAdminDate` trong `src/admin/ui.ts` và CSS hiện có của thẻ thư. Không có file dùng chung thay đổi.
- `verify:admin`: Đạt TypeScript, 78 file / 642 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip. CSS 27,8 / 28,0 kB gzip, giữ nguyên asset CSS Admin `admin-BJ6VyLaJ.css`.
- Công cụ đo (mốc → sau): Chromium qua Playwright, dữ liệu giả, container Admin thật, múi giờ America/Los_Angeles. Ở 1440 / 1180 / 390 px, dòng dài có bề rộng nội dung 1.252 → 1.089 px trong khung 208 / 208 / 166 px, thẻ cao 91 → 91 px. Cả hai mật độ header đều giữ `nowrap`, `overflow: hidden` và `text-overflow: ellipsis`, giống dòng phụ của thẻ Project trong Trash. Hộp dòng phụ và thẻ đều nằm trong khung, tooltip khớp toàn văn. Đã mở ảnh ngăn kéo ở cả ba chiều rộng, lưu ảnh giả ngoài Git.
- **Checklist giao diện từng mục:**
  1. §14.1 — Đạt. `verify:admin` xanh.
  2. §14.2 — Đạt. Dòng phụ riêng theo ADR-075, dùng chung kiểu chữ và cắt gọn với thẻ Project trong Trash. Đã so thuộc tính CSS ở cả ba chiều rộng.
  3. §14.3 — Đạt. Đo comfortable và compact, xác nhận trạng thái nút đổi mật độ.
  4. §14.4 — Đạt. Đo 1440, 1180 và 390 px. Mở xem cả ba ảnh ngăn kéo.
  5. §14.5 — Đạt trong phạm vi. Không thêm điều khiển. Kiểm mở ngăn kéo bằng Enter, đóng bằng Escape. Focus tự động vào ô tìm kiếm không xảy ra trong phép thử headless ở cả `main` và nhánh này.
  6. §14.6 — Không áp dụng. Không có dropdown mới.
  7. §14.7 — Không áp dụng. Không sửa dialog.
  8. §14.8 — Không áp dụng. Không sửa preview hay nội dung in.
  9. §14.9 — Đạt. Tên giả dài 144 ký tự có dấu ngoặc nhọn, ngoặc kép và `&`. Trình duyệt đọc đúng toàn văn trong tooltip, dòng hiện một hàng với dấu “…”. Số đo trước và sau ở trên.
  10. §14.10 — Đạt trong phạm vi. Dùng thẻ hiện có, dòng phụ đủ dữ liệu vẫn cao một hàng, trạng thái Draft và hàng được chọn thể hiện như cũ. Không thêm trường.
  11. §14.11 — Không áp dụng. Không thêm thao tác điều hướng hoặc cuộn.
  12. §14.12 — Không áp dụng. Không sửa hàng form.
  13. §14.13 — Không áp dụng. Không sửa upload hay mục pending.
  14. §14.14 — Không áp dụng. Không sửa danh sách chọn hoặc hiện trong tài liệu.
  15. §14.15 — Không áp dụng. Không thêm nhóm lựa chọn theo hàng.
  16. §14.16 — Không áp dụng. Không sửa disclosure group.
  - `docs/92` §2.1–2.7 — Checklist Admin ở trên. Đã đối chiếu UI-14, UI-16 và UI-18 trong ngăn kéo thật, cả hai mật độ, với dữ liệu giả dài. Có số đo trước và sau, không sửa file dùng chung. Không thấy lỗi UI mới trong phần thay đổi.
- Chỗ làm khác đề bài và lý do: Không. Khi thiếu ngày thì hiện người nhận nếu có. Khi thiếu cả hai thì bỏ dòng phụ. Cả hai ca đều đã kiểm bằng test và trình duyệt.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-10, `5230848`)

- **`verify:admin` đạt:** 78 file / 642 test, JS 95,1 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đo trên Admin thật (chỉ đọc, ghi bị chặn; phiên và ảnh đã xóa), 1440, 1180, 390 px:** dòng phụ là **người nhận · ngày ứng tuyển** (ví dụ "<người nhận> · 29 Sept 2026"), không còn lặp tiêu đề; dòng "Updated 10 Dec 2026" giữ nguyên; thẻ cao 91 px đều nhau; tiêu đề dài cắt "…" có tooltip; không cuộn ngang; không lỗi console. Ảnh 390 px đã mở xem.
- **Ghi nhận (hỏi người vận hành, không phải lỗi):** ô tìm kiếm không tự nhận focus khi mở ngăn kéo, giống `main`; dòng phụ của màn Trash vẫn lặp tiêu đề (đề bài chỉ sửa danh sách thư).
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không (chỉ Admin, không migration).
- Kết luận: **ĐẠT**, Claude tự gộp (ADR-018).

