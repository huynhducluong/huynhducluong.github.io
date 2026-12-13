# Bản tĩnh, SEO và thẻ chia sẻ (MASTER_PLAN #17, W-127, ADR-086, ADR-087) `[CHỐT]`

> Tài liệu thiết kế, soạn 2026-12-12. **Người vận hành chốt D1 – D5 phương án A ngày 2026-12-12 (ADR-087)**; các bước thực hiện ở mục 6 giao theo từng đề bài (bước 1 = GD3-72). Mục đích kép: (1) trang công khai tìm thấy được và chia sẻ đẹp; (2) khi dự án Supabase Free bị tạm dừng khi đóng băng, trang công khai **vẫn hiện đủ chữ và ảnh**.

## 1. Hiện trạng (đọc từ mã, 2026-12-12)

- Mỗi trang công khai (`index.html`, `projects/`, `project/`, `tools/`, `tool/`, `cv/`, `portfolio/`, `cover-letter/`) là **vỏ HTML rỗng** (`<div id="app">`) do JavaScript dựng lúc chạy; mọi chữ đến từ **Supabase** ở thời điểm xem (`website_releases`, `cv_releases`, bản release Portfolio) bằng khóa `anon` công khai.
- Trang chi tiết dùng **tham số** `?id=<slug>` (`/project/?id=…`, `/tool/?id=…`): không có địa chỉ riêng cho từng mục.
- Ảnh công khai nằm ở **Supabase Storage** (`portfolio-public`); khi dự án bị tạm dừng, ảnh hỏng cùng với dữ liệu.
- Không có `robots.txt`, `sitemap.xml`, `canonical`, thẻ Open Graph / Twitter, trang 404 riêng; biểu tượng tab là biểu tượng mặc định của công cụ dựng (W-130).
- Triển khai: `.github/workflows/deploy.yml` chạy `npm run verify:admin` rồi đẩy `dist` lên GitHub Pages; `vite.config.ts` có 11 điểm vào (gồm Admin và Cover Letter).
- Hệ quả: Google và mạng xã hội thấy trang trống; nếu Supabase tạm dừng hay lỗi, người xem thấy trạng thái "không tải được" (ADR-060).

## 2. Mục tiêu và không mục tiêu

**Làm:** địa chỉ riêng cho từng dự án và công cụ; chữ có sẵn trong HTML (SEO, thẻ chia sẻ); dữ liệu và ảnh đã duyệt **nằm trong bản deploy** để trang sống được khi Supabase không phản hồi; `robots.txt`, `sitemap.xml`, 404 riêng; logo và biểu tượng tab (W-130); thẻ chia sẻ có ảnh.

**Không làm (giai đoạn này):** bỏ Supabase (Admin vẫn dùng nó); dựng lại CV / Portfolio thành HTML tĩnh (là tài liệu A4 do trình dựng chạy ở trình duyệt, chỉ đóng gói dữ liệu); Cover Letter (riêng tư, không đưa vào bản tĩnh, `noindex`); thay đổi giao diện đã chốt.

## 3. Các điểm cần chốt

**D1. Dữ liệu tươi hay đóng băng.**
- **A (đề xuất): "bản chụp trước, làm tươi sau".** Bản deploy chứa HTML và JSON chụp từ bản đã publish. Trình duyệt hiện ngay bản chụp, rồi nếu Supabase phản hồi và có bản mới hơn thì làm tươi. Publish trong Admin vẫn có hiệu lực ngay với người xem; khi Supabase dừng, trang vẫn đủ. SEO dùng bản chụp (cập nhật mỗi lần deploy).
- B: tĩnh hoàn toàn + tự dựng lại sau mỗi Publish (hàm Edge giữ khóa GitHub, Admin gọi). Phức tạp, thêm bí mật phải bảo quản.
- C: tĩnh hoàn toàn + tự bấm "Run workflow" sau mỗi Publish. Đơn giản nhất nhưng dễ quên; Publish không còn là "xong ngay".

**D2. Địa chỉ trang chi tiết.** A (đề xuất): `/project/<slug>/` và `/tool/<slug>/` là thư mục thật có `index.html` (SEO và thẻ chia sẻ riêng cho từng mục), giữ `?id=` chuyển hướng về địa chỉ mới. B: giữ `?id=` (không có thẻ chia sẻ riêng).

**D3. Tiếng Việt trong bản tĩnh.** A (đề xuất cho đợt đầu): HTML tĩnh **chỉ tiếng Anh**; `?lang=vi` vẫn dựng ở trình duyệt từ bản chụp (đủ nội dung, không đủ SEO tiếng Việt). B: dựng thêm `/vi/…` tĩnh (gấp đôi số trang, cần `hreflang`).

**D4. CV và Portfolio.** A (đề xuất): đóng gói **dữ liệu** của bản release vào bản deploy (chúng chạy được khi Supabase dừng), không dựng HTML; trang có tiêu đề, mô tả và thẻ chia sẻ cố định. B: dựng trước HTML bằng trình duyệt không đầu lúc build (nặng, chậm CI).

**D5. Thẻ chia sẻ.** A (đề xuất): một **ảnh chia sẻ chung** 1200 × 630 (logo, tên, vai trò) dùng cho mọi trang, riêng trang dự án dùng ảnh đầu tiên của dự án nếu có. B: ảnh riêng cho từng trang sinh lúc build.

## 4. Kiến trúc đề xuất (theo D1 – D5 đề xuất)

```text
Lúc build (CI, mỗi lần push hoặc "Run workflow"):
  1. scripts/snapshot:  đọc bản release mới nhất (website, CV, Portfolio) bằng khóa anon
                        → dist/data/website.json, cv.json, portfolio.json
                        → tải mọi ảnh được bản release dùng → dist/assets/media/…
                        → viết lại đường dẫn ảnh trong JSON về dist/assets/media/…
  2. scripts/prerender: dùng chính hàm dựng trang đã có (siteHeader, renderProjectCard, …) chạy bằng Node
                        → /, /projects/, /tools/, /project/<slug>/, /tool/<slug>/ có chữ thật trong HTML
                        → <title>, description, canonical, Open Graph, Twitter, JSON-LD "Person"
  3. robots.txt, sitemap.xml, 404.html (cùng kiểu Blueprint); Admin và Cover Letter có noindex.
  4. Nếu Supabase không trả lời lúc build: BUILD THẤT BẠI (không deploy trang rỗng); bản đang chạy giữ nguyên.

Lúc xem (trình duyệt):
  loadPublicData(): đọc /data/*.json (cùng nguồn gốc, nhanh) → hiện ngay
                    → hỏi Supabase; nếu thành công và bản mới hơn thì dựng lại; nếu lỗi thì giữ bản chụp.
```

Điểm tựa: `loadPublicData` (ADR-060) đã tách ba trạng thái tải; thêm "bản chụp" thành nguồn thứ nhất không đổi giao diện.

## 5. Rủi ro và cách giảm

- **Hàm dựng trang dùng `window` / `document`** (ví dụ `siteHeader` đọc `window.location.href` để dựng link ngôn ngữ): phải tách phần phụ thuộc trình duyệt ra tham số trước khi chạy bằng Node. Làm ở bước đầu, có test.
- **Hai nguồn sự thật** (bản chụp và Supabase) gây nháy: chỉ dựng lại khi `version` / `published_at` khác bản chụp.
- **Ảnh mồ côi và dung lượng** (hiện khoảng 46 MB): bản deploy ngày càng lớn nếu ảnh cũ không bị dọn; chỉ chép ảnh bản release **đang dùng**.
- **Chi phí CI**: thêm tải ảnh mỗi lần deploy (vài chục MB egress, không đáng kể so với hạn mức Free 5 GB).
- **Quyền riêng tư**: chỉ chụp bản release công khai (đúng thứ trang công khai đang hiện); không bao giờ chụp Cover Letter, Credential riêng, bản nháp.
- **Supabase tạm dừng đúng lúc deploy**: build thất bại có chủ ý; khi quay lại bấm Resume rồi chạy lại workflow (ghi trong sổ tay vận hành).

## 6. Các bước thực hiện đề xuất (mỗi bước một đề bài)

1. **Bản chụp dữ liệu và ảnh** (Vừa): `scripts/snapshot`, `dist/data/*.json`, chép ảnh, viết lại đường dẫn, bước CI; trang vẫn dựng ở trình duyệt. **Đã giúp trang sống khi Supabase dừng.**
2. **Tải bản chụp trước, làm tươi sau** (Vừa; [GD3-73](tasks/GD3-73-doc-ban-chup-truoc-lam-tuoi-sau.md)): trang Website đọc bản chụp rồi làm tươi; **CV và Portfolio** (bộ dàn trang nặng) hỏi Supabase trước và chỉ dùng bản chụp khi không trả lời (tinh chỉnh D4).
3. **Dựng trước HTML**, chia hai đề bài: **3a [GD3-76](tasks/GD3-76-mo-hinh-trang-thuan.md)** (Vừa): tách phần tạo HTML của năm trang Website thành hàm thuần chạy được trong Node, không đổi hiển thị (có bản so sánh HTML trước / sau); **3b [GD3-77](tasks/GD3-77-dung-truoc-html-seo.md)** (Lớn): `scripts/prerender`, thẻ SEO, địa chỉ `/project/<slug>/` và `/tool/<slug>/`, tiếp quản không nháy, chuyển hướng `?id=`. **Cách dựng đã chọn: hàm thuần chạy trong Node bằng `vite ssrLoadModule` (như `scripts/snapshot`), không dùng trình duyệt không đầu**: ít thành phần di động hơn khi dừng dự án lâu (không cần tải trình duyệt trong CI), kết quả xác định, thẻ meta tính cùng chỗ với trang.
4. **robots, sitemap, 404, noindex** (Nhỏ đến Vừa; [GD3-78](tasks/GD3-78-robots-sitemap-404.md), chỉ giao sau GD3-77): `robots.txt` (không liệt kê `/admin/`, dựa vào `noindex` đã có), `sitemap.xml` từ `prerendered.json`, `404.html` song ngữ cùng kiểu Blueprint, thẻ SEO cho CV và Portfolio, `noindex` cho khung rỗng `/project/` và `/tool/` (không để trang dựng sẵn thừa hưởng).
5. **Logo, biểu tượng tab và ảnh chia sẻ** (Nhỏ đến Vừa; **đã chốt [ADR-088](../decisions/ADR-REGISTER.md)**: logo V1, đầu trang ②, biểu tượng tab sinh theo theme lúc build và đổi theo theme lúc xem, Admin cố định): W-130. Đề bài: [GD3-79](tasks/GD3-79-logo-bieu-tuong-anh-chia-se.md) (chỉ giao sau GD3-77 và GD3-78); tài sản gốc và quy tắc ở [docs/brand/](brand/README.md); ảnh PNG sinh bằng `@resvg/resvg-js` và phông mở đi kèm, có bản dự phòng đã commit.
6. **Kiểm toàn bộ và sổ tay** (Nhỏ): tắt mạng tới Supabase giả lập, đo Lighthouse, kiểm thẻ chia sẻ bằng công cụ gỡ lỗi của Facebook / LinkedIn (cần người vận hành).

Mỗi bước độc lập gộp được; sau bước 1 và 2 đã đạt mục tiêu giữ trang khi Supabase dừng; bước 3 – 5 là SEO và chia sẻ.

## 7. Liên kết

[admin-operations: Gói Free khi đóng băng](admin-operations.md), ADR-060, ADR-086, MASTER_PLAN #16, #17, #27, W-127, W-130.
