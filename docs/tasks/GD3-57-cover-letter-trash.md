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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- **Bước tay cho người vận hành:**
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
