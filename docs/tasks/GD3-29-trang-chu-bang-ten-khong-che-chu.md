# GD3-29 — Trang chủ: bảng tên của khung bản vẽ không ngắt giữa từ (nhóm N30)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/29-trang-chu-bang-ten-khong-che-chu` từ `main` · **Ngày giao:** 2026-11-28 · **Cỡ:** Nhỏ (~2 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

W-44 (người vận hành chốt phương án A): ở cột hẹp chữ trong bảng tên bị chẻ ("Coordinat / or"). Sửa để **mỗi từ nằm trên một dòng**.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1 (đã sửa: ảnh không co dưới **15 rem**; khung hẹp hơn **13,5 rem** thì bảng tên **một cột**, container query, không breakpoint viewport), [UI-19](../92-ui-rules.md#ui-19).
- Code: `src/styles/home.css` (`--hero-photo-size: max(12rem, …)` ở khối ≥ 651; `.hero__sheet`, `.hero__titleblock`, `.hero__cell*`).
- **Công cụ đo:** `node tools/home-viewport-check.mjs`, phép `block-words` và `sheet-clip`, bộ cỡ `short` và `landscape`. **Mốc trước khi làm: 8 FAIL `block-words`**; mọi phép khác PASS. Mục tiêu: **All PASS**.
- Claude đã thử trên trình duyệt (chèn CSS): sàn 15 rem + `container-type: inline-size` trên `.hero__sheet` + `@container (max-width: 13.5rem)` đặt `.hero__titleblock` một cột (ô không viền phải): hết ngắt ở cả 8 cỡ; 1440 × 731 không đổi (ảnh 263, khung 506 px).

## 3. Phạm vi

**Làm:**

1. Sàn cỡ ảnh hero hai cột **12 rem → 15 rem**.
2. Khung hẹp hơn 13,5 rem: bảng tên **một cột**, đường kẻ giữa các ô vẫn liền, không viền đôi, ô SHEET không đổi; dùng container query trên khung, không breakpoint viewport mới; không `!important`.
3. Không đổi ở các cỡ đang đạt: 1440 × 731, 1920 × 940, 2560 × 1300, điện thoại một cột (khung rộng hơn 13,5 rem).
4. Test CSS dương (E-002).
5. Checklist `ui-guidelines` §9 và `docs/92` §2 (gồm UI-19: **mở xem ảnh đã chụp** ở 651 × 700, 651 × 900, 1280 × 600, 844 × 390, EN và VI).

**Không làm:** header; nút; nội dung bảng tên; cỡ chữ; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS** (gồm `block-words`, `sheet-clip`, `first-screen`, `peek`).
- [ ] VI cũng không chẻ chữ (chụp và xem 651 × 900 `?lang=vi`).
- [ ] 1440 × 731 không đổi.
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
