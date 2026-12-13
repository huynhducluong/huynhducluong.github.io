# GD3-83 — Xuất sao lưu: nút "Download backup" trên Dashboard tải một file `.zip`

> **Trạng thái:** ĐÃ GIAO · **Nhánh:** `gd3/83-xuat-sao-luu` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Lớn (~8 file + test, một phụ thuộc mới, **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước 1. Đã kiểm phiên Admin thật trước khi code. Module xuất ZIP đạt 5 test và `npm run check`.
- Đã xong bước 2. Thẻ Backup và thẻ Needs attention đạt 9 test liên quan. Chromium tải đúng một ZIP với dữ liệu giả lập, kiểm manifest và SHA-256, rồi báo toast dù đã chuyển sang Trash trong khi tải. Lượt mô phỏng lỗi thử lại hai lần, hiện đúng đường dẫn dài, mở lại nút và không tải tệp. Đã chụp và mở xem Dashboard tại 1440, 1180 và 768 px. Ảnh ở `tmp/screenshots/gd3-83/`, Git bỏ qua.
- Đã xong bước 3. `npm run verify:admin` đạt với `VITEST_MAX_WORKERS=1`. Đủ 862/862 test, typecheck, build và ngân sách bundle.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- Quyền đọc từng bảng / bucket bằng phiên Admin thật, ngày 2026-12-13. `is_portfolio_admin()` trả về `true`. Đọc `select *` và đối chiếu số dòng bằng `count=exact` cho cả 23 bảng. Các policy SELECT trong migration cho phép Admin đọc mọi dòng của 23 bảng và liệt kê cả hai bucket.
  - `automation_tools` 4, `cover_letter_projects` 4, `cover_letter_tools` 1, `cover_letters` 1, `credential_assets` 3, `credential_media_crops` 5.
  - `cv_content` 1, `cv_releases` 1, `portfolio_content` 0, `portfolio_releases` 0, `professional_credentials` 4, `professional_profile` 1.
  - `profile_document_releases` 39, `profile_documents` 4, `profile_photos` 4, `project_image_crops` 3, `project_images` 60, `project_media_crops` 20, `projects` 19.
  - `tool_images` 11, `tool_media_crops` 0, `website_content` 1, `website_releases` 25.
  - Liệt kê đệ quy `portfolio-public` 142 tệp và `portfolio-private-documents` 3 tệp.
- Gói khởi động trước và sau (gzip). JS từ 95,7 lên 96,4 kB / 115,0 kB. CSS từ 27,8 lên 27,9 kB / 28,0 kB. Chunk `backupRepository` chứa `fflate`, 15.036 byte thô và 6.858 byte gzip, nạp khi bấm nút.
- `verify:admin` đạt 102/102 file test và 862/862 test. Lượt đầu hết thời gian ở hai test có sẵn `brand-assets` và `site-files` khi Vite tranh cổng 24678. Chạy lại toàn bộ với một worker Vitest đạt, cấu hình trong Git giữ nguyên.
- Checklist Admin §14 / `docs/92` §2:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
