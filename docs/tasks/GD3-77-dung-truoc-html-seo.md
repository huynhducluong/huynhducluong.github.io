# GD3-77 — Bản tĩnh, bước 3b: dựng trước HTML, thẻ SEO và địa chỉ thật cho từng dự án và công cụ

> **Trạng thái:** GIAO CODE (**chỉ giao khi GD3-76 đã gộp**) · **Nhánh:** `gd3/77-dung-truoc-html` từ `main` · **Ngày giao:** (khi GD3-76 gộp) · **Cỡ:** Lớn (~14 file: kịch bản dựng trước, thẻ meta, hai trang chi tiết đọc slug từ đường dẫn, `loadState`, `shell`, CI, test; **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- Số liệu chạy thật (số trang dựng, kích thước `dist`, thời gian `prerender`, không nháy):
- Phụ thuộc mới (nếu có) và lý do:
- `verify:admin` đạt sau một lần chạy. 94 file, 819 test. Admin tải ban đầu 95,7/115,0 kB JS gzip và 27,8/28,0 kB CSS gzip.
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
