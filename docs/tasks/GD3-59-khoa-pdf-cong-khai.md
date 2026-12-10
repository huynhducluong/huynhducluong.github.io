# GD3-59 — Khóa PDF công khai của CV và Portfolio, công tắc trong Admin

> **Trạng thái:** ĐẠT (gộp 2026-12-10, người vận hành duyệt) · **Nhánh:** `gd3/59-khoa-pdf` từ `main` · **Ngày giao:** 2026-12-10 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
- Người code · đã dùng trước / sau: Codex. Phiên này không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/59-khoa-pdf`. Commit WIP cuối `c2c46c9`, tiếp theo là commit báo cáo này.
- File đã đổi (ghi rõ file dùng chung):
  - Dữ liệu: `src/types/{cvContent,portfolio}.ts`, `src/data/{cvSeed,portfolioSeed}.ts`, `src/services/{cvRepository,documentRepository,profileDocumentRepository}.ts`.
  - Dùng chung: `src/shared/{publicPdfPolicy,documentLanguage,documentPrintPreview}.ts`, `src/styles/document-print-preview.css` và test của policy, toolbar, CSS in.
  - Điểm vào: `src/admin/profileDocumentWorkspace.ts`, `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`. Không có bước tay cho DB. Cần người vận hành duyệt gộp theo ADR-018.
- `verify:admin`: Đạt TypeScript, 79 file / 657 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip. CSS 27,8 / 28,0 kB gzip, asset `admin-BJ6VyLaJ.css` giữ nguyên.
- Công cụ đo (mốc → sau):
  - Phần đo giấy in của `public-document-fit-check`, đếm trang PDF của `public-document-language-check`, `cv-close-check --section=pdf` và cân PDF của `image-weight-check` đang đọc bản công khai. Với release khóa, hình học nội dung in đo ra 0 px, PDF chỉ còn một trang thông báo. Các phần đo màn hình vẫn dùng được. `document-images-check` còn cần bật cờ cho ca đối chứng nút tải sau khi ảnh hồi phục. Các phép in đi qua Admin preview có xác thực giữ luồng hiện tại.
  - Khi cần đo bản in đầy đủ, chặn GET tới `/rest/v1/profile_document_releases` trong Playwright và trả payload với `content.allowPdf: true` trong bộ nhớ. Nếu đang đo nguồn cũ, áp dụng tương tự cho `cv_releases` hoặc `portfolio_releases`. Giữ ca mặc định để đo chính trang thông báo. Phần cập nhật công cụ thuộc lượt review.
  - Chromium với fixture cục bộ: thiếu cờ (EN) và Tắt (VI) đều tạo đúng một trang trong `page.pdf()`. Poppler trích đúng một dòng thông báo, CV A4 dọc và Portfolio A4 ngang. Đã mở ảnh cả bốn PDF khóa, trang đầu hai PDF Admin và ảnh công tắc / thanh công khai. Khi Bật và Publish qua RPC giả lập, PDF có lại nội dung: CV 2 trang, Portfolio mẫu 5 trang, đúng số trang như Admin. Save draft riêng không đổi bản công khai. Đã kiểm Ctrl/Cmd+P qua sự kiện bàn phím và kiểm Download PDF gọi `window.print` khi đã Publish.
- **Checklist giao diện từng mục:**
  - Website/tài liệu §9.1 — Đạt. Cổng `verify:admin` xanh.
  - §9.2 — Đạt. Chromium kiểm EN/VI ở 1440, 900 và 360 px. Đổi ngôn ngữ bằng Enter, kiểm Ctrl/Cmd+P bằng sự kiện bàn phím có thể hủy.
  - §9.3 — Đạt trong phạm vi. Ở 360 px, `scrollWidth = 360 px`, mép phải nút 352 px. Link Home giữ `lang=vi`, chuyển ngôn ngữ giữ tham số khác. Renderer ảnh và alt dùng đường cũ.
  - §9.4 — Đạt với fixture. Bản Tắt đúng một trang thông báo, Bật và Admin khớp số trang DOM, không có trang cuối phát sinh. Chưa chạy dữ liệu dài trên production.
  - §9.5 — Chưa chạy ma trận hai preset. Ảnh đã mở xác nhận chữ thông báo tối trên nền trắng, độc lập theme tài liệu.
  - §9.6 — Đạt. Preview nhúng cả CV và Portfolio nhận draft và dựng trang khi cờ Tắt. Đã chuyển Zoom In rồi Fit bằng bàn phím, trạng thái Fit cập nhật đúng.
  - §9.7 — Không áp dụng cho từng family. Không sửa renderer layout, chỉ kiểm khổ giấy và số trang của fixture.
  - §9.8 — Không áp dụng. Không sửa kicker, tiêu đề, header hay footer tài liệu.
  - §9.9 — Không áp dụng. Không sửa lớp phủ ảnh, caption hay placeholder.
  - §9.10 — Đạt trong phạm vi. Bản in khóa dùng font tài liệu hiện có và giữ A4 dọc/ngang. Dòng thông báo là nhãn cố định EN/VI từ `printLockCopy`, không lấy từ ô nhập. Cover Letter không có thêm nhánh khóa.
  - Admin §14.1 — Đạt. Cổng `verify:admin` xanh.
  - §14.2 — Đạt. CV và Portfolio dùng chung thẻ và tên hộp chọn. Homepage, Profile và Cover Letter nằm ngoài phạm vi ADR-076.
  - §14.3 — Đạt. Đo comfortable và compact trong cả hai editor.
  - §14.4 — Đạt. Đo ở 1440, 1180 và 780 px, mở ảnh cột hẹp.
  - §14.5 — Đạt. Checkbox native có tên và `aria-describedby`, đổi bằng Space, khung focus nhìn thấy trong ảnh. Hộp CV / Portfolio cùng 16×16 px.
  - §14.6 — Không áp dụng. Không thêm dropdown.
  - §14.7 — Không áp dụng cho bố cục dialog. Đã xác nhận Publish qua hộp có sẵn của cả hai editor.
  - §14.8 — Đạt. Draft Tắt vẫn in nội dung qua `mode=print`. Draft Bật chỉ đổi bản khách xem khi RPC Publish giả lập thành công.
  - §14.9 — Đạt trong phạm vi. Phần mới chỉ có nhãn cố định. Nhãn và hướng dẫn xuống dòng ở pane hẹp để đọc đủ. Mép phải hàng chọn cách mép phải thẻ khoảng 15 px ở 780 px.
  - §14.10 — Đạt. Cùng thẻ form và hàng checkbox có sẵn. Hộp chọn trong tài liệu archived theo luồng disable chung.
  - §14.11 — Không áp dụng. Không thêm liên kết nhảy, đổi thứ tự hay focus validation.
  - §14.12 — Đạt trong phạm vi. Đo hàng chứa checkbox ở cả hai editor, kiểm Tắt → Bật. Nhãn nằm cạnh hộp và giữ đủ chữ khi xuống dòng.
  - §14.13 — Không áp dụng. Không sửa hàng upload.
  - §14.14 — Không áp dụng. Không thêm danh sách lựa chọn hay số đếm.
  - §14.15 — Không áp dụng. Một checkbox boolean, không có lựa chọn lặp theo hàng.
  - §14.16 — Không áp dụng. Không sửa disclosure hay trường bắt buộc.
  - `docs/92` §2 — Đã đối chiếu UI-16 và UI-19 trong container thật giữa CV và Portfolio. Đã mở ảnh và kiểm bằng Chromium/Poppler. Trong lượt kiểm đã sửa hai lỗi thuộc phần mới: nhãn vượt mép ở 780 px và bản in khóa thừa trang trắng. Vite có cảnh báo ResizeObserver khi thay đổi kích thước preview trong fixture; các kiểm tra Fit và in vẫn đạt.
- Chỗ làm khác đề bài và lý do: Không đổi thiết kế. Chuyển việc lấy tham chiếu nút Publish lên trước `await` xác nhận trong callback hiện có để tránh lỗi `currentTarget` rỗng phát hiện khi kiểm luồng bật cờ rồi Publish. Kiểm thử Publish sử dụng Supabase giả lập cục bộ.
- Câu hỏi: Không.

### Bổ sung sau Review 2

- Đã thay đúng câu dưới công tắc Public PDF dùng chung cho CV và Portfolio: `Off: button dimmed and printing blocked. Takes effect on Publish.` Không có test so chuỗi cũ. Đã thêm test khẳng định câu mới trong `src/admin/adminStyles.test.ts`. Giữ nguyên CSS và hành vi của công tắc.
- `verify:admin` đạt 79 file / 658 test, build và kiểm bundle. JS 95,1 / 115,0 kB gzip. CSS giữ nguyên ở 27,8 / 28,0 kB gzip.
- Chromium với fixture cục bộ đo cùng kết quả ở CV › Profile và Portfolio › Content: một dòng tại 1440 px, hai dòng tự nhiên tại 1180, 768 và 390 px. Không cắt chữ. Mốc một dòng từ 768 px ghi trong Review 2 chưa đạt với CSS và câu đã chốt.
- Nhánh `gd3/59-khoa-pdf`. Commit `fix(GD3-59): rút gọn dòng giải thích Public PDF` chứa bản sửa và báo cáo này.

### Bổ sung sau Review 3

- Đã dùng đúng câu `Off: button dimmed, printing blocked.` trong `publicPdfCard` và cập nhật test so chuỗi trong `src/admin/adminStyles.test.ts`. CSS và hành vi của công tắc giữ nguyên.
- Chromium với fixture cục bộ đo CV › Profile và Portfolio › Content. Cả hai đều có đúng một dòng, không cắt chữ, ở 1440, 1180, 768 và 390 px. Chữ rộng 212 px, bề rộng vùng chứa lần lượt 431, 338, 241 và 280 px. Đã kiểm checkbox vẫn trỏ tới dòng giải thích qua `aria-describedby`.
- `verify:admin` đạt 79 file / 658 test, build và ngân sách bundle. JS 95,1 / 115,0 kB gzip. CSS giữ nguyên ở 27,8 / 28,0 kB gzip.
- Nhánh `gd3/59-khoa-pdf`. Commit `fix(GD3-59): giữ giải thích Public PDF trên một dòng` chứa bản sửa và báo cáo này.

## 6. Review của Claude

### Review 1 (2026-12-10, `a2410e6`)

- **`verify:admin` đạt:** 79 file / 657 test, JS 95,1 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đo trang công khai (bản publish thật, Chromium, EN và VI, CV và Portfolio):** chưa có cờ hoặc `allowPdf=false`: nút Download PDF `disabled` + `aria-disabled`, mờ (opacity 0,52); Ctrl + P bị chặn; chế độ in và `page.pdf()` ra **một trang** chỉ có "Printing is disabled for this page." / "Trang này đã tắt tính năng in.". `allowPdf=true`: nút bình thường, Ctrl + P không bị chặn, in ra **CV 2 trang, Portfolio 27 trang** như trước.
- **Đo Admin (đăng nhập thật, chỉ đọc, ghi bị chặn):** khối "Public PDF" có ở **CV › tab Profile** và **Portfolio › tab Content**; mặc định bỏ chọn; nhãn "Visitors can download or print this PDF" và dòng giải thích; không cắt chữ, không tràn ở 1440 và 390 px (ảnh 390 px đã mở xem); không lỗi console. Trang in của Admin (`/cv/?mode=print&document=…`) **không bị khóa** (in ra nội dung CV); xem trước nhúng không bị khóa.
- **Công cụ đo:** `tools/lib/storage-cache.mjs` (Claude sửa) nay đặt `content.allowPdf = true` trong bộ nhớ cho mọi context nên các phép đo bản in vẫn thấy nội dung; `PF_PDF_LOCK=on` để đo chính trang khóa. `cv-close-check --section=pdf` và `public-document-fit-check` All PASS.
- **Ghi nhận:** nút bị `disabled` nên một số trình duyệt không hiện tooltip của `title`; chữ giải thích vẫn có ở trang in. Với CV, công tắc nằm ở tab **Profile** (CV không có tab Content).
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp. **Lưu ý khi gộp: bản đang publish chưa có cờ nên CV và Portfolio trên web khóa PDF ngay; muốn mở lại thì bật công tắc rồi Publish.**
- Kết luận: **ĐẠT, CHỜ DUYỆT**.


### Review 2 (2026-12-10) — yêu cầu của người vận hành

- Dòng giải thích dưới công tắc "Visitors can download or print this PDF" hiện **hai dòng** ("When off, Download PDF is dimmed and visitors cannot print. Changes take effect when you publish."); người vận hành muốn **một dòng**.
- **Sửa (không đổi hành vi, không CSS):** thay bằng đúng câu: `Off: button dimmed and printing blocked. Takes effect on Publish.` (65 ký tự, vừa một dòng ở ≥ 768 px; trên điện thoại được phép xuống dòng tự nhiên). Sửa ở hàm dựng khối "Public PDF" (`publicPdfCard` trong `src/admin/profileDocumentWorkspace.ts`) và mọi test đang so chuỗi cũ; thêm khẳng định chuỗi mới. Điền mục 5.
- Kết luận: phần còn lại của review 1 vẫn **ĐẠT**; chỉ chờ sửa chữ rồi xin duyệt gộp.

### Review 3 (2026-12-10) — rút ngắn thêm

- Câu của review 2 (65 ký tự) chỉ vừa một dòng ở 1440 px; ở 1180 và 768 px vẫn hai dòng (lỗi ước lượng của Claude, không phải của người code). Người vận hành chọn **B**: đúng câu **`Off: button dimmed, printing blocked.`** (37 ký tự, bỏ vế "Takes effect on Publish"; mọi thay đổi trong Admin vốn chỉ lên web khi Publish).
- **Sửa:** thay chuỗi ở `publicPdfCard` (`src/admin/profileDocumentWorkspace.ts`) và test đang khẳng định câu cũ; đo lại bằng Chromium ở 1440, 1180, 768 và 390 px: **một dòng ở cả bốn**, ghi số đo vào mục 5. Không CSS, không đổi hành vi.

### Kết quả review 3 (2026-12-10, `8303da1`)

- Diff chỉ đổi đúng một chuỗi (và test của nó) thành `Off: button dimmed, printing blocked.`; không CSS, không đổi hành vi. `verify:admin` đạt, 79 file / 658 test, CSS 27,8 / 28,0 kB.
- **Một dòng ở 1440, 1180, 768 và 390 px** là số đo của người code (Chromium, CV và Portfolio); Claude không đo lại các độ rộng này, chỉ kiểm diff và test (chuỗi 37 ký tự, ngắn hơn câu 65 ký tự đã vừa ở 1440).
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (khóa PDF công khai có hiệu lực ngay khi gộp).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
