# GD3-73 — Bản tĩnh, bước 2: trang công khai đọc bản chụp trước, làm tươi sau

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/73-doc-ban-chup-truoc` từ `main` · **Ngày giao:** (khi GD3-72 gộp) · **Cỡ:** Vừa (~8 file: tầng đọc dữ liệu dùng chung, bốn trang Website, hai trang tài liệu, test; **không migration**, **không đổi giao diện**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi cách trang công khai lấy dữ liệu (có thể làm trống trang nếu sai) → **cần người vận hành duyệt**; Claude thử bằng bản dựng thật (`npm run build`, `npm run snapshot`, chặn mạng tới Supabase) trước khi xin duyệt.

## 1. Mục tiêu

[docs/static-build.md](../static-build.md), [ADR-087](../../decisions/ADR-REGISTER.md) (D1 A, D4 A), MASTER_PLAN #17, #27. Sau GD3-72 bản deploy chứa `dist/data/{website,cv,portfolio,manifest}.json` và ảnh ở `dist/assets/media/`. Bước này làm cho **trang công khai dùng chúng**:

1. **Trang Website** (trang chủ, Projects, chi tiết dự án, Tools, chi tiết công cụ): đọc `/data/website.json` **trước** và dựng ngay; song song hỏi Supabase như hiện nay; nếu Supabase trả về nội dung **khác** bản chụp (sau khi chuẩn hóa đường dẫn ảnh) thì **dựng lại** bằng nội dung mới (giữ vị trí cuộn và ngôn ngữ); nếu giống hoặc Supabase lỗi thì **giữ nguyên bản chụp, không báo lỗi**.
2. **Trang CV và Portfolio** (tài liệu A4 dựng bằng bộ dàn trang nặng, không dựng lại giữa chừng): **hỏi Supabase trước** (như hiện nay, thêm giới hạn thời gian ngắn); nếu **không trả lời hoặc lỗi** thì dùng `/data/cv.json` / `/data/portfolio.json`. (Tinh chỉnh của ADR-087 D4: tài liệu dùng "trực tiếp trước, bản chụp dự phòng", vì dựng lại tài liệu đã bố cục có thể làm trang nháy và hỏng kiểm tra tràn; dữ liệu nằm trong bản deploy là đủ để sống khi Supabase dừng.)
3. **Không đổi** trang Admin, chế độ xem trước (`?preview=1`), `?mode=print` của Admin, Cover Letter (đều dùng dữ liệu trực tiếp như cũ).
4. Không có bản chụp (chạy `npm run dev`, bản deploy đầu tiên trước GD3-72, ảnh 404): **hành vi hoàn toàn như hiện nay** (trạng thái đang tải, lỗi, "chưa publish" của ADR-060).

## 2. Căn cứ

`docs/architecture.md`, [ADR-060](../../decisions/ADR-REGISTER.md) (ba trạng thái tải: đang tải, không tải được, chưa publish), `docs/coding-conventions.md` §6 (test), [AGENTS §5](../../AGENTS.md) mục 3, 6. Mã: `src/shared/loadState.ts` (`loadPublicData`, `LOAD_TIMEOUT_MS`, `renderLoadState`), nơi gọi: `src/main.ts` (dòng ~342), `src/pages/{projects,project,tools,tool}.ts`, `src/cv/dynamicMain.ts` (~119), `src/portfolio/main.ts` (~182); `src/services/websiteRepository.ts` (`loadPublishedWebsiteRelease`, `websiteContentWithDefaults`), `src/services/cvRepository.ts` (`loadCvData`), `src/services/documentRepository.ts` (`loadPublishedPortfolioRelease`, `normalizePortfolioRuntimeData`); đầu ra của GD3-72 (`dist/data/*.json`, `manifest.json` có bảng ánh xạ `media`: URL Supabase → `/assets/media/<tên>`).

## 3. Phạm vi và bước

1. **Tầng đọc bản chụp dùng chung** (ví dụ `src/shared/snapshot.ts`, có test, không phụ thuộc DOM): `loadSnapshot<T>(kind)` đọc `${BASE_URL}data/<kind>.json` với `fetch` (giới hạn ~3 giây, `cache: "no-cache"` để lần sau deploy có bản mới), **mọi lỗi (404, JSON hỏng, hết giờ) trả `null` im lặng**; `loadSnapshotManifest()` đọc `manifest.json` một lần (có nhớ); hàm `normalizeMediaUrls(payload, manifest.media)` thay mọi URL Storage công khai có trong bảng ánh xạ bằng đường dẫn cục bộ (đệ quy, không đổi đối tượng gốc); hàm `samePublishedContent(snapshot, live)` so sánh **sau khi chuẩn hóa** bằng so sánh sâu ổn định (khóa sắp xếp). **Quan trọng:** ảnh mới đổi trong Admin (URL chưa có trong bảng) không ánh xạ được → hai bản khác nhau → dựng lại bằng bản trực tiếp. Không dùng so sánh "bỏ qua URL ảnh".
2. **`loadPublicData` nhận thêm tùy chọn** `snapshot?: { kind; onRefresh(data) }` (Website) và `fallbackSnapshot?: { kind }` (tài liệu), giữ nguyên chữ ký và hành vi khi không truyền: (a) **Website:** thử `loadSnapshot` trước; nếu có → trả ngay dữ liệu bản chụp, rồi chạy `load()` nền; khi `load()` thành công và khác bản chụp → gọi `onRefresh(live)`; khi lỗi hoặc giống → im lặng (`console.warn` cho lỗi). Nếu không có bản chụp → đường cũ. (b) **Tài liệu:** chạy `load()` với hạn **4 giây**; thành công → dùng; lỗi / hết giờ → thử `fallbackSnapshot`; có → dùng và `console.warn`; không có → trạng thái lỗi cũ. `NoPublishedReleaseError` thật từ Supabase vẫn dẫn tới "chưa publish" (không lấy bản chụp đè lên). Bản chụp phải qua **cùng bước chuẩn hóa** của bộ đọc hiện có (ví dụ `websiteContentWithDefaults`, `normalizeProfile`, `normalizePortfolioRuntimeData`, cờ `allowPdf` của CV) để dữ liệu hai nguồn cùng dạng.
3. **Bốn trang Website:** tách phần dựng thành hàm có thể gọi lại (`render(data)`), truyền làm `onRefresh`; khi làm tươi giữ `scrollY`, ngôn ngữ, đường dẫn; không đặt lại hộp lọc đang mở ở trang chủ nếu tránh được (nếu phải đặt lại thì ghi vào mục 5). Chế độ xem trước (`adminPreview`) **không** dùng bản chụp.
4. **CV và Portfolio:** truyền `fallbackSnapshot`; chế độ `adminPreview` và `?mode=print` của Admin không dùng bản chụp.
5. **Bảo đảm riêng tư và đúng nguồn:** bản chụp chỉ là bản **đã publish** (GD3-72); không bao giờ dùng cho Admin, preview, Cover Letter. Có test cho các nhánh `adminPreview`.
6. **Test (không cần mạng, giả `fetch` và bộ đọc):** có bản chụp và Supabase giống → không dựng lại; khác (nội dung) → `onRefresh` đúng một lần; khác chỉ ở URL ảnh chưa ánh xạ → `onRefresh`; Supabase lỗi sau bản chụp → không gọi, không báo lỗi; không có bản chụp → hành vi cũ (loading / failed / none, gồm thử lại); tài liệu: Supabase chậm quá 4 giây → bản chụp; `NoPublishedReleaseError` → "chưa publish" chứ không phải bản chụp; JSON bản chụp hỏng → như không có.
7. **Chạy thật (Claude làm lại khi review, Codex làm một lượt trước):** `npm run build`, `npm run snapshot`, `npm run preview` (hoặc `npx vite preview`), mở trang chủ, Projects, một dự án, Tools, một công cụ, CV, Portfolio: (a) bình thường: hiện đủ, không nháy; (b) **chặn mọi yêu cầu tới `*.supabase.co`** bằng trình duyệt (Playwright `route.abort`): mọi trang **vẫn hiện đủ chữ và ảnh** từ `dist`, không có yêu cầu ảnh nào tới Supabase Storage; (c) thay bản chụp bằng một bản có nội dung cũ rồi cho Supabase trả bản mới: trang tự làm tươi. Ghi số đo (số yêu cầu mạng, thời gian hiện nội dung lần đầu trước / sau) ở mục 5.
8. `verify:admin` (không cần mạng, không gọi snapshot); checklist `ui-guidelines` §9 (không đổi giao diện) và `docs/92` §2.

**Không làm:** dựng HTML trước (bước 3), địa chỉ `/project/<tên>/`, robots / sitemap / 404, logo, ảnh chia sẻ, đổi giao diện, migration, đổi Admin, thêm phụ thuộc chạy thật.

## 4. Tiêu chí nghiệm thu

- [ ] Có bản chụp: Website dựng ngay từ `/data/website.json`, làm tươi đúng khi Supabase có nội dung khác, im lặng khi lỗi hoặc giống.
- [ ] CV và Portfolio: dùng dữ liệu trực tiếp; khi Supabase không trả lời trong 4 giây hoặc lỗi thì dùng bản chụp; "chưa publish" thật vẫn báo "chưa publish".
- [ ] **Chặn toàn bộ `*.supabase.co`: bảy loại trang vẫn hiện đủ chữ và ảnh**, không có yêu cầu ảnh nào ra Supabase.
- [ ] Không có bản chụp (dev, bản deploy cũ): hành vi như trước, không lỗi console thừa.
- [ ] Admin, preview, Cover Letter không đổi; `npm run verify:admin` đạt, trong ngân sách bundle (chú ý bundle công khai và Admin).

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4, 5, 6, 7, 8.
- Người code · đã dùng trước / sau: Codex · phiên không hiển thị bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/73-doc-ban-chup-truoc` · `31c4c01` (`wip(GD3-73 bước 8)`, trước commit điền báo cáo này).
- File đã đổi (ghi rõ file dùng chung): dùng chung `src/shared/snapshot.ts`, `src/shared/loadState.ts` và ba file test `snapshot.test.ts`, `loadState.test.ts`, `snapshotPrivacy.test.ts`; chuẩn hóa nguồn ở `src/services/websiteRepository.ts`, `src/services/cvRepository.ts`; cầu Website dùng chung `src/site/websiteSnapshot.ts` và test; nơi gọi `src/main.ts`, `src/pages/{projects,project,tools,tool}.ts`, `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`. Không đổi CSS, renderer giao diện, Admin hay Cover Letter; file đề bài này chỉ điền báo cáo.
- Số đo chạy thật (thời gian hiện nội dung lần đầu / tổng số yêu cầu): bình thường — Trang chủ 171 ms / 23, Projects 101 / 33, dự án 99 / 21, Tools 96 / 19, công cụ 93 / 20, CV 408 / 28, Portfolio 553 / 71; cả bảy trang đủ chữ và toàn bộ ảnh sau khi cuộn qua trang. Chặn mọi `*.supabase.co` — lần lượt 150 ms / 24, 104 / 34, 103 / 22, 92 / 20, 88 / 21, 4.456 / 31, 4.453 / 65; toàn bộ 99 ảnh hiển thị từ `dist`, 0 yêu cầu ảnh Supabase Storage. CV / Portfolio chờ giới hạn 4 giây rồi dùng bản chụp đúng thiết kế. Bản chụp cũ hiện sau 140 ms, dữ liệu Supabase mới làm tươi ở 1.586 ms; giữ `scrollY = 420`, đường dẫn `/`, ngôn ngữ `en` và bộ lọc `acc`.
- Chỗ phải đặt lại trạng thái khi làm tươi (nếu có): không. Trang chủ giữ bộ lọc đang chọn nếu bộ lọc vẫn tồn tại trong dữ liệu mới; vị trí cuộn, ngôn ngữ và đường dẫn đều giữ nguyên.
- `verify:admin`: đạt đúng một lượt — typecheck đạt, 90 file test / 778 test đạt, build 221 module đạt; Admin JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Cổng không gọi snapshot và không cần mạng.
- Checklist Website / tài liệu §9: (1) đạt; (2) thay đổi chỉ ở nguồn dữ liệu, không đổi giao diện / tương tác / breakpoint, bản thật đã đo desktop 1440 × 900 bằng EN; ma trận EN / VI, ~900 px, ≤650 px và bàn phím không bị tác động; (3) không đổi markup ảnh, alt hay link ngôn ngữ, bản chặn mạng đã tải đủ ảnh; (4–5) không đổi dàn trang, nội dung hay theme tài liệu; (6) preview Admin bị loại khỏi snapshot bằng code và test, không đổi zoom Fit; (7–10) không đổi layout Portfolio, overlay, typography hay bản in.
- Checklist `docs/92` §2: (1) đã chạy §9 từng mục; (2) đã đọc §1, không có UI-xx nào bị tác động vì không đổi giao diện; (3) không thêm container / toggle; (4) đã chạy dữ liệu publish thật trên đủ bảy trang; (5) không có yêu cầu thẳng hàng / cắt / tràn, số đo liên quan là thời gian, số yêu cầu và 99 / 99 ảnh khi chặn mạng; (6) file dùng chung đã đổi là `snapshot.ts`, `loadState.ts`, hai repository và `websiteSnapshot.ts`, không đổi file UI dùng chung; (7) không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: không.
- Câu hỏi: không.

## 6. Review của Claude

(chưa review)
**Review 2026-12-13 (commit `5a906ed`): ĐẠT sạch.** Claude chạy thật: `verify:admin` 90 file / 778 test đạt (Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB); `npm run build` + `npm run snapshot`; `vite preview`; bảy loại trang bằng trình duyệt: (A) bình thường: Website hiện sau ≈ 0,3 s, 0 ảnh hỏng, 0 yêu cầu ảnh Storage; CV / Portfolio ≈ 0,55 s dữ liệu trực tiếp; (B) chặn toàn bộ `*.supabase.co`: cả 7 trang đủ chữ và ảnh, 0 ảnh hỏng, 0 yêu cầu ảnh Storage; CV / Portfolio dùng bản chụp sau ≈ 4,2 s; (C) Supabase chậm 6 s: như (B) cho tài liệu; làm tươi: bản chụp cũ hiện sau 118 ms, tự đổi sang nội dung mới sau 219 ms, giữ cuộn (900 → 900), ngôn ngữ, đường dẫn; chặn Supabase mà bản chụp cũ: hiện bản chụp, không màn lỗi; không có `/data`: hành vi như cũ, không lỗi console. `adminPreview` bỏ qua bản chụp (đọc diff). Preview Website trong Admin chưa đo (không chạm Admin).