# GD3-37 — CV: mọi nội dung chèn vào trang đi qua escapeHtml (nhóm N39)

> **Trạng thái:** ĐẠT (review 1 sạch, tự gộp 2026-12-01 theo ADR-018) · **Nhánh:** `gd3/37-cv-escape-noi-dung` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước: 2 / 2 (1: test và snapshot mốc; 2: sửa).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/37-cv-escape-noi-dung` · `wip(GD3-37 bước 2)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/cv/renderDynamicCv.ts`, `src/cv/renderDynamicCv.test.ts` (mới, 4 test), `src/cv/__snapshots__/renderDynamicCv.test.ts.snap` (mới).
- Ba chỗ đã sửa:
  1. Tiêu đề nhóm kỹ năng bị **thoát hai lần** (`localized` rồi `heading` lại `escapeHtml`): tiêu đề có `&` sẽ in ra "&amp;". Nay truyền chữ thô cho `heading`.
  2. Ngày ở cột "Experience" (`formatRange`) **không thoát**.
  3. Năm của dự án ở "Selected Projects" **không thoát**.
- Các giá trị còn lại đã đi qua `escapeHtml` / `localize` đúng một lần (tên, chức danh, tóm tắt, liên hệ và `tel:` / `mailto:`, `alt`, `src`, học vấn, chứng chỉ, kỹ năng, ngôn ngữ, dự án, công cụ, phiên bản, ngày của `renderExperienceDate`). `dynamicMain.ts` không cần đổi: thanh công cụ tự thoát, thông báo lỗi dùng `textContent`.
- `renderCv.ts` không đổi: chỉ `cv/main.ts` nhập nó và không trang nào nạp `cv/main.ts` (`cv/index.html` chạy `dynamicMain.ts`). Đây là mã chết; nên cân nhắc xóa ở một việc riêng.
- Đầu ra với dữ liệu bình thường: **không đổi**.
  - Snapshot EN / VI của dữ liệu mẫu viết **trước khi sửa**, sau sửa đạt mà không cập nhật.
  - Dữ liệu thật: dựng bản nháp và bản đã publish, EN / VI, trước và sau: **4 / 4 giống hệt từng ký tự** (script tạm ngoài repo, chỉ đọc).
- Test ký tự đặc biệt: chuỗi có `<script>`, `&`, `"`, `'` ở mọi nhóm trường in ra; kiểm không còn thẻ thô, không thoát hai lần, thuộc tính `href` / `src` đúng. Mốc 2 test trượt → đạt.
- `verify:admin`: đạt từ `D:\…` (57 file, 454 test; Admin JS 92,8 / 115 kB, CSS 27,1 / 28 kB).
- Checklist giao diện: không áp dụng (không đổi giao diện, đầu ra giống hệt).
- Chỗ làm khác đề bài và lý do: không.
- Câu hỏi: không có. Theo dòng "Gộp" của đề bài (đầu ra không đổi, giao diện không đổi), Claude tự gộp được nếu review sạch.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-01, `619452a`.
- **Token:** dự báo ~3 % (2 – 5 %); người vận hành chưa ghi.
- **Checklist:** `verify:admin` 454 test, Admin CSS 27,1 / 28,0 kB. Không đổi giao diện nên không chạy checklist §9. **Đầu ra dữ liệu thường:** snapshot tạo ở commit bước 1 (trước khi sửa) và không đổi ở bước 2. **Diff:** ba chỗ sửa đúng (tiêu đề nhóm kỹ năng thoát hai lần; khoảng ngày kinh nghiệm; năm dự án); đọc toàn bộ `renderDynamicCv.ts` và `renderExperienceDate.ts` không thấy giá trị động nào còn thô.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không.
- **Ghi nhận:** `src/cv/renderCv.ts` và `src/cv/main.ts` không trang nào nạp (W-75).
- Kết luận: **ĐẠT**.
