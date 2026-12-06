# GD3-42 — Ảnh nhẹ hơn: nén khi tải lên, nhớ lâu, nén lại ảnh cũ (nhóm N44)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, người vận hành duyệt) · **Nhánh:** `gd3/42-anh-nhe-hon` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Vừa (~8 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi chất lượng ảnh trên web và PDF → **cần người vận hành duyệt**. Dự kiến **không có migration**; nếu cần thì **dừng, báo**.
> **Hạn:** nên xong trước **2026-12-27** (kỳ tính mới). Biểu đồ Usage cho thấy nguồn tốn chính là công cụ đo (đã sửa), nên không gấp; mục tiêu chính còn lại là người xem không phải tải 25 MB.

## 1. Mục tiêu

[ADR-059](../../decisions/ADR-REGISTER.md) (W-78). Đo trên web thật 2026-12-01, một lượt xem không có cache: `/portfolio/` **25,4 MB** (41 ảnh, nhiều PNG 1,48 MB), trang chủ **6,2 MB**, `/cv/` 0,25 MB; `cache-control: max-age=3600`.

Đích: `/portfolio/` **≤ 8 MB**, trang chủ **≤ 2,5 MB**, ảnh trong PDF không xấu đi nhìn thấy được.

## 2. Căn cứ

- `docs/architecture.md` (media, publish), `docs/coding-conventions.md`; [AGENTS §5](../../AGENTS.md) và phần **Supabase**.
- Tải lên: `src/admin/main.ts` (`uploadImages`, ảnh dự án / công cụ lên **nguyên file**, tối đa 5 MB), `src/services/profilePhotoRepository.ts`, các crop (`projectCoverCropRepository.ts`, `portfolioMediaCropRepository.ts`, đã là WebP), `credentialRepository.ts` (preview công khai).
- Bản đã publish (`*_releases.payload`) giữ đường dẫn ảnh cũ; `removeUnreferencedStoragePaths` + RPC `release_references_storage_path` (`src/services/adminSystemRepository.ts`) chặn xóa file còn được dùng.

## 3. Phạm vi

**Làm:**

1. **Nén khi tải lên** (ảnh dự án, công cụ, ảnh hồ sơ): cạnh dài ≤ 2400 px (đủ ~200 dpi trên A4 ngang), không phóng to ảnh nhỏ; ảnh đã nhỏ và nhẹ thì giữ nguyên; xoay đúng theo EXIF; ảnh trong suốt không bị nền đen; `file_size` / `mime_type` ghi theo file đã nén. Một hàm thuần dùng chung, có test.
2. **Chọn định dạng bằng số đo:** thử JPEG và WebP trên ≥ 3 ảnh thật (render cầu, ảnh chụp màn hình có chữ nhỏ), ghi dung lượng và **dung lượng PDF Portfolio** (Chrome nhúng thẳng JPEG nhưng có thể mã hóa lại WebP làm PDF to ra). PDF không được nặng hơn hiện tại.
3. **Nhớ lâu:** mọi file tải lên bucket **công khai** đặt `cacheControl: "31536000"` (đường dẫn là UUID, `upsert: false`). Bucket riêng tư không đổi.
4. **Nén lại ảnh cũ** từ Admin (mục hệ thống / Dashboard): liệt kê số ảnh nặng và tổng MB, một hành động "Optimize images" có xác nhận và tiến trình; **tạo file mới rồi cập nhật đường dẫn của dòng**, **không xóa file cũ**, không đổi thứ tự, alt, caption, crop; chạy lại được (bỏ qua ảnh đã tối ưu); một ảnh lỗi không dừng cả lượt; sau cùng nhắc Publish lại Website / CV / Portfolio.
5. `scripts/admin-screenshots.mjs`: bọc trình duyệt bằng `cacheStorage` (`tools/lib/storage-cache.mjs`).
6. Kiểm: bộ dọn file rác (Trash / cleanup) **không xóa** file cũ mà bản đã publish còn dùng.

**Không làm:** đổi bố cục; lazy-load hay đổi cách trang tải ảnh (ghi đề xuất nếu thấy đáng); migration; dependency mới.

**Quy tắc đo:** đo bằng công cụ có sẵn (đã dùng cache); phép đo dung lượng thật chạy **ít lần** và ghi số MB đã tải (`PF_CACHE_LOG=1`). Người code **không** bấm "Optimize images" trên dữ liệu thật: thử bằng dữ liệu giả / test; người vận hành chạy sau khi duyệt gộp.

## 4. Tiêu chí nghiệm thu

- [ ] Ảnh mới tải lên: cạnh dài ≤ 2400 px, `max-age=31536000`; bảng dung lượng trước / sau của ảnh thử trong mục 5.
- [ ] "Optimize images" không xóa file, chạy lại không làm gì thêm; test cho lỗi giữa chừng.
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle.
- [ ] Mục 5 ghi **các bước người vận hành** (chạy Optimize, Publish lại, kiểm).

## 5. Báo cáo của người code

- Đã xong bước: 5 / 5 (1: hàm nén, công cụ đo; 2: nén khi tải lên và cache; 3: nén lại ảnh cũ từ Admin; 4: script chụp và bộ dọn; kiểm chất lượng và chọn định dạng gộp vào bước 1 – 2). Không có migration.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/42-anh-nhe-hon` · `wip(GD3-42 bước 4)`, sau đó là commit đo cuối và commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi:
  - **Mới:** `src/shared/imageOptimize.ts` (+ test), `src/services/imageOptimizationRepository.ts` (+ test), `src/admin/imageOptimization.ts` (gói tải riêng 4,4 kB), `src/services/uploadCache.test.ts`, `tools/image-weight-check.mjs`.
  - **Dùng chung / Admin:** `src/admin/main.ts` (tải ảnh dự án / công cụ qua `optimizeImage`, thẻ Images ở Dashboard), `src/admin/projectCoverCropper.ts` (bản gốc đã xoay cũng nén), `src/services/{profilePhoto,portfolioMediaCrop,projectCoverCrop}Repository.ts` (cache 1 năm; xoay: tên `-opt`), `src/services/adminSystemRepository.test.ts`, `scripts/admin-screenshots.mjs` (bọc `cacheStorage`).
- `verify:admin`: đạt từ `D:\…` (64 file, 506 test; **Admin JS 93,0 → 93,9** / 115 kB; Admin CSS 27,4 / 28,0 kB không đổi).
- **Số đo dung lượng** (`tools/image-weight-check.mjs`, ảnh công khai lấy từ đĩa; lần chạy đầu 0 MB qua mạng vì ảnh đã lưu):
  - Trang thật một lượt xem không cache: `/portfolio/` **25,33 MB** (41 ảnh, 14 ảnh > 500 KB), trang chủ **6,18 MB** (7 ảnh). Dự báo nếu mọi ảnh qua `optimizeImage` (đúng mã Admin dùng): `/portfolio/` **7,12 MB** (đích ≤ 8), trang chủ **1,21 MB** (đích ≤ 2,5). Đây là **dự báo**: số thật chỉ có sau khi bạn chạy Optimize và Publish lại.
  - Ảnh thử (gốc → JPEG / WebP, chất lượng 0,85): PNG 1520 KB → 65 / 30 KB (1254²); PNG chụp màn hình 1174 KB → 137 / 99 KB (1600 × 716); JPEG 572 KB → 533 / 359 KB (2400 × 1303); WebP 203 KB và 44 KB giữ nguyên (đã nhẹ).
  - **PDF Portfolio:** gốc **23,46 MB**; ảnh nén thành **JPEG 18,97 MB**; thành WebP **49,00 MB**. Chrome nhúng JPEG nguyên dạng nhưng đổi WebP sang dữ liệu nén không mất mát, nên **chọn JPEG** dù WebP nhẹ hơn 30 – 45 % trên web (PDF không được nặng hơn).
  - Chất lượng: ảnh chụp màn hình 1174 KB so với JPEG 137 KB đặt cạnh nhau (mở xem), không thấy khác, kể cả nút nhỏ. Ảnh PNG trong suốt qua trình duyệt thật: cạnh dài 2400 px, góc ảnh trong suốt thành trắng (rgb 255, 255, 255), nội dung giữ nguyên; ảnh 600 × 400 nhẹ giữ nguyên byte.
- **Checklist giao diện từng mục** (admin-ui-guidelines §14; thay đổi giao diện duy nhất là thẻ "Images" ở Dashboard):
  1. `verify:admin`: đạt.
  2. Thẻ dùng lớp có sẵn (`admin-overview-card`, `admin-card-heading`, `admin-field-hint`, `button`); hành động chính là nút trong thẻ, không thêm nút vào header.
  3 – 4. **Chưa xem trong trình duyệt**: phiên Admin (`.auth/admin.json`) đã hết hạn nên không mở được Dashboard; chưa đo ở desktop, ~1180 px, dưới 900 px, hai mật độ header.
  5. Nút là `<button>`, trạng thái ở vùng `role="status"` `aria-live="polite"`; chưa thử bằng bàn phím.
  6 – 7. Hộp xác nhận dùng `confirmAdmin` có sẵn; không thêm dropdown.
  8. Preview file: không đổi.
  9. Dữ liệu dài: câu thông báo lỗi liệt kê tối đa ba ảnh rồi "…"; chưa thử `shots --stress` trên thẻ mới.
  10 – 16. Không có trường, danh sách hay disclosure mới.
- Checklist `docs/92` §2: (1) §14 ở trên; (2) UI-19: ảnh so sánh chất lượng đã mở xem, **thẻ Images chưa được nhìn thấy**; (3) – (5) như trên; (6) file dùng chung: kể trên; (7) lỗi giao diện mới: không thấy.
- **Bước cho người vận hành** (sau khi duyệt gộp và deploy):
  1. `npm run shots:login` nếu cần (phiên cũ hết hạn).
  2. Admin › Dashboard › thẻ **Images** › "Check images": xem số ảnh nặng và tổng MB (dự kiến khoảng 14 ảnh ở Portfolio).
  3. "Optimize images" › xác nhận. Quá trình tải từng ảnh gốc về một lần rồi tải bản nhẹ lên; **không xóa file cũ**. Chờ tới khi báo xong; ảnh lỗi được liệt kê, bấm lại "Check images" rồi chạy lại là xử lý tiếp phần còn lại.
  4. **Publish lại** Website, CV và Portfolio (bản đã publish giữ đường dẫn ảnh cũ nên người xem chỉ nhẹ đi sau bước này).
  5. Kiểm: mở `/portfolio/` và `/` ở DevTools › Network (tắt cache) xem tổng MB; mở PDF Portfolio nhìn ảnh; chạy `node tools/image-weight-check.mjs --section=pages` (đích ≤ 8 MB và ≤ 2,5 MB).
  6. Tải ảnh mới lên thì tự nén, không cần làm gì thêm.
- Chỗ làm khác đề bài và lý do:
  - **Chọn JPEG, không phải WebP**, vì PDF (xem số đo). WebP vẫn dùng cho các bản crop như trước.
  - **Ảnh "không thu nhỏ thêm được"** (hiếm: đã nhẹ nhưng > 500 KB và nén lại không nhẹ hơn) không được đánh dấu, nên mỗi lần chạy lại vẫn tải về xem lại; chỉ tốn một lượt tải ảnh đó, không làm gì thêm. Đánh dấu bằng cột riêng cần migration nên không làm.
  - **File cũ không bao giờ bị xóa bởi bước này**; khi dự án bị xóa hẳn khỏi Trash, chỉ file đang có trong dòng (bản mới) bị dọn, file cũ không còn dòng nào trỏ tới sẽ nằm lại trong kho. Việc quét và xóa file mồ côi không còn được release nào dùng là một việc riêng nếu cần giải phóng dung lượng kho (băng thông không bị ảnh hưởng).
  - Bản crop (WebP) của Portfolio đang làm PDF to ra vì Chrome đổi WebP sang dữ liệu không mất mát (PDF 19 MB dù ảnh gốc đã nén). **Đề xuất, chưa làm** (ngoài phạm vi): xuất bản crop dạng JPEG; có thể giảm PDF thêm nhiều.
  - Giới hạn 5 MB mỗi ảnh khi chọn tệp giữ nguyên.
  - **Chưa thử trên Admin thật** (phiên hết hạn): đường tải ảnh mới, thẻ Images, và Optimize chỉ được kiểm bằng test (đối tượng giả, gồm lỗi giữa chừng, chạy lại, không có đường xóa file cũ) và bằng `optimizeImage` chạy trong trình duyệt thật. Theo đề bài, tôi không bấm Optimize trên dữ liệu thật.
- Bộ dọn file rác: RPC `release_references_storage_path` kiểm cả bốn bảng release (website, profile document, cv, portfolio) ở mọi độ sâu; cả bộ dọn Admin và hàm máy chủ `purge-admin-trash` đều gọi nó trước khi xóa. Test mới: file cũ còn trong release được giữ, chỉ file không ai dùng bị xóa.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-03, `d89ddde` (thư mục review riêng, dev server cổng 5198, đăng nhập Admin thật).
- **Token:** dự báo ~10 % (7 – 15 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; admin-ui §14, docs/92 §2):** `verify:admin` 506 test, Admin JS 93,9 / 115 kB, CSS 27,4 / 28,0 kB; `image-weight-check` All PASS (dự báo `/portfolio/` 7,12 MB, trang chủ 1,21 MB; PDF JPEG 18,97 MB so với 23,46 MB gốc, WebP 49 MB nên chọn JPEG đúng); `portfolio-selection-check`, `dialog-backdrop-check`, `preview-language-check`, `admin-checkbox-size-check` All PASS. **Thẻ Images trên Admin thật** (chỉ bấm "Check images", chỉ đọc, **không** bấm Optimize): 1440, 1180, 390 px đều không tràn, không lỗi console, báo "20 heavy images, about 25.8 MB"; ảnh đã mở ở 1440 và 390.
- **Đã kiểm điểm rủi ro riêng:** (1) vùng crop đã lưu có bị lệch khi ảnh gốc thu nhỏ không? **Không**: `crop_x / crop_width` trong ba bảng crop là **tỉ lệ 0 – 1** (đọc từ dữ liệu thật), nên không phụ thuộc kích thước ảnh. (2) 13 ảnh đang rộng 2560 px sẽ thu còn 2400 px; 20 ảnh nặng (16 ảnh dự án + 4 ảnh công cụ). (3) Bộ dọn không xóa file cũ mà bản publish còn dùng (có test).
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) chưa bấm Optimize trên dữ liệu thật (đúng đề bài): lần chạy đầu của người vận hành là phép thử đường cập nhật dòng; nếu mọi ảnh báo lỗi quyền thì dừng và báo. (2) Đề xuất ngoài phạm vi của người code: xuất bản crop dạng JPEG để PDF nhẹ hơn nữa; ghi lại để xét sau.
- **Cần người vận hành chốt:** duyệt gộp (đổi chất lượng ảnh và PDF); sau đó làm "Bước cho người vận hành" ở mục 5.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
