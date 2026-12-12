# GD3-65 — Đầu trang và chân trang thống nhất ở trang chủ và trang con

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/65-dau-chan-trang` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~5 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
