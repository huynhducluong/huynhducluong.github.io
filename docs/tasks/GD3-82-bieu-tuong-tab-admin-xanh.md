# GD3-82 — Biểu tượng tab Admin: nền xanh Personal Blue thay vì xanh đen

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/82-bieu-tuong-tab-admin-xanh` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Rất nhỏ (1 hằng số, 1 tệp biểu tượng, vài test; không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện trang công khai hay PDF (chỉ biểu tượng tab của Admin).

## 1. Mục tiêu

W-135 (sổ #99). Tab "Career Hub Admin" đang dùng biểu tượng nền `#102d3b` (xanh đen). Người vận hành chọn **phương án B (2026-12-13):** Admin dùng **một màu xanh cố định** theo mẫu họ gửi, lấy mẫu từ ảnh là `#0772A4` (xanh "Personal Blue", màu primary mặc định của theme tài liệu), nền biểu tượng đổi sang màu này, chữ HDL và bốn góc giữ trắng. Mục đích cũ vẫn giữ: tab Admin **cố định màu**, không đổi theo theme như tab trang công khai.

Làm:

1. Đặt **một hằng số** cho màu biểu tượng Admin (`#0772a4`), đặt cạnh nơi đang dùng `WEBSITE_DARK_SURFACE` cho biểu tượng Admin (`scripts/brand-assets.mjs` dòng ~93); **không** đổi `WEBSITE_DARK_SURFACE` (còn dùng cho nơi khác).
2. Cập nhật tệp dự phòng `public/favicon-admin.svg` (nền `#0772a4`) cho khớp với thứ `brand-assets` dựng ra; cập nhật test `src/site/logo.test.ts`, `scripts/brand-assets.test.mjs` nếu đang kiểm màu cũ. Độ tương phản trắng trên `#0772a4` là khoảng 5,3 : 1, đạt.
3. Kiểm trên bản dựng thật: `npm run build`, rồi chạy chuỗi `brand-assets` như CI; `dist/favicon-admin.svg` nền `#0772a4`; `admin/index.html` vẫn trỏ `/favicon-admin.svg`; biểu tượng trang công khai (theo theme) **không đổi**. Chụp tab Admin nếu có thể; không cần đăng nhập.

**Không làm:** đổi biểu tượng trang công khai, màu `theme-color` của `index.html`, logo ở đầu trang, bất cứ thứ gì ngoài các mục trên. Ghi chú để biết: nếu người vận hành chọn theme công khai là Personal Blue thì tab Admin và tab công khai cùng xanh; chấp nhận (đã nêu khi hỏi, đang dùng tím).

## 2. Căn cứ

[docs/brand/README.md](../brand/README.md) (dòng "Biểu tượng tab"; **Claude sửa tài liệu**), ADR-088, [GD3-79](GD3-79-logo-bieu-tuong-anh-chia-se.md). `docs/ui-guidelines.md` §7 (Personal Blue `#0772a4`).

## 3. Phạm vi và bước

Một bước (mục 1), rồi `verify:admin` một lần.

## 4. Tiêu chí nghiệm thu

- [ ] `public/favicon-admin.svg` và `dist/favicon-admin.svg` có nền `#0772a4`, nét trắng.
- [ ] Biểu tượng công khai không đổi; test đạt; `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước 1. Đạt 12/12 test liên quan và cổng kiểm cuối.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/82-bieu-tuong-tab-admin-xanh` từ `3438b31`. WIP `3859b0b`, ngay trước commit báo cáo.
- File đã đổi: `scripts/brand-assets.mjs`, `public/favicon-admin.svg`, `src/site/logo.test.ts` và mục 5 này. Giữ nguyên `WEBSITE_DARK_SURFACE`, đường dẫn favicon của Admin và `theme-color`.
- Đã chạy `build → snapshot → prerender → site-files → brand-assets`. `dist/favicon-admin.svg` khớp tệp dự phòng từng byte, cùng hình V1 với bản dựng lại bằng `--defaults`, nền `#0772a4` và nét trắng. Tương phản trắng/nền **5,314:1**. `dist/admin/index.html` vẫn trỏ `/favicon-admin.svg`. Favicon công khai khớp màu theme bản chụp `2026.12.13-114749` là `#4403eb`.
- Vite preview trả HTTP 200 cho favicon Admin, kiểm trang Admin không đăng nhập. Đã chụp và mở ảnh SVG render 64 × 64 px. Đây là ảnh biểu tượng từ bản dựng, không phải ảnh thanh tab của trình duyệt. Các mục checklist bố cục trong trang ngoài phạm vi vì thay đổi chỉ ở favicon.
- `npm run verify:admin` đạt sau một lần chạy với `VITEST_MAX_WORKERS=1` trên Windows. 99 file, 851 test. Bundle Admin giữ 95,7/115,0 kB JS gzip và 27,8/28,0 kB CSS gzip.
- Chỗ làm khác đề bài và lý do: không có sai khác triển khai.
- Câu hỏi: không có.

## 6. Review của Claude

**Review 2026-12-13 (commit `8ce466e`): ĐẠT sạch.** Diff chỉ gồm hằng số trong `brand-assets.mjs`, `public/favicon-admin.svg` và test. Test `logo.test.ts` + `brand-assets.test.mjs` 12/12 đạt. Chạy cả chuỗi snapshot → prerender → site-files → brand-assets trên bản dựng thật: `dist/favicon-admin.svg` nền `#0772a4`, `dist/favicon.svg` (công khai) vẫn `#4403eb`, `admin/index.html` vẫn trỏ `favicon-admin.svg`.
