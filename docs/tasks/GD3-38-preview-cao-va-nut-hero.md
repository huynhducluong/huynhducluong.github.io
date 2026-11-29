# GD3-38 — Preview Website không thừa khoảng trắng; nút hero không xếp 3 + 1 (nhóm N41)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-36) · **Nhánh:** `gd3/38-preview-cao-va-nut-hero` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai (nút hero) → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- W-69 (Sổ #61): trong Admin › Homepage, preview trang Projects / Automation / chi tiết dự án / công cụ có **khoảng trắng rất dài dưới chân trang**.
- W-70 (Sổ #62): ở cửa sổ 901 – ~970 px (Surface Pro 960 × 1440) bốn nút hero thành **3 + 1**.

## 2. Căn cứ

- `src/admin/embeddedPreview.ts`: `contentHeight` lấy `Math.max` gồm `documentElement.scrollHeight` / `offsetHeight`, hai giá trị này không nhỏ hơn chiều cao iframe hiện tại nên iframe **không co lại** (chế độ `scrollMode: "outer"`). Dùng chiều cao của `body` (nội dung), không của viewport iframe; giữ đúng cho preview CV / Portfolio / Cover Letter nếu dùng chung.
- `docs/ui-guidelines.md` §2.1 (đã sửa: một hàng khi đủ chỗ, nếu không thì 2 × 2, không bao giờ 3 + 1), ADR-050; code `.hero__actions` trong `home.css` (dùng **container query trên cột chữ**, không breakpoint viewport mới).
- **Công cụ đo:** `node tools/home-viewport-check.mjs` có phép mới `buttons-rows` (> 900) và cỡ 912 × 1368, 960 × 1440, 1024 × 1366. **Mốc:** đo trên web thật, EN xuống hàng ở 901 – 961 px, VI ở 901 px; chạy công cụ trước khi sửa và ghi số FAIL.

## 3. Phạm vi

**Làm:**

1. Preview: iframe cao đúng nội dung khi đổi trang preview (cả khi trang mới ngắn hơn trang trước).
2. Công cụ nhỏ `tools/website-preview-height-check.mjs` (mẫu công cụ có `.auth`): chọn lần lượt mọi trang trong "Website preview page" ở desktop và mobile, kiểm chiều cao iframe không vượt đáy nội dung quá 2 px; **ghi mốc FAIL trước khi sửa**.
3. Nút hero: container query để không bao giờ 3 + 1 (một hàng khi đủ, nếu không 2 × 2 đều nhau), EN và VI.
4. Test + checklist `ui-guidelines` §9, `docs/92` §2 (UI-19).

**Không làm:** đổi nội dung trang con; menu; header; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `website-preview-height-check` All PASS; `home-viewport-check` All PASS (gồm `buttons-rows`).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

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
