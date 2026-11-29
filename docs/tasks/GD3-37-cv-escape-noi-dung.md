# GD3-37 — CV: mọi nội dung chèn vào trang đi qua escapeHtml (nhóm N39)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-24) · **Nhánh:** `gd3/37-cv-escape-noi-dung` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** nếu đầu ra không đổi với dữ liệu thật (chỉ đổi cách thoát chuỗi) và không đổi giao diện → Claude tự gộp được; nếu đầu ra đổi → cần người vận hành duyệt.

## 1. Mục tiêu

W-66: trình dựng CV chèn nhiều giá trị vào template mà không lọc (`<`, `&`, dấu nháy), trái [AGENTS §5.3](../../AGENTS.md).

## 2. Căn cứ

- `escapeHtml`, `localize` (`src/shared/format.ts`; `localize` đã thoát một lần: **không thoát hai lần**, E-003).
- Code: `src/cv/renderDynamicCv.ts` (và `renderCv.ts` nếu còn dùng), `src/cv/dynamicMain.ts`.

## 3. Phạm vi

**Làm:** mọi giá trị động (tên, vai trò, tóm tắt, kinh nghiệm, dự án, kỹ năng, liên hệ, `href` `mailto:` / `tel:`, `alt`, thuộc tính) đi qua `escapeHtml` / `localize` **đúng một lần**; test với chuỗi có `<script>`, `&`, `"` ở mỗi nhóm trường; so snapshot trước / sau với dữ liệu bình thường (**không đổi**).

**Không làm:** đổi giao diện, nội dung; Portfolio, Website; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Test ký tự đặc biệt đạt cho mọi nhóm trường; đầu ra dữ liệu thường không đổi.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
