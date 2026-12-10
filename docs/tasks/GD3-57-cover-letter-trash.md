# GD3-57 — Cover Letter vào Trash 30 ngày (Draft, Final, Archived)

> **Trạng thái:** ĐẠT (gộp 2026-12-10; migration đã chạy trên production, health Healthy) · **Nhánh:** `gd3/57-cover-letter-trash` · **Ngày giao:** 2026-12-09 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: 1, 2, 3, 4 và 5. Đã sửa mục **Phải sửa (1)** của Review 1. Trigger `protect_final_cover_letter` giữ lại ngoại lệ `internal_title` từ migration `202610090001` cho cả Final và Archived, đồng thời vẫn khóa các trường nội dung.
- Người code · đã dùng trước / sau: Codex · hệ thống phiên này không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/57-cover-letter-trash` · commit `fix(GD3-57): giữ quyền đổi tên thư Final và Archived` chứa bản sửa Review 1 và báo cáo này.
- File đã đổi (ghi rõ file dùng chung):
  - Database / tác vụ dọn: `supabase/migrations/202612090001_cover_letter_trash.sql`, `supabase/functions/purge-admin-trash/index.ts` (dùng chung cho Project, Tool và Cover Letter).
  - Dùng chung: `src/types/coverLetter.ts`, `src/services/coverLetterRepository.ts`, `src/admin/main.ts`.
  - Cover Letter: `src/admin/coverLetterTrash.ts`, `src/admin/coverLetterWorkspace.ts`.
  - Test: `src/admin/coverLetterTrash.test.ts`, `src/services/coverLetterRepository.test.ts`, `src/services/coverLetterTrashMigration.test.ts`.
  - Review 1 sửa migration `202612090001_cover_letter_trash.sql` và `src/services/coverLetterTrashMigration.test.ts`.
- `verify:admin`: **ĐẠT** sau bản sửa Review 1. TypeScript, 77 file / 636 test, build và kiểm bundle đều đạt. Admin initial JS **95,1 / 115,0 kB gzip**, CSS **27,8 / 28,0 kB gzip**. Hai ca hồi quy Rename Final / Archived đều thất bại trước khi sửa trigger và đạt sau khi sửa (7/7 test cấu trúc migration và Edge Function). Chưa chạy migration trên Supabase.
- **Bước tay cho người vận hành:**
  1. Chạy `supabase/migrations/202612090001_cover_letter_trash.sql` trên Supabase production.
  2. Redeploy Edge Function bằng `supabase functions deploy purge-admin-trash --use-api`; giữ nguyên secret / lịch Cron hiện có, không cần tạo secret mới.
  3. Refresh Admin → Overview và chỉ duyệt gộp khi `System health` là **Healthy**, `Publishing database` / `Purge database access` là **Ready**, `Daily Trash cleanup` là **Active**, và `Latest scheduled run` là **Passed** (hoặc **Pending** cho tới lần chạy 02:15 Asia/Bangkok đầu tiên).
- **Checklist giao diện từng mục:** Kết quả dưới đây từ lượt triển khai ban đầu. Bản sửa Review 1 chỉ chạm SQL và test cấu trúc.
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

### Review 1 (2026-12-10, `a8d4807`)

- **Đã đọc kỹ (chưa chạy trên Supabase):** thiết kế đúng ADR-074: ba cột Trash và ràng buộc, ba RPC mở rộng thêm loại `cover_letter` (đúng quyền: `is_portfolio_admin()`, thu hồi `anon`), khôi phục giữ nguyên `status`, `save_cover_letter_draft` chặn thư Draft đã vào Trash (cũng chặn Finalize), bỏ policy xóa trực tiếp, danh sách và trang in lọc `deleted_at is null`, tác vụ dọn xử lý thêm `cover_letters` (không có Storage), health check gồm bảng thư. Migration chạy lại được.
- **Phải sửa (1) — hồi quy trong migration:** hàm `protect_final_cover_letter` viết lại trong `202612090001_cover_letter_trash.sql` **mất ngoại lệ `internal_title`** mà migration `202610090001_cover_letter_internal_title_metadata.sql` đã thêm ("tiêu đề nội bộ là siêu dữ liệu thư viện, đổi tên được kể cả thư Final / Archived"). Bản mới chỉ cho đổi `status`, `updated_at` và ba cột Trash, nên **Rename một thư Final hay Archived sẽ báo lỗi "Final cover letter content is immutable"** sau khi chạy migration. `src/services/coverLetterTrashMigration.test.ts` còn **khóa đúng lỗi này** (kỳ vọng hai mảng không có `internal_title`).
- **Cách sửa:** trong migration, thêm `'internal_title'` vào **cả hai** mảng loại trừ (nhánh `archived` và nhánh `final`): `array['internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']` và `array['status', 'internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']`; sửa test cho khớp và **thêm test** khẳng định `internal_title` có trong cả hai mảng và hàm vẫn chặn đổi các trường nội dung khác. Khi viết lại bất kỳ hàm đã có nhiều migration, **đọc bản mới nhất** của hàm đó trước ([E-013](../91-error-bank.md#e-013)). Cập nhật mục 5.
- **Chưa đo:** giao diện Trash (Move / Restore / Delete permanently) trên màn hình thật: Claude đo sau khi sửa.
- Kết luận: **PHẢI SỬA** (một mục).



### Review 2 (2026-12-10, `49b2025`)

- **Đã sửa đúng mục review 1:** `protect_final_cover_letter` có lại `internal_title` ở cả hai nhánh (Archived và Final), test kiểm đủ danh sách và chặn đổi nội dung khác; `verify:admin` đạt, 77 file / 636 test, JS 95,1 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đã đo giao diện (Admin thật, chỉ đọc; ghi bị chặn; vì migration chưa chạy trên production nên cột Trash được giả lập trong trình duyệt; phiên và ảnh đã xóa):** menu More: thư Draft có "Print / PDF · Rename · Move to Trash", thư Final có "Print / PDF · Rename · Archive · Move to Trash"; màn Trash: thẻ "Cover Letter" kèm nhãn Draft / Final, "29 days left", nút **"Restore as Draft" / "Restore as Final"** và **"Delete permanently"** (đỏ), cùng kiểu thẻ Project / Tool; bộ lọc "All content · Projects · Tools · Cover letters" không bị cắt ở 1440 và 768 px; không cuộn ngang; không lỗi console. Chữ dài cắt "…" có tooltip (UI-14).
- **Chưa đo được (cần migration trên production):** chuyển vào Trash, khôi phục, xóa hẳn và tác vụ dọn chạy thật; Claude kiểm sau khi người vận hành chạy migration (không dùng thư thật: dùng một thư Draft thử).
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** các bước tay bên dưới.
- **Bước tay của người vận hành:** (1) Supabase › SQL Editor: dán nội dung `supabase/migrations/202612090001_cover_letter_trash.sql` rồi Run (chạy lại an toàn); (2) `supabase functions deploy purge-admin-trash --use-api` (giữ nguyên secret và lịch Cron); (3) Admin › Overview: System health **Healthy**, Purge database access **Ready**, Daily Trash cleanup **Active**.
- Kết luận: **ĐẠT**, chờ migration.

- **Kiểm trên production 2026-12-10 (sau khi người vận hành chạy migration):** health xanh; một vòng Trash với thư nháp thử tên giả đạt (vào Trash đúng 30 ngày, ẩn khỏi danh sách và trang in, từ chối lưu, khôi phục về Draft, xóa hẳn; thư thật không đổi: 2 thư, Trash trống). Đổi tên thư Final: người vận hành tự thử; tôi không tạo thư Final thử trên production.
