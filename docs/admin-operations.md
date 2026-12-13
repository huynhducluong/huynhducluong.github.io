# Vận hành Admin

## Kích hoạt Giai đoạn 4

Áp dụng các migration theo thứ tự qua Supabase SQL Editor hoặc quy trình migration thông thường. Giai đoạn 4 yêu cầu các grant service-role `202610050004` và lịch Cron `202610050005` hiện có, sau đó đến:

```text
supabase/migrations/202610060001_admin_operational_health.sql
```

Migration thay thế `admin_schema_health()` bằng phản hồi health chỉ đọc, chỉ dành cho admin. Nó không làm lộ secret Edge Function, dữ liệu Vault hoặc service-role key.

Sau khi áp dụng, đăng nhập `/admin/` và mở Overview. `System health` phải hiển thị `Healthy`, và panel Operational health phải hiển thị:

- Publishing database: Ready
- Purge database access: Ready
- Daily Trash cleanup: Active
- Latest scheduled run: Passed, hoặc Pending cho đến lần chạy 02:15 Asia/Bangkok đầu tiên

Refresh một lần sau khi áp dụng migration để cả PostgREST và trang Admin tải phản hồi schema mới.

## Credential và tài liệu riêng tư

Áp dụng `supabase/migrations/202610060002_professional_credentials.sql` sau migration Giai đoạn 4. Migration này tạo thư viện Credential, metadata bằng chứng riêng tư, hàm lưu Professional Profile theo transaction và bucket Storage riêng tư `portfolio-private-documents` với policy chỉ dành cho admin.

Sau khi áp dụng:

1. Tải lại Admin và mở Professional Profile → Credentials.
2. Tạo thông tin Credential ở trạng thái Draft.
3. Upload bằng chứng PDF, JPEG, PNG hoặc WebP, tối đa 10 MB mỗi file.
4. Chuyển Credential thành Ready sau khi có bằng chứng hoặc URL xác minh HTTPS.
5. Trong Draft CV, dùng **Sync latest** để sao chép metadata Credential Ready vào CV. File riêng tư không bao giờ được sao chép vào Release.

Card Education và Language liên kết tới cùng thư viện Credential. Lưu mục Education hoặc Language mới tạo trước khi liên kết Credential với mục đó.

## Crop profile media Portfolio

Áp dụng `supabase/migrations/202610150001_portfolio_media_crop_profiles.sql` trước khi deploy bản frontend tương ứng. Migration tạo các crop `wide`, `landscape` và `portrait` dùng lại cho media của cả Project và Tool. Bảng crop cover Project trước đây vẫn nguyên vẹn để Release cũ và crop portrait kế thừa tiếp tục render.

Redeploy `supabase/functions/purge-admin-trash` cùng Release đó để tác vụ xóa vĩnh viễn theo lịch cũng dọn các asset crop Project và Tool mới.

Sau khi áp dụng, refresh Admin và kiểm tra Media của cả Projects và Automation Tools hiển thị **Adjust crops**. Một crop giữ trạng thái `Auto` cho đến khi người chỉnh sửa thay đổi profile đó; chỉ profile đã sửa mới được tạo và lưu. Đưa một profile về crop tự động sẽ xóa row crop có thể chỉnh sửa mà không xóa file nào đang được Release đã publish tham chiếu.

## Key fact Project và bước Workflow Tool

Áp dụng `supabase/migrations/202611010001_project_key_facts_tool_workflow_steps.sql` (sau `202610270001`). Migration thêm `projects.key_facts` và `automation_tools.workflow_steps` (`jsonb`, mặc định `[]`, tối đa 3 mục mỗi trường, được constraint kiểm tra). Migration không tạo hàm nên không có grant EXECUTE cần thu hồi. Các row hiện có tiếp tục in nội dung như trước.

Cho đến khi migration được áp dụng, Admin vẫn lưu Project và Tool: `upsertWithOptionalColumns` thử lại mà không có cột Supabase chưa biết, và chỉ dừng với thông báo "Apply the latest database migration before saving key facts / workflow steps" khi người chỉnh sửa đã điền các trường đó, nhờ vậy không có nội dung đã nhập nào âm thầm bị bỏ. Refresh Admin một lần sau khi áp dụng.

## Preview bằng chứng Credential

Áp dụng `supabase/migrations/202611010002_credential_portfolio_previews.sql` (sau `202611010001`). Migration thêm `credential_media_crops` (crop WebP công khai của ảnh bằng chứng, RLS chỉ dành cho admin, thu hồi quyền `anon`) và ba cột trên `credential_assets`: `show_in_portfolio` (mặc định tắt; chỉ ảnh; tối đa một ảnh mỗi Credential), `preview_rotation` (0–3 phần tư vòng) và `preview_profile` (landscape hoặc portrait, mặc định landscape; **từ GD3-03 không còn được đọc hay ghi**, cột giữ nguyên trong DB, không cần migration). Migration không tạo hàm nên không có grant EXECUTE cần thu hồi. File crop được đưa vào bucket công khai hiện có dưới `portfolio-media-crops/credentials/`; bản gốc bằng chứng nằm trong bucket riêng tư và không bao giờ bị sửa.

Cho đến khi migration được áp dụng, Credentials tải mà không có preview và thao tác lưu preview dừng với thông báo "Apply the latest database migration before saving credential previews." Refresh Admin một lần sau khi áp dụng, rồi dùng **Adjust crops** trên một ảnh bằng chứng và bật **Show in Portfolio**. Xóa file bằng chứng hoặc Credential cũng xóa các file crop của nó, trừ khi một Release đã publish vẫn tham chiếu chúng.

## Ô Hero tagline của Homepage (GD3-14)

Áp dụng `supabase/migrations/202612130001_website_hero_tagline.sql` trong Supabase → **SQL Editor** (chạy lại an toàn; thêm cột `hero_tagline` cho `website_content` và cập nhật `publish_website`, thân hàm giữ nguyên chỉ thêm cột này, vẫn thu hồi EXECUTE của `anon`). Sau đó refresh **Admin › Overview** và xác nhận **System health = Healthy**. Trước khi chạy migration, lưu nháp và Publish Website có thể lỗi vì cột mới chưa có: **không gộp nhánh trước khi chạy migration** (ADR-019).

## Trash của Cover Letter (ADR-074, GD3-57)

Áp dụng `supabase/migrations/202612090001_cover_letter_trash.sql` (sau `202611010002`; chạy lại an toàn). Migration thêm `deleted_at`, `deleted_by`, `purge_after` cho `cover_letters` (30 ngày), mở rộng ba hàm `move_admin_item_to_trash`, `restore_admin_item_from_trash`, `purge_admin_item` với loại `cover_letter` (thu hồi `anon`), cho trigger khóa thư Final chỉ đổi ba cột Trash và `internal_title`, chặn lưu hoặc Finalize thư nháp đã vào Trash, bỏ quyền xóa trực tiếp thư nháp, và cấp `select, delete` cho `service_role`.

Sau đó **redeploy** `supabase functions deploy purge-admin-trash --use-api` (tác vụ dọn xóa thêm thư hết hạn; giữ nguyên secret và lịch Cron) và kiểm Admin › Overview: System health Healthy, Purge database access Ready, Daily Trash cleanup Active. Cho đến khi migration được áp dụng, danh sách Cover letters báo không tải được vì truy vấn đã lọc theo `deleted_at`.

## Quyền EXECUTE của RPC

Áp dụng `supabase/migrations/202610270001_revoke_rpc_default_execute.sql` sau `202610150002_professional_credential_order.sql`. Supabase cấp trực tiếp quyền EXECUTE trên hàm public mới cho `anon` và `authenticated`, vì vậy chỉ `revoke ... from public` không thu hồi các quyền đó. Migration xóa quyền truy cập của anon tới mọi RPC Admin và giới hạn helper Cover Letter nội bộ cùng các kiểm tra secret/Cron của trash-purge cho những nơi gọi đáng tin cậy.

Kiểm tra kết quả trong SQL Editor; chỉ `is_portfolio_admin` được cho phép anon:

```sql
select p.oid::regprocedure as function_name,
       has_function_privilege('anon', p.oid, 'execute') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
order by 1;
```

## Cổng chất lượng Release

Chạy tại máy cục bộ cùng lệnh GitHub Actions chạy trước khi deploy:

```powershell
npm run verify:admin
```

Lệnh thực hiện kiểm tra TypeScript, bộ test hồi quy Vitest, production build Vite và kiểm tra ngân sách bundle ban đầu của Admin. Bất kỳ bước nào thất bại đều trả về exit code khác 0 và ngăn deploy GitHub Pages.

Ngân sách ban đầu hiện tại là 115 kB gzip cho JavaScript và **28 kB gzip cho CSS** (nâng từ 27 kB ngày 2026-11-24, [ADR-041](../decisions/ADR-REGISTER.md): CSS đã dùng 27 647 / 27 648 byte sau GD3-23). Vẫn xóa CSS chết trước khi dùng phần nâng. Ngân sách CSS được tăng từ 26 kB vào 2026-11-01 vì preview Cover Letter render inline trong Admin nên cần `document-typography.css` (các font face Be Vietnam Pro và token kiểu chữ tài liệu, khoảng 0,6 kB gzip); trước đó, quá trình quét CSS thừa không tìm thấy gì có thể bỏ. CSS workspace Admin được tải sớm theo thứ tự xác định để lớp chuẩn hóa UI cuối cùng không thể bị đảo ngược do tải theo route. Chỉ chạy kiểm tra bundle sau khi đã có production build hiện tại bằng:

```powershell
npm run check:admin-bundle
```

Các module JavaScript Website/Profile, CV/Portfolio, Cover Letter và crop media Portfolio tải khi cần. CSS workspace chủ ý nằm trong bundle Admin ban đầu để giữ layout và hành vi responsive xác định.

Dùng `npm run test:watch` khi phát triển hành vi Admin. Dùng `npm run test` cho một lần chạy xác định theo kiểu CI.

## Khi health cần xử lý

- `Update migration`: áp dụng migration mới nhất và refresh Admin.
- `Check grants`: áp dụng lại `202610050004_purge_admin_trash_service_role.sql`, rồi xác nhận kiểm tra health service-role có thể đọc Project và Automation Tool.
- `Check Cron`: xác minh `purge-admin-trash-daily` đang active với `15 19 * * *`, rồi áp dụng lại `202610050005_schedule_admin_trash_purge.sql` nếu cần.
- `Latest scheduled run: Review`: kiểm tra log Edge Function `purge-admin-trash` và mục `cron.job_run_details` mới nhất. Một lần POST thủ công thành công không thay thế việc kiểm tra request theo lịch đang thất bại.

Không đưa `ADMIN_TRASH_PURGE_SECRET`, JWT service-role cũ hoặc giá trị Vault vào code frontend, test, log, ảnh chụp hoặc Git.

## Chi phí và băng thông Supabase (ADR-061)

**Cơ chế** (tài liệu Supabase, 2026-12): hạn mức tính theo **tổ chức**, mỗi kỳ tính (27 → 27 hằng tháng). Gói Free cho 5 GB egress và 5 GB cached egress (ảnh công khai thuộc loại sau); vượt thì email → ân hạn → mọi yêu cầu tới dự án trả **402** (web công khai và Admin đều ngừng, dữ liệu không mất). Free không bao giờ bị tính tiền thêm. Hạn chế gỡ khi sang kỳ mới hoặc nâng Pro; ân hạn không tự làm mới nếu chưa dưới hạn mức nhiều kỳ.

**Xem chi phí thật** (tên mục có thể khác chút): supabase.com → chọn Organization → **Billing**: gói hiện tại, **Spend cap / Cost control**, **Upcoming invoice** (từng dòng, ước tính cả kỳ), lịch sử hóa đơn. **Usage**: từng chỉ số so với hạn mức, chọn kỳ hiện tại, lọc theo project; biểu đồ **Cached Egress per day**. Trước khi nâng: đọc giá trong hộp thoại Upgrade (Pro ≈ 25 USD/tháng, kèm 10 USD credit tính toán cho **tổ chức**, mỗi project thêm tốn thêm phí tính toán) và **đếm số project** trong tổ chức.

**Hằng tuần (1 phút):** Usage → cached egress của kỳ hiện tại và cột từng ngày. Ngày không ai làm việc phải ≈ 0.

**Số đo 2026-12-02 → 12-08 (người vận hành gửi ảnh Usage, sau khi nén ảnh):** cached egress cộng dồn **0,248 GB**, egress **0,109 GB**, Storage 0,046 GB; theo ngày: cached 165 MB (2/12), ~70 MB (6/12, ngày review nhiều), ≈ 0 (7/12), vài MB (8/12). Tốc độ này ≈ 1 – 1,5 GB / tháng, dưới xa hạn mức Free 5 GB: điều kiện (2) đạt nếu giữ tới hết hai tuần. Còn thiếu điều kiện (3) sao lưu (MASTER_PLAN #16).

**Điều kiện hạ về Free** (hạ có hiệu lực ngay, phần chưa dùng được hoàn dưới dạng credit; phần vượt được tính khi đổi gói): (1) ảnh đã nén và Publish lại (GD3-42), `/portfolio/` ≤ 8 MB, trang chủ ≤ 2,5 MB; (2) hai tuần liền cached egress ≤ 1 GB; (3) **đã có sao lưu**: Free không có sao lưu tự động, xuất bằng Supabase CLI (`db dump`) và tải bucket ảnh, cất ngoài Git; (4) số project ≤ 2; (5) có cách giữ dự án không bị tạm dừng sau 1 tuần không hoạt động (người xem hoặc tác vụ tự động gọi dữ liệu vài ngày một lần); (6) nhớ: vượt lại sau khi hạ thì bị chặn ngay, không có ân hạn mới.

**Giải pháp lâu dài** (MASTER_PLAN #16 và #17): dựng **bản tĩnh lúc deploy** (nội dung đã publish và ảnh đã duyệt nằm trong bản deploy GitHub Pages; vừa làm SEO và thẻ chia sẻ, vừa khiến người xem không còn chạm Supabase), cùng xuất sao lưu. Khi xong, Supabase chỉ phục vụ Admin và gói Free đủ lâu dài.

## Gói Free khi đóng băng (W-127, MASTER_PLAN #27, ADR-086) `[CHỐT]`

**Sự kiện đã xác nhận** (trang chính thức [Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing) và trang giá, người vận hành gửi 2026-12-12):

- Dự án **Free** bị tạm dừng khi có **quá ít hoạt động cơ sở dữ liệu của người dùng trong 7 ngày**. "Thường vài yêu cầu tới cơ sở dữ liệu mỗi ngày trong tuần trước là đủ để không bị dừng." Gói trả phí không bao giờ bị tạm dừng.
- Hai email gửi chủ dự án: **cảnh báo khoảng một tuần trước** khi dừng, và **xác nhận** khi đã dừng. Tránh bị dừng: mở dashboard, hoặc gọi API / gửi yêu cầu từ ứng dụng.
- **Khôi phục:** trong **1 năm** sau khi dừng, vào Dashboard → chọn tổ chức → dự án đã dừng → **Resume project**; dự án trở lại trạng thái trước đó, gồm dữ liệu và cấu hình. Quá 1 năm không khôi phục được trên nền tảng (chỉ còn tải sao lưu).
- **Gói Free (trang giá):** không có sao lưu tự động; cơ sở dữ liệu 500 MB; Storage 1 GB; egress 5 GB và cached egress 5 GB; Edge Functions 500.000 lượt gọi; nhật ký giữ 1 ngày; tối đa 2 dự án hoạt động. Pro có sao lưu hằng ngày 7 ngày, không bao giờ tạm dừng. Gói Pro có mà Free không có: chống mật khẩu bị lộ, hết phiên, nhật ký đăng nhập 7 ngày (Free 24 giờ). Số liệu dự án hiện tại (0,046 GB Storage, egress dưới 1 GB mỗi kỳ) nằm trong hạn mức Free.

**Kế hoạch bốn lớp (người vận hành chốt 2026-12-12, ADR-086; chi tiết từng lớp còn phải bàn khi làm):**

1. **Bản tĩnh tự đứng được** (#17): nội dung đã publish **và ảnh** đã duyệt nằm trong bản deploy GitHub Pages. Quan trọng: ảnh công khai hiện nằm ở Supabase Storage; nếu chỉ dựng chữ tĩnh thì khi dự án bị dừng, ảnh vẫn hỏng.
2. **Giữ cho dự án không bị dừng:** tác vụ định kỳ gọi **một yêu cầu đọc thật** tới API của chính dự án mỗi ngày (vài yêu cầu / ngày là đủ theo tài liệu). Cách đề xuất: `pg_cron` + `pg_net` trong Supabase (đã dùng cho dọn Trash lúc 02:15), không phụ thuộc GitHub (GitHub tắt workflow định kỳ sau 60 ngày repo không hoạt động). Cần một migration người vận hành chạy. Cách này chưa được tài liệu xác nhận chắc chắn là "hoạt động của người dùng", nên lớp 4 là dự phòng.
   - **Đã làm (GD3-81, 2026-12-13):** migration `202612140001_schedule_keepalive.sql` đặt job `keepalive-daily` (`40 19 * * *` UTC = 02:40 giờ Việt Nam) gửi ba GET tới `website_releases`, `cv_releases`, `portfolio_releases` bằng publishable key công khai. Kiểm: `select jobname, schedule, active from cron.job where jobname = 'keepalive-daily';` (1 dòng, active); kết quả các yêu cầu: `select status_code, created from net._http_response order by created desc limit 5;` (200; bảng này chỉ giữ vài giờ); lượt chạy: `select status, start_time from cron.job_run_details where jobid = (select jobid from cron.job where jobname = 'keepalive-daily') order by start_time desc limit 3;` (`succeeded`). Nếu job mất, áp dụng lại migration (idempotent).
3. **Sao lưu ra file** (#16): gói Free không có sao lưu tự động. Trước khi hủy Pro: xuất đầy đủ một lần (dữ liệu, metadata, ảnh trong Storage) và lưu ngoài máy; bản tĩnh lưu kèm JSON dữ liệu công khai mỗi lần deploy.
4. **Quay lại sau khi dừng:** (a) mở Dashboard, nếu dự án đã dừng thì **Resume project** (trong 1 năm); (b) Admin › Overview báo health tốt; (c) kiểm bản publish và ảnh; (d) `npm ci`, `npm run verify:admin`, cập nhật gói phụ thuộc; (e) nếu quá 1 năm: dựng dự án mới từ `supabase/migrations/` và nhập lại từ file sao lưu (cần công cụ nhập của #16).

**Đã hạ Pro về Free (2026-12-14).** Đã kiểm sau khi hạ: Admin Healthy; dữ liệu, ảnh và web trả 200; Usage chu kỳ mới (13 → 13 hằng tháng) Database 35 MB / 500 MB, egress 0 / 5 GB. Phần Pro chưa dùng thành tín dụng trong tổ chức (không hết hạn, không hoàn tiền). Dải "grace period is over" là thông báo: chỉ bị chặn (402) khi vượt hạn mức. Không còn sao lưu tự động: bản tay gần nhất 2026-12-14 (23 bảng, 219 dòng, 145 tệp, `--check` đạt), cất trên OneDrive cá nhân.

## Sao lưu ra file (ADR-092, GD3-83)

- **Cách làm:** Admin › Dashboard › thẻ **Backup** › **Download backup**. Giữ tab mở đến khi có thông báo "Backup downloaded" (đo 2026-12-13: 48 MB, khoảng 2 phút 20 giây). Lỗi ở bất kỳ bảng hay tệp nào thì không có file; đọc dòng lỗi trong thẻ rồi bấm lại.
- **File `career-hub-backup-YYYY-MM-DD.zip`** gồm `manifest.json` (phiên bản định dạng 1, số dòng, mã `sha256` từng tệp), `data/<bảng>.json` (mọi bảng trừ `portfolio_admins`), `files/<bucket>/…` (cả hai bucket) và `README.txt`.
- **File chứa dữ liệu riêng tư** (Cover Letter, tên nơi ứng tuyển, scan bằng cấp): cất ở ổ ngoài hoặc Drive cá nhân, **không bao giờ** đưa vào Git hay chia sẻ.
- **Khi nào xuất:** sau mỗi đợt đổi nội dung, và bắt buộc một bản mới ngay trước khi hạ gói Free.
- **Nhập lại:** `npm run restore` vào dự án Supabase mới và trống (mục "Khôi phục vào dự án mới" bên dưới).
- Thêm bảng mới bằng migration thì phải thêm vào danh sách trong `src/services/backupRepository.ts`; test `backupRepository.test.ts` báo nếu quên.

## Vận hành trong lúc đóng băng

**Đổi ảnh hay nội dung:** sửa trong Admin → **Save** → **Publish** kênh liên quan (Website; CV / Portfolio nếu ảnh có trong đó) → GitHub › **Actions** › "Deploy portfolio to GitHub Pages" › **Run workflow** (để bản tĩnh chụp lại) → đợi dấu xanh → mở web kiểm → **Download backup** bản mới.

**Mỗi tháng một lần (5 phút):** mở web; đăng nhập Admin, Dashboard phải Healthy; trong SQL Editor kiểm keep-alive:

```sql
select status, start_time from cron.job_run_details
where jobid = (select jobid from cron.job where jobname = 'keepalive-daily')
order by start_time desc limit 3;
```

**Nhận email Supabase cảnh báo sắp tạm dừng:** đăng nhập Dashboard Supabase và Admin ngay, rồi kiểm keep-alive như trên. **Đã bị tạm dừng:** Dashboard → dự án → **Resume project** (trong 1 năm; web tĩnh vẫn chạy trong lúc đó).

**Đừng làm:** tự nâng gói (`npm update`), đổi khóa / mật khẩu Supabase mà không ghi lại, xóa tệp `public/google72d6e94fd9f92ad9.html`.

**Quên mật khẩu Admin:** Magic Link ở trang đăng nhập, hoặc `node scripts/set-admin-password.mjs`.

## Khôi phục vào dự án mới (đã diễn tập 2026-12-13)

Chỉ dùng khi dự án cũ **mất hẳn** (bị dừng quá 1 năm, bị xóa). Còn trong 1 năm thì bấm **Resume project**, không cần các bước này. Windows PowerShell: dùng `npx.cmd` và `npm.cmd` (PowerShell chặn `npx.ps1`).

1. **Tạo dự án** (diễn tập thì tạo trong một **tổ chức Free mới**, không tạo trong tổ chức Pro vì bị tính tiền). Bỏ tích "Grant API access to new tables automatically"; giữ "Enable Data API". Ghi mã dự án và Database password.
2. **Dựng cấu trúc:** `npm.cmd ci`; `npx.cmd supabase login`; `npx.cmd supabase link --project-ref <mã mới>`; `npx.cmd supabase db push`. **Trước khi gõ Y**, chắc chắn mã là của dự án mới.
3. **Nhập:** `npm.cmd run restore -- "<file.zip>" --check`, rồi bỏ `--check`. Nhập URL, mã dự án, secret key (`sb_secret_…`, gõ ẩn). Đợi bảng Expected / Actual khớp và "Restore verified".
4. **Quyền quản trị:** Authentication › Add user (Auto Confirm); chạy câu trong `supabase/bootstrap-admin.sql` với đúng email đó.
5. **Trỏ web sang dự án mới** (chỉ khi khôi phục thật, cần một đề bài code): đổi `url` và `publishableKey` trong `src/config/supabase.ts`.
6. **Địa chỉ cũ còn viết cứng trong hai job Cron** (migration `202610050005` và `202612140001`): đặt lại lịch `purge-admin-trash-daily` và `keepalive-daily` với URL / khóa mới, nếu không keep-alive **không** giữ được dự án mới.
7. **Edge Function dọn Trash:** `npx.cmd supabase functions deploy purge-admin-trash --use-api` và đặt secret như trong [supabase-setup](supabase-setup.md).
8. **Auth:** tắt cho phép đăng ký mới; đặt Site URL / Redirect URL; cấu hình SMTP nếu dùng ([custom-smtp](custom-smtp.md)).
9. Triển khai lại (GitHub › Actions › Run workflow) để bản tĩnh chụp từ dự án mới. Kiểm Dashboard Healthy và trang công khai.

Sau diễn tập: **xóa dự án tạm** (chứa bản sao dữ liệu riêng tư), `npx.cmd supabase unlink`, `npx.cmd supabase logout`.

## Nén ảnh (ADR-059, GD3-42)

- **Ảnh mới** tải lên (dự án, công cụ, ảnh hồ sơ, ảnh xoay) tự nén: cạnh dài ≤ 2400 px, JPEG chất lượng 0,85 (WebP làm PDF Portfolio phình, xem `src/shared/imageOptimize.ts`); ảnh đã nhẹ giữ nguyên; mọi file công khai đặt `cache-control` 1 năm.
- **Ảnh cũ**: Admin › Dashboard › thẻ **Images** › "Check images" (chỉ đọc: số ảnh nặng và tổng MB) › "Optimize images" (có xác nhận). Mỗi ảnh nặng được tải về một lần, tạo bản nhẹ (tên có `-opt`), dòng trỏ sang bản mới. **Không xóa file cũ** vì bản đã publish còn dùng đường dẫn cũ; chạy lại bỏ qua ảnh đã xong; một ảnh lỗi không dừng cả lượt.
- **Sau khi chạy: Publish lại Website, CV, Portfolio**, nếu không người xem vẫn tải ảnh cũ. Kiểm: `node tools/image-weight-check.mjs --section=pages` (đích `/portfolio/` ≤ 8 MB, trang chủ ≤ 2,5 MB) và biểu đồ Cached Egress.
- Vùng crop lưu theo tỉ lệ 0 – 1 nên không lệch khi ảnh thu nhỏ. File cũ chỉ bị bộ dọn xóa khi không còn release nào dùng (`release_references_storage_path`).
