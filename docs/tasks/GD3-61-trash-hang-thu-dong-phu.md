# GD3-61 — Admin Trash: hàng Cover Letter dùng dòng phụ người nhận · ngày ứng tuyển

> **Trạng thái:** ĐẠT (gộp 2026-12-12, review sạch) · **Nhánh:** `gd3/61-trash-dong-phu` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
  - Bước 1 — ánh xạ thư trong Trash qua `coverLetterCardSubtitle`, dùng dòng phụ cho danh sách và khung chi tiết, ẩn khi thiếu cả người nhận và ngày; commit `d68c03f`.
  - Bước 2 — thêm test đủ / thiếu từng phần, chạy cổng kiểm và đo giao diện; commit `e9a36c0`.
- Người code · đã dùng trước / sau: Codex · môi trường không hiển thị số token trước / sau.
- Nhánh, commit cuối: `gd3/61-trash-dong-phu` · code cuối `e9a36c0`.
- File đã đổi (ghi rõ file dùng chung):
  - `src/admin/coverLetterTrash.ts` — **file dùng chung**: thêm ánh xạ `coverLetterTrashListItem`, gọi `coverLetterCardSubtitle` thay vì lặp formatter.
  - `src/admin/main.ts` — danh sách và chi tiết Trash dùng dòng phụ đã ánh xạ; dòng rỗng không render. Không đổi ánh xạ Project / Tool.
  - `src/admin/coverLetterTrash.test.ts` — test ánh xạ và contract Admin.
  - Không đổi CSS, token, theme hay `vite.config.ts`.
- `verify:admin`: đạt — typecheck, 79 file / 667 test, build và ngân sách bundle. Lần đầu dừng ở import `CoverLetterRecord` không còn dùng; đã bỏ import và chạy lại toàn bộ đạt.
- Công cụ đo (mốc → sau):
  - Nội dung: `vị trí · công ty` / chữ giữ chỗ → `người nhận · ngày ứng tuyển`; đủ: `Example Recipient · 10 Dec 2026`, thiếu người nhận: `10 Dec 2026`, thiếu ngày: `Example Recipient`, thiếu cả hai: không có dòng phụ.
  - Playwright với auth và response Cover Letter giả trong bộ nhớ, không gọi ghi Supabase; đã chụp và **mở xem** Trash ở 1440 × 731, 1180 × 800 và 768 × 1024. Ảnh / script tạm đã xóa, không vào Git.
  - Chuỗi dài: khung / độ rộng chữ lần lượt 186 / 833 px (1440), 130 / 833 px (1180), 130 / 833 px (768); cả ba cắt `…`, `title` giữ đúng toàn chuỗi; cuộn ngang `false` ở cả ba. Khung chi tiết hiện đủ cùng chuỗi.
  - CSS Admin: 27,8 kB gzip → 27,8 kB gzip; diff CSS 0 B.
- **Checklist giao diện từng mục:**
  - Admin §14.1 **Đạt** — `verify:admin` đạt như trên.
  - §14.2 **Đạt** — Trash dùng cùng `coverLetterCardSubtitle` và cấu trúc `strong + small[title]` với màn anh em Cover Letters; test khóa Project / Tool giữ `slug` cũ.
  - §14.3 **Không áp dụng** — không đổi header hay mật độ comfortable / compact.
  - §14.4 **Đạt** — đã mở xem 1440, 1180 và 768; không tràn ngang.
  - §14.5 **Không áp dụng** — không thêm / đổi điều khiển; nút chọn, Restore và Delete giữ nguyên.
  - §14.6 **Không áp dụng** — không thêm / đổi dropdown.
  - §14.7 **Không áp dụng** — không thêm / đổi dialog.
  - §14.8 **Không áp dụng** — không đổi preview / output file.
  - §14.9 **Đạt** — thử tên người nhận dài; danh sách cắt `…`, tooltip bằng toàn chuỗi; số đo ghi trên.
  - §14.10 **Không áp dụng** — không thêm trường hay card mới; chỉ đổi nội dung dòng phụ trong card có sẵn.
  - §14.11 **Không áp dụng** — không thêm hành vi nhảy / reveal.
  - §14.12 **Không áp dụng** — không chạm hàng form hay toggle.
  - §14.13 **Không áp dụng** — không chạm danh sách upload.
  - §14.14 **Không áp dụng** — không chạm danh sách lựa chọn / số đếm.
  - §14.15 **Không áp dụng** — không thêm lựa chọn option.
  - §14.16 **Không áp dụng** — không chạm disclosure group.
  - `docs/92` §2.1 **Đạt** — đã chạy đủ 16 mục Admin ở trên.
  - §2.2 **Đạt** — UI-14: chuỗi dài co trong button, cắt `…`, có tooltip; UI-16: ghi từng mục và đối chiếu màn anh em Cover Letters / loại Project / Tool.
  - §2.3 **Đạt** — kiểm trong container Trash thật; thay đổi không có trạng thái toggle.
  - §2.4 **Đạt** — dùng tên giả dài và ngày giả; không có dữ liệu riêng tư.
  - §2.5 **Đạt** — có số đo 1440 / 1180 / 768 và mở ảnh ở cả ba cỡ.
  - §2.6 **Đạt** — file dùng chung đã liệt kê; không đổi CSS / token / theme / Vite.
  - §2.7 **Đạt** — không phát hiện lỗi giao diện mới trong phạm vi thay đổi.
- Chỗ làm khác đề bài và lý do: không có.
- Câu hỏi: không có.

## 6. Review của Claude

### Review 1 (2026-12-12, `ff07602`)

- **`verify:admin` đạt:** 79 file / 667 test, JS 95,2 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đọc diff:** hàng thư trong Trash dùng đúng hàm `coverLetterCardSubtitle` của GD3-58 qua `coverLetterTrashListItem` (không bản sao); thiếu cả hai thì ẩn dòng phụ ở danh sách và khung chi tiết; Project và Tool không đổi (vẫn `slug`). Test ánh xạ: đủ, thiếu người nhận, thiếu ngày, rỗng.
- **Giao diện:** người code đã đo và mở ảnh ở 1440, 1180, 768 bằng dữ liệu giả trong bộ nhớ (cắt "…" có tooltip, không tràn). Claude **không đo lại** giao diện (thay đổi chỉ là đổi chuỗi dòng phụ, dùng chung hàm đã đo ở GD3-58).
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không (chỉ Admin, không migration).
- Kết luận: **ĐẠT**, Claude tự gộp (ADR-018).
