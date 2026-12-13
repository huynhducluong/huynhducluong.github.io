# GD3-79 — Bản tĩnh, bước 5: logo, biểu tượng tab theo theme, ảnh chia sẻ, logo ở đầu trang

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/79-logo-bieu-tuong-anh-chia-se` từ `main` · **Ngày giao:** (khi GD3-78 gộp) · **Cỡ:** Lớn (~14 file: hàm logo, đầu trang, kịch bản dựng tài sản nhận diện, CI, phụ thuộc dev mới, phông đi kèm, test; **không migration**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước 1–11, mỗi bước một commit WIP.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/79-logo-bieu-tuong-anh-chia-se` từ `d678dd6`. WIP cuối `393859f`, ngay trước commit báo cáo.
- File đã đổi. Dùng chung gồm `src/site/{logo,favicon,shell}.ts`, `src/site/pages/homePage.ts` và `src/styles/site-shell.css`. Pipeline gồm `scripts/brand-assets.mjs`, `scripts/lib/brand-assets.mjs`, `scripts/brand-fonts/`, `package.json`, `package-lock.json` và `.github/workflows/deploy.yml`. Ba HTML trong `admin/` đổi favicon. Tài sản mặc định ở `public/{favicon.svg,favicon-admin.svg,favicon-32.png,apple-touch-icon.png}` và `public/assets/share/og-default.png`. Test ở `src/site/logo.test.ts`, `src/site/pages/pages.test.ts`, `scripts/brand-assets.test.mjs` và `scripts/lib/brand-assets.test.mjs`.
- Phụ thuộc dev `@resvg/resvg-js@2.6.2` (MPL-2.0) raster hóa SVG không cần trình duyệt. Lockfile có binary Linux x64 GNU. [resvg-js](https://github.com/thx/resvg-js). Barlow Condensed Bold 109.912 byte và IBM Plex Mono Bold 137.784 byte. Hai phông SIL OFL 1.1 kèm giấy phép, tổng 256.529 byte. [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed), [IBM Plex Mono](https://github.com/google/fonts/tree/main/ofl/ibmplexmono).
- Tương phản logo trắng trên primary đã resolve. Personal Blue 5,314:1, Professional Navy 11,669:1, Engineering Green 6,382:1, Architectural Burgundy 9,743:1, Neutral Graphite 11,505:1. Màu mặc định `#087ea4` đạt 4,635:1. Test 4.096 mẫu custom đều đạt 4,5:1. Giữ nguyên bảng màu.
- Chạy chuỗi build thật một lượt. `brand-assets` mất 0,55 giây, cập nhật 31 HTML công khai. `favicon.svg` 64 × 64 và 507 byte, `favicon-32.png` 32 × 32 và 493 byte, `apple-touch-icon.png` 180 × 180 và 2.323 byte, `og-default.png` 1.200 × 630 và 50.201 byte. Đã mở ảnh và kiểm mẫu favicon ở 16 px. So thẻ chia sẻ của các trang, ảnh riêng của Project/Tool được giữ. Grep không thấy dấu vết favicon Vite cũ trong HTML/SVG của artifact.
- Đổi theme cục bộ từ Personal Blue `#0772a4` sang Engineering Green `#176b5b` trên bản sao artifact. Chạy lại `brand-assets` mất 1,01 giây, logo, SVG và pixel các PNG đổi đúng màu. Ảnh chia sẻ mới 51.494 byte. Thử làm tươi Website với release giả lập, logo và favicon dạng data URL cùng đổi màu. Artifact gốc đã đưa lại vào `dist`.
- Đã chụp và mở 8 ảnh đầu trang ở 390 và 1.440 px cho Home, Projects, một Project và 404. Logo 36 × 36 px, vùng bấm 44 × 44 px, lệch tâm 0 px ở cả bốn màn. Ở giao diện Admin thật chạy với Supabase giả lập cục bộ, iframe dùng logo mới cả EN/VI, Zoom Fit hoạt động và biểu tượng tab của iframe lẫn cửa sổ Admin giữ nguyên. Không dùng phiên production cho phép thử này.
- **Chữ in mới đến từ đâu (E-012).** HDL là nét vẽ V1 đã chốt thay chữ hiện có. Tên và chức danh trên ảnh lấy từ `profile.name.en` và `profile.professionalTitle.en`, chuyển hoa và co chữ theo bề rộng 620 px. Địa chỉ là host của `SITE_ORIGIN`.
- `verify:admin` đạt sau một lần chạy, 98 file và 850 test. Admin 95,7/115,0 kB JS gzip và 27,8/28,0 kB CSS gzip. 36 test liên quan gồm diễn tập lỗi PNG và khôi phục bộ mặc định giống từng byte.
- Chỗ làm khác đề bài và lý do: không có. Kiểm preview trên Admin dùng fixture để cô lập mọi ghi và phiên đăng nhập thật. Kiểm thẻ qua dịch vụ chia sẻ thực hiện sau deploy theo đề bài.
- Câu hỏi: không có.

**Checklist Website §9**

1. Đạt `verify:admin`.
2. Kiểm ở 1.440/900/650/390/360 px. Hành trình bàn phím VI có focus rõ, link logo về Trang chủ giữ ngôn ngữ.
3. Không tràn ngang ở 360 px. SVG là hình trang trí trong liên kết có `aria-label` hiện có.
4. Overflow và số trang tài liệu in ngoài phạm vi.
5. Preset cho tài liệu in ngoài phạm vi. Hai preset Website đã kiểm ở bản dựng.
6. Preview Website trong Admin chuyển EN/VI và Zoom Fit đạt với Supabase giả lập.
7. Layout Portfolio và báo tràn ngoài phạm vi.
8. Canh hàng và rail Portfolio ngoài phạm vi.
9. Overlay Portfolio ngoài phạm vi.
10. Kiểu chữ và số trang tài liệu ngoài phạm vi.

**Checklist Admin §14**

1. Đạt cổng kiểm.
2. Ba HTML của Admin cùng trỏ favicon nền tối; preview Website vẫn dùng logo theo theme của chính iframe.
3. Mật độ header ngoài phạm vi. 4. Bố cục Admin không đổi; các độ rộng Website đã đo ở trên.
5. Không thêm điều khiển Admin. 6. Không đổi dropdown. 7. Không đổi dialog.
8. Không đổi tạo file từ Admin; kiểm Zoom Fit của iframe hiện có.
9. Dữ liệu dài chỉ ảnh hưởng ảnh chia sẻ và đã thử co chữ, escape và raster chữ Việt.
10. Không đổi grid form hay card. 11. Không đổi điều hướng/focus Admin. 12. Không đổi hàng form/toggle.
13. Không đổi upload. 14. Không đổi bộ đếm. 15. Không đổi điều khiển lựa chọn. 16. Không đổi disclosure.

**Checklist `docs/92` §2**

1. Đã đối chiếu hai checklist trên.
2. Áp UI-16/UI-19, đã mở ảnh và so cạnh bốn đầu trang ở hai kích thước yêu cầu.
3. Kiểm trên artifact thật với Personal Blue và Engineering Green, thêm trạng thái Admin Preview EN/VI.
4. Đã thử Profile tên dài, chứa dấu Việt và ký tự cần escape trong test ảnh chia sẻ.
5. Logo và vùng bấm thẳng tâm, chiều cao header trong là 44 px ở 1.440 và 92 px ở 390 trên cả bốn trang. Ảnh chụp tạm không đưa vào Git.
6. File dùng chung ghi ở trên, không sửa token hay Vite config.
7. Không ghi nhận lỗi giao diện mới trong các phép kiểm.

## 6. Review của Claude

(chưa review)
**Review 2026-12-13 (commit `83cd1f5`): ĐẠT sạch.** Claude chạy thật: `verify:admin` 98 file / 850 test đạt (Admin JS 95,7 / 115,0 kB, CSS 27,8 / 28,0 kB); `build` → `snapshot` → `prerender` → `site-files` → `brand-assets`: `og-default.png` 1200×630, `favicon-32.png`, `apple-touch-icon.png` 180×180, `favicon.svg` (mở xem ảnh); mọi trang công khai có ba thẻ biểu tượng và `og:image` mới (trang dự án giữ ảnh đầu của nó); logo ở đầu trang 36 px trong vùng bấm 44×44, `rx=5`, theo theme (trang chủ, Projects, chi tiết, 404 ở 390 / 1440 px); đổi theme sang Burgundy: favicon `#7c2432`, Admin cố định `#102d3b`; thiếu `@resvg` → cảnh báo, dùng bản dự phòng đã commit, thoát mã 0. Phụ thuộc dev mới `@resvg/resvg-js` 2.6.2 (MPL-2.0, chỉ chạy lúc build); phông Barlow Condensed và IBM Plex Mono (OFL, có tệp giấy phép). Xem trước trong Admin chưa đo bằng đăng nhập thật. `npm audit`: 1 cảnh báo mức cao ở `vite` 8.3.x (máy chủ phát triển, không phải thư viện mới), đã ghi vào #24.