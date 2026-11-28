# GD3-28 — Trang chủ: khung ảnh hero không sụp ở màn ngang rất thấp (nhóm N29)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/28-trang-chu-man-ngang-thap` từ `main` · **Ngày giao:** 2026-11-28 · **Cỡ:** Nhỏ (~2 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

W-43 (người vận hành chốt phương án A): ở màn ngang rất thấp (điện thoại xoay ngang 844 × 390, 900 × 500) khung bản vẽ của hero **rộng 4 px, cao hơn 1200 px, mất ảnh**.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1 (hero vừa màn hình đầu; **ảnh không co dưới 12 rem**, màn quá thấp thì hero cao hơn màn hình), §2.2, ADR-034, ADR-044.
- Code: `src/styles/home.css` khối `@media (min-width: 651px)` (`.hero` có `min-height` / `max-height` theo `100svh`; `--hero-photo-size: calc(100svh - …)` thành số âm khi màn thấp).
- **Công cụ đo:** `node tools/home-viewport-check.mjs` có bộ cỡ `landscape` (844 × 390, 900 × 500, 932 × 430) và phép `hero-frame` (ảnh ≥ 160 × 160 px ở mọi cỡ; bộ landscape không đòi `first-screen` / `peek`). **Mốc trước khi làm: 9 FAIL** (ở 844 × 390, 900 × 500, 932 × 430: `no-hscroll` (bảng tên tràn), `hero-frame` (ảnh 0 px), `photo-fit`); các cỡ khác đang PASS (317 dòng).

## 3. Phạm vi

**Làm:**

1. Cỡ ảnh hero hai cột có **sàn 12 rem**: `--hero-photo-size: max(12rem, calc(…))` (hoặc tương đương); khi màn không đủ cao, bỏ `max-height` ép hero để nội dung **cao hơn màn hình và cuộn bình thường**, không đè section kế tiếp, không cột nào sụp (cột khung bản vẽ giữ bề rộng hợp lý).
2. Không đổi gì ở các cỡ hiện đạt: `first-screen`, `peek`, `titleblock-fit`, `photo-fit`, `sheet-cell` ở desktop / preview / phone vẫn PASS; ảnh ở 1440 × 731 không đổi (263 px).
3. Test CSS dương (E-002), không `!important`, không breakpoint mới.
4. Checklist `ui-guidelines` §9, `docs/92` §2; ảnh 844 × 390 và 900 × 500 trước / sau.

**Không làm:** header; menu; nội dung hero; điện thoại dọc; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS**, gồm bộ `landscape`.
- [ ] 844 × 390: thấy ảnh và bảng tên, không cột 4 px; trang cuộn bình thường, không đè nội dung.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- `tools/home-viewport-check.mjs` (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
