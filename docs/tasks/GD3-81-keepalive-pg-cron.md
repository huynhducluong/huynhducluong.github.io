# GD3-81 — Giữ cho dự án Supabase không bị tạm dừng (keep-alive bằng pg_cron)

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành đã chạy migration; lượt chạy tự động đầu tiên đạt) · **Nhánh:** `gd3/81-keepalive-pg-cron` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Nhỏ (1 migration + 1 test, không đổi giao diện) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018, ADR-019):** **có migration**, nên **không tự gộp**: chỉ gộp sau khi người vận hành đã chạy migration trên Supabase production và đã kiểm theo bước thủ công ở mục 4.

## 1. Mục tiêu

Lớp 2 của kế hoạch đóng băng ([ADR-086](../../decisions/ADR-REGISTER.md), [docs/admin-operations.md](../admin-operations.md) mục "Gói Free khi đóng băng"). Gói Free tạm dừng dự án sau **7 ngày ít hoạt động cơ sở dữ liệu của người dùng**; "vài yêu cầu tới cơ sở dữ liệu mỗi ngày" là đủ. Cần một tác vụ **chạy mỗi ngày bên trong chính Supabase**, gọi **vài yêu cầu đọc thật** qua API của dự án (không phụ thuộc GitHub, vì GitHub tắt workflow định kỳ sau 60 ngày repo không hoạt động).

Làm, trong **một** migration `supabase/migrations/202612140001_schedule_keepalive.sql`:

1. `create extension if not exists pg_net with schema extensions;` và `create extension if not exists pg_cron;` (đã có từ migration `202610050005`; giữ idempotent).
2. Gỡ job cũ cùng tên nếu có (`cron.unschedule`), rồi **`cron.schedule('keepalive-daily', '40 19 * * *', …)`** (19:40 UTC = 02:40 Asia/Bangkok, sau lượt dọn Trash 19:15). Lệnh của job gửi **ba yêu cầu `net.http_get`** tới `https://xktfazwwenqhsncoovjw.supabase.co/rest/v1/<bảng>?select=id&limit=1`, lần lượt cho `website_releases`, `cv_releases`, `portfolio_releases`, với header `apikey` và `Authorization: Bearer` là **publishable key** (cùng khóa đã nằm công khai trong `src/config/supabase.ts`; **không** dùng service-role key, **không** tạo secret mới). `timeout_milliseconds := 10000`.
3. **Người code phải kiểm trước** (bằng yêu cầu anon thật từ ngoài, ví dụ `curl` với publishable key, **chỉ GET**) rằng cả ba bảng trả **HTTP 200** cho vai trò `anon` (chính các trang công khai đang đọc chúng). Nếu một bảng không cho anon đọc, thay bằng bảng / view công khai khác mà trang công khai đang đọc, và ghi lựa chọn ở mục 5. Không nới quyền `anon` để việc này chạy.
4. Khối kiểm cuối migration (giống `202610050005`): `raise exception` nếu `keepalive-daily` không tồn tại, không `active`, hoặc lịch sai. Cuối file `notify pgrst, 'reload schema';` **không cần** (không đổi schema); bỏ.
5. **Test:** một test tĩnh trên nội dung file migration (theo mẫu test migration hiện có trong `scripts/` hoặc `src/` nếu có; nếu chưa có mẫu, viết test nhỏ đọc file): tên job `keepalive-daily`, lịch `40 19 * * *`, đủ ba bảng, chỉ dùng `net.http_get`, **không chứa** `service_role`, `x-admin-purge-secret`, hay chuỗi bí mật; có `cron.unschedule` trước `cron.schedule`.

**Không làm:** hàm health mới, đổi Admin Overview, Edge Function mới, ghi vào bảng nào, secret mới trong Vault, đổi lịch dọn Trash, bất kỳ thay đổi giao diện nào. Docs vận hành do Claude viết (ADR-020).

## 2. Căn cứ

[docs/admin-operations.md](../admin-operations.md) mục "Gói Free khi đóng băng" (sự kiện đã xác nhận và kế hoạch bốn lớp); mẫu migration `supabase/migrations/202610050005_schedule_admin_trash_purge.sql`; [AGENTS §5](../../AGENTS.md) mục Supabase (không secret trong frontend / Git; migration đặt tên `YYYYMMDDNNNN_snake_case.sql`). Giới hạn đã biết: tài liệu Supabase chưa nói chắc một yêu cầu qua `pg_net` có được tính là "hoạt động người dùng" hay không, nên có lớp dự phòng (lớp 4: quay lại bằng Resume project, và người vận hành mở dashboard định kỳ).

## 3. Phạm vi và bước

1. Kiểm ba bảng bằng GET anon từ ngoài (mục 1.3); viết migration (1.1, 1.2, 1.4); test (1.5); `npx vitest run <file test>`.
2. `npm run verify:admin` **một lần** ở cuối. Báo mục 5.

## 4. Tiêu chí nghiệm thu

- [ ] Migration idempotent (chạy hai lần không lỗi, chỉ còn **một** job `keepalive-daily`).
- [ ] Ba yêu cầu GET anon trả 200 (người code ghi mã trạng thái ở mục 5).
- [ ] Không có secret, service-role key hay `x-admin-purge-secret` trong migration; chỉ publishable key công khai.
- [ ] Test migration đạt; `npm run verify:admin` đạt.
- [ ] **Bước thủ công (người vận hành, Claude hướng dẫn khi review):** chạy migration trong SQL Editor; `select jobname, schedule, active from cron.job where jobname = 'keepalive-daily';` → 1 dòng, `active = true`; bắn thử bằng cách chạy tay chính lệnh của job và đọc `select status_code, created from net._http_response order by created desc limit 5;` → các dòng 200; hôm sau xem `cron.job_run_details` thấy lượt chạy `succeeded`.

## 5. Báo cáo của người code

- Đã xong bước: 1–2. Ba GET anon trả HTTP 200, test SQL tĩnh đạt 3/3 và verify:admin đạt 854/854.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/81-keepalive-pg-cron` từ `ed7b224`. WIP migration `47a5460`, WIP cổng kiểm `dc55c42`.
- File đã đổi: `supabase/migrations/202612140001_schedule_keepalive.sql`, `src/services/keepaliveMigration.test.ts` và mục 5 này.
- Mã trạng thái GET anon trực tiếp với cả hai header theo đề bài: `website_releases` HTTP 200, `cv_releases` HTTP 200, `portfolio_releases` HTTP 200. Giữ đủ ba bảng, dùng khóa publishable có sẵn. Không đổi quyền.
- Migration gỡ job cùng tên trước khi lập lịch `keepalive-daily` lúc 19:40 UTC (02:40 hôm sau ở Bangkok). Khối cuối yêu cầu đúng một job, đang active và có đúng lịch. Test SQL tĩnh kiểm cả ba lệnh GET và timeout 10 giây.
- `verify:admin` đạt sau một lần chạy với `VITEST_MAX_WORKERS=1` trên Windows. 100 file, 854 test. Bundle Admin JS 95,7/115,0 kB gzip và CSS 27,8/28,0 kB gzip.
- Chỗ làm khác đề bài và lý do: không có. Chưa chạy migration hoặc kiểm lại hai lần trên Supabase production. Người vận hành thực hiện mục 4, gồm xác nhận ba phản hồi pg_net và lượt chạy tự động, trước khi gộp. Việc API tính lưu lượng này là hoạt động của người dùng vẫn là giới hạn đã nêu trong đề.
- Câu hỏi: không có.

## 6. Review của Claude

**Review 2026-12-13 (commit `50942db`): ĐẠT sạch.** Migration idempotent, chỉ ba `net.http_get` với publishable key công khai, không secret, không ghi dữ liệu; khối kiểm cuối chặn job sai; test 3/3 và `verify:admin` 854/854 (Codex, `VITEST_MAX_WORKERS=1`). **Người vận hành chạy migration trên production (2026-12-13):** SQL Editor báo thành công, job mã 2; `select … from cron.job` ra đúng một dòng `keepalive-daily` / `40 19 * * *` / `active`; bắn thử một GET thì `net._http_response` trả `200` (người vận hành xác nhận bằng lời, quên chụp). **Còn lại:** sau 02:40 sáng 2026-12-14 (giờ Việt Nam) kiểm `cron.job_run_details` có `succeeded`.

**Lượt chạy tự động đầu tiên (người vận hành kiểm 2026-12-14): đạt.** `cron.job_run_details`: `succeeded`, `2026-12-13 19:40:00+00` (02:40 ngày 14 giờ Việt Nam).
