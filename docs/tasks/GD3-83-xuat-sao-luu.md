# GD3-83 — Xuất sao lưu: nút "Download backup" trên Dashboard tải một file `.zip`

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/83-xuat-sao-luu` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Lớn (~8 file + test, một phụ thuộc mới, **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF (chỉ Admin Dashboard). Claude tải thử một bản sao lưu thật khi review.

## 1. Mục tiêu

MASTER_PLAN #16, lớp 3 của kế hoạch đóng băng ([ADR-086](../../decisions/ADR-REGISTER.md), [ADR-092](../../decisions/ADR-REGISTER.md)). Gói Free không có sao lưu tự động. Admin cần **một nút xuất đầy đủ** dữ liệu và tệp ra một file trên máy, để sau này nhập lại vào một dự án Supabase mới (công cụ nhập là đề bài GD3-84, **không làm ở đây**).

Người vận hành chốt (2026-12-13): xuất bằng nút trong Admin, nhập bằng lệnh; **gồm cả Cover Letter và tài liệu riêng tư**; sẽ diễn tập khôi phục; nút đặt ở **thẻ trên Dashboard**, không tạo tab mới.

### 1.1 Định dạng file (GD3-84 đọc đúng định dạng này)

Tên tải về `career-hub-backup-YYYY-MM-DD.zip`, bên trong:

```text
manifest.json    { "format": "career-hub-backup", "version": 1, "createdAt": ISO,
                   "supabaseUrl": …, "tables": { "<bảng>": <số dòng> },
                   "files": [ { "bucket", "path", "size", "contentType", "sha256" } ] }
data/<bảng>.json mảng các dòng nguyên bản (select *), sắp theo khóa chính để hai lần xuất so được
files/<bucket>/<đường dẫn như trong Storage>
README.txt       tiếng Anh ngắn: file chứa dữ liệu riêng tư, cất nơi riêng; nhập lại bằng `npm run restore`
```

### 1.2 Phạm vi dữ liệu

- **Mọi bảng `public.*` do `supabase/migrations/` tạo**, kể cả bản nháp, bản release, mục đang trong Trash, Cover Letter. **Trừ** `portfolio_admins` (gắn với tài khoản đăng nhập; dự án mới dựng lại bằng `bootstrap-admin.sql`). Đọc phân trang (không dừng ở 1000 dòng).
- **Mọi tệp trong hai bucket** `portfolio-public` và `portfolio-private-documents`, duyệt đệ quy và phân trang, kể cả tệp không còn dòng nào trỏ tới (bản release cũ còn dùng đường dẫn cũ).
- Không xuất secret, Vault, người dùng Auth, khóa API.
- **Kiểm trước khi code:** phiên admin phải đọc được **toàn bộ** dòng của từng bảng và **liệt kê được cả hai bucket** (policy hiện có). Nếu bảng hay bucket nào không đọc / liệt kê được bằng phiên admin: **dừng và báo** (không tự thêm migration, không dùng service-role key trong trình duyệt).

### 1.3 Không bao giờ tải về bản thiếu

Bất kỳ bảng hay tệp nào lỗi (sau tối đa 2 lần thử lại cho tệp) → **không tạo file**, báo rõ bảng / tệp nào lỗi. Không có "sao lưu một phần". Toàn bộ chỉ đọc: không ghi, không xóa gì trên Supabase.

### 1.4 Giao diện (Dashboard)

Một thẻ **Backup** trên Admin Dashboard, cùng kiểu với thẻ **Images** (dùng lại class và renderer có sẵn; [admin-ui](../admin-ui-guidelines.md)):

- Mô tả: "Download all data and files as one .zip. It contains private documents and cover letters — keep it somewhere private."
- Dòng trạng thái: "Last download on this browser: <ngày>" hoặc "No backup downloaded on this browser yet." Lưu ngày trong `localStorage` (bọc `try/catch`), chỉ ghi khi file đã tạo xong.
- Nút **Download backup** (nút phụ, không phải `admin-action-publish`). Đang chạy: nút khóa, trạng thái hiện tiến độ ("Reading data…", "Downloading files 12/83…", "Building file…"), đọc được bởi trình đọc màn hình (`aria-live`). Xong: toast. Lỗi: hiện lỗi trong thẻ, nút bật lại.
- Rời Dashboard khi đang chạy không được gây lỗi.
- Chuỗi Admin cố định tiếng Anh, không in ra tài liệu nào.

### 1.5 Kỹ thuật

- Nén zip bằng **`fflate`** (MIT, ghim phiên bản), **nạp lười** bằng `import()` cùng mã sao lưu khi bấm nút, để không tăng gói khởi động. Ảnh và PDF để mức nén 0.
- Logic nằm ở module riêng (ví dụ `src/services/backupRepository.ts` thuần + nhận phụ thuộc để test, và `src/admin/backupCard.ts`); **không** nhồi vào `src/admin/main.ts` quá phần gắn thẻ.
- CSS Admin đang 27,8 / 28,0 kB: dùng lại class sẵn có; nếu buộc phải thêm và vượt ngân sách thì ghi ở mục 5 kèm số đo, đừng tự cắt kiểu khác.

### 1.6 Test

- **Test chống quên bảng:** đọc mọi `create table … public.<tên>` trong `supabase/migrations/`, so với danh sách bảng trong mã (cộng danh sách loại trừ có chú thích): lệch thì fail.
- Phân trang quá 1000 dòng / tệp; duyệt thư mục con; `manifest` khớp số dòng và `sha256`; một tệp lỗi → không sinh file; thử lại rồi thành công → sinh file; không gọi bất kỳ phương thức ghi nào.
- Thẻ: trạng thái đang chạy / lỗi / xong; `localStorage` ném lỗi không làm hỏng.

**Không làm:** công cụ nhập (GD3-84), lịch tự sao lưu, lịch sử sao lưu trên server, tab mới, migration, Edge Function, đổi policy.

## 2. Căn cứ

[docs/admin-operations.md](../admin-operations.md) mục "Gói Free khi đóng băng"; [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 6 và **§6** (không đưa dữ liệu riêng tư, tên công ty ứng tuyển vào Git: test dùng tên giả như "Example Company"; không commit file zip); `docs/admin-ui-guidelines.md`. Mã tham khảo: `src/admin/imageOptimization.ts` + `src/admin/overviewAttention.ts` (thẻ Images), `src/services/imageOptimizationRepository.ts` (tải tệp Storage), `src/config/supabase.ts` (tên bucket).

## 3. Phạm vi và bước

1. Kiểm quyền đọc (1.2, mục "Kiểm trước khi code"); module xuất + test (1.1 – 1.3, 1.6).
2. Thẻ Dashboard (1.4, 1.5) + test thẻ; chụp Dashboard ở 1440 / 1180 / 768 (không commit ảnh).
3. `npm run verify:admin` một lần; báo mục 5.

Mỗi bước commit `wip(GD3-83 bước k): …`.

## 4. Tiêu chí nghiệm thu

- [ ] Bấm nút → tải về đúng một `.zip` đúng cấu trúc 1.1; số dòng từng bảng và số tệp khớp Supabase; `sha256` khớp.
- [ ] Gồm Cover Letter, mục trong Trash và tài liệu riêng tư; không có `portfolio_admins`, không secret.
- [ ] Một lỗi bất kỳ → không có file, thông báo nêu chỗ lỗi.
- [ ] Không ghi gì lên Supabase.
- [ ] Gói khởi động Admin trong ngân sách; `npm run verify:admin` đạt; checklist Admin §14 và `docs/92` §2.

## 5. Báo cáo của người code

- Đã xong bước 1 (`bfefb02`). Đã kiểm phiên Admin thật trước khi code. Module xuất ZIP đạt 5 test và `npm run check`.
- Đã xong bước 2 (`13cc370`). Thẻ Backup và thẻ Needs attention đạt 9 test liên quan. Chromium tải đúng một ZIP với dữ liệu giả lập, kiểm manifest và SHA-256, rồi báo toast dù đã chuyển sang Trash trong khi tải. Lượt mô phỏng lỗi thử lại hai lần, hiện đúng đường dẫn dài, mở lại nút và không tải tệp. Đã chụp và mở xem Dashboard tại 1440, 1180 và 768 px. Ảnh ở `tmp/screenshots/gd3-83/`, Git bỏ qua.
- Đã xong bước 3 (`5c11183`). `npm run verify:admin` đạt với `VITEST_MAX_WORKERS=1`. Đủ 862/862 test, typecheck, build và ngân sách bundle.
- Người code là Codex. Số token trước và sau chưa được cung cấp.
- Nhánh `gd3/83-xuat-sao-luu`. Commit wip cuối `5c11183`, tiếp theo là commit chốt báo cáo mục 5.
- File đã đổi
  - `src/services/backupRepository.ts` và `src/services/backupRepository.test.ts`.
  - `src/admin/backupCard.ts` và `src/admin/backupCard.test.ts`.
  - `src/admin/main.ts`, `src/admin/overviewAttention.ts` và `src/styles/admin.css`. Khung thẻ dùng chung trong Dashboard nằm ở `overviewAttention.ts`. Hai rule CSS giữ nhãn nút một dòng và cho phép đường dẫn lỗi dài xuống dòng.
  - `package.json`, `package-lock.json` và mục 5 của đề bài.
- Quyền đọc từng bảng / bucket bằng phiên Admin thật, ngày 2026-12-13. `is_portfolio_admin()` trả về `true`. Đọc `select *` và đối chiếu số dòng bằng `count=exact` cho cả 23 bảng. Các policy SELECT trong migration cho phép Admin đọc mọi dòng của 23 bảng và liệt kê cả hai bucket.
  - `automation_tools` 4, `cover_letter_projects` 4, `cover_letter_tools` 1, `cover_letters` 1, `credential_assets` 3, `credential_media_crops` 5.
  - `cv_content` 1, `cv_releases` 1, `portfolio_content` 0, `portfolio_releases` 0, `professional_credentials` 4, `professional_profile` 1.
  - `profile_document_releases` 39, `profile_documents` 4, `profile_photos` 4, `project_image_crops` 3, `project_images` 60, `project_media_crops` 20, `projects` 19.
  - `tool_images` 11, `tool_media_crops` 0, `website_content` 1, `website_releases` 25.
  - Liệt kê đệ quy `portfolio-public` 142 tệp và `portfolio-private-documents` 3 tệp.
- Gói khởi động trước và sau (gzip). JS từ 95,7 lên 96,4 kB / 115,0 kB. CSS từ 27,8 lên 27,9 kB / 28,0 kB. Chunk `backupRepository` chứa `fflate`, 15.036 byte thô và 6.858 byte gzip, nạp khi bấm nút.
- `verify:admin` đạt 102/102 file test và 862/862 test. Lượt đầu hết thời gian ở hai test có sẵn `brand-assets` và `site-files` khi Vite tranh cổng 24678. Chạy lại toàn bộ với một worker Vitest đạt, cấu hình trong Git giữ nguyên.
- Checklist Admin §14
  1. Đạt. Cổng `verify:admin` hoàn tất.
  2. Đạt. Backup là thao tác riêng của Dashboard theo thiết kế. So với Needs attention cùng màn hình, thẻ dùng chung nền trắng, viền 1 px, bo góc 10,4 px và đệm 17,6 px. Nút Download backup và Check images cùng cao 40 px, bo góc 7,2 px, cùng viền 1 px.
  3. Đạt. Đã đo cả hai chế độ comfortable và compact.
  4. Đạt. Đã kiểm ở 1440, 1180 và 768 px và mở xem ba ảnh.
  5. Đạt. Chromium kích hoạt nút bằng Enter, xác nhận vòng focus hiển thị và vùng trạng thái có `role="status"` với `aria-live="polite"`.
  6. Ngoài phạm vi. Dropdown.
  7. Ngoài phạm vi. Dialog.
  8. Ngoài phạm vi. Preview tệp.
  9. Đạt trong thẻ Backup. Đã thử đường dẫn lỗi giả lập trên 130 ký tự ở 768 px. Dòng lỗi xuống dòng vừa thẻ, nút giữ nhãn một dòng.
  10. Đạt. Thẻ dùng khung Dashboard chung và một nút phụ. Chromium xác nhận nút bị khóa khi chạy và bật lại sau lỗi.
  11. Ngoài phạm vi. Điều hướng tới trường hoặc tự chuyển focus. Export tiếp tục khi rời Dashboard và ngày cập nhật khi quay lại.
  12. Ngoài phạm vi. Hàng form và toggle trường.
  13. Ngoài phạm vi. Upload media.
  14. Ngoài phạm vi. Danh sách chọn và số đếm selection.
  15. Ngoài phạm vi. Điều khiển segmented và disclosure.
  16. Ngoài phạm vi. Hàng trong disclosure.
- Checklist `docs/92` §2
  1. Đạt. Đã đối chiếu 16 mục Admin §14 ở trên.
  2. Đạt. Đã đọc §1 và áp dụng các mục liên quan đến kiểm trong container thật, chữ cố định, nội dung dài, so thẻ anh em và đo vùng bấm (UI-01, UI-02, UI-14, UI-15, UI-16, UI-19, UI-20).
  3. Đạt. Đã kiểm Dashboard thật ở hai mật độ và các trạng thái chờ, đang chạy, lỗi và hoàn tất.
  4. Đạt. Đường dẫn lỗi giả lập chứa đoạn tên dài trên 130 ký tự và được hiển thị đầy đủ.
  5. Đạt. Thẻ rộng 1158 / 946 / 726 px tại 1440 / 1180 / 768 px, độ rộng cuộn bằng độ rộng trong thẻ ở cả hai mật độ. Nút rộng 152 px, cao 40 px. Kiểm tra tại tâm nút xác nhận nút nhận được thao tác ở cả ba cỡ.
  6. Đã liệt kê ở dòng file đã đổi. Renderer dùng chung nằm trong Dashboard, hai rule CSS nằm ở `admin.css`.
  7. Quy tắc UI-02 và UI-15 đã xử lý trường hợp nhãn nút xuống dòng ở lượt đo 1180 px đầu. Lượt đo lại xác nhận nút giữ chiều cao 40 px.
- Phạm vi thực hiện theo đề bài. Tên ZIP lấy ngày UTC từ `createdAt`, dòng ngày trên Dashboard theo múi giờ trình duyệt. Export báo lỗi nếu số mục vượt giới hạn 65.535 của ZIP chuẩn. Các bài test tải ZIP dùng dữ liệu giả lập. Lượt tải bản thật và đối chiếu manifest với Supabase thuộc phần review của Claude theo đầu đề.
- Câu hỏi. —

## 6. Review của Claude

**Review 2026-12-13 (commit `7d4afac`): ĐẠT sạch.** `verify:admin` (`VITEST_MAX_WORKERS=1`): 102 file / 862 test, Admin JS 96,4 / 115,0 kB, CSS 27,9 / 28,0 kB. **Tải thật bằng phiên Admin** (chặn mọi ghi): `career-hub-backup-2026-12-13.zip` 48,17 MB trong 140 giây; 23 bảng, 145 tệp; số dòng mỗi `data/*.json` khớp manifest và khớp số đếm độc lập qua API; `size` và `sha256` của 145 tệp khớp; số tệp khớp Storage (142 công khai, 3 riêng tư); không có `portfolio_admins`, không có chuỗi giống secret; có `README.txt`; không lỗi trang, không yêu cầu ghi nào. File thử đã xóa ngay. **UI-16 / checklist Admin §14 và docs/92 §2** (Claude tự xem ảnh thẻ ở 1440 trước / sau khi tải và 768): (1) verify đạt; (2) cùng khung với thẻ anh em qua `renderOverviewCard`; (3) hai mật độ: theo số đo của người code; (4) 1440 và 768 đã xem, 1180 theo số đo người code; (5) nút và `aria-live` theo người code; (6–8, 12–16) ngoài phạm vi; (9) chữ không bị cắt, mô tả xuống dòng gọn ở 768; (10) một nút phụ, khóa khi chạy theo test; (11) ngoài phạm vi. **Ghi nhận, không chặn:** tải tuần tự nên mất khoảng 2 phút 20 giây cho 145 tệp; người vận hành giữ tab mở đến khi có thông báo.
