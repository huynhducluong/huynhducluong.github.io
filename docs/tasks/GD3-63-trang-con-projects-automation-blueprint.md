# GD3-63 — Trang con Projects và Automation theo Blueprint (hero giấy kẻ ô)

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/63-trang-con-blueprint` từ `main` **sau khi GD3-62 đã gộp** · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~2 file CSS, có thể 1 file TS) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-57, W-58 (sổ #55, #56), [ADR-079](../../decisions/ADR-REGISTER.md). Bốn trang con (`/projects/`, `/project/?id=`, `/tools/`, `/tool/?id=`) còn hero nền tối và thẻ bo tròn có bóng. Đưa về **cùng ngôn ngữ bản vẽ** với trang chủ (ADR-078): hero **giấy kẻ ô** sáng, thẻ và ảnh vuông góc khung 2 px, không bóng mềm.

**Demo đã chốt: kiểu D** (ngoài repo): `D:\wt\demo-subpages\` — `projects-D-1440.png`, `project-D-1440.png`, `tools-D-1440.png`, `tool-D-1440.png` và các bản `-390.png`; so với `now-*.png`. Demo là CSS chèn thử; bản dưới đây là điểm xuất phát, chỉnh cho đúng token.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (đoạn ADR-078), §2.2 (ưu tiên điện thoại), §3, §4 (EN / VI), §5, [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 6, 7. Mã: `src/styles/content.css` (`.page-hero`, `.detail-hero`, `.detail-hero__grid`, `.detail-hero__image`, `.listing-grid`, `.listing-card`, `.detail-body`), `src/site/renderers.ts` (`renderProjectCard`, `renderToolCard`), `src/pages/{projects,project,tools,tool}.ts`. Breakpoint: dùng lại 900 / 650 (demo dùng 760 chỉ để thử; **đổi thành 650**).

## 3. Phạm vi và bước

1. **Hero (`.page-hero`, `.detail-hero`):** nền `#f4f9fb` hoặc token sáng sẵn có, **lưới kẻ ô** bằng hai `linear-gradient` 1 px (màu chính ~10 % trên trắng), ô 32 px, viền dưới 2 px `--color-primary`; chữ tối (`--color-dark`), mô tả màu chữ phụ đạt ≥ 4,5 : 1; `.section-kicker` chữ mono màu chính. Dùng token, không giá trị cứng nếu đã có (AGENTS §5.1); màu lưới thêm một biến cục bộ trong `content.css`, không thêm token toàn cục.
2. **Trang danh sách:** `.page-hero .container` thành lưới hai cột: kicker + tiêu đề cột trái, đoạn mô tả cột phải, **đường kẻ dọc 2 px** bên trái đoạn mô tả, canh đáy với tiêu đề. Điện thoại: một cột, mô tả bên dưới, không còn đường kẻ dọc.
3. **Trang chi tiết:** `.detail-hero__image` viền 2 px màu chính, **không bo**, bóng cứng lệch 12 px (`box-shadow: 12px 12px 0` màu chính ~14 %; được phép vì là nét vẽ, không phải bóng mềm); vai trò (`.detail-hero__role`) chữ mono màu chính; chip giữ dạng viên nền trắng. Khối nội dung (`.detail-body > section`): đường kẻ 2 px màu chính phía trên.
4. **Thẻ (`.listing-card`, cả dự án lẫn công cụ):** khung 2 px màu chính, **không bo, không bóng**, nền trắng; ảnh vuông góc; nhãn trên thẻ chữ mono cách chữ ~0,08 em. Chip giữ dạng viên. Bỏ vạch màu bo tròn ở đầu thẻ công cụ.
5. **Không đổi chữ:** nhãn "SHEET" không thêm vào trang con; không thêm chuỗi mới. Dữ liệu thử ("Test tool", ảnh "coming soon", "Delivery impact: None") là **dữ liệu của người vận hành**, không sửa, không ẩn.
6. **Đo:** ảnh bốn trang ở 390 và 1440 (mở xem), cả EN và `?lang=vi`; ba màn hình máy tính (1440×731, 1920×≈940, 2560×≈1300) và các cỡ điện thoại (320, 360, 375, 390, 412, 430): không cuộn ngang, đoạn văn ≥ 14 px, không chữ tràn khung; thẻ cùng hàng cao bằng nhau; trang chi tiết **không có ảnh** (dự án chỉ có placeholder) vẫn cân. Preview Website trong Admin (1440, 1280, 768, 390) đúng như trang công khai.
7. `verify:admin`; checklist `ui-guidelines` §9 từng mục và `docs/92` §2.

**Không làm:** đổi header, chân trang, trang chủ (GD3-62), nội dung trang; thêm ô nhập; đổi bố cục khối nội dung chi tiết ngoài đường kẻ; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Bốn trang khớp demo D ở 1440 và 390 px; không còn hero nền tối hay thẻ bo tròn có bóng mềm.
- [ ] Không cuộn ngang ở mọi cỡ điện thoại; chữ phụ đạt ≥ 4,5 : 1; EN và VI.
- [ ] Trang chi tiết thiếu ảnh vẫn cân; thẻ cùng hàng cao bằng nhau.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
  1. Hero giấy kẻ ô, `ce86e4f`.
  2. Chia cột hero danh sách, `de18a58`.
  3. Khung ảnh và đường kẻ trang chi tiết, `3c5ac6c`.
  4. Khung thẻ Projects và Automation, `0c3f48c`.
  5. Đối chiếu nội dung với `main`, `2f7336c`.
  6. Đo Chromium và đối chiếu demo D, `4c80af6`.
  7. Test tương phản và cổng kiểm, `c9726c4`.
- Người code · trước / sau — Codex, môi trường không cung cấp số token trước / sau.
- Nhánh và commit code cuối — `gd3/63-trang-con-blueprint` · `c9726c4`.
- File đã đổi:
  - `src/styles/content.css` dùng chung cho bốn tuyến công khai và các tuyến tương ứng trong iframe Admin.
  - `src/themes/themeContrast.test.ts` cập nhật test dùng chung, kiểm tương phản trên nền lưới sáng và giữ phép kiểm chữ Liên hệ trên nền tối.
- `verify:admin` đạt typecheck, 80 file / 671 test, build và ngân sách. Admin JS 95,2 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. CSS bốn trang con 1,84 kB gzip.
- Công cụ đo (mốc → sau):
  - Mốc `8dcd91f` dùng hero tối, thẻ viền 1 px, bo 20 px và bóng mềm. Sau thay đổi, hero sáng có lưới 32 px và viền dưới 2 px. Thẻ dùng viền 2 px, bo 0 px và bóng `none`. Ảnh hero chi tiết có bóng cứng lệch 12 × 12 px, blur 0 px.
  - Chromium với dữ liệu mẫu cục bộ đạt **120 tổ hợp**. Bốn tuyến và ca dự án thiếu ảnh được đo bằng EN / VI tại 320, 360, 375, 390, 412, 430, 650, 651, 900, 1440, 1920 và 2560 px. Cuộn ngang toàn trang 0 px, 0 chữ vượt khung, văn bản đoạn từ 16 px. Đo ở giao điểm lưới, mô tả đạt **5,84:1**, kicker đạt **6,16:1** với preset mẫu.
  - Ở 1440 px, hai thẻ dự án đều cao 747 px (EN) và 720 px (VI). Hai thẻ công cụ đều cao 430 px (EN) và 404 px (VI). Độ lệch cùng hàng lớn nhất trên ma trận là 0 px. Đáy mô tả và tiêu đề lệch tối đa 1 px ở bố cục hai cột.
  - Đã mở ảnh toàn trang của bốn tuyến ở 390 và 1440 px cho EN / VI, đối chiếu với demo D cùng cỡ. Mở thêm ảnh dự án thiếu ảnh. Placeholder có khung 358 × 240 px ở 390 và 494 × 352 px ở 1440, chữ căn giữa và giữ bản dịch sẵn có. Ảnh đo dùng dữ liệu giả, lưu ngoài Git.
  - Đối chiếu iframe Admin với tuyến công khai bằng cùng dữ liệu mẫu trong bộ nhớ. Nội dung, viền, kích thước thẻ, ảnh và đường kẻ khớp ở 1440 / 1280 / 768 / 390 cho cả EN / VI, tổng 40 tổ hợp gồm ca thiếu ảnh. Đã bấm Zoom in rồi Fit.
- **Chữ in mới đến từ đâu (E-012)** — không có chữ mới. So Git xác nhận các renderer và nguồn dữ liệu được giữ nguyên. Trình duyệt với dữ liệu mẫu vẫn hiển thị `Test tool`, ảnh minh họa sắp có và `Delivery impact · None` tại các vị trí tương ứng.
- **Checklist giao diện từng mục:**
  - Website §9.1 **Đạt** — `verify:admin` đạt.
  - §9.2 **Đạt** — dùng Tab kiểm focus ở bốn tuyến tại 1440 / 900 / 390 cho EN / VI, gồm Skip, CTA trong thẻ và nút video của dự án.
  - §9.3 **Đạt** — 360 px cuộn ngang toàn trang 0 px, ảnh có alt, link nội bộ của nội dung giữ `?lang=vi`.
  - §9.4 **Không áp dụng** — Print preview và số trang tài liệu.
  - §9.5 **Không áp dụng** — preset tài liệu in. Tương phản Website đã được đo và kiểm thêm bằng test preset.
  - §9.6 **Đạt** — iframe khớp trang công khai ở bốn cỡ và đã thử nút Fit.
  - §9.7 **Không áp dụng** — kiểm layout Portfolio.
  - §9.8 **Không áp dụng** — kicker và tiêu đề Portfolio.
  - §9.9 **Không áp dụng** — overlay ảnh Portfolio.
  - §9.10 **Không áp dụng** — kiểu chữ và khổ giấy tài liệu in.
  - `docs/92` §2.1 **Đạt** — đủ mười mục Website ở trên.
  - §2.2 **Đạt** — áp UI-14 cho chữ dài, UI-16 cho đối chiếu mẫu và UI-19 khi mở ảnh. So với Homepage Blueprint dùng khung 2 px, chữ mono và chip viên, hero trang con dùng ô 32 px, bằng nửa ô lưới Homepage.
  - §2.3 **Đạt** — đo trong trang và iframe thực, chuyển hai ngôn ngữ và bốn kích cỡ preview.
  - §2.4 **Đạt** — thử tiêu đề hero và tên mục mẫu dài 120 ký tự ở 320 px trong EN / VI.
  - §2.5 **Đạt** — ghi số đo độ lệch cùng hàng, tương phản, chữ, khung và trạng thái tràn.
  - §2.6 **Đạt** — liệt kê CSS và test dùng chung ở trên.
  - §2.7 **Đạt trong phạm vi đề bài** — không phát hiện lỗi mới ở hero, thẻ và nội dung đo. Header ở 390 px vẫn có vùng cuộn riêng như trên demo, nằm ngoài phạm vi sửa.
- Chỗ làm khác đề bài và lý do — không có. Mốc 650 px áp cho hero và thẻ trong đề bài. Bố cục header, footer và nội dung chi tiết tiếp tục dùng quy tắc hiện có.
- Câu hỏi — không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12: ĐẠT sạch** (commit `7d188da`). Ảnh bốn trang ở 1440 và 390, EN và VI, khớp demo D (ADR-079); thẻ vuông khung 2 px, hero giấy kẻ ô, ảnh chi tiết có bóng cứng. Không có chữ in mới (E-012); dữ liệu thử của người vận hành giữ nguyên. Số đo 120 tổ hợp và tương phản 5,84:1 lấy từ báo cáo mục 5.