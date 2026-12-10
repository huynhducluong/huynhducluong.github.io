# GD3-59 — Khóa PDF công khai của CV và Portfolio, công tắc trong Admin

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/59-khoa-pdf` từ `main` · **Ngày giao:** 2026-12-10 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi hành vi trang công khai → **cần người vận hành duyệt**. Không migration (cờ nằm trong nội dung tài liệu).

## 1. Mục tiêu

Sổ #85 (W-114), [ADR-076](../../decisions/ADR-REGISTER.md) (thay ADR-058). Mỗi tài liệu CV và Portfolio có công tắc **"Visitors can download or print this PDF"**, **mặc định Tắt**. Khi Tắt, ở trang công khai `/cv/` và `/portfolio/`:

- nút **Download PDF** vẫn hiện, **mờ**, `disabled` + `aria-disabled`, có `title` giải thích, không làm gì;
- **Ctrl / Cmd + P** bị chặn (`preventDefault`);
- **in và "Lưu thành PDF"** (kể cả từ menu trình duyệt) ra **một trang chỉ có dòng thông báo** ("Printing is disabled for this page.", EN / VI), không có nội dung tài liệu;
- trang vẫn xem, bấm link, đổi EN / VI bình thường.

**Không ảnh hưởng:** Admin (`?mode=print`, Print / PDF trong Admin), xem trước nhúng trong Admin (`?preview=1&embedded=1`), Cover Letter.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (đoạn ADR-076), `docs/architecture.md` (nội dung tài liệu, publish), `docs/92-ui-rules.md` UI-16, UI-19; [AGENTS §5, §6](../../AGENTS.md).
Mã: `src/shared/documentLanguage.ts` (`renderPublicDocumentToolbar`, `mountPublicDocumentToolbar`), `src/shared/documentPrintPreview.ts` (`renderDocumentPrintToolbar`, `bindDocumentPrintButton`, đã có trạng thái `disabled` cho nút tải), `src/cv/dynamicMain.ts` và `src/portfolio/main.ts` (nhánh công khai, `mode=print`, `adminPreview`), `src/types/portfolio.ts` và kiểu dữ liệu CV (nội dung `content`), `src/data/portfolioSeed.ts` (và seed CV), `src/admin/profileDocumentWorkspace.ts` (tab Content / Appearance, lưu form), `src/services/documentRepository.ts` (chuẩn hóa dữ liệu đã lưu), `src/styles/*print*.css`.

## 3. Phạm vi và bước

1. **Dữ liệu:** thêm `allowPdf?: boolean` vào `content` của CV và Portfolio; **thiếu cờ = false** (bản publish cũ khóa ngay); seed `false`; chuẩn hóa dữ liệu đã lưu. Hàm thuần `isPublicPdfAllowed(content)` có test.
2. **Admin:** công tắc ở tab Content của CV và Portfolio (checkbox + nhãn "Visitors can download or print this PDF" + một dòng giải thích: tắt thì nút mờ và không in được, có hiệu lực **khi Publish**); lưu cùng Save draft; dùng renderer và kiểu có sẵn, **không thêm CSS Admin** (còn ~0,2 kB), tên truy cập, `aria-pressed` nếu là nút gạt.
3. **Trang công khai:** khi `allowPdf` không bật và **không** phải `mode=print` hay xem trước Admin: nút tải mờ + `disabled`; gắn một lớp lên `<html>` (ví dụ `print-locked`) và bắt `keydown` Ctrl / Cmd + P; CSS `@media print`: ẩn toàn bộ nội dung, hiện một khối thông báo (qua `copy` EN / VI, không chuỗi cứng). Test CSS dương (E-002) cho quy tắc in và test cho bộ bắt phím.
4. **Công cụ đo hiện có** chạy trên trang công khai ở chế độ in (`public-document-fit-check`, `cv-close-check`…) sẽ thấy trang trắng: báo trong mục 5 công cụ nào bị ảnh hưởng và cách truyền cờ (ví dụ chặn phản hồi để đặt `allowPdf: true` trong bộ nhớ); **Claude sửa công cụ khi review**.
5. `verify:admin`, checklist `ui-guidelines` §9 và admin-ui §14 (công tắc) từng mục, `docs/92` §2; kiểm trên Chromium: nút mờ, Ctrl + P bị chặn, `emulateMedia("print")` và `page.pdf()` ra một trang thông báo, Admin vẫn in được (ảnh mở xem).

**Không làm:** chặn sao chép chữ, chụp màn hình, chuột phải, DevTools (không khả thi, đã nói với người vận hành); mật khẩu hoặc link riêng; Cover Letter; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Mặc định (chưa có cờ hoặc Tắt): nút mờ không bấm được; Ctrl + P không mở hộp in; in / lưu PDF ra một trang thông báo; EN và VI.
- [ ] Bật công tắc, Publish: nút và in hoạt động như hiện nay.
- [ ] Admin Print / PDF (`?mode=print`) và xem trước nhúng không đổi.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle, CSS Admin không tăng.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4 và 5. Cờ thiếu hoặc sai kiểu được đọc là Tắt. Cả hai tab Content đọc và ghi cờ qua form tài liệu hiện có. Hai trang công khai dùng chung trạng thái khóa nút, chặn phím và thông báo in.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`: Đạt TypeScript, 79 file / 657 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip. CSS 27,8 / 28,0 kB gzip, asset `admin-BJ6VyLaJ.css` giữ nguyên.
- Công cụ đo (mốc → sau):
  - Phần đo giấy in của `public-document-fit-check`, đếm trang PDF của `public-document-language-check`, `cv-close-check --section=pdf` và cân PDF của `image-weight-check` đang đọc bản công khai. Với release khóa, hình học nội dung in đo ra 0 px, PDF chỉ còn một trang thông báo. Các phần đo màn hình vẫn dùng được. `document-images-check` còn cần bật cờ cho ca đối chứng nút tải sau khi ảnh hồi phục. Các phép in đi qua Admin preview có xác thực giữ luồng hiện tại.
  - Khi cần đo bản in đầy đủ, chặn GET tới `/rest/v1/profile_document_releases` trong Playwright và trả payload với `content.allowPdf: true` trong bộ nhớ. Nếu đang đo nguồn cũ, áp dụng tương tự cho `cv_releases` hoặc `portfolio_releases`. Giữ ca mặc định để đo chính trang thông báo. Phần cập nhật công cụ thuộc lượt review.
  - Chromium với fixture cục bộ: thiếu cờ (EN) và Tắt (VI) đều tạo đúng một trang trong `page.pdf()`. Poppler trích đúng một dòng thông báo, CV A4 dọc và Portfolio A4 ngang. Đã mở ảnh cả bốn PDF khóa, trang đầu hai PDF Admin và ảnh công tắc / thanh công khai. Khi Bật và Publish qua RPC giả lập, PDF có lại nội dung: CV 2 trang, Portfolio mẫu 5 trang, đúng số trang như Admin. Save draft riêng không đổi bản công khai. Đã kiểm Ctrl/Cmd+P qua sự kiện bàn phím và kiểm Download PDF gọi `window.print` khi đã Publish.
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
