# GD3-57 — Cover Letter vào Trash 30 ngày (Draft, Final, Archived)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-56; tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/57-cover-letter-trash` · **Ngày giao:** 2026-12-09 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018, ADR-019):** **có migration** và phải redeploy Edge Function → người vận hành chạy trên Supabase production, Admin Overview báo health tốt, **rồi mới gộp**.

## 1. Mục tiêu

W-110, [ADR-074](../../decisions/ADR-REGISTER.md): hiện thư Draft bị **xóa hẳn**, thư Final chỉ Archive được. Đích: cả ba trạng thái có **Move to Trash**, giữ 30 ngày, khôi phục về đúng trạng thái cũ, rồi tác vụ dọn xóa hẳn.

## 2. Căn cứ

- `docs/cover-letter.md`, `docs/admin-operations.md` (Trash, Cron, health), `docs/coding-conventions.md` (migration), [AGENTS §5, §6](../../AGENTS.md) (**test dùng tên giả**; hàm `security definer` kiểm `is_portfolio_admin()`, thu hồi EXECUTE của `anon` — [E-004](../91-error-bank.md#e-004)).
- Mẫu có sẵn: `supabase/migrations/202609300001_admin_trash.sql` (cột `deleted_at` / `deleted_by` / `purge_after`, ràng buộc, RPC move / restore / purge), `202610050004_purge_admin_trash_service_role.sql`, `supabase/functions/purge-admin-trash`, Trash trong `src/admin/main.ts`.
- Thư: `supabase/migrations/202609280001_cover_letters.sql` (trigger `protect_final_cover_letter`, policy "admins delete draft cover letters", bảng `cover_letter_projects` / `_tools` cascade theo thư), `src/services/coverLetterRepository.ts` (`deleteCoverLetterDraft`, `archiveCoverLetter`), `src/admin/coverLetterWorkspace.ts`, `src/cover-letter/main.ts`.

## 3. Phạm vi và bước

1. **Migration** `supabase/migrations/202612090001_cover_letter_trash.sql`: thêm ba cột và ràng buộc như Project; RPC chuyển vào Trash, khôi phục (giữ nguyên `status`), xóa hẳn (mở rộng ba RPC hiện có với loại `cover_letter` hoặc hàm riêng cùng kiểu); **trigger khóa Final chỉ cho phép đổi ba cột Trash** (mọi trường khác vẫn khóa); bỏ policy xóa trực tiếp thư Draft; quyền service-role cho tác vụ dọn. Chạy lại được an toàn (idempotent như các migration trước).
2. **Tác vụ dọn:** `purge-admin-trash` xóa cả thư hết hạn (không có file Storage).
3. **Admin:** "Move to Trash" (More, `tone: "danger"`, `confirmAdmin`) cho Draft, Final, Archived, thay "Delete draft"; danh sách thư không hiện thư đã vào Trash; màn **Trash** và số đếm Dashboard gồm Cover Letter, có **Restore** và **Delete permanently**; trang `/cover-letter/?id=` của thư trong Trash báo không có.
4. **Test:** repository và hàm thuần (lọc, nhãn, đếm), test cấu trúc migration (grant, revoke, trigger) như các test migration đang có; `verify:admin`. **Không chạy migration lên production.**
5. Báo cáo mục 5 ghi **đúng các bước tay** cho người vận hành (chạy migration, redeploy function, kiểm health). CSS Admin còn ~0,2 kB: không thêm CSS.

**Không làm:** Trash cho CV, Portfolio, Credential; đổi nội dung thư; xóa dữ liệu thật; commit secret.

## 4. Tiêu chí nghiệm thu

- [ ] Draft, Final, Archived đều vào Trash, khôi phục đúng trạng thái, Final vẫn không sửa được.
- [ ] Thư trong Trash không hiện trong danh sách, không mở / in được; tác vụ dọn xóa sau 30 ngày.
- [ ] Người chưa đăng nhập không gọi được RPC mới.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4 và 5.
- Người code · đã dùng trước / sau: Codex · hệ thống phiên này không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/57-cover-letter-trash` · commit code cuối `573241c`; commit chứa báo cáo này là commit cuối của nhánh tại lúc bàn giao.
- File đã đổi (ghi rõ file dùng chung):
  - Database / tác vụ dọn: `supabase/migrations/202612090001_cover_letter_trash.sql`, `supabase/functions/purge-admin-trash/index.ts` (dùng chung cho Project, Tool và Cover Letter).
  - Dùng chung: `src/types/coverLetter.ts`, `src/services/coverLetterRepository.ts`, `src/admin/main.ts`.
  - Cover Letter: `src/admin/coverLetterTrash.ts`, `src/admin/coverLetterWorkspace.ts`.
  - Test: `src/admin/coverLetterTrash.test.ts`, `src/services/coverLetterRepository.test.ts`, `src/services/coverLetterTrashMigration.test.ts`.
- `verify:admin`: **ĐẠT** sau bản sửa UI cuối — TypeScript đạt; 77 file / 634 test đạt; build đạt; Admin initial JS **95,1 / 115,0 kB gzip**, CSS **27,8 / 28,0 kB gzip**; không thêm CSS. Đã phải chạy lại cổng đầy đủ sau khi phép kiểm 768 px phát hiện và sửa nhãn bộ lọc bị cắt.
- **Bước tay cho người vận hành:**
  1. Chạy `supabase/migrations/202612090001_cover_letter_trash.sql` trên Supabase production.
  2. Redeploy Edge Function bằng `supabase functions deploy purge-admin-trash --use-api`; giữ nguyên secret / lịch Cron hiện có, không cần tạo secret mới.
  3. Refresh Admin → Overview và chỉ duyệt gộp khi `System health` là **Healthy**, `Publishing database` / `Purge database access` là **Ready**, `Daily Trash cleanup` là **Active**, và `Latest scheduled run` là **Passed** (hoặc **Pending** cho tới lần chạy 02:15 Asia/Bangkok đầu tiên).
- **Checklist giao diện từng mục:**
  1. Admin §14.1 — **Đạt:** `verify:admin` đạt như trên.
  2. §14.2 — **Đạt:** Move / Restore / Delete permanently dùng cùng renderer và mẫu hành động Trash hiện có của Project / Tool; khác biệt có chủ ý là Cover Letter khôi phục đúng Draft / Final / Archived.
  3. §14.3 — **Đạt:** kiểm cả header comfortable và compact trên Cover Letter.
  4. §14.4 — **Đạt:** đo và mở ảnh ở 1440×731, 1180×800 và 768×1024; không có cuộn ngang trang hay phần tử thuộc vùng nội dung vượt mép. Ảnh chỉ dùng dữ liệu giả `Example…`, lưu tạm rồi đã xóa.
  5. §14.5 — **Đạt:** hành động mới là `button` / `select` native, có text hoặc `aria-label`; phép đo báo 0 nút nhìn thấy thiếu tên truy cập.
  6. §14.6 — **Đạt:** bộ lọc bốn loại dùng `renderAdminSelectControl` và chevron dùng chung; bản bốn nút ban đầu bị cắt ở 768 px đã được thay tại `573241c`.
  7. §14.7 — **Đạt / không có dialog mới:** xác nhận phá hủy dùng `confirmAdmin`, `tone: "danger"`, cùng dialog dùng chung.
  8. §14.8 — **Không áp dụng:** không tạo loại preview file mới; print preview hiện có đọc qua `getCoverLetter`, nay lọc `deleted_at is null` nên thư trong Trash không mở / in được.
  9. §14.9 — **Đạt:** thử internal title khoảng 120 ký tự ở ba độ rộng; title dữ liệu cắt gọn và có tooltip; `scrollWidth <= clientWidth`, không tràn container nhìn thấy.
  10. §14.10 — **Đạt / không có form hay card mới:** chi tiết Trash dùng card và trạng thái có sẵn; hành động phá hủy giữ màu / vị trí hiện có.
  11. §14.11 — **Không áp dụng:** không thêm thao tác nhảy trong cùng workspace; Restore đổi workspace bằng route Admin rồi nạp đúng thư vừa khôi phục.
  12. §14.12 — **Không áp dụng:** không sửa hàng form; ba trạng thái thư và hai mật độ header đã được kiểm trong container thật.
  13. §14.13 — **Không áp dụng:** không sửa danh sách file upload / pending.
  14. §14.14 — **Đạt:** số đếm Dashboard / nav Trash gồm Cover Letter; bộ lọc Cover letters cho đúng 3 thư giả đủ điều kiện, không thêm collection `shown` / `selected`.
  15. §14.15 — **Đạt:** bốn lựa chọn loại nội dung dùng select, không dùng segmented control quá ba option.
  16. §14.16 — **Không áp dụng:** không thêm disclosure group hay `.admin-field-static`.
  - `docs/92` §2 — **Đạt:** đã áp UI-02 / UI-06 / UI-13 / UI-14 / UI-16; kiểm trong container thật với Draft, Final, Archived và tên dài; ở cả ba viewport đo 0 cuộn ngang, 0 phần tử nội dung vượt mép, 0 nút thiếu tên. File dùng chung đã đổi được liệt kê ở trên; không đổi `admin-ui.css`, token, theme hay `vite.config.ts`; không còn lỗi UI mới chưa xử lý.
- Chỗ làm khác đề bài và lý do: Không. Có thêm guard `deleted_at is null` cho `save_cover_letter_draft` để tab cũ không sửa / Finalize một Draft sau khi tab khác đã đưa thư vào Trash; đây là điều kiện phía database để đạt tiêu chí “thư trong Trash không mở / in / sửa được”.
- Câu hỏi: Không.

## 6. Review của Claude

(chưa review)
