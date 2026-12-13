# GD3-79 — Bản tĩnh, bước 5: logo, biểu tượng tab theo theme, ảnh chia sẻ, logo ở đầu trang

> **Trạng thái:** GIAO CODE (**chỉ giao khi GD3-77 và GD3-78 đã gộp**) · **Nhánh:** `gd3/79-logo-bieu-tuong-anh-chia-se` từ `main` · **Ngày giao:** (khi GD3-78 gộp) · **Cỡ:** Lớn (~14 file: hàm logo, đầu trang, kịch bản dựng tài sản nhận diện, CI, phụ thuộc dev mới, phông đi kèm, test; **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện công khai (logo ở đầu trang, biểu tượng tab, thẻ chia sẻ), thêm phụ thuộc dev và sửa CI → **cần người vận hành duyệt**. Claude chạy thật quy trình và mở các ảnh sinh ra trước khi xin duyệt; sau deploy kiểm bằng công cụ xem thẻ chia sẻ (Claude kiểm thẻ HTML; việc dán link vào Facebook / LinkedIn là của người vận hành ở bước 6).

## 1. Mục tiêu

[docs/brand/README.md](../brand/README.md), [ADR-088](../../decisions/ADR-REGISTER.md) (logo V1, bo góc 8 %, đầu trang ②, biểu tượng tab theo theme, Admin cố định), [ADR-087](../../decisions/ADR-REGISTER.md) (D5 A), W-130, MASTER_PLAN #17. Hiện biểu tượng tab là biểu tượng mặc định của công cụ dựng, đầu trang chỉ có chữ "HDL", thẻ chia sẻ dùng ảnh hồ sơ (GD3-77, GD3-78). Làm:

1. **Logo thành một hàm thuần** `logoSvg(options)` (màu nền, kích thước, tùy chọn có / không `rx`) dựng từ **đúng nét vẽ trong `docs/brand/logo-hdl.svg`** (chữ đã là nét vẽ; không phụ thuộc phông); dùng cho đầu trang, biểu tượng tab và ảnh chia sẻ, **một nguồn**.
2. **Đầu trang (kiểu ②):** logo **thay chữ "HDL"** ở góc trái trang chủ, các trang con và `404.html`, cao 36 px, vùng bấm ≥ 44 px, vẫn là liên kết về trang chủ (giữ `aria-label` hiện có), màu nền theo `var(--color-primary)` để đổi theo theme ngay khi áp theme.
3. **Biểu tượng tab của trang công khai theo theme:** lúc build sinh `dist/favicon.svg` (màu chính của theme đã publish trong bản chụp), `dist/favicon-32.png` (dự phòng cho trình duyệt không đọc SVG) và `dist/apple-touch-icon.png` (180 × 180); thay thẻ `<link rel="icon">` trong **mọi trang công khai đã build** (gồm trang dựng sẵn, `404.html`, CV, Portfolio); lúc xem, khi theme được áp (`applyWebsiteTheme`), một hàm nhỏ cập nhật `href` của biểu tượng bằng SVG nhúng (`data:image/svg+xml`) theo màu hiện hành; **không chạy trong xem trước / nhúng trong Admin**.
4. **Biểu tượng của Admin cố định:** cùng hình, nền `--color-dark` (`#102d3b`); thêm tệp riêng (ví dụ `public/favicon-admin.svg`) và đổi thẻ `<link rel="icon">` ở nguồn các trang `admin/**` (không phụ thuộc bước build).
5. **Ảnh chia sẻ 1200 × 630** `dist/assets/share/og-default.png`, dựng lúc build theo bố cục `docs/brand/share-default-layout.svg` (nền giấy kẻ ô, khung 4 px có hai góc thước, logo bên trái; tên, chức danh, địa chỉ site bên phải), **màu theo theme**; **chữ lấy từ dữ liệu đã có**, không chuỗi cố định mới: tên = `profile.name.en` (in hoa), chức danh = `profile.professionalTitle.en` (in hoa), địa chỉ = host của `SITE_ORIGIN`; tên dài thì co chữ cho vừa 620 px (không tràn khung). Dùng làm `og:image` / `twitter:image` mặc định thay ảnh hồ sơ của GD3-77 / GD3-78 cho trang chủ, danh sách, CV, Portfolio, 404; trang dự án / công cụ vẫn dùng ảnh đầu tiên của mình nếu có.
6. **Kịch bản `scripts/brand-assets.mjs`** (`npm run brand-assets`, **không** gắn vào `build` hay `verify:admin`; CI chạy sau `site-files`, trước upload): đọc `dist/data/website.json` (theme, Profile), dựng các tệp ở mục 3 và 5, viết lại thẻ biểu tượng và `og:image` trong HTML đã build. PNG sinh bằng **một phụ thuộc dev mới** `@resvg/resvg-js` (không cần trình duyệt, có bản dựng sẵn cho Linux x64) cùng **hai phông mở đi kèm repo** (một phông ép hẹp đậm cho tên, một phông mono cho chức danh; ví dụ Roboto Condensed Bold và một phông mono giấy phép OFL / Apache; kèm tệp giấy phép trong cùng thư mục, tổng ≤ 400 kB). **Nếu sinh PNG lỗi:** cảnh báo rõ ràng và **giữ bản dự phòng đã commit** (`public/assets/share/og-default.png`, `public/favicon.svg`, `public/favicon-32.png`, `public/apple-touch-icon.png` dựng sẵn bằng theme mặc định `#087ea4`); không làm hỏng deploy vì lỗi này.
7. **Tài sản mặc định đã commit** (cho `npm run dev`, cho phương án dự phòng, cho Admin): thay `public/favicon.svg` (hiện là biểu tượng mặc định) bằng logo V1 màu `#087ea4`; thêm `public/favicon-admin.svg`, `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/assets/share/og-default.png`; **tự dựng các PNG này bằng chính `brand-assets` rồi commit**, và mở xem từng ảnh.
8. **Tương phản:** test khẳng định **chữ trắng trên màu chính đạt ≥ 4,5 : 1** với mọi preset theme và với màu tùy chọn được phép (`resolveDocumentTheme` / `buildDocumentThemeTokens`); preset nào không đạt thì **báo trong mục 5** (không tự đổi màu).
9. **Test (không cần mạng):** `logoSvg` (kích thước, `rx`, màu, không có `<text>`); chọn màu từ theme; viết lại `<link rel="icon">` và `og:image`; dựng SVG chia sẻ (escape tên và chức danh, co chữ khi dài, hai chữ Việt có dấu); hàm cập nhật biểu tượng lúc xem (không chạy ở xem trước); `docs/brand` khớp hàm (so nét vẽ chữ giữa SVG gốc và hàm).
10. **Chạy thật (Codex một lượt, Claude làm lại):** `build` → `snapshot` → `prerender` → `site-files` → `brand-assets` → `vite preview`: mở `og-default.png`, `favicon-32.png`, `apple-touch-icon.png` và `favicon.svg` bằng trình duyệt (và ảnh phóng 16 px); chụp đầu trang ở 390 và 1440 px (logo 36 px, không lệch, vùng bấm đủ) cho trang chủ, Projects, một dự án, `404.html`; đổi theme trong bản chụp sang một preset khác (sửa `dist/data/website.json` cục bộ) rồi chạy lại `brand-assets`: màu favicon, logo và ảnh chia sẻ **đổi theo**; xem trước trong Admin vẫn dùng đầu trang mới và **không** đổi biểu tượng tab; `grep` không còn biểu tượng mặc định cũ trong `dist`.
11. `verify:admin`.

**Không làm:** đổi preset theme hoặc màu, thêm chữ cố định mới, ảnh chia sẻ riêng cho từng trang, đổi giao diện Admin ngoài biểu tượng tab, bản dựng sẵn tiếng Việt, migration; cập nhật `docs/` (Claude làm).

## 2. Căn cứ

`docs/brand/README.md` (nguồn nét vẽ và quy tắc), `docs/ui-guidelines.md` §2.1, §5 (logo là liên kết, vùng bấm, focus), [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 6; `docs/static-build.md` bước 5. Mã: `src/site/shell.ts` (`siteHeader`, `applyWebsiteTheme`), `src/site/pages/homePage.ts` (đầu trang trang chủ), `scripts/prerender.mjs`, `scripts/site-files.mjs` (GD3-77, GD3-78), `src/themes/documentThemes.ts`, `.github/workflows/deploy.yml`, các khung HTML nguồn (`index.html`, `cv/`, `portfolio/`, `admin/**`).

## 3. Phạm vi và bước

Xem mục 1: mười một bước đánh số 1 – 11 và phần "Không làm".

## 4. Tiêu chí nghiệm thu

- [ ] Đầu trang có logo V1 (36 px, bo góc 8 %) thay chữ "HDL" ở trang chủ, trang con và 404; vùng bấm ≥ 44 px; đổi màu theo theme.
- [ ] `dist` có `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `assets/share/og-default.png` đúng kích thước; trang công khai trỏ tới chúng; màu **đổi theo theme**; Admin dùng biểu tượng cố định màu `#102d3b`.
- [ ] `og:image` mặc định là ảnh chia sẻ mới; trang dự án / công cụ giữ ảnh đầu của mình.
- [ ] Chữ trắng trên màu chính đạt ≥ 4,5 : 1 ở mọi preset (hoặc báo cáo preset không đạt).
- [ ] Lỗi sinh PNG không làm hỏng deploy (giữ bản dự phòng); CI có bước `brand-assets`; `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–11.
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- Phụ thuộc mới (tên, phiên bản, giấy phép, lý do) và phông đã chọn (giấy phép, dung lượng):
- Tương phản chữ trắng trên màu chính, từng preset:
- Số liệu chạy thật (kích thước các ảnh, thời gian `brand-assets`):
- **Chữ in mới đến từ đâu (E-012):** (dự kiến: không có chữ cố định mới; tên, chức danh, địa chỉ lấy từ Profile và cấu hình)
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
