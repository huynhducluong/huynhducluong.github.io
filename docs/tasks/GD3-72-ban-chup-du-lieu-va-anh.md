# GD3-72 — Bản tĩnh, bước 1: bản chụp dữ liệu và ảnh đã publish vào bản deploy

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/72-ban-chup-du-lieu-anh` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~4 file mới, sửa `deploy.yml` và `package.json`; **không migration**, **không đổi giao diện**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** sửa **quy trình deploy** (CI), có thể làm hỏng deploy nếu sai → **cần người vận hành duyệt**; Claude thử toàn bộ trong thư mục tạm trước (chạy `npm run snapshot` thật, kiểm `dist/`). Không có bước thủ công trên Supabase.

## 1. Mục tiêu

[docs/static-build.md](../static-build.md), [ADR-087](../../decisions/ADR-REGISTER.md) (D1 A), MASTER_PLAN #17, #27. Bước đầu: lúc deploy, **chụp bản đã publish** của Website, CV và Portfolio từ Supabase và **chép mọi ảnh công khai mà bản publish dùng** vào bản deploy, để các bước sau cho phép trang sống khi Supabase tạm dừng. **Bước này chưa đổi cách trang đọc dữ liệu** (trình duyệt vẫn đọc Supabase; bước 2 mới đọc bản chụp trước).

Sản phẩm của bước này, ghi vào `dist/` sau `vite build`:

```text
dist/data/website.json     bản phát hành Website mới nhất (đã viết lại đường dẫn ảnh)
dist/data/cv.json          bản phát hành CV đang hoạt động
dist/data/portfolio.json   bản phát hành Portfolio đang hoạt động
dist/data/manifest.json    thời điểm chụp, version / published_at của từng bản, số ảnh, tổng dung lượng, và bảng ánh xạ ảnh `media` (URL Supabase → /assets/media/<tên>) để bước 2 so sánh nội dung
dist/assets/media/<mã>.<đuôi>   mọi ảnh công khai được ba bản trên dùng (tên theo mã băm nội dung, loại trùng)
```

## 2. Căn cứ

`docs/static-build.md` §3 – §6, [AGENTS §5](../../AGENTS.md) mục 3 (không đưa bí mật vào frontend), §6 (không đưa dữ liệu riêng tư vào Git; `dist/` không vào Git). Mã: `src/config/supabase.ts` (URL, khóa **publishable** công khai, `storageBucket: "portfolio-public"`; **không** dùng khóa `service_role`), các hàm đọc bản phát hành hiện có: `loadPublishedWebsiteRelease` (`src/services/websiteRepository.ts`), `loadCvData({ preferRelease: true })` (`src/services/cvRepository.ts`), `loadPublishedPortfolioRelease` (`src/services/documentRepository.ts`), `loadActiveProfileDocumentRelease`; `.github/workflows/deploy.yml`; `vite.config.ts`; `docs/admin-operations.md` (mục "Gói Free khi đóng băng").

## 3. Phạm vi và bước

1. **Kịch bản chụp** `scripts/snapshot.mjs` (Node, chạy bằng `npm run snapshot`; **không** gắn vào `npm run build` hay `verify:admin`, vì kiểm thử và build phải chạy được khi không có mạng): dùng **chính các hàm đọc ở trên** để lấy ba bản phát hành (tái dùng bằng `vite` ở chế độ `ssrLoadModule`, hoặc cách khác không thêm phụ thuộc chạy thật; nếu cần phụ thuộc dev mới thì nêu lý do ở mục 5). Ghi JSON vào `dist/data/`. Không có bản phát hành nào (`NoPublishedReleaseError`) hoặc lỗi mạng ở **bất kỳ** bản nào → **thoát mã khác 0** (không deploy trang rỗng).
2. **Ảnh:** quét đệ quy ba bản JSON, gom mọi chuỗi là URL Storage công khai (`…/storage/v1/object/public/portfolio-public/…`); tải về `dist/assets/media/`, tên `<16 ký tự đầu mã băm SHA-256>.<đuôi theo Content-Type>`; **viết lại** URL trong JSON thành `/assets/media/<tên>` (dùng `base` của Vite, hiện là `/`). Loại trùng theo mã băm. **An toàn:** chỉ chấp nhận bucket `portfolio-public`; gặp URL của bucket riêng (`portfolio-private-documents`) hoặc bất kỳ miền Storage nào khác → **dừng với lỗi** (không bao giờ chép tài liệu riêng). Tải lỗi một ảnh → dừng với lỗi và nêu URL.
3. **Kiểm sau chụp** (cuối kịch bản): quét lại `dist/data/*.json`, **không còn** chuỗi `supabase.co/storage`; mọi `/assets/media/…` được tham chiếu **đều có file**; tổng dung lượng media ≤ **150 MB** (hằng đặt ở một nơi; vượt thì dừng với lỗi, người vận hành quyết định). In tóm tắt: số ảnh, MB, version từng bản.
4. **`manifest.json`:** `generatedAt`, cho từng bản `version`, `publishedAt` (nếu có), số ảnh dùng, và **`media`: đối tượng ánh xạ từng URL Storage công khai đã chép sang đường dẫn cục bộ `/assets/media/<tên>`** (bước 2, GD3-73, cần bảng này để biết hai bản chỉ khác nhau ở đường dẫn ảnh). Không có khóa hay URL riêng tư (chỉ URL bucket công khai đã chép).
5. **CI:** thêm bước `npm run snapshot` vào `.github/workflows/deploy.yml` **sau** "Verify Admin quality gate" (đã build `dist`) và **trước** "Upload Pages artifact"; không thêm bí mật (khóa publishable đã công khai trong mã). Bước thất bại thì job thất bại và **bản đang chạy giữ nguyên**.
6. **Test (không cần mạng):** các hàm thuần tách ra (ví dụ `scripts/lib/snapshot.mjs` hoặc module có test): gom URL từ JSON lồng nhau; viết lại URL; tên file theo mã băm và loại trùng; từ chối URL bucket riêng / miền lạ; phát hiện còn sót URL Storage; kiểm trần dung lượng. Thêm test đó vào cổng `npm run test` (nhớ chạy từ thư mục `D:\…`, E-006).
7. **Tự chạy thật một lần** trong thư mục làm việc: `npm run build` rồi `npm run snapshot`; liệt kê `dist/data` và kích thước `dist/assets/media`, mở thử một ảnh và đối chiếu bằng mắt; ghi số liệu ở mục 5. Mở `dist/data/website.json` kiểm không còn URL Storage.
8. `verify:admin`.

**Không làm:** đổi cách trang đọc dữ liệu (bước 2), dựng HTML trước (bước 3), robots / sitemap / 404 (bước 4), logo và ảnh chia sẻ (bước 5); chụp Cover Letter, Credential riêng, bản nháp, bảng Admin; thêm migration; commit `dist/` hay ảnh vào Git; đổi giao diện.

## 4. Tiêu chí nghiệm thu

- [ ] `npm run snapshot` sau `npm run build` tạo đủ `dist/data/{website,cv,portfolio,manifest}.json` và `dist/assets/media/*`; `manifest.json` có bảng `media` đủ mọi ảnh đã chép.
- [ ] Không còn chuỗi `supabase.co/storage` trong ba JSON; mọi đường dẫn media đều có file; không chép bucket riêng (có test).
- [ ] Supabase không trả lời hoặc thiếu bản phát hành → kịch bản thoát mã khác 0 (có test hoặc chứng minh bằng chạy thử với URL sai).
- [ ] `deploy.yml` có bước snapshot sau build, trước upload; `verify:admin` vẫn chạy được **không cần mạng** (không gọi snapshot).
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4, 5, 6, 7, 8; sửa review lần 1: **Nên sửa 1**.
- Người code · đã dùng trước / sau: Codex · phiên không hiển thị bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/72-ban-chup-du-lieu-anh` · `b57141f` (`fix(GD3-72): làm rõ lỗi snapshot trong CI`).
- File đã đổi: `scripts/snapshot.mjs`, `scripts/lib/snapshot.mjs`, `scripts/lib/snapshot.test.mjs`, `package.json`, `.github/workflows/deploy.yml`; file đề bài này chỉ điền báo cáo.
- Số liệu chạy thật (số ảnh, MB, version): 100 URL công khai ánh xạ vào 83 file ảnh duy nhất, 15.872.074 byte (15,14 MB); Website `2026.12.12-145827`, CV `2026-09`, Portfolio `2026-09`. Có đủ `website.json`, `cv.json`, `portfolio.json`, `manifest.json`; ba payload còn 0 chuỗi `supabase.co/storage`; đã mở và đối chiếu ảnh `0134d016af345b90.webp`. Payload hiện không có `publishedAt` nên manifest bỏ trường tùy chọn này.
- Phụ thuộc mới (nếu có) và lý do: không; dùng Vite hiện có ở chế độ SSR để gọi chính các loader TypeScript.
- Sửa review lần 1: lỗi loader giờ ghi tên `Website` / `CV` / `Portfolio`; lỗi object của Supabase ghi `message`, `code`, `details`, object khác dùng JSON giới hạn 1.000 ký tự. Test liên quan đạt 15 / 15.
- `verify:admin`: đạt — 87 file test / 754 test; typecheck, build và ngân sách Admin đạt (JS 95,4 / 115,0 kB gzip; CSS 27,8 / 28,0 kB gzip). Cổng này không gọi snapshot và chạy không cần mạng.
- Chỗ làm khác đề bài và lý do: không.
- Câu hỏi: không.

## 6. Review của Claude

**Review 2026-12-13 (commit `bf26cec`): chưa có "Phải sửa"; còn 1 "Nên sửa".**

Claude đã chạy thật trong thư mục tạm: `npm run verify:admin` (87 file / 752 test đạt, bundle Admin 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB), rồi `npm run snapshot` trên Supabase thật: "83 images, 15.14 MB | Website 2026.12.12-145827 | CV 2026-09 | Portfolio 2026-09"; `dist/data` có đủ `website.json`, `cv.json`, `portfolio.json`, `manifest.json`; `dist/assets/media` 83 file (16 MB); **0** chuỗi `supabase.co/storage` trong ba JSON (chỉ `manifest.json` giữ 100 URL nguồn làm khóa của bảng `media`, đều bucket công khai); 201 tham chiếu `/assets/media/…`, **0 thiếu file**; không có bucket riêng hay `service_role` trong dữ liệu; `deploy.yml` thêm bước snapshot sau `verify:admin`, trước upload; `verify:admin` không gọi snapshot (vẫn chạy được không cần mạng). Thử không có mạng (giả `fetch` lỗi): kịch bản **thoát mã 1**.

- **Nên sửa 1 (chẩn đoán trong CI):** khi lỗi do Supabase (đối tượng lỗi của thư viện, không phải `Error`), kịch bản in `Snapshot failed: [object Object]`: không biết lỗi gì. Khi Supabase tạm dừng (đúng kịch bản đóng băng) đây là dòng duy nhất người vận hành sẽ thấy. Sửa: in `message`, `code`, `details` nếu có (hoặc `JSON.stringify` có giới hạn), kèm tên bản đang chụp (Website / CV / Portfolio); thêm một test cho hàm định dạng lỗi.

Phép kiểm "một ảnh nào đó tải lỗi" và "bucket riêng bị từ chối" đã có test (Codex); Claude chưa tự giả lập hai ca này bằng mạng thật.


**Review lần 2 2026-12-13 (commit `192030b`): ĐẠT sạch.** Lỗi CI giờ có tên bản (Website / CV / Portfolio) cùng `message`, `code`, `details`, cắt 1.000 ký tự; vẫn thoát mã 1 khi lỗi (đã thử giả lập mất mạng). Claude chạy lại `verify:admin`: 87 file / 754 test đạt, Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB. **Kiểm bản thật sau deploy (2026-12-13):** lần chạy CI đầu có bước snapshot thành công (build 50 giây); trên web thật `/data/manifest.json`, `website.json`, `cv.json`, `portfolio.json` đều trả 200 và ảnh mẫu `/assets/media/…` trả 200; `website.json` không còn URL Storage.