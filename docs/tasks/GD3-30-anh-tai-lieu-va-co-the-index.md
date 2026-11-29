# GD3-30 — Tài liệu chờ ảnh và chặn xuất khi ảnh hỏng; thẻ Project index cùng cỡ (nhóm N31)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-29) · **Nhánh:** `gd3/30-anh-tai-lieu-va-co-the-index` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Vừa (~6 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra / hành vi PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- [ADR-048](../../decisions/ADR-REGISTER.md) (Sổ #44, W-46): ảnh dự án, thu nhỏ index, minh chứng **không được kiểm**; preview báo "Ready" và có thể xuất PDF với ô trống.
- [ADR-049](../../decisions/ADR-REGISTER.md) (Sổ #45, W-47): thẻ index trang 2 to hơn trang 1.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Ảnh"), §8.4 (index), [AGENTS §5.8](../../AGENTS.md).
- Code: `src/shared/documentPrintPreview.ts` (trạng thái "checking / success / error", `bindDocumentPrintButton`), `src/portfolio/main.ts` (~dòng 70 – 105: chỉ kiểm ảnh hồ sơ; `findPortfolioLayoutIssues`), `src/cv/dynamicMain.ts` (~dòng 40 – 80), trang Cover Letter, preview Admin (iframe) và `renderIndex` trong `renderPortfolioV2.ts` (`is-dense` theo `items.length`), `portfolio-screen.css` (`.portfolio-index-visual`).

## 3. Phạm vi

**Làm:**

1. **Một hàm dùng chung** chờ mọi `img` trong vùng tài liệu (kể cả `loading="lazy"`: ép tải), trả về danh sách ảnh hỏng kèm số trang và mục; ảnh đã có placeholder chủ ý không tính là hỏng.
2. CV, Portfolio, Cover Letter (trang công khai và preview trong Admin): trạng thái "Loading images…" khi đang tải; ảnh hỏng → trạng thái lỗi "PDF export needs attention" nêu trang / mục; **nút in bị chặn** khi còn tải hoặc có ảnh hỏng (có cách tải lại).
3. **Index:** khi có từ hai trang, mọi trang dùng cùng `is-dense` / cỡ thẻ như trang đầy nhất; trang cuối trống phía dưới; một trang giữ nguyên như cũ (snapshot).
4. **Công cụ đo mới `tools/document-images-check.mjs`:** giả lập một ảnh lỗi (chặn request) và một ảnh chậm; kiểm trạng thái, thông báo, nút in bị chặn ở CV, Portfolio, Cover Letter; và thẻ index trang 1 / 2 cùng chiều cao (19 dự án giả). **Ghi mốc FAIL trước khi sửa.**
5. Test thuần + snapshot; checklist `ui-guidelines` §9 và `docs/92` §2 (UI-19: mở ảnh đã chụp).

**Không làm:** đổi cách upload / lưu ảnh; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/document-images-check.mjs` All PASS (ảnh lỗi → báo đúng trang, không in được; ảnh chậm → chờ rồi mới "Ready").
- [ ] Thẻ index hai trang cùng cỡ; một trang không đổi.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc FAIL → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
