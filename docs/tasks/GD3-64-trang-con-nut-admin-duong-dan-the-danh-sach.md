# GD3-64 — Trang con: bỏ nút Admin, đường dẫn về trang chủ, thẻ danh sách Projects và Tools

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/64-trang-con-the-danh-sach` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~5 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: bước 1–5; bước 6 đối với bốn trang công khai; bước 7. Chưa thể khép toàn bộ bước 6 vì Preview Website trong Admin yêu cầu đăng nhập lại.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không cung cấp bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/64-trang-con-the-danh-sach` · commit code cuối `4c3cee1`; báo cáo mục 5 nằm trong commit kế tiếp.
- File đã đổi (ghi rõ file dùng chung):
  - Dùng chung: `src/site/shell.ts`, `src/site/renderers.ts`, `src/site/homeBlueprintLabels.ts`, `src/site/homeProjects.ts`, `src/styles/content.css`.
  - Trang: `src/pages/projects.ts`, `src/pages/project.ts`, `src/pages/tools.ts`, `src/pages/tool.ts`.
  - Test: `src/site/shell.test.ts`, `src/site/renderers.test.ts`, `src/site/homeBlueprintLabels.test.ts`.
- `verify:admin`: đạt; 83 file test / 699 test đạt, build đạt; Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - Đối chiếu ảnh mẫu P5 / P6 / T5 → bốn trang dùng đúng ngôn ngữ hình học của mẫu: thẻ vuông, không bóng, ảnh có bo góc, nhãn monospace, hành động cuối thẻ; trang chi tiết giữ nguyên nội dung và thêm breadcrumb.
  - Lần đo đầu ở 320 px: điều hướng đầu trang tràn ngang và mục `HDL` chỉ cao 19–24 px → sau sửa: không tràn ngang, mọi liên kết điều hướng / breadcrumb / hành động đạt tối thiểu 44 × 44 px.
  - Stress breadcrumb tên 120 ký tự: nhãn section từng bị co xuống hai dòng → sau sửa: section luôn một dòng, phần tử cuối ellipsis, không tràn ngang.
  - Playwright có `cacheStorage(await chromium.launch())`: bốn trang × EN / VI đạt tại 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 900×800, 1440×731, 1920×940, 2560×1300; không ảnh hỏng, có `alt`, không cuộn ngang, chữ phụ nhỏ nhất 14 px, tương phản chữ phụ thấp nhất 6,23:1, chênh chiều cao các thẻ cùng hàng 0 px; summary Project clamp 4 dòng trên điện thoại và hiện đủ trên desktop; focus-visible có outline 3 px.
  - Đã xem trực tiếp 16 ảnh tạm (bốn trang × EN / VI tại 390 px và 1440 px); ảnh nằm ngoài Git.
  - `node tools/website-preview-height-check.mjs` → chưa đo được Preview Website trong Admin: chờ `.admin-shell` hết 60 giây; kiểm tra cho thấy trang đang ở form `PRIVATE CMS`, `.auth/admin.json` đã hết hạn.
- **Chữ in mới đến từ đâu (E-012):**
  - Breadcrumb `HDL`: nhãn cố định đã có của logo; `Projects` / `Automation`: lấy từ `websiteNavigationLabels`; tên cuối: `Project.name` / `AutomationTool.name`, qua `localize`; `Breadcrumb` / `Đường dẫn`: nhãn truy cập cố định trong `shellCopy`, không in ra màn hình.
  - `SHEET`: nhãn cố định dùng chung từ `homeBlueprintLabels`; số thứ tự tính từ vị trí item đang hiển thị; địa điểm lấy từ `Project.location`.
  - `TOOL` / `CÔNG CỤ`: nhãn cố định song ngữ từ `homeBlueprintLabels`; số thứ tự tính từ vị trí item đang hiển thị; `BIM AUTOMATION`: nhãn cố định đã có trong renderer.
  - `View case study` / `VIEW TOOL`: nhãn cố định đã có trong `rendererCopy`; chỉ đổi kiểu hiển thị bằng CSS. Không thêm ô nhập hay nội dung Profile mới.
- **Checklist giao diện từng mục:**
  - `docs/ui-guidelines.md` §9.1: đạt — `verify:admin` đạt.
  - §9.2: đạt với trang công khai — kiểm EN / VI, chuột / bàn phím tại 390 px và 1440 px; ma trận kích thước nêu trên đạt.
  - §9.3: đạt — kiểm riêng 360 px, không cuộn ngang; nội dung dài / thiếu an toàn, ảnh có `alt`.
  - §9.4–§9.5: không áp dụng — không đổi tài liệu in.
  - §9.6: chưa kiểm được — Preview Website trong Admin bị chặn bởi phiên đăng nhập hết hạn; không ghi nhận là đạt.
  - §9.7–§9.10: không áp dụng — không đổi màn hình Admin, Supabase, tài liệu in hay quy tắc responsive mới.
  - `docs/92-ui-rules.md` §2.1: chưa thể khép vì §9.6 còn bị chặn; các mục công khai đã đạt.
  - §2.2: đạt — đã áp dụng UI-14 cho dữ liệu dài và các quy tắc mục tiêu chạm / focus hiện có.
  - §2.3: đạt với trang công khai bằng container / renderer thật; Preview Admin chưa đo vì hết phiên.
  - §2.4: đạt — thử tên 120 ký tự, nội dung thật và toàn bộ item đang xuất bản.
  - §2.5: đạt — số đo nêu ở mục công cụ đo, gồm chênh chiều cao 0 px và tương phản thấp nhất 6,23:1.
  - §2.6: đạt — phần dùng chung được liệt kê rõ; không tạo bản sao thứ ba.
  - §2.7: đạt — hai lỗi đo được đã sửa; không phát sinh mẫu lỗi mới ngoài UI-14 và quy tắc mục tiêu chạm hiện có.
- Chỗ làm khác đề bài và lý do: không làm khác thiết kế. Riêng phép đo Preview Admin chưa thực hiện được do phiên `.auth` hết hạn; đây là điều kiện vận hành, không phải thay đổi phạm vi.
- Câu hỏi: Ví dụ hiện tại `http://localhost:5199/admin/` chỉ hiện form `PRIVATE CMS`, nên chưa thể đo Preview ở 1440 / 1280 / 768 / 390 px và công tắc EN / VI. Có hai phương án: (A) người vận hành chạy `npm run shots:login`, rồi giao lại để Codex đo nốt; (B) để Claude đo khi review và chấp nhận mục 6 còn bỏ ngỏ trong báo cáo code. **Khuyến nghị A** vì đề bài yêu cầu người code đo Preview và cách này khép đủ tiêu chí trước review; cái giá là cần đăng nhập lại một lần, còn B chuyển phần thiếu sang vòng review. Mẫu trả lời ngắn: `Đã chạy shots:login, tiếp tục GD3-64.`

### Sau review lần 1

- Đã sửa cả hai mục “Nên sửa” trên nhánh `gd3/64-trang-con-the-danh-sach` trong `src/styles/content.css` dùng chung. Chữ HDL căn mép trái, giữ vùng bấm 44 × 44 px. Hero danh sách một cột dùng `--space-4` giữa tiêu đề và mô tả, còn hero hai cột có `margin-top: 0` như trước.
- Đo bằng Playwright trên bốn trang công khai, EN / VI, tại 320, 360, 390, 900 và 1440 px. So cạnh kicker của Projects, Tools và hai trang chi tiết, độ lệch ngang của HDL từ khoảng 10 px về 0 px, cùng ở x = 16 tại 390 px và x = 120 tại 1440 px. Khoảng hở quanh dấu `/` ngay sau HDL là khoảng 8 px mỗi bên. Khoảng cách tiêu đề–mô tả tại 390 px từ 0 lên 16 px ở cả hai trang danh sách.
- `npx vitest run src/site/shell.test.ts src/themes/themeContrast.test.ts` đạt 13 test. `verify:admin` chạy một lần và đạt 83 file / 699 test, typecheck và build đạt. Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Website §9.1 đạt theo `verify:admin`. §9.2 đạt với EN / VI ở năm độ rộng, Tab tới link HDL có focus nhìn thấy. §9.3 đạt tại 360 px, không cuộn ngang, ảnh có thuộc tính `alt`, link chi tiết giữ `?lang=vi`. §9.4–§9.5 và §9.7–§9.10 không áp dụng. §9.6 chờ Claude đo Preview Admin trong review lần hai theo mục 6.
- `docs/92` §2.1 theo kết quả Website ở trên. §2.2 đạt qua đối chiếu HDL với kicker (UI-16) và đo khoảng cách hero một cột (UI-14). §2.3 đạt trên bốn trang chạy thật với EN / VI, Preview Admin theo §9.6. §2.4 tên chi tiết giả 120 ký tự không gây cuộn ngang. §2.5 có số đo trước / sau ở trên. §2.6 file dùng chung là `src/styles/content.css`. §2.7 không phát hiện lỗi mới khi đo lại.
- Hai chỉnh sửa chỉ đổi CSS bố cục, không thêm chữ in. Phép đo Preview Admin trong câu hỏi ban đầu đã được giao cho Claude theo mục 6.

## 6. Review của Claude

**Review 2026-12-12 (commit `708a916`): chưa có "Phải sửa"; còn 2 "Nên sửa" và 1 phép đo chưa chạy.**

Đã kiểm trên bản chạy thật (dữ liệu thật, EN và VI, 1440 / 390 / 320 px, bốn trang): không cuộn ngang trang, thanh menu không cuộn ngang ở 320 px, không còn nút Admin, đường dẫn có ở cả bốn trang và tên dài bị rút bằng dấu "…". Ảnh bốn trang khớp demo P5 / P6 / T5; mỗi link đường dẫn cao 44 px.

- **Nên sửa 1 (UI-16, so cạnh kicker):** chữ `HDL` của đường dẫn lệch phải ~10 px so với kicker và tiêu đề bên dưới (HDL ở x = 130, kicker ở x = 120 ở 1440; ở 390 là 26 so với 16), vì vùng bấm 44 px căn chữ giữa. Giữ vùng bấm 44 px nhưng căn chữ về mép trái (hoặc bù `margin-left`) để chữ thẳng hàng; khoảng cách quanh dấu "/" cũng đều hai bên.
- **Nên sửa 2 (UI-14):** ở điện thoại, tiêu đề hero của hai trang danh sách chạm thẳng vào đoạn mô tả bên dưới (khoảng cách 0 px, đo ở 390 px, `/tools/` và `/projects/`). Thêm khoảng cách (~`var(--space-4)`) giữa tiêu đề và mô tả khi hero một cột. Lỗi này có từ GD3-63 (hero) mà review trước chưa mở ảnh danh sách ở 390 px.
- **Chưa chạy:** phép đo Preview Website trong Admin (1440, 1280, 768, 390) cần `.auth/`; Claude đo lại khi review lần hai, người code không cần chạy.

Checklist: Website §9.1 đạt (theo báo cáo), §9.2 đạt (Tab tới link đường dẫn, thẻ, thanh VIEW TOOL theo báo cáo), §9.3 đạt, §9.6 chờ phép đo preview; `docs/92` §2.2 so cạnh kicker (UI-16) và khoảng cách chữ (UI-14) có hai mục nêu trên.

**Review lần 2 2026-12-12 (commit `b833223`): ĐẠT sạch.** Hai mục Nên sửa đã sửa đúng (HDL thẳng hàng với kicker, cùng x = 16 ở 390 px; khoảng cách tiêu đề với mô tả 16 px ở hai trang danh sách). Preview Website trong Admin (chỉ đọc, chặn mọi ghi) ở Desktop, Laptop, Tablet, Mobile: không còn nút Admin, không cuộn ngang, đường dẫn có ở mọi trang chi tiết và hai danh sách, thẻ khung 2 px bo 0 (19 dự án, 4 công cụ), Mobile cách 16 px. Trang chủ trong preview không đổi.
