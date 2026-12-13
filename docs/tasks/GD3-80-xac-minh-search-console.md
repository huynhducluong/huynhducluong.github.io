# GD3-80 — Xác minh Google Search Console bằng tệp HTML

> **Trạng thái:** ĐÃ GIAO · **Nhánh:** `gd3/80-xac-minh-search-console` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Rất nhỏ (1 tệp công khai + 1 test, không migration, không đổi giao diện) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF (tệp tĩnh không hiển thị).

## 1. Mục tiêu

Bước 6 của bản tĩnh ([ADR-087](../../decisions/ADR-REGISTER.md), `docs/static-build.md`): người vận hành thêm site vào Google Search Console và chọn phương thức xác minh **Tệp HTML**. Google đưa tên tệp `google72d6e94fd9f92ad9.html`; tệp phải được phục vụ ở gốc `https://huynhducluong.github.io/google72d6e94fd9f92ad9.html` và **không bao giờ bị xóa** (xóa là mất xác minh).

Làm:

1. Thêm `public/google72d6e94fd9f92ad9.html`, nội dung **đúng một dòng**, không BOM, kết thúc bằng một dấu xuống dòng:

   ```text
   google-site-verification: google72d6e94fd9f92ad9.html
   ```

2. Một test (hoặc thêm vào test sẵn có của `site-files` nếu hợp) kiểm tệp tồn tại trong `public/` và nội dung khớp tên tệp, để sau này không ai xóa hay sửa nhầm. Chú thích ngắn trong test: tệp này giữ xác minh Search Console, không xóa.
3. Kiểm bản dựng thật: `npm run build` rồi xác nhận `dist/google72d6e94fd9f92ad9.html` có mặt, nội dung giống hệt (Vite chép `public/` nguyên văn). Nếu các bước `prerender` / `site-files` / `brand-assets` xóa hoặc ghi đè `dist/` thì dừng và báo.
4. Tệp này **không** vào sitemap, không thêm thẻ SEO, không `noindex` (đây là tệp thô).

**Không làm:** đổi code trang, thêm thẻ meta xác minh, đổi sitemap hoặc robots.txt, migration, bất cứ thứ gì ngoài hai mục trên.

## 2. Căn cứ

[AGENTS §6](../../AGENTS.md): mã xác minh này là định danh công khai, không phải bí mật (người vận hành đã xem và chấp thuận 2026-12-13). `docs/static-build.md` (các bước, `public/`). Tên tệp và nội dung do Google cấp, không tự đổi.

## 3. Phạm vi và bước

Một bước duy nhất (mục 1, các mục 1 – 3), rồi `verify:admin` một lần.

## 4. Tiêu chí nghiệm thu

- [ ] `public/google72d6e94fd9f92ad9.html` có nội dung đúng như mục 1.
- [ ] `dist/google72d6e94fd9f92ad9.html` có sau `npm run build`, giống hệt.
- [ ] Test giữ tệp đạt; `npm run verify:admin` đạt, ngân sách bundle không đổi.

## 5. Báo cáo của người code

- Đã xong bước: 1. Test giữ tệp đạt, bản build chép nguyên 54 byte.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `dist/` có tệp, nội dung khớp: (ghi kết quả)
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
