# GD3-82 — Biểu tượng tab Admin: nền xanh Personal Blue thay vì xanh đen

> **Trạng thái:** ĐÃ GIAO · **Nhánh:** `gd3/82-bieu-tuong-tab-admin-xanh` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Rất nhỏ (1 hằng số, 1 tệp biểu tượng, vài test; không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: 1. Test liên quan đạt và đã kiểm hai favicon trên bản dựng như CI.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `dist/` đã kiểm:
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
