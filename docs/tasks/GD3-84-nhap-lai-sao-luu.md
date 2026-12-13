# GD3-84 — Nhập lại sao lưu: `npm run restore` đưa file `.zip` vào một dự án Supabase mới và trống

> **Trạng thái:** ĐẠT (gộp 2026-12-13 sau diễn tập khôi phục) · **Nhánh:** `gd3/84-nhap-lai-sao-luu` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Lớn (~5 file + test, **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp:** không migration, nhưng **chỉ gộp sau khi diễn tập khôi phục thật đạt** trên một dự án Supabase tạm (người vận hành tạo, Claude hướng dẫn, ADR-092).

## 1. Mục tiêu

[ADR-092](../../decisions/ADR-REGISTER.md), MASTER_PLAN #16. Đọc file `career-hub-backup-*.zip` của [GD3-83](GD3-83-xuat-sao-luu.md) (định dạng ở mục 1.1 của đề bài đó, `version: 1`) và dựng lại dữ liệu + tệp trong một dự án Supabase **mới và trống** đã chạy đủ `supabase/migrations/`. Đây là công cụ chỉ dùng khi mất dự án, có thể một năm sau, bởi người không phải lập trình viên: **thông báo phải rõ, sai thì dừng sớm**.

### 1.1 Cách gọi

```text
npm run restore -- <đường-dẫn.zip> --check     chỉ kiểm file, không kết nối mạng
npm run restore -- <đường-dẫn.zip>             nhập vào dự án đích
```

- `--check`: đọc manifest, đủ mọi `data/<bảng>.json` và mọi tệp, `size` và `sha256` khớp; in số bảng / dòng / tệp; thoát 0 hoặc 1.
- Nhập: chạy `--check` trước; rồi hỏi **Project URL** (hoặc biến môi trường) và **secret key** (nhập ẩn, như `scripts/set-admin-password.mjs`; không ghi ra đĩa, không in ra, không nằm trong tham số dòng lệnh).

### 1.2 Chặn an toàn (bắt buộc, có test)

1. **Từ chối** nếu URL đích trùng `manifest.supabaseUrl` hoặc URL trong `src/config/supabase.ts` (dự án đang chạy thật). Không có cờ bỏ qua.
2. **Từ chối** nếu đích không trống: `projects`, `automation_tools`, `cover_letters`, `professional_credentials`, `profile_photos`, `project_images` đều phải 0 dòng và hai bucket không có tệp. Thiếu bảng hay bucket → báo "chạy migrations trước" và dừng.
3. Trước khi ghi, in URL đích và yêu cầu gõ lại **mã dự án** (project ref) để xác nhận.

### 1.3 Nhập

- **Dòng mẫu do migration tạo sẵn** (hồ sơ, tài liệu, website content, release…): sau khi qua mục 1.2, xóa mọi dòng của 23 bảng theo thứ tự ngược phụ thuộc rồi chèn từ file. Chỉ **insert**, không update (để `updated_at` giữ nguyên và không đụng trigger khóa thư Final).
- **Thứ tự chèn theo khóa ngoại** và theo trigger `professional_credentials_validate_relation`. Test: đọc mọi `references public.*` trong migrations và kiểm thứ tự của mã thỏa (thêm bảng / khóa ngoại mới mà sai thứ tự thì fail). **Danh sách bảng có một nguồn duy nhất** với GD3-83 (chuyển ra chỗ cả hai cùng đọc được, không chép tay).
- **Cột trỏ tới `auth.users`** (`deleted_by`, `published_by`, mọi cột cùng loại): đặt `null` (người dùng cũ không tồn tại). Người code kiểm ràng buộc `check` của các bảng Trash vẫn thỏa; `deleted_at` / `purge_after` giữ nguyên.
- **URL dự án cũ trong dữ liệu:** thay `manifest.supabaseUrl` bằng URL đích trong **mọi chuỗi**, kể cả trong JSON lồng nhau (payload của release). In số chỗ đã thay. Người code kiểm thật cột nào đang lưu URL đầy đủ và ghi ở mục 5.
- **Tệp:** tải lên đúng bucket, đúng đường dẫn, đúng `contentType`, `cacheControl` như mã tải ảnh hiện tại; không ghi đè (đích trống). Thử lại tối đa 2 lần.
- `portfolio_admins` không có trong file: cuối lượt in bước tiếp theo (tạo người dùng trong Auth, chạy `supabase/bootstrap-admin.sql`).

### 1.4 Đối chiếu và báo

Sau khi nhập: đếm lại dòng từng bảng, liệt kê hai bucket, tải lại từng tệp so `sha256`. In bảng ngắn: mong đợi / thực có; thoát mã 1 nếu lệch. Lỗi giữa chừng: báo rõ đang ở bảng / tệp nào, và rằng cách làm lại là **xóa dự án đích, tạo mới** (hoặc chạy lại nếu công cụ tự nhận ra trạng thái dở của chính nó và dọn được an toàn; chọn cách đơn giản, ghi ở mục 5).

### 1.5 Test

Zip hỏng / thiếu tệp / sai hash / sai `version` → `--check` fail; hai chặn an toàn; thứ tự khóa ngoại; đặt `null` cột người dùng; thay URL lồng nhau; không bao giờ gọi ghi khi một chặn fail; secret key không xuất hiện trong log. Dùng client giả và tên giả ("Example Company"); **không commit file zip thật**.

**Không làm:** nút Import trong Admin, hợp nhất vào dữ liệu đang có, khôi phục một mục lẻ, chạy migration tự động, đổi `src/config/supabase.ts`, migration mới. Sổ tay khôi phục do Claude viết.

## 2. Căn cứ

[docs/admin-operations.md](../admin-operations.md) (sao lưu, gói Free), [AGENTS §5](../../AGENTS.md) (không secret trong Git) và §6. Mã: `src/services/backupRepository.ts`, `scripts/set-admin-password.mjs` (nhập ẩn, client quản trị), `scripts/prerender.mjs` (cách nạp mô-đun TS từ script).

## 3. Phạm vi và bước

1. Đọc và kiểm file (`--check`) + test.
2. Chặn an toàn, nhập bảng và tệp + test.
3. Đối chiếu, thông báo, script `restore` trong `package.json`; `npm run verify:admin` một lần; báo mục 5.

Mỗi bước commit `wip(GD3-84 bước k): …`.

## 4. Tiêu chí nghiệm thu

- [ ] `--check` chạy trên một bản sao lưu thật đạt, không cần mạng.
- [ ] Không thể nhập vào dự án đang chạy thật hay dự án có dữ liệu.
- [ ] Diễn tập trên dự án tạm: số dòng và tệp khớp, đăng nhập Admin được, thấy dự án, ảnh, thư.
- [ ] Secret key không ghi ra đĩa, không in ra.
- [ ] `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước 1 (`dca50bb`). Bộ đọc kiểm định dạng ZIP v1, CRC, số dòng, kích thước và SHA-256. Test bộ đọc và bộ xuất đạt 15/15. Bộ đọc kiểm thành công ZIP thật ngoài repo với 23 bảng, 211 dòng và 145 tệp.
- Đã xong bước 2 (`35d663d`). Test bộ nhập và bộ xuất đạt 33/33. Kiểm URL nguồn và URL live, xác nhận project ref, quyền secret key, điều kiện trống trên sáu bảng và hai bucket, và sự tồn tại của cả 23 bảng. Xóa theo thứ tự ngược phụ thuộc, chỉ chèn dòng từ ZIP. Test đối chiếu khóa ngoại và cột Auth trong migration.
- Đã xong bước 3 (`1ba9bb2`). `npm run restore -- <đường-dẫn.zip> --check` đạt trên ZIP thật với 23 bảng, 211 dòng, 145 tệp. ZIP tạm đã được xóa. Lệnh nhập đối chiếu tổng từng bảng, đường dẫn và SHA-256 từng tệp. Test CLI và bộ xuất đạt 39/39 với client giả.
- Người code là Codex. Số token trước và sau chưa được cung cấp.
- Nhánh `gd3/84-nhap-lai-sao-luu`. Commit wip cuối `1ba9bb2`, tiếp theo là commit chốt báo cáo mục 5.
- File đã đổi
  - CLI và test trong `package.json`, `scripts/restore.mjs`, `scripts/restore.test.mjs`, `scripts/lib/restoreArchive.mjs` và `scripts/lib/restoreProject.mjs`.
  - Tiện ích nhập ẩn dùng chung trong `scripts/lib/terminal.mjs` và `scripts/set-admin-password.mjs`.
  - Danh sách bảng dùng chung trong `src/shared/backupTables.ts`, được dùng bởi `src/services/backupRepository.ts` và test tương ứng.
  - Mục 5 của đề bài.
- Đã kiểm trong ZIP thật. URL Supabase đầy đủ nằm ở bốn cột JSON sau
  - `professional_profile.profile` ở `photoPath`.
  - `profile_documents.draft_payload` và `profile_document_releases.payload` ở `content.profile.photoPath`, `credentials[].previews.*.publicUrl`, `content.credentials[].previews.*.publicUrl`, `projects[].images[].publicUrl`, `projects[].images[].crops.*.publicUrl` và `tools[].images[].publicUrl`.
  - `website_releases.payload` ở `professional.profile.photoPath`, `projects[].images[].publicUrl`, `projects[].images[].crops.*.publicUrl` và `tools[].images[].publicUrl`.
  - Phép thử trong bộ nhớ thay 3.486 lần xuất hiện của URL Supabase nguồn. Các URL YouTube ở `projects.youtube_url` và `projects[].youtubeUrl` trong JSON là URL dịch vụ khác.
- Cột trỏ `auth.users` cần đặt `null`
  - `deleted_by` trong `projects`, `automation_tools` và `cover_letters`.
  - `published_by` trong `cv_releases`, `portfolio_releases`, `profile_document_releases` và `website_releases`. `portfolio_admins.user_id` được dựng lại qua bootstrap.
  - Đã đối chiếu ba ràng buộc Trash trong migration và chạy kiểm trên 24 dòng thuộc các bảng có Trash. Mốc `deleted_at` và `purge_after` giữ nguyên. Đã đối chiếu bốn dòng Credentials với Professional Profile và test thứ tự nhập theo trigger.
- Cách xử lý khi lỗi giữa chừng. Dừng ở bảng hoặc tệp lỗi. Sau khi đã bắt đầu ghi, lệnh hướng dẫn xóa dự án đích, tạo một dự án mới và chạy đủ migration cho lần thử tiếp theo.
- `verify:admin` đạt với `VITEST_MAX_WORKERS=1`. 103/103 file test và 896/896 test, typecheck và build đạt. Admin JS 96,4 / 115,0 kB gzip, CSS 27,9 / 28,0 kB gzip.
- Phạm vi theo đề bài. URL đích dùng địa chỉ chuẩn `https://<project-ref>.supabase.co` để đối chiếu project ref. Biến môi trường tùy chọn là `SUPABASE_RESTORE_URL`. Secret chỉ đọc qua prompt ẩn. Luồng nhập và đối chiếu đã kiểm qua client giả. Diễn tập khôi phục và đăng nhập trên dự án tạm là điều kiện gộp của phần review.
- Điều kiện vận hành cho buổi diễn tập. Kiểm quyền Data API trên dự án đích sau khi áp dụng migrations. Supabase có thể yêu cầu cấp quyền tường minh cho bảng mới. Trong migration hiện tại có bảng chỉ cấp một phần quyền cho `service_role`, chẳng hạn `projects` có grant SELECT và DELETE. Lượt nhập cần SELECT, INSERT và DELETE cho cả 23 bảng. Công cụ dừng ở bước kiểm trước khi ghi nếu quyền đọc thiếu. [Thay đổi quyền mặc định của Supabase](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)
- Câu hỏi. —

### Bổ sung sau review vòng 1

- Đã sửa cả hai mục của §6 trên nhánh `gd3/84-nhap-lai-sao-luu`, commit `c1f3f17`. Thêm migration `202612150001_explicit_data_api_grants.sql` và `scripts/data-api-grants.test.mjs`. Sửa `scripts/lib/restoreProject.mjs` và `scripts/restore.test.mjs` để báo mã lỗi SQL, PostgREST hoặc HTTP từ dữ liệu có cấu trúc. Test đã kiểm `42501`, `23505`, `413` và lỗi SDK bị ném khi tải tệp. Các trường `message`, `details`, `hint`, dữ liệu riêng và secret trong fixture đều vắng mặt trong log.
- Test liên quan đạt 41/41. `verify:admin` với `VITEST_MAX_WORKERS=1` đạt 104/104 file, 903/903 test, typecheck và build. Admin JS 96,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Thử HEAD chỉ đọc bằng khóa public xác nhận Data API của bốn bảng release hiện tại và bốn bảng public cũ trả 2xx. `cv_content` có grant SELECT cũ cho `anon`, nhưng policy hiện tại cho kết quả 0 dòng với vai trò này.
- Migration chỉ có một câu `GRANT`. Test kiểm tĩnh quyền theo thứ tự migration và đối chiếu policy SELECT còn hiệu lực. Tệp migration chưa được thực thi ở bất kỳ môi trường nào theo xác nhận của người vận hành. Điều kiện gộp vẫn gồm chạy migration trên production và diễn tập đạt theo §6.

**Ma trận quyền Data API**

CRUD là SELECT, INSERT, UPDATE và DELETE. Cột `anon` ghi quyền đọc kết hợp với policy RLS hiện có. Cột `authenticated` ghi các grant tường minh có sẵn. Cột `service_role` ghi quyền CRUD do migration này bảo đảm, kèm phần còn thiếu trong các grant tường minh trước đó. Mọi dòng `service_role` phục vụ `scripts/lib/restoreProject.mjs`. Cột cuối nêu thêm nơi sử dụng theo bảng.

| Bảng `public` | `anon` | `authenticated` | `service_role` và phần bổ sung | Nơi dùng |
|---|---|---|---|---|
| `automation_tools` | SELECT mục công khai | CRUD | CRUD, thêm INSERT và UPDATE | `admin/main.ts`, `supabasePortfolioRepository.ts`, Edge Function dọn Trash |
| `cover_letter_projects` | — | CRUD | Thêm CRUD | `coverLetterRepository.ts`, đọc quan hệ của thư |
| `cover_letter_tools` | — | CRUD | Thêm CRUD | `coverLetterRepository.ts`, đọc quan hệ của thư |
| `cover_letters` | — | CRUD | CRUD, thêm INSERT và UPDATE | `coverLetterRepository.ts`, Edge Function dọn Trash |
| `credential_assets` | — | CRUD | Thêm CRUD | `credentialRepository.ts` |
| `credential_media_crops` | — | CRUD | Thêm CRUD | `credentialRepository.ts`, `portfolioMediaCropRepository.ts` |
| `cv_content` | Grant SELECT cũ, RLS chặn đọc dòng | CRUD | Thêm CRUD | `cvRepository.ts`, bản nháp |
| `cv_releases` | SELECT | SELECT, INSERT | Thêm CRUD | `cvRepository.ts`, snapshot và Cron keep-alive |
| `portfolio_content` | — | CRUD | Thêm CRUD | `documentRepository.ts`, bản nháp |
| `portfolio_releases` | SELECT | SELECT, INSERT | Thêm CRUD | `documentRepository.ts`, snapshot và Cron keep-alive |
| `professional_credentials` | — | CRUD | Thêm CRUD | `credentialRepository.ts` |
| `professional_profile` | — | CRUD | Thêm CRUD | `websiteRepository.ts`, `cvRepository.ts` và trigger liên kết Credentials |
| `profile_document_releases` | SELECT release đang hoạt động | CRUD | Thêm CRUD | `profileDocumentRepository.ts`, đường đọc release của CV và Portfolio |
| `profile_documents` | — | CRUD | Thêm CRUD | `profileDocumentRepository.ts` |
| `profile_photos` | — | CRUD | Thêm CRUD | `profilePhotoRepository.ts` |
| `project_image_crops` | — | CRUD | CRUD, thêm INSERT, UPDATE và DELETE | `projectCoverCropRepository.ts`, Edge Function dọn Trash |
| `project_images` | SELECT ảnh của dự án công khai | CRUD | CRUD, thêm INSERT, UPDATE và DELETE | `admin/main.ts`, `supabasePortfolioRepository.ts`, Edge Function dọn Trash |
| `project_media_crops` | — | CRUD | CRUD, thêm INSERT, UPDATE và DELETE | `portfolioMediaCropRepository.ts`, Edge Function dọn Trash |
| `projects` | SELECT mục công khai | CRUD | CRUD, thêm INSERT và UPDATE | `admin/main.ts`, `supabasePortfolioRepository.ts`, Edge Function dọn Trash |
| `tool_images` | SELECT ảnh của công cụ công khai | CRUD | CRUD, thêm INSERT, UPDATE và DELETE | `admin/main.ts`, `supabasePortfolioRepository.ts`, Edge Function dọn Trash |
| `tool_media_crops` | — | CRUD | CRUD, thêm INSERT, UPDATE và DELETE | `portfolioMediaCropRepository.ts`, Edge Function dọn Trash |
| `website_content` | — | CRUD | Thêm CRUD | `websiteRepository.ts`, bản nháp |
| `website_releases` | SELECT | SELECT, INSERT | Thêm CRUD | `websiteRepository.ts`, snapshot và Cron keep-alive |

- Đối chiếu RPC cho thấy các grant hiện có đã bao phủ Admin, xuất ZIP và Edge Function. `is_portfolio_admin()` đọc `portfolio_admins` qua `security definer`. Bootstrap ghi bảng này qua SQL. `release_references_storage_path`, `verify_admin_trash_purge_secret` và `admin_trash_cron_health` đã có EXECUTE cho `service_role`. Cron keep-alive dùng Data API với vai trò `anon`. Mã Data API đã rà soát không dùng sequence. Migration vòng này chỉ bổ sung grant bảng cho `service_role`. [Tài liệu quyền Data API của Supabase](https://supabase.com/docs/guides/api/securing-your-api#grants-and-rls)

## 6. Review của Claude

**Review 2026-12-13 (commit `1e161e8`): PHẢI SỬA (1 vòng).** `verify:admin` 103 file / 896 test, ngân sách đạt; chặn an toàn, nhập ẩn khóa, đối chiếu đúng đề bài. Còn hai việc; làm trên cùng nhánh, commit `wip(GD3-84 sửa): …`, bổ sung mục 5.

**1. [Phải sửa — mở rộng phạm vi, người vận hành chốt phương án A 2026-12-13] Migration cấp quyền tường minh** `supabase/migrations/202612150001_explicit_data_api_grants.sql`. Từ 2026, dự án Supabase mới **không tự cấp** quyền Data API cho bảng mới ([thông báo](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)); các migration hiện có dựa một phần vào việc đó.
- `service_role`: `select, insert, update, delete` trên **cả 23 bảng** của `backupTables`.
- `anon` và `authenticated`: chỉ cấp đúng thứ **mã đang dùng thật** (đọc `src/`, `scripts/`, Edge Function, job Cron keep-alive) và còn thiếu trong migration. Không nới hơn production hiện có, giữ nguyên mọi `revoke` đã có, mỗi grant cho `anon` phải có policy RLS tương ứng. `portfolio_admins`: chỉ cấp nếu mã đọc trực tiếp bảng này.
- Kiểm cả hàm RPC và sequence mà mã cần; chỉ thêm nếu thật sự thiếu.
- Chỉ có `grant`: không `revoke`, không đổi policy, không đổi bảng, không `default privileges`; chạy hai lần không lỗi. Trên production không đổi quyền hiệu lực (bảng cũ đang giữ quyền cấp tự động).
- Test: mọi bảng trong `backupTables` có đủ quyền `service_role` qua các migration (thêm bảng mới quên grant thì fail); `anon` đọc được đúng danh sách bảng trang công khai và keep-alive dùng.
- Mục 5 ghi bảng ma trận: bảng × vai trò × quyền, nêu dòng nào do migration này thêm và chỗ trong mã cần nó.

**2. [Nên sửa] Thông báo lỗi kèm mã lỗi.** `checked()` và `uploadFile` đang bỏ hết lỗi SDK. Thêm **mã lỗi / mã HTTP** (ví dụ `42501`, `23505`, `413`) vào thông báo, **không** in `message` / `details` (có thể chứa dữ liệu riêng) và không in khóa. Test: mã lỗi có trong thông báo, chuỗi dữ liệu và secret không có.

**Gộp (cập nhật):** có migration → cần người vận hành chạy `202612150001` trên production (ADR-019) **và** diễn tập khôi phục đạt.

**Review vòng 2 (2026-12-13, commit `66fc5b0`): code ĐẠT.** Migration chỉ một lệnh `grant select, insert, update, delete … to service_role` trên 23 bảng. Claude đối chiếu độc lập mọi `grant` / `revoke` trong migrations: cả 23 bảng có đủ cho `service_role` và `authenticated` (ba bảng release chỉ select + insert, đúng như cũ); `anon` chỉ đọc các bảng công khai, không đổi. Thông báo lỗi kèm mã, không kèm dữ liệu. `verify:admin` 104 file / 903 test. **Chờ:** người vận hành chạy `202612150001` trên production, rồi diễn tập khôi phục.

**Diễn tập khôi phục 2026-12-13 (người vận hành chạy, Claude hướng dẫn): ĐẠT.** Migration `202612150001` đã chạy trên production (23 bảng có quyền INSERT cho `service_role`, health Healthy). Dự án tạm trong tổ chức Free mới, **bỏ tích** cấp quyền tự động: `supabase db push` chạy 28 migration từ 0 không lỗi; `--check` đạt; `restore` đối chiếu khớp 23 bảng / 211 dòng, 142 + 3 tệp, 145/145 `sha256`, thay 3.486 chỗ URL cũ. Admin trỏ vào dự án tạm: đăng nhập, Dashboard (19 / 4 / 1, Healthy), ảnh dự án, tệp scan riêng tư, Cover Letter và **lưu** một dự án đều đạt. Trang chủ đọc từ dự án tạm tải đủ 7 ảnh (ẩn danh).
