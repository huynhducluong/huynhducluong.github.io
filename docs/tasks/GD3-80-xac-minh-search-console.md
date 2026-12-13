# GD3-80 — Xác minh Google Search Console bằng tệp HTML

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/80-xac-minh-search-console` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Rất nhỏ (1 tệp công khai + 1 test, không migration, không đổi giao diện) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước 1. Test giữ tệp và bản build đạt. Cổng kiểm tổng còn timeout ở hai test có sẵn.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/80-xac-minh-search-console` từ `9474844`. WIP `1cf811c`, ngay trước commit báo cáo.
- File đã đổi: `public/google72d6e94fd9f92ad9.html`, `scripts/search-console.test.mjs` và mục 5 này.
- `npm run build` đạt. Tệp trong `dist/` khớp từng byte với `public/` và blob Git: 54 byte, UTF-8 không BOM, đúng một LF. Danh sách đích ghi của `prerender`, `site-files`, `brand-assets` không gồm tệp xác minh. Không thay sitemap, robots hoặc metadata.
- `verify:admin` chạy đúng một lần. Typecheck đạt; Vitest đạt 849/851 test, với hai timeout 5 giây ở `scripts/brand-assets.test.mjs` và `scripts/site-files.test.mjs`. Test xác minh mới đạt. Chạy riêng hai file timeout với một worker đạt 13/13. Kiểm ngân sách riêng trên bản đã build đạt và không đổi: JS 95,7/115,0 kB gzip, CSS 27,8/28,0 kB gzip. Review cần xác nhận lại cổng tổng.
- Chỗ làm khác đề bài và lý do: không đổi phạm vi triển khai. Test chấp nhận một kết thúc dòng CRLF do checkout Windows có thể chuyển LF, còn blob Git và bản dựng đã kiểm đều dùng một LF.
- Câu hỏi: không có. Việc xác minh quyền sở hữu trên Google Search Console thực hiện sau khi tệp được deploy.

## 6. Review của Claude

**Review 2026-12-13 (commit `54af1ca`): ĐẠT sạch.** Tệp trên Git đúng 54 byte, một dòng, một LF, không BOM; test giữ tệp đạt; `npm run build` chép tệp nguyên văn sang `dist/` (giống hệt). `verify:admin` trên máy Claude hai lần đều quá giờ 5 giây ở `brand-assets.test.mjs` và `site-files.test.mjs`, và **`main` cũng quá giờ y hệt** (không do nhánh); chạy riêng ba file test với `--testTimeout=60000`: 14/14 đạt. Ghi vào #24: nâng thời hạn test của hai file kịch bản (chạy Playwright / resvg nên chậm khi máy tải).
