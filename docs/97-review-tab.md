# 97 — Nghiệm thu một tab của Career Hub (ADR-046, chốt 2026-11-28)

> Mục đích: biết khi nào một tab (CV, Portfolio, Cover Letter, Homepage…) **đạt**, không cần sửa gì nữa. Khác checklist `admin-ui-guidelines` §14 / `ui-guidelines` §9 (kiểm từng thay đổi code): đây là kiểm **cả tab trên dữ liệu thật**.

## 1. Cách dùng

- Mỗi mục ghi **Đạt / Không đạt / Không áp dụng** kèm **bằng chứng** (số đo, công cụ, ảnh trong `tmp/` không vào Git, hoặc xác nhận của người vận hành).
- **Claude** đo; **Bạn** (người vận hành) xác nhận mục đánh dấu "Bạn".
- **Tab ĐẠT** khi nhóm 1 – 5 và 8 đạt hết, nhóm 6 – 7 được người vận hành xác nhận. Ghi vào bảng kết quả §4 kèm ngày và commit.
- Sau khi đạt, thay đổi nào chạm tab chỉ mở lại **nhóm bị chạm**.
- Mục không đạt → dòng W-xx trong `docs/93` và đề bài; không sửa trong lúc review.

## 2. Tiêu chí chung

| # | Nhóm | Kiểm gì | Ai |
|---|---|---|---|
| 1 | Admin khớp đầu ra | Mọi trường / lựa chọn của tab hiện đúng trong preview và đầu ra (trang công khai hoặc PDF), kể cả bật / tắt và số đếm; thứ tự theo Profile / thư viện; Save draft → tải lại còn nguyên; đầu ra công khai chỉ đổi khi Publish | Claude |
| 2 | Bản in / trang công khai | Tài liệu: đúng khổ và số trang, không tràn, không trang trắng, lề đúng, chữ bôi chọn được, link bấm được, dấu tiếng Việt đúng, thử dữ liệu dài. Website: ma trận màn hình §2.2, không cuộn ngang | Claude |
| 3 | Font, màu, kích thước | Chỉ dùng token chung (§8.0 / tokens), không giá trị cứng; tương phản ≥ 4,5 : 1 với theme sáng, tối và màu từ logo | Claude |
| 4 | UI/UX trong Admin | `admin-ui-guidelines` §14 từng mục; ba màn hình mục tiêu và 1180, 768; bàn phím; hàng không lệch (`shots --stress`) | Claude |
| 5 | EN và VI | Bản VI không sót tiếng Anh, ngày tháng đúng định dạng, giá trị thiếu thì bỏ (không in "—") | Claude |
| 6 | Nội dung | Chính tả, thì câu nhất quán, không còn chữ giữ chỗ, không lặp thông tin, liên hệ đúng, ảnh đúng dự án | **Bạn** |
| 7 | Người tuyển dụng và máy đọc (ATS) | Copy chữ từ PDF ra theo thứ tự hợp lý; tên và liên hệ ở đầu; tên file tải về rõ ràng; đọc lướt 30 giây thấy được vai trò và điểm mạnh | Claude đo, **Bạn** duyệt |
| 8 | Riêng tư và ổn định | Không lộ thông tin riêng / dữ liệu Admin trên trang công khai; không lỗi console; mất mạng báo lỗi rõ, không mất bản nháp | Claude |

### 2.1 Ma trận trường (ADR-070, tiêu chí 1)

Mỗi tab có một bảng, lưu trong báo cáo review (`docs/reviews/`, không có dữ liệu riêng tư):

| Trường trong Admin | In ra ở đâu (trang / PDF / cả hai) | Điều kiện (layout, bật / tắt, EN / VI) | Kết quả |
|---|---|---|---|

- **Thiếu:** nhập hoặc bật một trường trong Admin mà bản publish không hiện (kể cả bị ẩn vì layout không có chỗ, hoặc bị rút gọn).
- **Dư:** đầu ra có chữ hay ảnh mà không lần được về trường Admin nào (ngoài chuỗi cố định của tài liệu qua `copy`).
- Trường **cố ý không in** (ghi chú riêng, dự án tham chiếu của Cover Letter, trường chỉ dành cho một layout) ghi cột "Điều kiện" và coi là đạt.
- Đo bằng dữ liệu có đủ trường (dữ liệu thử của người vận hành là chủ ý), so với bản **đã publish**; thiếu hay dư là **Phải sửa**, ghi W-xx.
- Áp từ review Homepage; CV, Portfolio và Cover Letter chạy bù khi mở lại tab. Portfolio có công cụ `node tools/portfolio-field-matrix.mjs`; CV, Cover Letter, Homepage làm bảng tay cho tới khi có công cụ tương tự.

## 3. Mục riêng theo tab

### 3.1 CV (làm trước)

- Đúng **2 trang A4** (`.cv-page`), không `.cv-page--overflow`, không báo "PDF export needs attention".
- Tab **Profile, Background, Projects & tools, Appearance**: Off / Compact / Detailed của dự án khớp bản in; số trách nhiệm đã chọn khớp; theme preset, Custom và màu từ logo khớp.
- Trang công khai `/cv/` khớp bản đã publish, EN và `?lang=vi`.
- Link điện thoại, email và link web (ADR-045) bấm được trong PDF.

### 3.2 Portfolio

- Đúng **A4 ngang 297 × 210**, số trang = bìa + hồ sơ + index + mỗi dự án chọn + công cụ chọn + (credentials) + trang kết; không trang tràn; `findPortfolioLayoutIssues` rỗng.
- **Không chữ nào bị cắt giữa câu** (`-webkit-line-clamp`), không chữ nào nhô khỏi khung, không chữ giữ chỗ in ra ("Step n", "None", "coming soon", tên công cụ thử): `node tools/portfolio-text-fit-check.mjs`.
- Tab **Content, Projects & tools, Layouts, Appearance** (và Edit markers): bật / tắt và thứ tự khớp bản in; chọn layout đổi đúng trang; theme và overlay ảnh đạt tương phản.
- Link video và link web bấm được trong PDF; EN và `?lang=vi` (không tiếng Anh trong bản VI).
- PDF **không nặng hơn 15 MB (người vận hành nâng đích từ 10 MB, 2026-12-12; bản đo hiện tại 14,4 MB)** sau GD3-42 (gửi được qua email); ảnh vẫn đủ nét.
- Có trang Credentials: không lộ số định danh, ngày sinh (E-008).

### 3.3 Cover Letter

- **Đúng 1 trang A4** (210 × 297), không tràn; **bản in của Draft giống preview trong Admin** (khối người gửi, ngày, mọi đoạn); thư Final giữ bản chụp người gửi cũ.
- Tab **Content, Evidence, Appearance, Notes**: mọi trường khớp preview; dự án / công cụ tham chiếu và ghi chú riêng **không in**; cặp màu công ty luôn đọc được (≥ 4,5 : 1).
- Kiểm tra trước Finalize: bắt chữ giữ chỗ, trường bắt buộc, tràn trang; lời khuyên số từ đúng sức chứa trang; cảnh báo khi còn tên công ty khác với công ty nhận.
- Vòng đời: Draft → Final khóa không sửa được → nhân bản thành Draft; Draft chưa từng Final xóa được; Final chỉ lưu trữ.
- **Riêng tư:** người chưa đăng nhập không đọc được thư (cơ sở dữ liệu từ chối, trang in chuyển sang đăng nhập); báo cáo review không ghi tên công ty, người nhận hay nội dung thư.
- PDF: một trang, chữ chọn được, link email và link web bấm được, tên file gợi ý rõ ràng.

### 3.4 Homepage / Website

Bổ sung khi tới lượt (giữ tiêu chí chung; thêm mục riêng của tab).

## 4. Kết quả nghiệm thu

| Ngày | Tab | Commit | Nhóm không đạt | Kết luận |
|---|---|---|---|---|
| 2026-12-06 | Cover Letter | `f435b73` | 1 (W-91), 2 nhẹ (W-92, W-93, W-94) | CHƯA ĐẠT — [báo cáo và bài test](reviews/2026-12-06-cover-letter.md) |
| 2026-12-12 | Homepage | `ddc3f8d` | không có mục đo được thất bại; người vận hành xác nhận **nhóm 6 và 7 đạt**, trả lời ba câu E-012 (Professional focus gỡ bỏ → GD3-67; "Portfolio PDF" giữ; "Vietnam" ở Experience VI để nguyên); nhóm 4 chưa chạy trọn §14 | **ĐẠT khi GD3-67 gộp** — [báo cáo](reviews/2026-12-12-homepage.md); còn W-126 (căn tiêu đề / mô tả hero, đang bàn) |
| 2026-12-12 | Portfolio | `d1f2469` | không (nhóm 1 – 5, 8 đạt; nhóm 4 chưa chạy trọn 16 mục §14) | **ĐẠT** — người vận hành chấp nhận PDF 14,4 MB (A) và xác nhận P1 – P11 đạt; [báo cáo](reviews/2026-12-12-portfolio.md) |
| 2026-12-10 | Cover Letter | `GD3-53` gộp | 1 (W-91 đã sửa, GD3-45), 2, 3, 7, 8 đo 2026-12-06 và lại ở review GD3-45; nhóm 4 đo phần đo được (chưa chạy lại trọn 16 mục §14) | **ĐẠT** — người vận hành xác nhận bài test **C1 – C11 đạt** (2026-12-10); Trash cho thư (GD3-57) là tính năng thêm, không chặn nghiệm thu |
| 2026-12-09 | Portfolio | `858cdf4` | còn W-108 (đang code GD3-55), W-109; ma trận trường đã đo 2026-12-10 ([báo cáo](reviews/2026-12-10-portfolio-field-matrix.md)): chữ không mất, còn W-111; Claude chưa đo lại nhóm 4 | CHƯA ĐẠT — người vận hành xác nhận bài test **P1 – P11 đạt** |
| 2026-12-03 | Portfolio | `6ff8c89` | 2, 5, 7 (nhóm 1, 4 chưa đo: cần đăng nhập Admin) | CHƯA ĐẠT — [báo cáo và bài test](reviews/2026-12-03-portfolio.md) |
| 2026-12-02 | CV | `GD3-43` gộp | không (nhóm 6 và bài test T1 – T10: người vận hành xác nhận **đạt**; W-80, W-81, W-83 đã sửa) | **ĐẠT** — [báo cáo và bài test](reviews/2026-12-01-cv.md); mở lại chỉ nhóm bị chạm. Còn ghi nhận: W-82 (đọc trên điện thoại), thứ tự chữ trong PDF cho máy đọc |
