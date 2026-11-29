# GD3-35 — CV và Portfolio công khai có tiếng Việt (nhóm N37)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-34, **trước** GD3-27) · **Nhánh:** `gd3/35-cv-portfolio-cong-khai-tieng-viet` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-054](../../decisions/ADR-REGISTER.md) (W-62): `cv/` và `portfolio/` công khai luôn tiếng Anh, không đọc `?lang=vi`.

## 2. Căn cứ

- [AGENTS §5.4](../../AGENTS.md); `docs/ui-guidelines.md` §4; renderer CV / Portfolio đã nhận `language` (preview Admin dùng được VI).
- Code: `src/cv/dynamicMain.ts` (và `main.ts`), `src/portfolio/main.ts`, thanh công cụ công khai (`.cv-toolbar`, tương tự portfolio), `readWebsiteLanguage` / `withWebsiteLanguage` (`src/site/shell.ts`) để dùng chung, thông báo ảnh hỏng (GD3-30, đã có EN / VI).

## 3. Phạm vi

**Làm:**

1. `?lang=vi` → render tiếng Việt, `document.documentElement.lang = "vi"`, tiêu đề trang theo ngôn ngữ; thiếu bản VI thì dùng EN.
2. Công tắc EN / VI trên thanh công cụ công khai (link giữ tham số khác; `aria` đúng; bàn phím; không in ra).
3. Link từ trang chủ `?lang=vi` sang `cv/` và `portfolio/` giữ ngôn ngữ (kiểm `withWebsiteLanguage`).
4. **Công cụ đo:** thêm phép vào `tools/preview-language-check.mjs` hoặc công cụ mới: `cv/?lang=vi`, `portfolio/?lang=vi` không còn nhãn tiếng Anh cố định, `lang` đúng, số trang PDF đúng (CV 2), không tràn. **Ghi mốc FAIL trước khi sửa.**
5. Test + checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** dịch nội dung dữ liệu; đổi trang chủ; Cover Letter; migration.

## 4. Tiêu chí nghiệm thu

- [ ] `cv/?lang=vi` và `portfolio/?lang=vi` hiển thị tiếng Việt, không tràn, CV vẫn 2 trang.
- [ ] Công tắc EN / VI hoạt động; `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Công cụ đo (mốc FAIL → sau):
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
