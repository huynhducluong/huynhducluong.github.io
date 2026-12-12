# GD3-68 — Hero trang danh sách: cân tiêu đề và mô tả theo chiều cao, đều nhịp khoảng cách

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/68-hero-can-chieu-cao` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 file CSS, có thể 1 test, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-126, [ADR-084](../../decisions/ADR-REGISTER.md). Hero của `/projects/` và `/tools/` (từ GD3-63) có tiêu đề bên trái và mô tả bên phải cạnh một vạch dọc 2 px, mô tả đang **bám đáy**. Hệ quả đã đo trên trang thật ở 1440 / 1920 / 2560 px: Projects (mô tả 3 dòng) trông cân, Tools (mô tả 2 dòng) khối chữ và vạch chỉ ở nửa dưới, nửa trên trống, trông lệch. Độ cân đang **phụ thuộc số dòng của mô tả**.

Người vận hành chốt phương án **E** (2026-12-12):

1. **Vạch dọc cao bằng đúng chiều cao khối tiêu đề** (cả hàng), mô tả **căn giữa theo chiều dọc** cạnh vạch. Dù mô tả 2 hay 3 dòng, hai trang trông như nhau. Nếu mô tả cao hơn tiêu đề thì hàng giãn theo và vạch cao theo khối cao hơn.
2. **Đều nhịp khoảng cách** đường dẫn → kicker → tiêu đề: hiện khoảng từ đường dẫn tới kicker lớn hơn từ kicker tới tiêu đề vì vùng bấm 44 px của đường dẫn nằm phía trên chữ. Giữ vùng bấm 44 px, **bù bằng lề âm hoặc padding** để khoảng nhìn thấy giữa chữ đường dẫn và chữ kicker bằng khoảng nhìn thấy giữa chữ kicker và đỉnh chữ tiêu đề (±2 px).

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (ADR-079, ADR-084), §2.2, [AGENTS §5](../../AGENTS.md) mục 1, 7; `docs/92` UI-14, UI-16 (so cạnh anh em). Mã: `src/styles/content.css` khối "The listing hero precedes the cards" (`.page-hero:has(+ .section)`, dòng ~90–115, `@media (min-width: 651px)`: `align-items: end`, mô tả có `border-inline-start`), `.site-breadcrumb` (dòng ~24–46). Không đổi HTML.

## 3. Phạm vi và bước

1. Máy tính (≥ 651 px): `align-items: stretch` cho hàng tiêu đề / mô tả; mô tả `display: flex; align-items: center` và giữ `border-inline-start: 2px solid var(--color-primary)`, `margin-top: 0`. Kicker và đường dẫn vẫn chiếm cả hàng như hiện nay.
2. Điện thoại (≤ 650 px): giữ như hiện nay (một cột, khoảng 16 px giữa tiêu đề và mô tả; không có vạch dọc).
3. Nhịp khoảng cách: đo bằng trình duyệt khoảng từ **đáy chữ đường dẫn** tới **đỉnh chữ kicker**, và từ **đáy chữ kicker** tới **đỉnh chữ tiêu đề dòng đầu**; chỉnh để chênh ≤ 2 px ở 1440, 1920, 2560 px và 390 px. Không giảm vùng bấm của đường dẫn.
4. Đo: ảnh `/projects/` và `/tools/` ở 1440 và 2560 px (mở xem); số đo: chiều cao vạch dọc = chiều cao hàng tiêu đề (±2 px), tâm dọc của khối mô tả trùng tâm dọc của hàng (±2 px), cho cả Projects (mô tả 3 dòng) và Tools (2 dòng); thử mô tả giả 1 dòng và 5 dòng trong trình duyệt (chỉ đổi DOM) không vỡ và không tràn; EN và `?lang=vi`; Preview Website trong Admin (1440, 1280, 768, 390) khớp.
5. `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** đổi hero trang chi tiết, đường dẫn (HTML), chữ, kicker, token; thêm chữ mới; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Projects và Tools: vạch dọc cao bằng tiêu đề, mô tả căn giữa; hai trang trông cân như nhau.
- [ ] Khoảng cách đường dẫn → kicker → tiêu đề đều (±2 px) ở các cỡ đo.
- [ ] Mô tả 1 dòng và 5 dòng không vỡ bố cục; không cuộn ngang; EN và VI.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–5; mỗi bước có commit `wip(GD3-68 bước k)` riêng. Bước 1–2: CSS desktop + test hồi quy mobile; bước 3: đo nhịp; bước 4: đo, thử 1/5 dòng, mở ảnh và kiểm Preview; bước 5: checklist + `verify:admin`. **Đã sửa Nên sửa 1 của review:** bỏ `margin-top` khỏi `h1` desktop, chuyển đúng khoảng đó sang `margin-bottom` của kicker, bổ sung test và đo lại.
- Người code · đã dùng trước / sau: Codex · giao diện phiên làm việc không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/68-hero-can-chieu-cao` · bản được review `df418ba`; commit cuối là commit sửa review và cập nhật báo cáo này.
- File đã đổi: `src/styles/content.css`; `src/site/shell.test.ts`; file đề bài này (chỉ mục 5).
- Test liên quan sau sửa review: `npx vitest run src/site/shell.test.ts` **đạt 9/9**.
- `verify:admin` sau sửa review: **Đạt** — typecheck; 85 file / 726 test đạt; build đạt; Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - Sửa review, trình duyệt thật có `cacheStorage`: desktop 1440 / 1920 / 2560, EN + VI. So với **hộp tiêu đề**, chiều dài vạch **lệch 16 px → 0 px** và tâm mô tả **lệch 8 px → 0 px**. Projects và Tools cùng kết quả; không cuộn ngang.
  - Nhịp đường dẫn → kicker / kicker → tiêu đề: desktop **18 / 16,8 px** (chênh 1,2 px), mobile 390 **18 / 17,8 px** (chênh 0,2 px), trước → sau không đổi vì đã đạt ngưỡng; vùng bấm đường dẫn giữ **44 × 44 px**.
  - Sau sửa review, mô tả giả 1 dòng và 5 dòng: sai lệch vạch / hộp tiêu đề và tâm đều **0 / 0 px**; chiều cao tương ứng 117,6 px và 165 px; cả hai trang không tràn ngang.
  - Đã mở ảnh Projects và Tools ở 1440 / 2560: vạch và khối chữ cân giống nhau giữa hai màn anh em. Preview Website 1440 / 1280 / 768: sai lệch vạch và tâm 0 px; 390 giữ một cột, không vạch; cả bốn mốc không cuộn ngang.
- **Chữ in mới đến từ đâu (E-012):** không có; chỉ đổi CSS bố cục và test.
- **Checklist giao diện từng mục:**
  - `ui-guidelines` §9: (1) đạt `verify:admin`; (2) đạt EN/VI ở desktop, 900 và ≤650, đi Tab bằng bàn phím thấy focus 3 px; (3) đạt — 360 px không cuộn ngang, không ảnh thiếu `alt`, link VI giữ `lang=vi` (nút EN bỏ tham số đúng chức năng đổi ngôn ngữ); (4)–(5) không áp dụng, không đổi tài liệu in/theme; (6) đạt — Preview Website ở 1440/1280/768/390 đồng bộ và Fit render đúng độ rộng; (7)–(10) không áp dụng, không đổi Portfolio/tài liệu.
  - `docs/92` §2: (1) đã chạy đủ Website §9; (2) đã đọc và áp UI-14 (mọi cỡ không tràn) + UI-16 (so cạnh Projects/Tools và so trực tiếp hộp `h1` với vạch/mô tả, nay lệch 0 px); (3) đã kiểm trang công khai và iframe Preview thật, không có toggle mới; (4) đã thử nội dung thật EN/VI và mô tả giả 1/5 dòng; (5) có số đo vạch, tâm, nhịp và overflow ở trên; (6) file dùng chung đổi là `content.css`, không đổi token/theme/Vite; (7) không tìm thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: bước 3 không thêm lề âm/padding vì số đo mốc đã chênh 1,2 px desktop và 0,2 px mobile, đạt sẵn yêu cầu ≤2 px; thêm hiệu chỉnh sẽ là thay đổi dư thừa. Không có khác biệt khác.
- Câu hỏi: không.

## 6. Review của Claude

**Review 2026-12-12 (commit `df418ba`): chưa có "Phải sửa"; còn 1 "Nên sửa". Preview Website trong Admin chưa đo lần này (cùng CSS, cần phiên đăng nhập); Claude đo ở vòng review hai nếu cần.**

Đã kiểm trên bản chạy thật (EN và VI, 1440 / 1920 / 2560 / 390 px, hai trang): không cuộn ngang; vạch dọc cao bằng hàng và co giãn theo mô tả (thử mô tả giả 1 dòng và 5 dòng: không vỡ); điện thoại một cột, khoảng 17 px giữa tiêu đề và mô tả.

- **Nên sửa 1 (UI-16, so cạnh tiêu đề và vạch):** vạch dọc và khối mô tả đang cao theo **hàng** chứ chưa theo **khối tiêu đề**: `h1` còn `margin-top: var(--space-4)` (`.page-hero h1`, dòng ~75) nằm trong hàng, nên hàng bắt đầu ở y = 227,8 trong khi hộp tiêu đề bắt đầu ở y = 243,8 (và đáy cùng 361,4). Hệ quả đo được ở 1440 / 1920 / 2560 px, cả hai trang: vạch dài hơn hộp tiêu đề 16 px ở phía trên (đầu vạch gần chạm dòng kicker), tâm mô tả cao hơn tâm hộp tiêu đề **8 px** (số "0 / 0 px" trong báo cáo đo theo hàng, không phải theo tiêu đề). Sửa: trong bố cục hai cột này đặt `margin-top: 0` cho `h1` và chuyển khoảng 16 px đó thành lề dưới của kicker (hoặc `gap` của lưới) để khoảng kicker → tiêu đề giữ nguyên; sau đó vạch = hộp tiêu đề, tâm mô tả trùng tâm hộp tiêu đề (≤ 1 px), kiểm lại mô tả giả 1 và 5 dòng và nhịp khoảng cách ở các cỡ.

Checklist: Website §9.1, §9.3 đạt (theo báo cáo và đo); §9.6 chờ đo preview; `docs/92` §2.2 so cạnh có mục nêu trên (UI-16).


**Review lần 2 2026-12-12 (commit `09af046`): ĐẠT sạch.** Đo bản chạy thật EN và VI, 1440 / 2560 / 390 px, Projects và Tools: hộp mô tả trùng hộp tiêu đề (đầu và đáy chênh 0 px), tâm mô tả trùng tâm tiêu đề (0 px), kicker → tiêu đề 16 px, không cuộn ngang; mô tả giả 1 và 5 dòng không vỡ (vòng 1). Ảnh Tools ở 1440 px: vạch cao bằng tiêu đề. Preview Website trong Admin chưa đo (cùng CSS). Codex báo `verify:admin` 726 test đạt.