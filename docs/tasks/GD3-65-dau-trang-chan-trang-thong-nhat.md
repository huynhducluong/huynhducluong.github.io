# GD3-65 — Đầu trang và chân trang thống nhất ở trang chủ và trang con

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/65-dau-chan-trang` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~5 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-124 (sổ #92), [ADR-082](../../decisions/ADR-REGISTER.md). Trang chủ và các trang con (Projects, Tools, chi tiết) đang có **đầu trang và chân trang khác kiểu**:

- Đầu trang: trang chủ trong suốt trên lưới, mờ nhẹ khi cuộn (`.site-header.is-scrolled`), nút ngôn ngữ hình tròn; trang con là thanh trắng mờ cố định, nút ngôn ngữ chỉ là chữ, cao hơn.
- Chân trang: trang chủ có ba mục (bản quyền, dòng giới thiệu, link Admin), trang con có hai mục (bản quyền + giới thiệu dính một dòng, email).

Làm cho **cùng kiểu** ở mọi cỡ màn hình, theo demo A:

1. **Đầu trang trang con = kiểu trang chủ:** trong suốt, nền lưới 32 px (màu chính ~10 %) **liền với hero** khi ở đầu trang; khi cuộn thì mờ nhẹ + bóng giống `.site-header.is-scrolled`. Nút ngôn ngữ **hình tròn 44 px** viền màu chính. Điện thoại: `HDL` và nút tròn cùng hàng đầu, menu ở hàng dưới.
2. **Chân trang thống nhất:** nền tối `--color-dark`, đường kẻ mảnh phía trên (1 px, ~15 % trắng), **ba mục giống nhau**: bản quyền, dòng giới thiệu, email. Máy tính một hàng (cách đều), điện thoại xếp dọc. **Link Admin chỉ ở trang chủ** (ADR-080), đặt sau email.

**Demo đã chốt** (ngoài repo): `D:\wt\demo-headfoot\` — `<trang>-<1440|390>-top.png` (đầu trang) và `-bot.png` (chân trang) cho `home`, `projects`, `project`, `tools`. Demo là CSS chèn thử; bản dưới đây là điểm xuất phát.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (ADR-042, ADR-078 – ADR-082), §2.2 (ưu tiên điện thoại), §3, §4, §5 (chuyển động ≤ 180 ms, tắt khi `prefers-reduced-motion`), [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 6, 7. Mã: `src/site/shell.ts` (`siteHeader`, `siteFooter` dùng chung cho trang con), `src/styles/content.css` (`.page-header`, `.page-nav`, `.page-nav__language`, `.page-footer`), `src/main.ts` (đầu trang và chân trang riêng của trang chủ, `syncHeader`, cơ chế `is-scrolled`) và `src/styles/home.css` (`.site-header`, `.language-toggle`, `.site-footer`). **Tách ra module chung trước khi một mẫu có bản sao thứ ba** (AGENTS §5.2): chân trang và hành vi cuộn nên dùng một hàm, không sao chép.

## 3. Phạm vi và bước

1. **Chân trang dùng chung:** `siteFooter` (trang con) nhận tham số tùy chọn để thêm link Admin; trang chủ dùng lại `siteFooter` thay vì markup riêng. Ba mục: `© <năm> <tên>`, dòng giới thiệu `text.footer` (đã có), email lấy từ Profile (`profile.email`, đã dùng ở trang con). Một lớp CSS chung (ví dụ `.site-footer`) cho cả hai; xóa lớp trùng.
2. **Hành vi cuộn dùng chung:** đưa `syncHeader` / `is-scrolled` thành hàm dùng chung (ví dụ `bindHeaderScroll(header)` trong `src/site/shell.ts`), gọi ở trang chủ và trang con; trang con thêm class `is-scrolled` khi `scrollY > 8`, mờ nhẹ bằng `color-mix` như trang chủ; cảnh báo `@supports not (backdrop-filter)` giữ như trang chủ. Chuyển động ≤ 180 ms, tắt khi `prefers-reduced-motion`.
3. **Đầu trang trang con:** `.page-header` sticky, nền trong suốt ở đầu trang; **nền lưới của hero phải liền với đầu trang** (cùng bước 32 px, cùng màu; dịch vị trí nền để các đường lưới thẳng hàng với lưới của hero hoặc cho lưới chạy dưới đầu trang trong suốt, chọn cách ít mong manh hơn). Bỏ viền dưới. Nút ngôn ngữ tròn 44 px dùng chung kiểu với `.language-toggle` của trang chủ (một nguồn CSS). Điện thoại ≤ 650 px: nút tròn nằm hàng đầu bên phải, menu hàng dưới, **không cuộn ngang ở 320 px** (4 mục: Projects, Automation, CV, Portfolio PDF).
4. **Chiều cao và mép:** ở cùng một cỡ màn hình, đầu trang trang chủ và trang con **cao bằng nhau (±2 px)**, `HDL` cùng vị trí x và y, nút tròn cùng kích thước và vị trí; chân trang hai loại trang cao bằng nhau (±2 px khi cùng nội dung) và ba mục cùng cỡ chữ `--font-size-sm`.
5. **Không đổi chữ:** không chuỗi mới (bản quyền, dòng giới thiệu, email, Admin đều đã có). Không đổi menu từng trang (trang chủ giữ các mục cuộn; trang con giữ các trang). Không đụng trang CV, Portfolio, Cover Letter (tài liệu có đầu trang riêng) và Admin.
6. **Đo:** ảnh đầu và chân trang của trang chủ, Projects, một dự án, Tools ở 390 và 1440 px, EN và `?lang=vi` (mở xem); các cỡ điện thoại 320, 360, 375, 390, 412, 430 và máy tính 1440 / 1920 / 2560: không cuộn ngang, đo chiều cao và vị trí `HDL` + nút tròn bằng nhau giữa trang chủ và trang con, vùng bấm ≥ 44 px, chữ đạt ≥ 4,5 : 1 trên nền lưới lẫn nền mờ, chữ không chồng lên nội dung khi cuộn (chụp sau khi cuộn 600 px ở 390 và 1440), focus nhìn rõ, `prefers-reduced-motion` tắt chuyển động. Preview Website trong Admin (1440, 1280, 768, 390) đúng như trang công khai.
7. `verify:admin`; test cho chân trang chung (ba mục, có / không link Admin, escape) và cho `bindHeaderScroll`; checklist `ui-guidelines` §9 từng mục và `docs/92` §2.

**Không làm:** đổi menu, logo, hero, trang CV / Portfolio / Cover Letter, Admin; thêm chữ mới; migration; token mới.

## 4. Tiêu chí nghiệm thu

- [ ] Trang chủ và trang con có đầu trang cùng kiểu (trong suốt trên lưới, mờ khi cuộn, nút `VI` tròn) và cùng chiều cao.
- [ ] Chân trang cùng ba mục ở mọi trang; link Admin chỉ ở trang chủ.
- [ ] Không cuộn ngang ở 320 px; chữ không chồng lên nội dung khi cuộn; EN và VI.
- [ ] Preview Website trong Admin khớp trang công khai.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–7. Mỗi bước có commit `wip`.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không hiện bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/65-dau-chan-trang` · bước 7 ở `2d3a27f`, báo cáo ở commit kế tiếp.
- File đã đổi (ghi rõ file dùng chung): `src/site/shell.ts`, `src/site/stickyHeader.ts`, `src/styles/site-shell.css` dùng chung. Điểm vào gồm `src/main.ts`, `src/pages/{project,projects,tool,tools}.ts` và CSS riêng `src/styles/{home,content}.css`. Test gồm `src/site/{shell,homeHero}.test.ts`.
- `verify:admin`: chạy một lần và đạt typecheck, 83 file / 701 test, build và ngân sách bundle. Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Vitest ba file liên quan đạt 38 test.
- Công cụ đo (mốc → sau):
  - Playwright bọc `cacheStorage(await chromium.launch())` đo năm trang công khai EN / VI ở 320, 360, 375, 390, 412, 430, 900, 1440, 1920, 2560 px. Header trước đây khác bố cục và chiều cao, sau sửa lệch 0 px giữa hai loại trang ở mọi cỡ đã đo. Ở 390 px, header cao 108 px, logo tại (16, 8), nút tròn tại (330, 8). Ở 1440 px, header cao 60 px, logo tại (120, 8), nút tại (1276, 8). Nút và vùng bấm nhỏ nhất đều 44 × 44 px. Menu đủ bốn mục, không cuộn ngang.
  - Footer trước đây gộp bản quyền và giới thiệu trên trang con. Sau sửa ba mục riêng cùng cỡ chữ 14 px. Ở 1440 px cả hai footer cao 93 px. Ở 390 px, ba mục chung cùng chiếm 98,19 px, footer trang con cao 147,19 px và trang chủ cao 195,19 px do thêm dòng Admin 44 px và khe 4 px. Thử tên giả 120 ký tự, giới thiệu và email dài ở 320, 390, 1440 px đạt. Hai đường dẫn 404 cũng render chrome chung.
  - Đối chiếu demo A và đã mở xem 48 ảnh công khai của trang chủ, Projects, một dự án và Tools ở 390 / 1440 px, EN / VI. Ảnh đầu trang, chân trang và sau khi cuộn 600 px nằm ngoài Git trong thư mục tạm `gd3-65-public-rEAwep`. Lưới trang con bước 32 px liền hero, header vẫn ở y = 0 khi cuộn, nền mờ 10 px và chữ đọc rõ trên nội dung dưới. Tương phản thấp nhất 6,17:1 trên lưới, 6,45:1 trên nền mờ, 6,94:1 ở footer. Đã Tab kiểm focus và đổi EN / VI bằng bàn phím. Chuyển động 180 ms ở chế độ thường và tắt ở chế độ giảm chuyển động.
  - Preview Admin đã đo sau khi làm mới phiên ở 1440, 1280, 768, 390 px × EN / VI × năm trang. Header, logo, menu, vị trí nút và bố cục footer trùng với bản công khai ở cùng độ rộng. Chiều cao iframe lệch đáy nội dung ≤ 2 px, Zoom In và quay lại Fit đạt. Trang con trong iframe giữ chỗ nút tròn, việc đổi ngôn ngữ vẫn qua thanh Preview. Vite dev phát thông báo `ResizeObserver` đã được script chụp hiện có ghi nhận. Chạy lại đối chiếu trên bản build đạt cả 40 lượt, ghi nhận 0 thông báo này.
- **Chữ in mới đến từ đâu (E-012):** email xuất hiện thêm ở chân trang chủ từ `Profile.email`, vốn đã in ở chân trang con. Dòng giới thiệu dùng trường Website › Footer text song ngữ. Bản quyền dùng năm hiện tại và `Profile.name`. Logo, menu, nhãn EN / VI và Admin dùng chuỗi đã có. Không thêm ô nhập.
- **Checklist giao diện từng mục:**
  - Website §9.1 đạt qua `verify:admin`.
  - §9.2 đạt qua đo EN / VI và Tab ở desktop, 900 px và điện thoại.
  - §9.3 đạt tại 360 px. Không cuộn ngang, ảnh có thuộc tính `alt`, link trang con giữ ngôn ngữ.
  - §9.4 không áp dụng vì không đổi tài liệu in.
  - §9.5 không áp dụng vì không đổi theme tài liệu.
  - §9.6 đạt trên Preview Admin tại bốn độ rộng, đã thử Fit sau Zoom In.
  - §9.7 không áp dụng vì không đổi layout Portfolio.
  - §9.8 không áp dụng vì không đổi chrome Portfolio.
  - §9.9 không áp dụng vì không đổi lớp phủ Portfolio.
  - §9.10 không áp dụng vì không đổi typography tài liệu.
  - `docs/92` §2.1 đạt theo checklist Website ở trên.
  - §2.2 đạt qua đối chiếu màn hình anh em theo UI-16 và thử dữ liệu dài theo UI-14.
  - §2.3 đạt trong trang thật và Preview Admin, ở trạng thái đầu trang, sau cuộn, EN / VI và Fit.
  - §2.4 đạt qua dữ liệu thật và phép thử tên, dòng giới thiệu, email dài.
  - §2.5 đạt qua số đo chiều cao, vị trí, vùng bấm và tương phản ở trên.
  - §2.6 đã liệt kê file dùng chung ở trên.
  - §2.7 không phát hiện lỗi UI mới cần quy tắc mới. Thông báo ResizeObserver chỉ thấy trong lượt dev, không lặp lại trên bản build.
- Chỗ làm khác đề bài và lý do: không có. Không migration, ngân sách Admin giữ nguyên.
- Câu hỏi: không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `d3a3cc6`): ĐẠT sạch.** Bản chạy thật, EN và VI, 1440 / 390 / 320 px, bốn loại trang: đầu trang trang chủ và trang con cùng chiều cao, `HDL` và nút `VI` tròn cùng vị trí và kích thước (44×44); chân trang cùng ba mục, link Admin chỉ ở trang chủ; không cuộn ngang; khi cuộn 600 px đầu trang mờ nhẹ và chữ vẫn đọc được. Preview Website trong Admin (chỉ đọc, chặn mọi ghi) ở Desktop, Laptop, Tablet, Mobile khớp trang công khai.