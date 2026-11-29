# GD3-32 — Trang chủ: tablet, khung bản vẽ laptop, header mọi cỡ, 320 có thanh cuộn (nhóm N33)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/32-trang-chu-tablet-laptop-header` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Vừa (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-050](../../decisions/ADR-REGISTER.md) (Sổ #47 – #49, #46): (1) bốn nút hero **lưới 2 × 2 ở tablet** (≤ 900 px); (2) khung bản vẽ ở hero hai cột **rộng hơn** (ảnh 5 : 4) để bảng tên ít dòng; (3) header **dính, kính mờ ở mọi cỡ** (cả máy tính); (4) 320 px có thanh cuộn không cuộn ngang.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1, §2.2; ADR-035, ADR-040, ADR-042, ADR-044, ADR-050; [UI-19](../92-ui-rules.md#ui-19) (mở xem ảnh đã chụp).
- Code: `src/styles/home.css` (`.hero__actions` 2 × 2 trong ≤ 650; `.site-header` sticky / frosted trong ≤ 900; `--hero-photo-size`, `.hero__viewport` `aspect-ratio`), `src/site/stickyHeader.ts`, `src/styles/reset.css` ~dòng 54 (`min-width: 320px`).
- **Công cụ đo:** `node tools/home-viewport-check.mjs`. **Mốc trước khi làm: 38 FAIL** (`header-sticky` 9 và `header-frosted` 9 ở các cỡ > 900; `buttons-equal` 10 ở 651 – 900; `block-lines` 9 ô bảng tên quá 2 dòng ở hai cột; `scrollbar` 320 tràn 1). Mục tiêu: **All PASS**; mọi phép khác không xấu đi.

## 3. Phạm vi

**Làm:**

1. Nút hero: lưới 2 × 2 cùng rộng ở **≤ 900 px** (dùng lại quy tắc ≤ 650, không breakpoint mới).
2. Hero hai cột: ảnh hồ sơ **tỉ lệ 5 : 4** (`aspect-ratio: 5 / 4`, `object-fit: cover`, `object-position` giữ đầu không bị cắt: kiểm bằng ảnh chụp), khung rộng theo ảnh, **chiều cao khung không tăng** (`first-screen`, `peek`, `sheet-clip` giữ PASS); ô bảng tên ≤ 2 dòng (`block-lines`); ở cỡ không thể (khung quá hẹp) báo vào mục 5, không tự đổi cỡ chữ.
3. Header: sticky + kính mờ (ADR-042: trong suốt khi chưa cuộn, mờ khi cuộn) ở **mọi cỡ**; `scroll-margin-top` phù hợp từng cỡ (`anchor-clear` PASS). Preview Website trong Admin vẫn đúng.
4. 320 px: bỏ nguyên nhân tràn khi có thanh cuộn (`min-width: 320px` của `reset.css` chỉ áp dụng nếu không gây tràn; kiểm Admin không bị ảnh hưởng).
5. Test CSS dương, không `!important`; checklist `ui-guidelines` §9 và `docs/92` §2; ảnh 1440 × 731, 1920 × 940, 768 × 1024, 360 × 800, 320 × 568 (EN và VI) **mở xem**.

**Không làm:** nội dung bảng tên; menu; phần dưới hero; Blueprint cho các section (N34); migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS** (mốc 38 → 0).
- [ ] Ảnh hồ sơ không cắt đầu ở mọi cỡ hai cột (đã mở xem ảnh).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- `tools/home-viewport-check.mjs` (mốc → sau):
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
