# GD3-14 — Ô "Hero tagline" (EN / VI) trong Admin › Homepage (nhóm N12)

> **Trạng thái:** ĐẠT (gộp 2026-12-12; migration đã chạy, health Healthy) · **Nhánh:** `gd3/14-trang-chu-hero-tagline` (`git fetch; git switch -c gd3/14-trang-chu-hero-tagline origin/main`) · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~7 file, **có migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018, ADR-019):** **có migration và bước thủ công**: gộp **chỉ sau khi người vận hành chạy migration trên Supabase production** và Admin Overview báo health tốt ([docs/admin-operations.md](../admin-operations.md)); cần người vận hành duyệt.

## 1. Mục tiêu

ADR-033 (b): câu giới thiệu dưới tên ở hero trang chủ do người vận hành tự sửa trong Admin, song ngữ, thay cho hằng cứng `copy.heroTagline` của GD3-12. Bản đã publish không đổi hiển thị khi chưa sửa (giá trị mặc định chính là câu đang hiện).

## 2. Căn cứ

- ADR-033 (b); `docs/admin-ui-guidelines.md` (§6 form, §6.2 chữ dài); `docs/architecture.md` (sở hữu dữ liệu, publish); `docs/coding-conventions.md` (§5 migration, §6 test); `AGENTS.md` §5 Supabase (hàm `security definer`, E-004).
- Mô hình dữ liệu: nội dung Website lưu **theo cột** ở bảng `public.website_content` (`hero_eyebrow` …, `src/services/websiteRepository.ts` dòng ~15–60 ánh xạ hàng ↔ `WebsiteContent`, ~183 ghi hàng); bản publish là `payload` jsonb nguyên khối của `publish_website(p_version, p_payload)` (migration `202610050003_admin_consistency_phase_1_2.sql` dòng ~236–270), cũng upsert hàng nháp: **thêm trường thì phải thêm cột và cập nhật hàm**.
- Admin: `src/admin/siteWorkspace.ts` (form Homepage: `bilingual("Hero eyebrow", "hero_eyebrow", …)` ~dòng 311; đọc form ~417); `src/admin/contentValidation.ts` ~99; `src/types/website.ts`; `src/data/websiteSeed.ts`; `src/site/homeHero.ts` và `src/main.ts` (nguồn tagline của hero; câu cố định trong `labels.tagline`). Bản publish cũ không có `heroTagline` → dùng mặc định (đã nêu ở bước 3).

## 3. Phạm vi

**Làm:**

1. **Migration** `supabase/migrations/202612130001_website_hero_tagline.sql`: `alter table public.website_content add column if not exists hero_tagline jsonb;` (cho phép null: hàng cũ dùng giá trị mặc định ở mã, như `projects_page`); `create or replace function public.publish_website(...)`: **sao thân hàm từ bản mới nhất** (hiện là `202610050003_admin_consistency_phase_1_2.sql`, dòng ~225–270; `202610270001` chỉ thu hồi EXECUTE, không định nghĩa lại; trước khi viết hãy `grep -ln "function public.publish_website" supabase/migrations/*` để chắc không có bản mới hơn, **đừng sao từ bản cũ — E-013**), **giữ nguyên toàn bộ thân hàm hiện có** (kiểm `public.is_portfolio_admin()`, `security definer`, `set search_path = ''`) và chỉ thêm `hero_tagline` vào cột chèn / `content->'heroTagline'` / `on conflict … set`. `create or replace` giữ quyền EXECUTE hiện có; vẫn ghi lệnh `revoke execute … from anon` nếu migration gốc có (E-004). Nếu hàm `admin_schema_health` kiểm danh sách cột mong đợi thì thêm cột mới vào đó trong cùng migration.
2. **Kiểu và mặc định:** `WebsiteContent.heroTagline: LocalizedText` (`src/types/website.ts`); `websiteContentSeed.heroTagline` = EN "I coordinate BIM models so infrastructure gets built right, starting from the drawing." / VI "Tôi điều phối mô hình BIM để công trình hạ tầng được xây đúng ngay từ bản vẽ."
3. **Repository:** `hero_tagline` ↔ `heroTagline` ở cả hai chiều; hàng null → `structuredClone(seed.heroTagline)` (như `projectsPage`); `publishWebsite` đưa trường vào payload; test ánh xạ và payload.
4. **Admin › Homepage:** ô song ngữ "Hero tagline" (EN trước, VI sau, `bilingual(...)`) đặt ngay sau Hero eyebrow; ghi chú ngắn "Shown under your name on the homepage"; **không bắt buộc** (trống thì hero không in tagline, bố cục không vỡ); giới hạn mềm ≤ 110 ký tự mỗi ngôn ngữ (cảnh báo trong `contentValidation.ts`, không chặn lưu) để hero vừa ba dòng; không thêm chuỗi Admin ngoài ô và ghi chú này.
5. **Preview và trang công khai:** hero (`src/site/homeHero.ts`, hiện giữ câu cố định trong `labels.tagline` EN / VI ở dòng ~6 và ~15; `src/main.ts` truyền dữ liệu) đọc `content.heroTagline` (tiếng Việt thiếu thì dùng tiếng Anh, `localize(value, lang) || localize(value, "en")`), bỏ câu cố định `labels.tagline` (giữ làm giá trị mặc định ở seed); sửa `src/site/homeHero.test.ts` cho khớp; preview nhúng cập nhật ngay khi gõ (đi qua đường preview sẵn có).
6. **Test:** ánh xạ hàng, giá trị mặc định khi null, payload publish có `heroTagline`, đọc form, cảnh báo độ dài, hero không in tagline khi cả EN và VI trống, escape đúng một lần.

**Không làm:** các ô hero khác; thẻ dự án (GD3-13); trang công khai ngoài hero; dữ liệu cũ (không cần backfill vì hàng null dùng mặc định).

**Ràng buộc:** không đổi quyền, không `security definer` mới; ngân sách bundle Admin (JS 115 kB, CSS 28,0 kB gzip; hiện 95,2 / 27,8 — **không thêm CSS Admin**, ô dùng `bilingual(...)` có sẵn). **Ghi ở mục 5** tên file migration và mọi file dùng chung đã đổi.

## 3b. Các bước

1. Kiểu, seed, repository + test ánh xạ.
2. Migration (viết, **chưa chạy**; người vận hành chạy sau).
3. Ô Admin, validation, preview, hero đọc từ dữ liệu + test.
4. `verify:admin` một lần; ghi vào mục 5 **bước thủ công cho người vận hành** (chạy file migration trong Supabase SQL editor rồi xem Admin Overview).

## 4. Tiêu chí nghiệm thu

- [ ] `npm run verify:admin` đạt (từ `D:\…`); bundle trong ngân sách.
- [ ] Với dữ liệu hiện có (cột null) trang chủ vẫn in câu mặc định EN / VI.
- [ ] Sửa ô Hero tagline trong Admin: preview đổi ngay; lưu nháp rồi publish thì trang công khai đổi (Claude kiểm khi review sau khi người vận hành chạy migration).
- [ ] Hàm `publish_website` sau migration vẫn từ chối người không phải admin (đọc SQL đối chiếu bản gốc: chỉ thêm cột).
- [ ] Mục 5 ghi rõ tên migration và các bước thủ công.

## 5. Báo cáo của người code

- Đã xong bước:
  1. Kiểu, seed, ánh xạ hai chiều và test Release, `6617bed`.
  2. Migration và test đối chiếu thân hàm, `416c918`.
  3. Ô Hero tagline, validation, preview, Homepage công khai và test, `d39a788`.
  4. `verify:admin` và kiểm tra bàn giao, `f72d45e`.
- Người code · đã dùng trước / sau — Codex, môi trường không cung cấp số token trước / sau.
- Nhánh và commit code cuối — `gd3/14-trang-chu-hero-tagline` · `f72d45e`.
- File đã đổi:
  - Dùng chung cho Draft và Release — `src/types/website.ts`, `src/data/websiteSeed.ts`, `src/services/websiteRepository.ts`.
  - Admin Homepage và preflight dùng chung — `src/admin/siteWorkspace.ts`, `src/admin/contentValidation.ts`.
  - Homepage công khai và iframe — `src/main.ts`, `src/site/homeHero.ts`, `src/styles/home.css`. CSS chỉ cho phép chữ liền dài xuống dòng trong tagline.
  - Test — `src/services/websiteRepository.test.ts`, `src/services/websiteHeroTaglineMigration.test.ts`, `src/admin/contentValidation.test.ts`, `src/site/homeHero.test.ts`.
- Migration — `supabase/migrations/202612130001_website_hero_tagline.sql`.
  - Đã xác nhận `202610050003` là bản cuối định nghĩa `publish_website`. Test đối chiếu toàn bộ thân hàm, chỉ thêm trường vào danh sách cột, biểu thức giá trị và nhánh upsert. Giữ kiểm tra `is_portfolio_admin()`, `security definer`, `search_path` rỗng và quyền hiện có, nhắc lại thu hồi EXECUTE của `anon` theo `202610270001`. Bản cuối của `admin_schema_health` không kiểm danh sách cột nên giữ nguyên.
  - **Bước thủ công trước khi gộp:** người vận hành chạy toàn bộ file migration trong Supabase production → **SQL Editor**. Sau khi chạy thành công, refresh **Admin › Overview** và xác nhận **System health = Healthy**. Claude kiểm tiếp việc lưu nháp, publish và đọc bản công khai sau khi migration được áp dụng. Migration ở nhánh này mới được kiểm tĩnh.
- `verify:admin` đạt 686/686 test trong 81 file, typecheck và build đạt. Bundle Admin JS 95,4/115,0 kB gzip, CSS 27,8/28,0 kB gzip. CSS Admin giữ nguyên.
- Kiểm Chromium với API trả dữ liệu mẫu trong bộ nhớ:
  - Hàng nháp `null` và bản phát hành cũ thiếu trường trả câu mặc định EN / VI. Mở Homepage EN / VI ở 360, 900 và 1440 px. Cả hai ô rỗng làm dòng tagline biến mất ở 320 và 1440 px, ảnh, SHEET và nút Hero còn đủ.
  - Form đọc đúng EN rồi VI, preview đổi khi gõ, dùng EN khi VI trống. Ký tự `& < >` hiển thị nguyên văn sau khi escape đúng một lần. Trên 110 ký tự hiện trong Recommendations, preflight vẫn báo Ready. Save draft và tải lại giữ đúng hai giá trị và bản công khai vẫn cũ. Sau Publish giả lập, cả hai ngôn ngữ đọc đúng bản phát hành mới.
  - Đã mở ảnh Admin 1440 và Homepage 390 / 1440. Form đo ở 1440 / 1180 / 768, comfortable và compact. Hai ô xếp dọc như Hero eyebrow phía trên, cùng mép trái, chênh đầu hàng 79 px theo chiều dọc, tràn ngang 0 px. Chuỗi liền 120 ký tự ở Hero 320 px xuống dòng và tràn 0 px. Đã dùng Tab qua EN → VI và thử Zoom in → Fit.
- **Nguồn chữ hiển thị (E-012)** — câu dưới tên lấy từ ô Hero tagline EN / VI của Admin › Homepage. Hàng null hoặc bản phát hành cũ lấy đúng câu mặc định từ seed. Nhãn ô, ghi chú và cảnh báo độ dài là copy cố định trong Admin.
- **Checklist giao diện:**
  - Admin §14.1 đạt cổng kiểm.
  - §14.2 đạt khi so cùng mẫu Hero eyebrow trong Homepage.
  - §14.3 đạt ở hai mật độ.
  - §14.4 đạt ở 1440 / 1180 / 768.
  - §14.5 đạt bằng tên truy cập và Tab.
  - §14.6 không áp dụng cho dropdown.
  - §14.7 giữ cấu trúc dialog hiện có. Đã dùng bàn phím mở preflight và thấy cảnh báo mới.
  - §14.8 không áp dụng cho file preview.
  - §14.9 đạt với chuỗi dài, tràn 0 px.
  - §14.10 đạt với form grid sẵn có.
  - §14.11 không áp dụng cho luồng reveal.
  - §14.12 đạt với phép đo cặp trường trong container thật.
  - §14.13 không áp dụng cho upload.
  - §14.14 không áp dụng cho số đếm lựa chọn.
  - §14.15 không áp dụng cho điều khiển segmented.
  - §14.16 không áp dụng cho disclosure.
  - Website §9.1 đạt cổng kiểm.
  - §9.2 đạt qua EN / VI, ba độ rộng và focus Skip.
  - §9.3 đạt qua phép đo 360 px, ảnh có alt và link tài liệu giữ ngôn ngữ.
  - §9.4 không áp dụng cho Print preview.
  - §9.5 không áp dụng cho preset tài liệu in.
  - §9.6 đạt qua live preview và Fit.
  - §9.7 không áp dụng cho layout Portfolio.
  - §9.8 không áp dụng cho tiêu đề Portfolio.
  - §9.9 không áp dụng cho overlay Portfolio.
  - §9.10 không áp dụng cho kiểu chữ và số trang tài liệu.
  - `docs/92` §2.1 đạt qua hai checklist trên.
  - §2.2 áp UI-14 cho chuỗi dài, UI-16 khi so với Hero eyebrow và UI-19 khi mở ảnh.
  - §2.3 đạt qua form, iframe thật, đổi ngôn ngữ và trường hợp rỗng.
  - §2.4 đạt với chuỗi liền 120 ký tự.
  - §2.5 đạt, số đo ở phần Chromium.
  - §2.6 đạt, file dùng chung đã liệt kê.
  - §2.7 ghi nhận lỗi có sẵn bên dưới.
- Chỗ làm khác đề bài và lý do — không có. Publish giả lập ghi và đọc đúng bản phát hành, nhưng sau đó console báo `publishButton.isConnected` đọc trên `null`. Đối chiếu `origin/main` cho thấy handler hiện có lấy `event.currentTarget` sau khi chờ hộp xác nhận. Phát hiện này nằm ngoài phạm vi GD3-14.
- Câu hỏi — không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-12, `f28fdbb`
- **Phải sửa:**
- **Nên sửa:**
- **Cần người vận hành chốt:**
- Kết luận:
- Kết luận: **ĐẠT sạch.** `verify:admin` chạy lại: 686/686 test, bundle Admin JS 95,4 / CSS 27,8 kB. Thân `publish_website` so từng dòng với `202610050003`: chỉ thêm `hero_tagline` và nhắc lại thu hồi EXECUTE của `anon`. Người vận hành chạy migration, Overview báo Healthy; phép thử Save draft trên production do người vận hành làm sau khi gộp. Ghi nhận ngoài phạm vi: W-118.