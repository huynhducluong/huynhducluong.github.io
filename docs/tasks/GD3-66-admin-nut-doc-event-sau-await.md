# GD3-66 — Admin: nút bị đọc sau `await` (Publish Website, Duplicate)

> **Trạng thái:** ĐẠT (gộp 2026-12-12, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/66-nut-sau-await` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~3 file, không migration, không đổi giao diện) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF. (Admin có đổi trạng thái nút "Publishing…", Claude vẫn báo người vận hành sau khi gộp.)

## 1. Mục tiêu

W-118 (phát hiện khi review GD3-14). Trong các trình xử lý bấm nút ở Admin, `event.currentTarget` chỉ hợp lệ **trong lúc xử lý đồng bộ**; sau một `await` nó là `null`. Hai chỗ đọc nó **sau** `await`:

- `src/admin/siteWorkspace.ts`: nút Publish Website: `const publishButton = event.currentTarget` đặt **sau** `await confirmAdmin(...)` (dòng ~1736).
- `src/admin/profileDocumentWorkspace.ts`: nút Duplicate: `const button = event.currentTarget` **sau** `await` hộp nhập tiêu đề (dòng ~1554).

Hậu quả: `setButtonBusy(null, true, …)` không làm gì (nút **không** hiện "Publishing…" / "Duplicating…" và không bị khóa trong lúc chạy, nên có thể bấm lần hai), và `.finally(() => publishButton.isConnected …)` ném `TypeError` trong console sau khi xong. Publish vẫn thành công (đã kiểm khi review GD3-14). Nút Publish CV / Portfolio (`profileDocumentWorkspace.ts` ~2016) đã đọc **trước** `await`, là mẫu đúng.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` (nút bận, §6), `docs/coding-conventions.md` (§6 test), [AGENTS §5](../../AGENTS.md) mục 2 (dùng `setButtonBusy`). Mã: `src/admin/ui.ts` (`setButtonBusy`), ba file trên.

## 3. Phạm vi và bước

1. Ở mỗi trình xử lý bấm nút Admin, **đọc `event.currentTarget` (hoặc `root.querySelector`) trước `await` đầu tiên**. Sửa hai chỗ trên theo mẫu của nút Publish CV / Portfolio.
2. Rà **mọi** `event.currentTarget` trong `src/admin/*.ts` xem còn chỗ nào nằm sau `await` (đã soát sơ: `main.ts` ~2068 chưa chắc, `coverLetterWorkspace.ts` ~749 đúng). Chỉ sửa chỗ thật sự sau `await`; ghi danh sách đã rà vào mục 5.
3. Test: một test cho mỗi chỗ đã sửa (giả `confirmAdmin` / `requestAdminText` trả `true` / chuỗi sau một `await`), kiểm nút đổi nhãn "Publishing…" / "Duplicating…" ngay sau xác nhận, bị khóa trong lúc chạy và trả lại nhãn cũ sau khi xong, và **không có lỗi chưa bắt** (`unhandledrejection`).
4. `verify:admin`.

**Không làm:** đổi nhãn, giao diện, luồng publish; đổi `setButtonBusy`; thêm ô nhập; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Publish Website và Duplicate: nút hiện nhãn bận và bị khóa trong lúc chạy, về nhãn cũ sau khi xong.
- [ ] Console không còn `TypeError` sau khi Publish (Claude kiểm bằng phiên chỉ đọc hoặc test).
- [ ] Không còn `event.currentTarget` sau `await` trong `src/admin`.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–4. Mỗi bước có commit `wip`.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không hiện bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/66-nut-sau-await` · bước 4 ở `d6fe342`, báo cáo ở commit kế tiếp.
- File đã đổi: `src/admin/siteWorkspace.ts`, `src/admin/profileDocumentWorkspace.ts`, `src/admin/workspaceButtonBusy.test.ts`.
- Danh sách `event.currentTarget` đã rà (chỗ nào sau `await`, chỗ nào đúng): 28 lượt đọc trong 6 file.
  - `siteWorkspace.ts` (4) — Publish Website từng đọc sau xác nhận, đã chuyển lên trước `await`. Chọn kích thước, chọn trang và đổi ngôn ngữ Preview đều đọc đồng bộ.
  - `profileDocumentWorkspace.ts` (4) — Duplicate từng đọc sau hộp nhập tiêu đề, đã chuyển lên trước `await`. Đổi ngôn ngữ và tìm tài liệu đọc đồng bộ. Publish CV / Portfolio đã lưu nút trước xác nhận.
  - `main.ts` (16) — Hiện mật khẩu, bốn ô alt/caption, chọn ảnh tải lên, tải ảnh đã lưu, mở crop, lọc và tìm nội dung, ba form lưu dự án / lưu công cụ / tải ảnh đều đọc đồng bộ. Đăng nhập mật khẩu, gửi magic link và đổi mật khẩu lưu form trước `await`. Riêng nút crop (~2068) lưu nút trước `coverCropper.open(...)` và dùng biến đã lưu trong `.finally()`.
  - `coverLetterWorkspace.ts` (2) — Tìm thư đọc đồng bộ. Finalize (~749) lưu nút trước khi gọi `finalize(...)`.
  - `cvProjectSelection.ts` (1) và `portfolioProjectSelection.ts` (1) — Nút mở/đóng chi tiết dự án đọc đồng bộ.
- `verify:admin`: chạy một lần, đạt typecheck, 84 file / 703 test, build và ngân sách bundle. Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Test hồi quy: chạy hai handler thật với `EventTarget`, hộp thoại và repository giả. Sau xác nhận, nút đổi nhãn, có `disabled` và `aria-busy`, lượt bấm tiếp theo không mở hộp thoại, hoàn thành thì khôi phục nhãn và trạng thái. Hai test thất bại với vị trí đọc cũ và đạt trên bản sửa. Bản cũ có `TypeError` chưa bắt khi Duplicate đọc `isConnected`. Bản sửa không ghi nhận `unhandledRejection` trong cả hai test.
- Chỗ làm khác đề bài và lý do: không có. Kiểm hành vi bằng test cô lập, mọi thao tác Publish và Duplicate trong test dùng repository giả.
- Câu hỏi: không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `7c379aa`): ĐẠT sạch.** Diff mã chỉ dời hai dòng đọc nút lên trước `await` (`siteWorkspace.ts`, `profileDocumentWorkspace.ts`); thêm `workspaceButtonBusy.test.ts` (2 test hồi quy, thất bại với mã cũ). Claude chạy lại `verify:admin`: 84 file / 703 test đạt, Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB. Danh sách rà 28 lượt đọc `event.currentTarget` không còn chỗ nào sau `await`. Không migration, không đổi giao diện công khai.