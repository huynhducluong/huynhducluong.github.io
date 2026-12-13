# GD3-77 — Bản tĩnh, bước 3b: dựng trước HTML, thẻ SEO và địa chỉ thật cho từng dự án và công cụ

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/77-dung-truoc-html` từ `main` · **Ngày giao:** (khi GD3-76 gộp) · **Cỡ:** Lớn (~14 file: kịch bản dựng trước, thẻ meta, hai trang chi tiết đọc slug từ đường dẫn, `loadState`, `shell`, CI, test; **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi cách phát hành trang công khai, đường dẫn trang chi tiết và quy trình deploy → **cần người vận hành duyệt**; Claude chạy thật toàn bộ quy trình (`build` → `snapshot` → `prerender` → `preview`) trước khi xin duyệt.

## 1. Mục tiêu

[docs/static-build.md](../static-build.md), [ADR-087](../../decisions/ADR-REGISTER.md) (D2 A, D3 A), MASTER_PLAN #17. Dùng các hàm tạo trang thuần của GD3-76 để **dựng sẵn HTML thật** của trang chủ, Projects, Tools và **mỗi dự án, mỗi công cụ** vào bản deploy (từ bản chụp `dist/data/website.json` của GD3-72), kèm thẻ SEO, để:

1. Google và mạng xã hội thấy chữ thật (không phải khung rỗng); mỗi dự án và công cụ có **địa chỉ riêng** `/project/<slug>/`, `/tool/<slug>/` với `title`, `description`, `canonical`, Open Graph, Twitter Card riêng.
2. Người xem thấy nội dung **ngay khi tải HTML**, trước khi JavaScript chạy (và khi tắt JavaScript).
3. Không có hiện tượng nháy: JavaScript tiếp quản trang đã dựng sẵn mà không xóa rồi vẽ lại.

Phạm vi ngôn ngữ (D3 A): HTML tĩnh **chỉ tiếng Anh**; `?lang=vi` vẫn do trình duyệt dựng từ bản chụp. Trang CV và Portfolio, robots, sitemap, 404, ảnh chia sẻ riêng: **không** thuộc bước này (bước 4 và 5).

## 2. Căn cứ

`docs/static-build.md` §3 – §6, `docs/ui-guidelines.md` §3, §4, [AGENTS §5](../../AGENTS.md) mục 3 (escape đúng một lần), 4. Mã: `src/site/pages/*` và `shell.ts` do GD3-76 tạo / sửa (hàm thuần, `PageModel`), `src/shared/loadState.ts` (`loadPublicData`, GD3-73), `src/shared/snapshot.ts`, `src/site/websiteSnapshot.ts`, `scripts/snapshot.mjs` và `scripts/lib/snapshot.mjs` (GD3-72, mẫu cách chạy hàm TypeScript của `src/` từ Node bằng `vite` ở chế độ `ssrLoadModule`), `.github/workflows/deploy.yml`, `src/pages/project.ts` và `tool.ts` (hiện đọc `?id=`), `src/site/shell.ts` (`projectUrl`, `toolUrl`).

## 3. Phạm vi và bước

1. **`scripts/prerender.mjs`** (`npm run prerender`, **không** gắn vào `build` hay `verify:admin`): đọc `dist/data/website.json` và `dist/data/manifest.json`; chạy cùng bước chuẩn hóa dữ liệu mà trình duyệt chạy (`websiteContentWithDefaults`, `normalizeProfile`); dùng các hàm tạo trang thuần (qua `ssrLoadModule`) để dựng EN; đọc **khung HTML đã build** (`dist/index.html`, `dist/projects/index.html`, `dist/tools/index.html`, `dist/project/index.html`, `dist/tool/index.html`) và ghi:
   - `dist/index.html`, `dist/projects/index.html`, `dist/tools/index.html` (ghi đè bằng bản có nội dung);
   - `dist/project/<slug>/index.html` cho **mỗi dự án đang hiện trên Website** (cùng bộ lọc mà trang Projects dùng) và `dist/tool/<slug>/index.html` cho mỗi công cụ đang hiện (cùng bộ lọc trang Tools);
   - **giữ** `dist/project/index.html` và `dist/tool/index.html` là khung rỗng (cho `?id=` và xem trước trong Admin);
   - `dist/data/prerendered.json`: danh sách địa chỉ đã dựng (đường dẫn, loại, `lastmod` từ `publishedAt` nếu có) cho bước 4 (sitemap).
   Dự án không có slug hoặc slug trùng → bỏ qua với cảnh báo rõ; slug được chuẩn hóa thành đường dẫn an toàn (chỉ `a–z 0–9 - _`), nếu không an toàn thì dừng với lỗi.
2. **Chèn nội dung vào khung HTML:** thay `<div id="app"></div>` bằng `<div id="app" data-prerendered="<loại>" data-prerendered-version="<version bản chụp>">…</div>`; đặt `<html lang="en">` và các biến theme của `PageModel.themeVars` vào thuộc tính `style` của `<html>` (để màu đúng ngay từ HTML); `<title>` từ `PageModel`.
3. **Thẻ SEO trong `<head>` (đặt ở một hàm thuần có test, `src/site/seoMeta.ts`):** `meta name="description"` (từ `PageModel.description`, cắt ở ranh giới từ ≤ 160 ký tự, không cắt giữa dấu `…` hay ký tự đôi), `link rel="canonical"` (địa chỉ tuyệt đối), `og:title`, `og:description`, `og:type` (`website`, riêng dự án / công cụ: `article`), `og:url`, `og:site_name`, `og:locale` (`en_US`), `og:image` và `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`; JSON-LD **một khối** `Person` ở trang chủ (tên, chức danh, URL; chỉ dữ liệu đã công khai trong Profile) và `BreadcrumbList` cho trang chi tiết. Địa chỉ gốc đặt **một nơi** (hằng `SITE_ORIGIN = "https://huynhducluong.github.io"`, kèm test), `og:image`: ảnh đầu tiên của dự án / công cụ (đường dẫn tuyệt đối dạng `/assets/media/…`), không có thì ảnh hồ sơ công khai `assets/profile/profile.jpg` (bước 5 sẽ thay bằng ảnh chia sẻ riêng). **Mọi giá trị chèn vào `<head>` đi qua `escapeHtml` đúng một lần**; JSON-LD qua `JSON.stringify` và thay `<` bằng `<`.
4. **Trang chi tiết đọc slug từ đường dẫn:** `project.ts` và `tool.ts` nhận slug từ `?id=` **hoặc** từ đoạn đường dẫn `/project/<slug>/` (ưu tiên đường dẫn); khi vào bằng `?id=<slug>` trên **bản công khai** (không phải xem trước / nhúng) và dự án đó có trong `dist/data/website.json` thì **chuyển hướng bằng `location.replace`** tới `/project/<slug>/` (giữ `?lang=`). `projectUrl()` và `toolUrl()` ở `shell.ts` trả địa chỉ **dạng đường dẫn** trên bản công khai; **chế độ xem trước và nhúng trong Admin (`?preview=1`) vẫn dùng `?id=`** (không có trang dựng sẵn cho chúng). Có test cho cả hai nhánh.
5. **Tiếp quản không nháy (`loadPublicData`):** khi `#app` có `data-prerendered` và ngôn ngữ hiện tại là `en` và phiên bản khớp bản chụp, **không vẽ màn đang tải**; dùng đường bản chụp (GD3-73) và **dựng lại đúng nội dung đó tại chỗ** (hoặc gắn sự kiện lên HTML có sẵn nếu cách này đơn giản hơn); khi ngôn ngữ không phải `en` thì bỏ phần dựng sẵn và vẽ như hiện nay. Thêm một đoạn script nhỏ nội tuyến trong `<head>` của trang dựng sẵn: nếu `?lang=vi` thì ẩn `#app` (class trên `<html>`) cho tới khi JavaScript vẽ xong, để người xem tiếng Việt không thấy tiếng Anh nháy qua.
6. **CI:** thêm bước `npm run prerender` **sau** `npm run snapshot` và trước upload; thất bại thì job thất bại. Không thêm phụ thuộc chạy thật (nếu cần phụ thuộc dev mới, nêu lý do ở mục 5).
7. **Test (không cần mạng):** `seoMeta` (mô tả cắt, escape, JSON-LD hợp lệ, `canonical` / `og:url`); chuẩn hóa slug và ánh xạ đường dẫn; chọn đúng dự án / công cụ hiện trên Website; chuyển hướng `?id=` → đường dẫn; `projectUrl` công khai và xem trước; không còn `window` trong hàm dựng meta.
8. **Chạy thật (Codex làm một lượt, Claude làm lại khi review):** `npm run build`, `npm run snapshot`, `npm run prerender`, `vite preview`: (a) `curl` hoặc `fetch` thô lấy `/`, `/projects/`, `/project/<slug>/`, `/tools/`, `/tool/<slug>/`: HTML có `<h1>` và đoạn mô tả thật, `<title>` riêng, canonical đúng, `og:image` có địa chỉ tuyệt đối; (b) Playwright **tắt JavaScript**: nội dung hiện đủ; (c) chụp khung hình đầu tiên khi **chặn script**: đã có nội dung; (d) bật JavaScript: không nháy (chụp liên tiếp, không có khung trống hay khung "đang tải"); lọc dự án, đổi ngôn ngữ EN / VI, bấm vào thẻ dự án (tới `/project/<slug>/`), `?id=<slug>` chuyển hướng đúng; (e) chặn toàn bộ `*.supabase.co`: vẫn đủ; (f) xem trước trong Admin vẫn chạy bằng `?id=`. Ghi số liệu: số trang đã dựng, kích thước `dist` (không tăng quá ~15 MB ngoài ảnh), thời gian chạy `prerender`.
9. `verify:admin`.

**Không làm:** robots / sitemap / trang 404 / `noindex` (bước 4), logo và ảnh chia sẻ riêng (bước 5), bản dựng sẵn tiếng Việt, dựng sẵn CV / Portfolio / Cover Letter / Admin, đổi giao diện, migration, phụ thuộc chạy thật mới.

## 4. Tiêu chí nghiệm thu

- [ ] `dist` có `index.html`, `projects/`, `tools/` có nội dung và một thư mục cho **mỗi** dự án và công cụ đang hiện; HTML thô chứa chữ thật và thẻ SEO đúng (canonical tuyệt đối, Open Graph, Twitter, JSON-LD hợp lệ).
- [ ] Tắt JavaScript vẫn thấy nội dung; bật JavaScript không nháy; `?lang=vi` không thấy tiếng Anh nháy qua.
- [ ] `?id=<slug>` chuyển hướng tới `/project/<slug>/`; xem trước trong Admin vẫn dùng `?id=` và chạy.
- [ ] Chặn Supabase: mọi trang vẫn đủ chữ và ảnh.
- [ ] CI có bước `prerender` sau `snapshot`; `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–7 và 9. Bước 8 đạt kiểm tra công khai và iframe nháp giả lập, đang chờ phiên Admin mới để kiểm với dữ liệu thật.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/77-dung-truoc-html` từ `91b1821`. WIP cuối `2591544`, ngay trước commit báo cáo.
- File đã đổi. Pipeline: `scripts/prerender.mjs`, `package.json`, `.github/workflows/deploy.yml`, `vite.config.ts` (route dev). Dùng chung: `src/shared/loadState.ts`, `src/site/{applyPageModel,homeProjects,pageModel,prerenderedPage,publicDetails,renderers,seoMeta,shell,websiteSnapshot}.ts`. Mô hình: `src/site/pages/{homePage,projectsPage,projectPage,toolsPage,toolPage}.ts`. Điểm vào chi tiết: `src/pages/{project,tool}.ts`. Test: `src/shared/loadState.test.ts`, `src/site/{publicDetails,renderers,seoMeta,shell}.test.ts`, `src/site/pages/pages.test.ts`.
- Chạy thật `build → snapshot → prerender → vite preview` với release Website `2026.12.12-145827`. Dựng **26 trang** gồm trang chủ, hai danh sách, 19 dự án, 4 công cụ. `dist` từ 18.414.250 → 18.650.172 byte, tăng 235.922 byte, gồm 15.872.074 byte ảnh bản chụp. Phần ngoài ảnh bản chụp là 2.778.098 byte. `prerender` mất 0,60 giây theo script (1,23 giây tính cả npm). Manifest Website lần này thiếu `publishedAt`, nên không sinh `lastmod`.
- HTTP thô đạt cả 26 trang về nội dung, tiêu đề riêng, description, canonical, Open Graph, Twitter, JSON-LD theo loại và ảnh SEO tải được. Hai khung `?id=` vẫn rỗng trong HTML thô. Tắt JS và chặn Supabase, cả 26 trang vẫn đủ nội dung và tải được ảnh. Đã chặn 56 request Supabase trong loạt kiểm công khai.
- Trên năm loại trang, ảnh chụp trước JS và hai ảnh tiếp quản cho thấy chữ đã sẵn. Đo 138 khung hình EN/VI không thấy màn trống hoặc đang tải ở EN, cũng không thấy tiếng Anh hiện qua ở VI. Năm phần tử `h1` tiếng Anh giữ nguyên qua tiếp quản. Bàn phím lọc dự án, đổi ngôn ngữ và mở thẻ tới đường dẫn thật. Cả hai URL cũ chuyển đúng và giữ `lang=vi`.
- Preview Admin: hai iframe dữ liệu nháp giả lập đạt `?id=`, giữ đúng đường dẫn và đổi EN/VI. Phiên Admin ghi sẵn hết hạn, endpoint làm mới trả HTTP 400. Chưa kiểm được trình chọn trang và Zoom Fit bằng phiên thật.
- Phụ thuộc mới: không.
- `verify:admin` đạt sau một lần chạy. 94 file, 819 test. Admin tải ban đầu 95,7/115,0 kB JS gzip và 27,8/28,0 kB CSS gzip.
- Chỗ làm khác đề bài và lý do: không có sai khác triển khai đã biết. Lượt kiểm Admin thật đang chờ phiên mới. Đường dẫn tĩnh của slug mới hoặc đổi chỉ có file sau lượt deploy chứa slug đó. Trước lượt deploy, một bản làm tươi có thể hiện thẻ mới mà đích đường dẫn chưa có trong artifact.
- Câu hỏi: không có câu hỏi thiết kế. Phiên Admin mới là điều kiện để hoàn tất phần kiểm thật.

**Checklist Website §9**

1. Đạt `verify:admin`.
2. Đạt 40 ca (5 loại × EN/VI × 1.440/900/650/360 px). Tab vào skip link, Enter thao tác lọc, đổi ngôn ngữ và mở thẻ trên trang chủ.
3. Ở 360 px không cuộn ngang. Ảnh có `alt`, tải được khi chặn Supabase. Link thẻ và chuyển URL cũ giữ `lang=vi`.
4. Overflow và số trang in: ngoài phạm vi.
5. Preset theme tài liệu: ngoài phạm vi. HTML thô Website có biến theme ngay từ đầu.
6. Preview iframe Project/Tool và đồng bộ EN/VI đạt với dữ liệu nháp giả lập. Zoom Fit của Admin thật đang chờ phiên.
7. Layout Portfolio song ngữ và báo tràn: ngoài phạm vi.
8. Canh hàng, chrome và rail Portfolio: ngoài phạm vi.
9. Overlay Portfolio: ngoài phạm vi.
10. Kiểu chữ và số trang tài liệu: ngoài phạm vi.

**Checklist `docs/92` §2**

1. Đã đối chiếu Website §9 ở trên.
2. Đã đọc §1. Giữ renderer, nội dung body và CSS hiện có. Đã mở ảnh chụp trước/sau tiếp quản để đối chiếu.
3. Kiểm trong Vite preview từ artifact thật, gồm bật/tắt hoặc trì hoãn JS, hai ngôn ngữ và chip lọc.
4. Dùng dữ liệu release công khai thật, cộng test Unicode và escape. Không chạy ca dữ liệu giao diện dài cực trị.
5. Chênh lệch `scrollWidth - innerWidth` không dương ở bốn chiều rộng. So khung đầu/các khung tiếp quản trên năm loại trang. Không thay bố cục.
6. Đã liệt kê file dùng chung. Không sửa stylesheet hiện có, token hay preset theme. `vite.config.ts` thêm routing cho dev.
7. Không ghi nhận lỗi giao diện mới trong các phép kiểm trên.

## 6. Review của Claude

**Review 2026-12-13 (commit `3a3cd45`): chưa có "Phải sửa"; một điểm đã biết chuyển sang GD3-78.**

Claude chạy thật: `verify:admin` 94 file / 819 test đạt (Admin JS 95,7 / 115,0 kB, CSS 27,8 / 28,0 kB); `build` → `snapshot` → `prerender` (26 trang trong 0,57 s) → `vite preview`. Kết quả: 3 trang danh sách + 19 dự án + 4 công cụ dựng sẵn; mỗi trang có `h1`, `title`, `canonical` tuyệt đối, `og:*`; JSON-LD `Person` ở trang chủ đọc được; **0 trang chi tiết có `noindex`**, canonical đều đúng; **tắt JavaScript**: 5 loại trang hiện đủ chữ và ảnh; **bật JavaScript (EN): `#app` không bao giờ trống hay hiện "đang tải"**; `?lang=vi`: có màn đang tải ngắn nhưng **0 khung hình thấy tiếng Anh**; `?id=<slug>&lang=vi` chuyển tới `/project/<slug>/?lang=vi`; `?id=` không tồn tại ở yên; thẻ dự án đi tới `/project/<slug>/`; **chặn `*.supabase.co`: 5/5 loại trang đủ chữ và ảnh**; xem trước trong Admin (chỉ đọc, đăng nhập thật): trang chủ, Projects, Tools, một dự án, một công cụ × Desktop / Mobile đều dựng đủ, dùng `?id=`, không dựng sẵn, không cuộn ngang; công tắc VI chạy.

- **Điểm đã biết (Codex đã ghi ở mục 5), chuyển sang GD3-78:** dự án hoặc công cụ **publish sau lần deploy gần nhất** hiện ở trang (nhờ làm tươi) với liên kết `/project/<slug>/` chưa có trang thật nên GitHub trả 404 cho tới lần deploy kế. GD3-78 (404.html) nhận thêm yêu cầu chuyển `/project|tool/<slug>/` chưa có sang `/project|tool/?id=<slug>`. Khoảng hở tồn tại giữa lúc gộp GD3-77 và gộp GD3-78: nên gộp hai đề bài gần nhau.
