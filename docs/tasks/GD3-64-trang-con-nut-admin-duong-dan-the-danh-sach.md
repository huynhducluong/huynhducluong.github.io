# GD3-64 — Trang con: bỏ nút Admin, đường dẫn về trang chủ, thẻ danh sách Projects và Tools

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/64-trang-con-the-danh-sach` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~5 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-119 – W-123 (sổ #87 – #91), [ADR-080](../../decisions/ADR-REGISTER.md) và [ADR-081](../../decisions/ADR-REGISTER.md). Bốn trang con (`/projects/`, `/project/?id=`, `/tools/`, `/tool/?id=`) sau GD3-63 đã có hero giấy kẻ ô; còn lại:

1. **Bỏ nút Admin** khỏi header của các trang con (nút chỉ còn ở trang chủ, nơi có header riêng và link Admin ở chân trang). Người xem vào sâu không cần nút này.
2. **Đường dẫn về trang chủ** phía trên kicker hero: `HDL / PROJECTS` (danh sách), `HDL / PROJECTS / <tên>` (chi tiết dự án), tương tự cho Tools. Mỗi mục là link (mục cuối là chữ thường, `aria-current="page"`).
3. **Thẻ danh sách Projects kiểu P5:** thẻ Blueprint của trang chủ, bản rộng hai cột, mô tả đầy đủ, chip đầy đủ, nhãn `SHEET nn · địa danh`, góc thước trên ảnh.
4. **Thẻ danh sách Tools kiểu T5:** lưới hai cột, ảnh có thước góc, nhãn `TOOL nn · BIM AUTOMATION`, thanh `VIEW TOOL →` ở đáy thẻ.

**Demo đã chốt** (ngoài repo): `D:\wt\demo-lists\` — `projects-P5-1440.png` (máy tính), `projects-P6-390.png` (điện thoại: một cột, mô tả cắt 4 dòng), `tools-T5-1440.png` và `tools-T5-390.png`; so với `D:\wt\demo-subpages\now-*.png`. Demo là CSS chèn thử, chỉnh cho đúng token.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (ADR-078, ADR-079, ADR-080, ADR-081), §2.2 (ưu tiên điện thoại), §3, §4 (EN / VI), §5, [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 4, 6, 7. Mã: `src/site/shell.ts` (`siteHeader` dùng chung cho các trang con, `shellCopy` đã có nhãn truy cập `home`; chỉ trang chủ dùng header riêng), `src/site/renderers.ts` (`renderProjectCard`, `renderToolCard`), `src/pages/{projects,project,tools,tool}.ts`, `src/styles/content.css` (`.listing-card`, `.listing-grid`, `.page-hero`, `.detail-hero`), `src/styles/home.css` (`.project-card`, `.project-card__corner` làm mẫu; **không** nhập khẩu lớp trang chủ, viết lớp `.listing-card*` riêng). Breakpoint: dùng lại 900 / 650.

## 3. Phạm vi và bước

1. **Header:** `siteHeader` bỏ nút `.page-nav__admin`; xóa CSS không còn dùng. Kiểm trang chủ không đổi (header riêng và link Admin ở chân trang của trang chủ giữ nguyên). Preview Website trong Admin vẫn đúng.
2. **Đường dẫn:** thêm hàm dùng chung (ví dụ `breadcrumb(items)` trong `src/site/shell.ts` hoặc `renderers.ts`) trả `<nav aria-label="Breadcrumb"><ol>…</ol></nav>`; đặt trong hero của bốn trang, **trên** kicker; chữ mono, cỡ `--font-size-xs`, phân cách `/`; tên dự án / công cụ qua `escapeHtml` hoặc `localize` đúng một lần; tên dài rút bằng `text-overflow: ellipsis` một dòng (UI-14). Mục đầu là chữ `HDL` (như logo, link về trang chủ, nhãn truy cập `shellCopy[...].home` có sẵn); "Projects" / "Automation" lấy từ nhãn điều hướng hiện có (`websiteNavigationLabels`); **không thêm chữ cố định mới**, **không thêm ô nhập** trong Admin. Trang 404 của project / tool cũng có đường dẫn nếu dễ làm, không thì bỏ.
3. **Thẻ Projects (P5):** `.listing-card` của dự án: khung 2 px `--color-primary`, **không bo, không bóng**, nền `--color-surface`; ảnh `aspect-ratio: 16 / 10`, viền dưới 2 px, hai **góc thước** (`::before`, `::after`, mẫu `.project-card__corner`); nhãn đầu thẻ `SHEET nn · <địa danh>` chữ mono màu `--color-primary-dark`, **số nn tính từ thứ tự hiển thị (counter hoặc chỉ số)**; "SHEET" là nhãn cố định như trang chủ (giữ nguyên ở EN và VI như hiện nay). Lưới **hai cột** máy tính, **một cột** từ 650 px trở xuống; mô tả đầy đủ trên máy tính, **cắt 4 dòng** trên điện thoại (`-webkit-line-clamp: 4`); chip đầy đủ, vẫn dạng viên. Thẻ cùng hàng cao bằng nhau, link "View case study →" bám đáy thẻ.
4. **Thẻ Tools (T5):** `.listing-card--tool` có **ảnh** đầu tiên của công cụ phía trên (dùng `renderMedia`; tool chưa có ảnh dùng khung placeholder hiện có như Projects), khung ảnh viền 1 px màu chính có hai góc thước 3 px; nhãn `TOOL nn · <nhãn "BIM Automation" như hiện nay>` chữ mono; tên, mô tả, chip; **thanh hành động đáy thẻ** chữ mono hoa `VIEW TOOL →` (cùng chữ `copy.viewTool` hiện có, chỉ in hoa bằng CSS), ngăn bằng đường kẻ 2 px; lưới hai cột máy tính, một cột điện thoại. Chữ "TOOL" là **nhãn cố định qua `copy`** có bản VI ("CÔNG CỤ"), dùng chung với `src/site/homeBlueprintLabels.ts` của GD3-62 nếu hợp (không tạo bản sao thứ hai).
5. **Không đổi chữ nội dung:** mô tả, tên, chip lấy từ dữ liệu như cũ; "Test tool", ảnh "coming soon" là **dữ liệu của người vận hành**, không sửa, không ẩn.
6. **Đo:** ảnh bốn trang ở 390 và 1440 px, EN và `?lang=vi` (mở xem); ba màn hình máy tính (1440×731, 1920×≈940, 2560×≈1300) và các cỡ điện thoại 320, 360, 375, 390, 412, 430: không cuộn ngang, đoạn văn ≥ 14 px, vùng bấm ≥ 44 px (link đường dẫn, thanh VIEW TOOL), thẻ cùng hàng lệch 0 px, đường dẫn không tràn khi tên dài (thử chuỗi giả 120 ký tự); chữ phụ đạt ≥ 4,5 : 1 trên mọi nền; focus nhìn rõ (Tab qua đường dẫn, thẻ, thanh VIEW TOOL). Preview Website trong Admin (1440, 1280, 768, 390) đúng như trang công khai.
7. `verify:admin`; test cho hàm đường dẫn (EN, VI, escape, mục cuối không là link) và cho việc `siteHeader` không còn nút Admin; checklist `ui-guidelines` §9 từng mục và `docs/92` §2.

**Không làm:** đổi hero (GD3-63), trang chủ, nội dung trang chi tiết ngoài đường dẫn; thêm bộ lọc hay chữ mới ngoài nhãn "TOOL" / "CÔNG CỤ"; thêm ô nhập; migration; thêm token mới ngoài `--font-mono` đã có.

## 4. Tiêu chí nghiệm thu

- [ ] Trang con không còn nút Admin; trang chủ không đổi.
- [ ] Đường dẫn có ở bốn trang, dùng được bằng bàn phím, không tràn với tên dài, EN và VI.
- [ ] Thẻ Projects khớp demo P5 (máy tính) và P6 (điện thoại); thẻ Tools khớp demo T5; không còn thẻ bo tròn có bóng mềm ở hai danh sách.
- [ ] Không cuộn ngang ở mọi cỡ điện thoại; thẻ cùng hàng cao bằng nhau; EN và VI.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Chữ in mới đến từ đâu (E-012):**
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
