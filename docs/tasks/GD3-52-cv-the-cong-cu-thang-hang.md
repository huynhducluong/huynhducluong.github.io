# GD3-52 — CV: thẻ công cụ cao bằng nhau, hàng thẻ công nghệ thẳng hàng (nhóm N54)

> **Trạng thái:** GIAO CODE (sau GD3-51) · **Nhánh:** `gd3/52-cv-the-cong-cu` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF CV → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #79 (W-105), [ADR-069](../../decisions/ADR-REGISTER.md) phương án A. CV trang 2: hai thẻ công cụ xanh (`.cv-tool`, `src/cv/renderCv.ts` ~dòng 185, danh sách `.cv-tool__technologies`) có hàng thẻ công nghệ lệch nhau tùy số dòng Solution (thẻ "BIM Classification Engine" cao nhất). Các thẻ cùng hàng **cao bằng nhau**, hàng thẻ công nghệ **ghim xuống đáy thẻ**.

## 2. Căn cứ

`docs/ui-guidelines.md` §6, §9, `docs/92-ui-rules.md` UI-08, UI-16, UI-21, UI-22; [AGENTS §5](../../AGENTS.md) mục 1, 8. CSS CV: `src/styles/cv-*.css`. Công cụ: `tools/cv-close-check.mjs`, `tools/public-document-fit-check.mjs`.

## 3. Phạm vi

1. Lưới các thẻ công cụ kéo giãn bằng nhau (`align-items: stretch`); thẻ là cột flex, khối thẻ công nghệ `margin-top: auto`. Dùng token `--document-*`, không giá trị cứng; không đổi khoảng cách các khối khác.
2. Áp cho 1, 2 và 3 thẻ cùng hàng; thẻ một mình không bị kéo cao vô lý. Vẫn trong vùng an toàn A4, không tràn (`findPortfolioLayoutIssues`-tương đương của CV / `cv-close-check`).
3. Test CSS dương (E-002) cho quy tắc; ảnh CV trang 2 EN và VI (mở xem), so với mốc hiện tại.
4. `verify:admin`; checklist ui-guidelines §9 và docs/92 §2.

**Không làm:** đổi nội dung, thứ tự, số công cụ trên CV.

## 4. Tiêu chí nghiệm thu

- [ ] Hàng thẻ công nghệ của các thẻ cùng hàng thẳng nhau ở EN và VI; thẻ cao bằng nhau.
- [ ] CV vẫn đúng số trang, không tràn; `cv-close-check` PASS.
- [ ] `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
