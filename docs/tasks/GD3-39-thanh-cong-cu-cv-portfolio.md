# GD3-39 — CV và Portfolio công khai: thanh công cụ (quay lại, EN / VI, Tải PDF) (nhóm N40)

> **Trạng thái:** GIAO CODE (làm **sau khi GD3-36 đã gộp**) · **Nhánh:** `gd3/39-thanh-cong-cu-cv-portfolio` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-056](../../decisions/ADR-REGISTER.md) (Sổ #60): người xem vào CV / Portfolio từ trang chủ có đường quay lại, đổi ngôn ngữ và tải PDF.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (thanh công cụ, màn điện thoại), [AGENTS §5](../../AGENTS.md) mục 1, 2, 6.
- Mẫu đã có: trang xem trước Cover Letter / Portfolio trong Admin (thanh tối "← Portfolios", trạng thái, tên; xem `src/shared/documentPrintPreview.ts`, CSS `document-print-preview.css`): **dùng lại, không tạo bản sao thứ ba**; `bindDocumentPrintButton` (chờ ảnh, chặn khi hỏng), công tắc EN / VI của GD3-35, `documentFit.ts` (GD3-36: thanh **không** bị co).

## 3. Phạm vi

**Làm:** thanh trên cùng (dính khi cuộn) ở `cv/` và `portfolio/`: "← Home" / "← Trang chủ" (`withWebsiteLanguage`), tên tài liệu qua `copy`, EN / VI (thay công tắc nổi), "Download PDF" / "Tải PDF" (in, theo quy tắc ảnh); không in ra; ở điện thoại gọn một hàng, mọi mục ≥ 44 × 44, có `:focus-visible`; không che trang đầu (đẩy nội dung xuống).
**Công cụ đo:** mở rộng `tools/public-document-fit-check.mjs` (thanh thấy, nút ≥ 44, không tràn, không in ra); ghi mốc FAIL.
**Test + checklist** `ui-guidelines` §9, `docs/92` §2 (UI-19: mở ảnh 360 × 800 và 1440).

**Không làm:** Admin; Cover Letter công khai; đổi bố cục trang tài liệu; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] "← Home" về đúng trang chủ cùng ngôn ngữ; EN / VI đổi ngôn ngữ; "Download PDF" mở in và chờ ảnh.
- [ ] Bản in không có thanh; số trang không đổi.
- [ ] Công cụ đo All PASS; `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Công cụ đo (mốc → sau):
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
