# GD3-62 — Trang chủ Blueprint: Expertise, Experience, Automation, Liên hệ

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/62-trang-chu-bon-khoi` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~6 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
