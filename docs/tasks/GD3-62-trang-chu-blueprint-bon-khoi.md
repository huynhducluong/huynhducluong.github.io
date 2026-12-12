# GD3-62 — Trang chủ Blueprint: Expertise, Experience, Automation, Liên hệ

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/62-trang-chu-bon-khoi` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~6 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-53 – W-56 (sổ #51 – #54), [ADR-078](../../decisions/ADR-REGISTER.md). Hero và thẻ dự án của trang chủ đã là Blueprint (GD3-12, GD3-13); bốn khối còn lại vẫn thẻ bo tròn có bóng. Làm cho **cùng ngôn ngữ bản vẽ**: góc vuông, khung 2 px `--color-primary`, nhãn chữ mono, không bóng đổ.

**Demo đã chốt** (ngoài repo, người vận hành có thể gửi lại): `D:\wt\demo-home\` — `expertiseA-1440.png`, `experienceB-1440.png` và `-390.png`, `automationA-1440.png`, `contactA-1440.png`; so với `now-*.png`.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (đoạn ADR-078), §2.2 (ma trận màn hình: **ưu tiên điện thoại**, mobile-first), §3, §4 (EN / VI), §5 (chuyển động ≤ 180 ms, `prefers-reduced-motion`), [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 6, 7 và §6 (**test dùng dữ liệu giả**). Mã: `src/main.ts` (dựng khối), `src/site/renderers.ts`, `src/styles/home.css` (`.expertise-grid`, `.expertise-card`, `.timeline`, `.timeline-card`, `.tool-grid`, `.tool-card`, `.contact`, `.contact__inner`), token `--font-mono`, `--grid-size`. Công cụ: `node tools/home-viewport-check.mjs`. Breakpoint: dùng lại 900 / 650.

## 3. Phạm vi và bước

1. **Expertise (bảng đặc tả):** `.expertise-grid` thành một khung 2 px màu chính, các ô nền trắng chia bằng đường 1 px (màu chính ~30 % trên trắng), **không bo, không bóng**; nhãn số thành "ITEM 01" chữ mono (`--font-mono`, cách chữ ~0,08 em). Máy tính 3 cột, điện thoại **1 cột** (hàng ngăn bằng đường mảnh), ô ≥ 44 px cao nếu là mục bấm được (hiện không bấm).
2. **Experience (trục dọc):** `.timeline` có **đường trục dọc 2 px** màu chính bên trái và mỗi công việc là thẻ vuông khung 2 px, nền trắng, có **nút vuông** ~14 px trên trục; dòng thời gian và tên công ty chữ mono. Giữ nguyên chữ vai trò, địa điểm, gạch đầu dòng và chip công nghệ (chip vẫn dạng viên). Trên điện thoại trục hẹp (lề trái ~28 px), thẻ chiếm phần còn lại.
3. **Automation (thẻ dải TOOL):** mỗi `.tool-card` khung 2 px, **dải đầu thẻ** nền màu chính với nhãn "TOOL 01" (đếm bằng CSS counter hoặc chỉ số trong mã) chữ mono trắng; nhãn PROBLEM / SOLUTION chữ mono; chip giữ dạng viên; không bóng, không bo. Hai cột máy tính, một cột điện thoại (như hiện nay).
4. **Liên hệ:** **giữ nền tối** `--color-dark` đặc (ADR-032); thêm một **khung mảnh** (1 px, ~40 % trắng) quanh nội dung với nhãn "CONTACT" chữ mono nằm trên đường viền (nền khớp nền tối); nút vuông (`border-radius: 0`), chữ nút mono; **chữ phụ trên nền tối đạt ≥ 4,5 : 1** (W-45: không dùng màu chính cho chữ nhỏ).
5. **Chữ cố định mới, qua `copy` EN / VI** (không chuỗi cứng trong CSS cho bản VI): ITEM / MỤC, TOOL / CÔNG CỤ, CONTACT / LIÊN HỆ. Đây là nhãn trang trí lặp theo dữ liệu (số thứ tự lấy từ thứ tự hiện có); **không thêm ô nhập** trong Admin. Nhãn "SHEET" của thẻ dự án giữ nguyên.
6. **Đo:** `home-viewport-check` ở mọi cỡ điện thoại (320×568, 360×640, 375×667, 390×844, 393×852, 412×915, 430×932) và ba màn hình máy tính (1440×731, 1920×≈940, 2560×≈1300), EN và VI: không cuộn ngang, không chữ nhô khỏi khung, chữ ≥ 14 px cho đoạn văn, mục bấm ≥ 44 px; ảnh bốn khối ở 390 và 1440 (mở xem); **hero vẫn trọn màn hình đầu và lộ ≥ 24 px section kế** (không đổi). Preview Website trong Admin (1440, 1280, 768, 390) đúng như trang công khai.
7. `verify:admin`; test cho hàm / chuỗi nhãn EN và VI; checklist `ui-guidelines` §9 từng mục và `docs/92` §2.

**Không làm:** đổi hero, thẻ dự án, header, chân trang; đổi chữ nội dung (Expertise, Experience, Automation lấy từ Profile / Tool như cũ); ô Hero tagline (GD3-14, có migration, đề bài riêng); trang Projects và Automation con; migration; thêm token mới ngoài `--font-mono` đã có.

## 4. Tiêu chí nghiệm thu

- [ ] Bốn khối khớp demo ở 1440 và 390 px; không còn thẻ bo tròn có bóng ở các khối này.
- [ ] `home-viewport-check` đạt ở mọi cỡ điện thoại và ba màn hình máy tính, EN và VI; chữ phụ trên nền tối ≥ 4,5 : 1.
- [ ] Nhãn ITEM / TOOL / CONTACT có bản VI; không tiếng Anh thừa ở `?lang=vi`.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
  1. Bảng đặc tả Expertise, `d41801f`.
  2. Trục dọc Experience, `7b487a9`.
  3. Dải nhãn Automation, `412a2aa`.
  4. Khung Liên hệ, `d2e6f52`.
  5. Nhãn Blueprint EN / VI, `08be6e3`.
  6. Đo Chromium và đối chiếu demo, `4598566`.
  7. Test chuỗi nhãn và cổng kiểm, `6657c6c`.
- Người code · đã dùng trước / sau — Codex, môi trường chưa cung cấp số token trước / sau.
- Nhánh và commit code cuối — `gd3/62-trang-chu-bon-khoi` · `6657c6c`.
- File đã đổi:
  - `src/main.ts` và `src/styles/home.css` dùng chung giữa Homepage công khai và iframe Homepage trong Admin.
  - `src/site/homeBlueprintLabels.ts` tập trung ba nhãn và cách đánh số. `src/site/homeBlueprintLabels.test.ts` kiểm hai ngôn ngữ.
  - Dùng lại `renderTags` từ `src/site/renderers.ts` cho chip công nghệ.
- `verify:admin` đạt typecheck, 80 file / 669 test, build và ngân sách. Admin JS 95,2 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Homepage CSS 3,35 kB gzip, JS 5,63 kB gzip.
- Công cụ đo (mốc → sau):
  - `home-viewport-check` chạy trên Chromium với dữ liệu mẫu cục bộ và cache của dự án. Chạy toàn bộ phép kiểm `phone` và `desktop` cho mỗi ngôn ngữ bằng cách đổi URL của công cụ trong bộ nhớ. Kết quả mỗi ngôn ngữ là **175 PASS điện thoại + 60 PASS desktop**.
  - So demo và mở đủ tám ảnh của bốn khối ở 390 × 844 và 1440 × 731. Expertise từ thẻ rời thành bảng chung. Experience từ thẻ bo thành trục có nút. Automation từ thẻ bóng thành viền kèm dải. Liên hệ từ nội dung đặt trực tiếp trên nền tối thành nội dung có khung. Khung đo lần lượt 2 / 2 / 2 / 1 px, bo 0 px, bóng `none`. Chiều rộng bảng Expertise là 358 / 1200 px tại 390 / 1440.
  - Ma trận EN / VI cho bốn khối đạt 0 px cuộn ngang, 0 chữ vượt khung, đoạn văn đo được từ 14 px và cạnh nhỏ nhất của các CTA đo được là 44 px. Thử chuỗi giả 120 ký tự ở 320 px, cả hai ngôn ngữ đều vừa khung.
  - Hero ở ba cỡ desktop nằm gọn trong màn đầu. Phần heading kế tiếp lộ 116 / 144 / 504 px ở 1440 / 1920 / 2560 với địa danh mẫu EN / VI. Ở điện thoại, phép kiểm nút Hero trong màn đầu đạt.
  - Chữ phụ Liên hệ đạt **4,52:1** với `--color-primary-on-dark`. Chữ trắng trên dải Automation đạt **5,31:1** với preset mẫu.
  - Dùng iframe Admin thật với cùng dữ liệu mẫu và lớp xác thực giả chỉ trong phiên đo cục bộ. Nội dung, số cột và kích thước khung khớp trang công khai ở 1440, 1280, 768 và 390 cho EN / VI. Đã bấm Zoom in rồi Fit. Vite có cảnh báo ResizeObserver khi đổi kích thước iframe, phép so sánh sau khi render vẫn đạt.
  - Với địa danh dài ban đầu của seed, phép `block-lines` báo ô địa điểm Hero VI vượt hai dòng ở ba cỡ desktop trên cả nhánh này và mốc `main` `c1ee8e2`, với cùng dữ liệu đầu vào. Ma trận đạt nêu trên dùng địa danh giả `Thành phố Mẫu`. Phát hiện thuộc Hero, ngoài phạm vi bốn khối.
- **Chữ in mới đến từ đâu (E-012):**
  - `ITEM / MỤC`, `TOOL / CÔNG CỤ` và `CONTACT / LIÊN HỆ` là nhãn cố định EN / VI từ `copy` trong `src/site/homeBlueprintLabels.ts`.
  - Số `01`, `02`… là giá trị tính từ chỉ số hiển thị. Expertise theo thứ tự mục của nhóm kỹ năng Profile hiện có. Automation theo thứ tự `displayOrder` của công cụ đã chọn hiển thị nổi bật. Các nhãn mới thuộc giao diện và không có ô nhập.
- **Checklist giao diện từng mục:**
  - Website §9.1 **Đạt** — `verify:admin` đạt.
  - §9.2 **Đạt** — dùng Tab tới link Automation và hai nút Liên hệ tại 1440 / 900 / 390, thấy focus cho cả EN / VI.
  - §9.3 **Đạt** — 360 px cuộn ngang 0 px, ảnh render có `alt`, link Automation giữ `?lang=vi`.
  - §9.4 **Không áp dụng** — đầu ra in.
  - §9.5 **Không áp dụng** — preset tài liệu in. Tương phản Website đã đo theo số trên.
  - §9.6 **Đạt** — so iframe Admin với Homepage ở bốn cỡ, đã thử Fit.
  - §9.7 **Không áp dụng** — kiểm bố cục Portfolio.
  - §9.8 **Không áp dụng** — kicker và tiêu đề Portfolio.
  - §9.9 **Không áp dụng** — overlay ảnh Portfolio.
  - §9.10 **Không áp dụng** — kiểu chữ và khổ giấy tài liệu in.
  - `docs/92` §2.1 **Đạt** — đủ 10 mục Website ở trên.
  - §2.2 **Đạt** — áp UI-14 khi đo chữ trong thẻ, UI-16 khi so màn anh em và UI-19 khi mở ảnh. Thẻ dự án Blueprint là mẫu đối chiếu cho viền 2 px, nhãn mono và chip dùng chung. Khung Liên hệ 1 px theo ADR-078.
  - §2.3 **Đạt** — kiểm trong container Homepage và iframe thật, đổi đủ viewport và ngôn ngữ trong Admin. Bốn khối không có toggle mới.
  - §2.4 **Đạt** — thử chuỗi giả 120 ký tự cho tên, tiêu đề và mô tả ở 320 px trong cả EN / VI.
  - §2.5 **Đạt** — ghi số đo tràn, chữ, vùng bấm, độ tương phản, chiều rộng khung và phần lộ sau Hero.
  - §2.6 **Đạt** — các file dùng chung đã liệt kê.
  - §2.7 **Đạt trong phạm vi bốn khối** — ghi phát hiện có sẵn của bảng tên Hero ở phần đo.
- Chỗ làm khác đề bài và lý do — không có. Demo Liên hệ có dòng `· SHEET 99`; nhãn đã triển khai theo chữ `CONTACT / LIÊN HỆ` trong mục 3.
- Câu hỏi — không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12: ĐẠT sạch** (commit `76a236f`). `home-viewport-check` trên dữ liệu thật: All PASS (điện thoại và ba màn hình máy tính). Ảnh bốn khối ở 1440 và 390, EN và VI, khớp demo ADR-078; nhãn ITEM/TOOL/CONTACT có bản VI; không có chữ in mới ngoài nhãn cố định và số thứ tự tính ra (E-012). Checklist Website §9 và `docs/92` §2 do Codex ghi ở mục 5, Claude đối chiếu bằng ảnh.

Ghi nhận ngoài phạm vi: địa danh VI dài làm ô địa điểm Hero vượt hai dòng (có sẵn trên `main`) → W-117; lề trong khung Liên hệ trên điện thoại ~36 px, chấp nhận.