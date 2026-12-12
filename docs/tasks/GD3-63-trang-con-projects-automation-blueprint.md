# GD3-63 — Trang con Projects và Automation theo Blueprint (hero giấy kẻ ô)

> **Trạng thái:** GIAO CODE (chờ GD3-62 gộp xong rồi mới giao) · **Nhánh:** `gd3/63-trang-con-blueprint` từ `main` **sau khi GD3-62 đã gộp** · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~2 file CSS, có thể 1 file TS) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Chữ in mới đến từ đâu (E-012):** (dự kiến: không có chữ mới)
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
