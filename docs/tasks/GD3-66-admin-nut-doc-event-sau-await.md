# GD3-66 — Admin: nút bị đọc sau `await` (Publish Website, Duplicate)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/66-nut-sau-await` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~3 file, không migration, không đổi giao diện) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- Danh sách `event.currentTarget` đã rà (chỗ nào sau `await`, chỗ nào đúng):
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
