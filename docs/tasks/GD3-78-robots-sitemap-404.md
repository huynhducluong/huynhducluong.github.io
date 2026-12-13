# GD3-78 — Bản tĩnh, bước 4: robots.txt, sitemap.xml, trang 404 riêng, thẻ cho CV và Portfolio, noindex cho khung rỗng

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/78-robots-sitemap-404` từ `main` · **Ngày giao:** (khi GD3-77 gộp) · **Cỡ:** Vừa (~7 file: kịch bản tạo tệp site, trang 404, thẻ CV / Portfolio, CI, test; **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** thêm tệp và trang công khai mới, sửa quy trình deploy → **cần người vận hành duyệt**. Claude thử bằng bản dựng thật; sau deploy kiểm `robots.txt`, `sitemap.xml` và một địa chỉ không tồn tại trên web thật.

## 1. Mục tiêu

> **Quyết định đã chốt (ADR-091, 2026-12-13):** CV và Portfolio **được lập chỉ mục** và có trong sitemap (phương án A).

[docs/static-build.md](../static-build.md) bước 4, [ADR-087](../../decisions/ADR-REGISTER.md). Sau GD3-77 mỗi dự án và công cụ có trang thật. Bước này làm phần còn lại để công cụ tìm kiếm và người xem dùng được site:

1. **`robots.txt`**: cho phép thu thập và chỉ tới `sitemap.xml`.
2. **`sitemap.xml`**: liệt kê trang chủ, Projects, Tools, CV, Portfolio, mọi `/project/<slug>/` và `/tool/<slug>/` (từ `dist/data/prerendered.json` của GD3-77), địa chỉ tuyệt đối.
3. **`404.html` riêng** cùng kiểu Blueprint (GitHub Pages trả tệp này cho mọi địa chỉ không có): hiện nay người xem thấy trang 404 mặc định của GitHub.
4. **Thẻ cho CV và Portfolio**: hai trang này do trình duyệt dựng (tài liệu A4), không dựng trước HTML (D4 A), nhưng cần `description`, `canonical`, Open Graph, Twitter Card đúng.
5. **`noindex` cho khung rỗng** `/project/` và `/tool/` (chỉ dùng cho `?id=` và xem trước trong Admin), **không** để các trang chi tiết dựng sẵn thừa hưởng `noindex`.
6. **Dự án hoặc công cụ mới publish sau lần deploy gần nhất:** trang thật `/project/<slug>/` chưa có nên GitHub trả 404, trong khi thẻ ở trang (đã làm tươi từ Supabase, GD3-73) trỏ tới địa chỉ đó. `404.html` phải có một đoạn script nhỏ: nếu đường dẫn khớp `^/(project|tool)/([a-z0-9_-]+)/?$` thì `location.replace` tới `/<loại>/?id=<slug>` (giữ `?lang=`), để khung rỗng tải dữ liệu trực tiếp như trước GD3-77; mọi đường dẫn khác hiện trang 404. Có test cho biểu thức khớp và cho trường hợp không khớp. (Phát hiện khi review GD3-77, 2026-12-13.)

## 2. Căn cứ

`docs/static-build.md` §2, §6; [AGENTS §5](../../AGENTS.md) mục 3 (escape), 4, 6; `docs/ui-guidelines.md` §2.1 (Blueprint). Mã: `scripts/prerender.mjs`, `src/site/seoMeta.ts`, hằng `SITE_ORIGIN`, `dist/data/prerendered.json` (GD3-77); `src/site/shell.ts` (`siteHeader`, `siteFooter`), `src/site/pages/*` (hàm thuần của GD3-76, `PageModel`); các khung `cv/index.html`, `portfolio/index.html`, `project/index.html`, `tool/index.html`; `.github/workflows/deploy.yml`. **Hiện đã có** `<meta name="robots" content="noindex,nofollow">` ở `admin/index.html`, `admin/cover-letter/index.html`, `admin/cover-letters/index.html`, `cover-letter/index.html`: giữ nguyên, có test.

## 3. Phạm vi và bước

1. **`scripts/site-files.mjs`** (`npm run site-files`, không gắn vào `build` hay `verify:admin`; CI chạy sau `prerender`), đọc `dist/data/prerendered.json` và `dist/data/manifest.json`, ghi:
   - `dist/robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap: <SITE_ORIGIN>/sitemap.xml`. **Không liệt kê `/admin/` hay `/cover-letter/`** (tránh quảng bá đường dẫn; chặn lập chỉ mục bằng `noindex` trong trang, đã có). Có test nội dung chính xác.
   - `dist/sitemap.xml`: `urlset` chuẩn, mỗi `url` có `loc` (tuyệt đối, đã escape XML) và `lastmod` (ngày ISO từ `publishedAt` của bản Website cho trang Website, của bản CV / Portfolio cho hai trang đó; thiếu thì bỏ `lastmod`, **không bịa**); **không** `changefreq` hay `priority`; EN only (D3 A, không `hreflang`). Thứ tự ổn định (trang chủ, Projects, Tools, CV, Portfolio, rồi dự án và công cụ theo thứ tự hiển thị). Có test: XML đọc lại được, mọi `loc` bắt đầu bằng `SITE_ORIGIN`, không có `?id=`, không trùng.
2. **`dist/404.html`:** dựng bằng hàm thuần mới `buildNotFoundPage(data, context)` (đặt cạnh các hàm của GD3-76), dùng `siteHeader` / `siteFooter` và Blueprint của trang con (hero giấy kẻ ô, đường dẫn tối giản), nội dung: tiêu đề "Page not found", một câu giải thích, và ba liên kết tới Trang chủ, Projects, Automation; chữ cố định **song ngữ EN / VI hiện cùng lúc** (một dòng EN và một dòng VI), vì không biết ngôn ngữ của người vào (đường dẫn sai); `<meta name="robots" content="noindex">`; **địa chỉ tài nguyên tuyệt đối** (`/assets/…`) để chạy ở mọi độ sâu đường dẫn; lấy `<link rel="stylesheet">` từ khung đã build (bỏ thẻ `<script type="module">` của khung: trang 404 không cần JavaScript). Mã trạng thái 404 do GitHub Pages trả. Nhãn mới là chuỗi cố định qua `copy` có hai ngôn ngữ (E-012, mục 5). **Trang 404 chạy được script này (mục 6 của mục tiêu): chỉ cho phép đúng một thẻ `<script>` nội tuyến cho việc chuyển hướng, không tải module.**
3. **Thẻ cho CV và Portfolio:** `scripts/site-files.mjs` (hoặc `prerender`) chèn vào `dist/cv/index.html` và `dist/portfolio/index.html` các thẻ `description`, `canonical` (tuyệt đối), `og:*`, `twitter:*` bằng **chính hàm `seoMeta` của GD3-77**; `og:image` = ảnh hồ sơ công khai `assets/profile/profile.jpg` (bước 5 sẽ thay bằng ảnh chia sẻ). Mô tả: một câu cố định từ Profile (tên, chức danh), **không** in số điện thoại, địa chỉ hay email trong thẻ.
4. **`noindex` cho khung `/project/` và `/tool/`:** thêm `<meta name="robots" content="noindex,follow">` vào `project/index.html` và `tool/index.html` (nguồn). **Cảnh báo:** `scripts/prerender.mjs` của GD3-77 sao chép khung này thành các trang chi tiết: phải **thay** thẻ `robots` bằng `index,follow` (hoặc bỏ hẳn) ở mọi trang dựng sẵn; có test khẳng định **không trang nào trong `dist/project/<slug>/` và `dist/tool/<slug>/` chứa `noindex`**, còn khung `dist/project/index.html`, `dist/tool/index.html` thì có.
5. **CI:** thêm bước `npm run site-files` sau `npm run prerender`, trước upload; lỗi thì job thất bại.
6. **Chạy thật (Codex một lượt, Claude làm lại):** `build` → `snapshot` → `prerender` → `site-files` → `vite preview`: (a) `robots.txt` và `sitemap.xml` đúng; `sitemap.xml` đọc bằng trình phân tích XML, số `url` = 5 + số dự án + số công cụ hiện; (b) mở `/404.html` bằng trình duyệt ở 390 và 1440 px: không cuộn ngang, liên kết chạy, chữ EN / VI cùng hiện, không lỗi console; chụp ảnh và mở xem; (c) `dist/cv/index.html`, `dist/portfolio/index.html` có `canonical` và `og:*`, mô tả không chứa số điện thoại / email / địa chỉ; (d) trang dựng sẵn không chứa `noindex`, khung rỗng có; (e) mọi trang `admin/*` và `cover-letter/` vẫn có `noindex,nofollow`.
7. **Test (không cần mạng):** như bước 1 – 4; hàm thuần `buildNotFoundPage` (escape, EN + VI, không `window`); `site-files` chạy trên thư mục giả.
8. `verify:admin`.

**Không làm:** logo, biểu tượng tab, ảnh chia sẻ riêng (bước 5); dựng sẵn CV / Portfolio; `hreflang` và sitemap tiếng Việt (D3 A); chuyển hướng `?id=` (đã ở GD3-77); đổi giao diện trang khác; migration; công cụ ngoài (Search Console là việc của người vận hành ở bước 6).

## 4. Tiêu chí nghiệm thu

- [ ] `dist/robots.txt` và `dist/sitemap.xml` đúng; `sitemap.xml` có đủ trang, địa chỉ tuyệt đối, không `?id=`, XML hợp lệ.
- [ ] `dist/404.html` cùng kiểu Blueprint, song ngữ, không cuộn ngang ở 390 / 1440 px, `noindex`; trên web thật một địa chỉ không tồn tại trả mã 404 kèm trang này (Claude kiểm sau deploy). Địa chỉ `/project/<slug-chưa-có>/` chuyển sang `/project/?id=<slug>` và hiện nội dung từ Supabase.
- [ ] CV và Portfolio có `description`, `canonical`, `og:*`, `twitter:*`, không lộ số điện thoại / email / địa chỉ trong thẻ.
- [ ] Trang chi tiết dựng sẵn **không** có `noindex`; khung `/project/`, `/tool/` có; Admin và Cover Letter giữ `noindex,nofollow`.
- [ ] CI có bước `site-files` sau `prerender`; `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước 1–8. Robots và sitemap (`ed0033f`), 404 (`4b225f6`), SEO tài liệu (`cbac4d2`), noindex khung (`1b02b20`), CI (`41893b9`), chạy thật (`d6e22cf`), test ngoại tuyến (`5e0cb10`), cổng kiểm cuối (`382da16`).
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/78-robots-sitemap-404` từ `677a622`. WIP cuối `382da16`, ngay trước commit báo cáo.
- File đã đổi. Pipeline gồm `scripts/{site-files,prerender}.mjs`, `package.json`, `.github/workflows/deploy.yml`. Dùng chung có `src/site/{shell,seoMeta}.ts`. Thêm mô hình `src/site/pages/notFoundPage.ts` và chỉ thị robots cho `{project,tool}/index.html`. Test gồm `scripts/site-files.test.mjs`, `src/site/seoMeta.test.ts` và `src/site/pages/pages.test.ts`.
- Một lượt `build → snapshot → prerender → site-files → vite preview`. DOMParser đọc đúng **28 URL** (5 trang chính, 19 dự án, 4 công cụ), đúng thứ tự hiển thị, tuyệt đối, không trùng, không `?id=`. Manifest của lượt này không có `publishedAt` ở cả ba release nên bỏ `lastmod`. Ba tệp mới lần lượt `robots.txt` 76 byte, `sitemap.xml` 2.724 byte, `404.html` 3.196 byte. Tổng `dist` 18.658.102 byte.
- Đã chụp và mở ảnh 404 ở 1.440 × 900 và 390 × 844 px. Kiểm trên trình duyệt thấy EN và VI cùng hiện, ba liên kết hoạt động bằng bàn phím, không lỗi console. Mô phỏng HTTP 404 của Pages và bản phát hành Supabase mới xác nhận Project và Tool chuyển tới `?id=`, giữ `lang=vi` rồi hiển thị nội dung mới. URL sai thông thường giữ nguyên và hiển thị trang 404.
- HTML thô của CV và Portfolio giữ khung rỗng, có canonical, Open Graph, Twitter Card và ảnh hồ sơ công khai. Không có email, điện thoại hoặc địa chỉ trong thẻ. Cả 26 trang dựng sẵn có thể lập chỉ mục. Hai khung cũ giữ `noindex,follow`, bốn trang Admin và Cover Letter giữ `noindex,nofollow`.
- **Chữ in mới đến từ đâu (E-012):** tiêu đề, lời giải thích, nhãn Trang chủ và nhãn truy cập 404 là chữ cố định EN/VI trong `copy`. Projects và Automation dùng nhãn điều hướng chung. `404` là mã trạng thái hiển thị ở đường dẫn. Thẻ CV và Portfolio dùng tên và chức danh từ Profile của từng release cùng mẫu mô tả cố định. Chữ trong hai tài liệu giữ nguyên.
- `verify:admin` đạt một lần, 95 file và 834 test. Bundle Admin 95,7/115,0 kB JS gzip, 27,8/28,0 kB CSS gzip. Bộ test ngoại tuyến liên quan đạt 39/39, gồm chạy `site-files` hai lần trên artifact giả với kết quả giống nhau.
- Chỗ làm khác đề bài và lý do: không có. Kiểm mã HTTP 404 và các tệp SEO trên GitHub Pages thật để sau deploy theo đề bài.
- Câu hỏi: không có.

**Checklist Website §9**

1. Đạt `verify:admin`.
2. Đạt EN/VI cùng lúc ở 1.440/900/650/390/360 px, gồm URL `?lang=vi`. Tab thấy skip link, Tab và Enter mở được ba liên kết.
3. Không cuộn ngang ở 360 px. 404 không có ảnh trong nội dung. Luồng chuyển đường dẫn chi tiết mới giữ `lang=vi`.
4. Overflow và số trang in ngoài phạm vi.
5. Preset theme tài liệu ngoài phạm vi. 404 dùng biến theme của bản Website.
6. Preview nhúng và Zoom Fit ngoài phạm vi; khung cũ vẫn giữ HTML rỗng.
7. Layout Portfolio và báo tràn ngoài phạm vi.
8. Canh hàng, chrome và rail Portfolio ngoài phạm vi.
9. Overlay Portfolio ngoài phạm vi.
10. Kiểu chữ và số trang tài liệu ngoài phạm vi.

**Checklist `docs/92` §2**

1. Đã đối chiếu Website §9 ở trên.
2. Đã đọc §1 và mở hai ảnh. So cạnh Projects, lưới Blueprint của 404 cùng 32 × 32 px, viền đáy cùng 2 px và cùng màu ở năm chiều rộng.
3. Kiểm trong Vite preview thật, gồm đường dẫn lỗi thường và hai đường dẫn chi tiết được mô phỏng.
4. Kiểm chữ cố định của 404 và footer của bản release thật. Test mô hình có ký tự cần escape. Không thêm ô nhập hay ca bố cục phụ thuộc dữ liệu dài.
5. `scrollWidth` bằng chiều rộng viewport cả năm cỡ, ba vùng bấm đều cao 79 px. Ảnh kiểm không đưa vào Git.
6. Đã liệt kê file dùng chung. Không sửa CSS, token, preset theme hay Vite config.
7. Không ghi nhận lỗi giao diện mới trong các phép kiểm.

## 6. Review của Claude

(chưa review)
**Review 2026-12-13 (commit `96896c1`): ĐẠT sạch.** Claude chạy thật: `verify:admin` 95 file / 834 test đạt (Admin JS 95,7 / 115,0 kB, CSS 27,8 / 28,0 kB); `build` → `snapshot` → `prerender` → `site-files`. `robots.txt` đúng (không liệt kê `/admin/`); `sitemap.xml` 28 url (5 + 19 + 4), không trùng, không `?id=`, đều tuyệt đối, chưa có `lastmod` (manifest chưa lưu ngày publish, không bịa). Máy chủ mô phỏng GitHub Pages: địa chỉ không có → HTTP 404 + trang 404 song ngữ, `noindex`, không cuộn ngang ở 390 / 1440 px, không lỗi console; `/project/<mới>/` và `/tool/<mới>/?lang=vi` chuyển sang `?id=` (giữ `lang`); CV và Portfolio có mô tả, canonical, og, không lộ số điện thoại / email trong thẻ; `noindex` đúng: Admin, Cover Letter, khung `/project/` `/tool/`, `404.html`; không có ở trang dựng sẵn và trang chủ.