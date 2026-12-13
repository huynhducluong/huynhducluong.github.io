# 96 — Sổ theo dõi token

> Mục đích: biết khoảng token mỗi lần giao code tốn để chọn người code, tránh bị ngắt giữa chừng ([E-007](91-error-bank.md#e-007)). Số do người vận hành đọc trên giao diện Codex / Claude nên chỉ gần đúng; **xem xu hướng**, không xem từng dòng.
> **Không thêm lượt nhắn:** người vận hành ghi % **trong tin nhắn sẵn có**: lúc giao (`token: N%`) và lúc báo xong (`token sau: N%`). Claude ghi vào đây khi review. Ngưỡng chọn người code ở [docs/tasks/README](tasks/README.md#chọn-người-code-và-đổi-giữa-chừng) chỉnh theo sổ này.
> **Hai hạn mức khác nhau, theo dõi riêng:** Codex hiện **% còn lại**, Claude hiện **% đã dùng**. Cột "Tốn" chỉ so được **trong cùng một bảng**.
> **Mốc từ BCE** (cùng cách giảm token): đề bài Nhỏ ~5–15 %, Vừa ~25–35 %, Lớn ~30 % trở lên mỗi lượt. Đề bài Vừa nên giao Claude khi còn ≤ ~60 % đã dùng.

## Dự báo token cho đề bài sắp giao (Claude ghi khi giao, đối chiếu khi người vận hành báo "xong")

> Cách ước: lấy **trung vị theo cỡ** của các lượt Claude — cửa sổ code đã đo ở bảng dưới (Nhỏ ~1 – 5 %, trung vị ~4 %; Vừa ~4 – 12 %, trung vị ~9 %; Lớn ~6 – 15 %), cộng **~2 – 4 % cho mỗi lượt sửa** nếu review có "Phải sửa" (khoảng 1 trên 2 đề bài giao diện), và **cộng thêm khi đề bài có công cụ đo mới, nhiều màn hình hoặc nhiều ngôn ngữ**. Đây là **ước lượng**, không phải cam kết; dự báo của Claude (phiên review / thiết kế) **không đo được** từ phía Claude, người vận hành đọc % hạn mức trước / sau một lượt review nếu muốn biết.

| Đề bài | Cỡ | Dự báo tốn (Claude — cửa sổ code) | Lượt sửa dự kiến | Vì sao |
|---|---|---|---|---|
| GD3-23 màu từ logo | Vừa | **~10 % (8 – 14 %)** | +3 % nếu có sửa | hàm trích màu + UI + công cụ đo + test; ràng buộc CSS không tăng có thể thêm việc |
| GD3-26 Project index phân trang | Vừa | **~10 % (7 – 13 %)** | +4 % | phân trang ba layout, công cụ đo mới, Admin / bút chì, snapshot |
| GD3-30 ảnh tài liệu + cỡ thẻ index | Vừa | **~9 % (6 – 12 %)** | +3 % | ba loại tài liệu, công cụ đo mới, CSS index |
| GD3-32 trang chủ tablet / laptop / header | Vừa | **~8 % (6 – 14 %)** | +3 % | nhiều cỡ màn hình, ảnh 5:4, header mọi cỡ (loại việc hay vượt dự báo) |
| GD3-39 thanh công cụ CV / Portfolio | Nhỏ | **~7 % (5 – 11 %)** | +2 % | hai trang, dùng lại thanh có sẵn, công cụ đo; GD3-36 tốn gấp đôi dự báo nên ước nới |
| GD3-38 preview cao đúng + nút hero | Nhỏ | **~4 % (2 – 6 %)** | +1 % | hai sửa nhỏ + một công cụ đo preview |
| GD3-36 CV / Portfolio vừa điện thoại | Nhỏ | **~5 % (3 – 8 %)** | +2 % | co trang trên màn hình, công cụ đo có sẵn |
| GD3-37 CV escapeHtml | Nhỏ | **~3 % (2 – 5 %)** | +1 % | sửa và test ký tự đặc biệt |
| GD3-40 link web trong Cover Letter | Nhỏ | **~6 % (4 – 9 %)** | +2 % | dùng lại hàm link; chuyển CSS chung, preview Admin, mở rộng công cụ đo |
| GD3-41 Admin điện thoại sửa được | Nhỏ | **~5 % (3 – 9 %)** | +2 % | sửa CSS một khối, công cụ đo mới ở nhiều màn |
| GD3-42 ảnh nhẹ hơn | Vừa | **~10 % (7 – 15 %)** | +3 % | hàm nén + ba đường tải lên + hành động Optimize + test + đo dung lượng PDF |
| GD3-43 đóng tab CV | Vừa | **~10 % (7 – 15 %)** | +3 % | ba việc độc lập, ba trang công khai, công cụ đo trạng thái lỗi |
| GD3-44 sửa Portfolio chữ và khung | Lớn | **~15 % (10 – 22 %)** | +5 % | năm việc, nhiều layout, đo-rồi-nới + bộ đếm Admin, snapshot; người code mới (Codex) nên ước nới |
| GD3-45 Cover Letter bản in, số từ, tên lạc, tên file | Vừa | **~15 % (10 – 25 %)** | +5 % | Codex: GD3-44 dự báo 15 % nhưng dùng 42 % (gấp 2,8), nên ước nới; bốn việc nhỏ, một đo Admin |
| GD3-46 Admin Credentials hàng lệch, tick sẵn, Download | Nhỏ | **~10 % (6 – 18 %)** | +3 % | hai chỗ CSS, một mặc định, một mục menu, quét chỗ tương tự |
| GD3-47 Portfolio Credentials dòng nhãn / giá trị | Nhỏ | **~12 % (8 – 20 %)** | +4 % | hàm cắt câu có test, trình dựng và CSS cho mọi layout Credentials EN / VI |
| GD3-48 History hiện 20 bản | Nhỏ | **~7 % (4 – 12 %)** | +3 % | truy vấn giới hạn + ba chỗ nút / hộp thoại + test |
| GD3-49 Portfolio trang công cụ kiểu Flow | Vừa | **~20 % (12 – 30 %)** | +6 % | một layout, ba trường hợp thiếu dữ liệu, chữ rút gọn; Codex thường dùng 2,5 – 3 lần ước tính |
| GD3-50 Overview Images vào Needs attention | Nhỏ | **~6 % (4 – 12 %)** | +2 % | một thẻ, một hàng, một test; Codex thường dùng 2,5 – 3 lần ước tính |
| GD3-51 Automation sức chứa và thẻ bước | Vừa | **~18 % (10 – 30 %)** | +5 % | chia trang Classic, Workflow 3 dòng, đo ca đầy ở mọi layout |
| GD3-52 CV thẻ công cụ thẳng hàng | Nhỏ | **~5 % (3 – 10 %)** | +2 % | CSS và một test |
| GD3-53 Dọn ba mục Nên sửa | Nhỏ | **~4 % (2 – 8 %)** | +2 % | hai điều kiện cảnh báo và một so khớp gần trùng, có test |
| GD3-54 Flow tên dài: thu ảnh | Nhỏ | **~6 % (4 – 10 %)** | +3 % | một bước đo trong trình duyệt và test; mục này đã lặp ba vòng ở GD3-53 |
| GD3-55 Credential một kiểu, khung ảnh Workflow | Vừa | **~10 % (6 – 18 %)** | +3 % | một hàm tách mô tả, một bố cục CSS, đo ca nhiều bước |
| GD3-56 Trang Profile: thẻ năng lực, số năm | Nhỏ | **~8 % (5 – 14 %)** | +3 % | đưa ngày Experience vào dữ liệu Portfolio, một chỉ số, một mục chọn Admin |
| GD3-57 Cover Letter vào Trash | Vừa | **~22 % (14 – 35 %)** | +6 % | migration, trigger khóa Final, Edge Function, Trash UI và test; Codex thường dùng 2,5 – 3 lần ước tính |
| GD3-58 Thẻ thư: dòng phụ | Nhỏ | **~4 % (2 – 8 %)** | +2 % | một hàm dựng dòng và test |
| GD3-59 Khóa PDF công khai | Vừa | **~16 % (10 – 30 %)** | +5 % | cờ trong dữ liệu, công tắc Admin, trang công khai, in, test |
| GD3-60 Thẻ năng lực dạng chip | Nhỏ | **~5 % (3 – 10 %)** | +2 % | tái dùng `tagList`, một đoạn CSS, đo 2 / 3 nhóm EN và VI |
| GD3-61 Trash: dòng phụ hàng thư | Nhỏ | **~3 % (2 – 6 %)** | +1 % | dùng lại hàm `coverLetterCardSubtitle`, một test |
| GD3-62 Trang chủ Blueprint bốn khối | Vừa | **~16 % (10 – 28 %)** | +5 % | một file CSS lớn, bốn khối × điện thoại và ba màn hình máy tính, đo ma trận cỡ điện thoại |
| GD3-63 Trang con Projects / Automation Blueprint | Nhỏ | **~9 % (5 – 16 %)** | +3 % | hai file CSS, bốn trang × điện thoại và máy tính, EN / VI |
| GD3-14 Ô Hero tagline + migration | Vừa | **~14 % (8 – 24 %)** | +5 % | migration, repository, Admin, hero, test |
| GD3-64 Trang con: Admin, đường dẫn, thẻ danh sách | Vừa | **~13 % (8 – 22 %)** | +4 % | bốn trang × điện thoại và máy tính, hàm đường dẫn có test |
| GD3-65 Đầu trang và chân trang thống nhất | Vừa | **~12 % (7 – 20 %)** | +4 % | trang chủ và trang con, hai cỡ chính và 320 px, cơ chế cuộn dùng chung |
| GD3-66 Admin: nút đọc sau await | Nhỏ | **~5 % (3 – 10 %)** | +2 % | hai chỗ sửa, vài test, rà soát `src/admin` |
| GD3-67 Gỡ ô Professional focus | Nhỏ | **~6 % (3 – 11 %)** | +2 % | repository, form, validation, test; không migration |
| GD3-68 Hero trang danh sách căn theo chiều cao | Nhỏ | **~5 % (3 – 9 %)** | +2 % | một khối CSS, đo ở ba cỡ và mô tả 1 / 5 dòng |
| GD3-69 Link thẻ công cụ trang chủ, nút quay lại | Vừa | **~9 % (5 – 15 %)** | +3 % | trang chủ, CV, Portfolio, nhãn EN / VI, kiểm referrer |
| GD3-70 Cover Letter: ghi chú Position title | Nhỏ | **~3 % (2 – 6 %)** | +1 % | một ghi chú dưới ô, vài test, đo hàng không lệch |
| GD3-71 Trang in: thẻ trạng thái thẳng hàng | Nhỏ | **~5 % (3 – 9 %)** | +2 % | một khối CSS dùng chung, đo ba tài liệu có / không thanh cuộn |
| GD3-72 Bản tĩnh bước 1: chụp dữ liệu và ảnh | Vừa | **~12 % (7 – 20 %)** | +4 % | kịch bản mới, tải ảnh, viết lại URL, test hàm thuần, sửa CI |
| GD3-73 Bản tĩnh bước 2: đọc bản chụp trước | Vừa | **~14 % (8 – 24 %)** | +5 % | tầng đọc dùng chung, bảy trang, nhiều nhánh test, chạy thật với chặn mạng |
| GD3-74 Hero STACK ba phần mềm + một công nghệ | Nhỏ | **~3 % (2 – 6 %)** | +1 % | một hàm thuần, test nhánh thiếu dữ liệu |
| GD3-75 Đăng nhập Admin email trống | Nhỏ | **~5 % (3 – 9 %)** | +2 % | màn đăng nhập, script đặt mật khẩu, test; không đụng quyền |
| GD3-76 Bản tĩnh 3a: mô hình trang thuần | Vừa | **~14 % (8 – 24 %)** | +5 % | tách năm trang, bản so sánh HTML trước / sau, test hàm thuần |
| GD3-77 Bản tĩnh 3b: dựng trước HTML + SEO | Lớn | **~22 % (13 – 36 %)** | +8 % | kịch bản mới, thẻ meta, đường dẫn thật, tiếp quản không nháy, chạy thật nhiều kịch bản |
| GD3-78 Bản tĩnh 4: robots, sitemap, 404 | Vừa | **~10 % (6 – 17 %)** | +3 % | kịch bản tạo tệp, trang 404 song ngữ, thẻ CV / Portfolio, test, chạy thật |
| GD3-79 Bản tĩnh 5: logo, biểu tượng tab, ảnh chia sẻ | Lớn | **~18 % (10 – 30 %)** | +6 % | hàm logo, đầu trang, kịch bản dựng PNG với phông, phụ thuộc mới, tương phản theo preset |
| GD3-35 CV / Portfolio công khai tiếng Việt | Nhỏ | **~5 % (3 – 8 %)** | +2 % | hai trang, công tắc, công cụ đo |
| GD3-34 khung ảnh + Editorial (ADR-052, 053) | Vừa | **~7 % (5 – 10 %)** | +2 % | CSS nhiều layout + công cụ đo tràn có sẵn |
| GD3-33 sức chứa index theo nội dung | Nhỏ | **~6 % (4 – 9 %)** | +2 % | hàm ước dòng + chia trang, công cụ index có sẵn |
| GD3-31 tương phản mọi bộ màu | Nhỏ | **~4 % (3 – 6 %)** | +2 % | hàm màu + token website + test quét |
| GD3-29 bảng tên không chẻ chữ | Nhỏ | **~3 % (2 – 5 %)** | +1 % | một khối CSS `home.css` + test; phép đo có sẵn (ước nới hơn vì GD3-28 vượt dự báo) |
| GD3-28 màn ngang thấp | Nhỏ | **~3 % (2 – 4 %)** | +1 % | một khối CSS `home.css` + test; phép đo có sẵn |
| GD3-27 link web CV / Portfolio | Vừa | **~7 % (5 – 10 %)** | +3 % | hai trình dựng, nhiều layout bìa / kết, công cụ đo mới + PDF |
| GD3-25 ô SHEET + header kính mờ | Nhỏ | **~4 % (3 – 6 %)** | +2 % | CSS `home.css`, một trình nghe cuộn, test; phép đo có sẵn |
| GD3-24 meta hàng cắt gọn | Nhỏ | **~3 % (2 – 5 %)** | +2 % | một khối CSS + phép đo ở 6 độ rộng + `shots --stress` |
| GD3-14 Hero tagline + migration | Vừa | **~9 % (7 – 12 %)** | +3 % | field Admin + migration + test; có bước tay của người vận hành (không tính token) |
| N10 chữ bị cắt "…" (chưa có đề bài) | Vừa | **~8 – 10 %** | +3 % | phụ thuộc phương án (bộ đếm ký tự trong Admin) |
| Thay email trong bootstrap-admin.sql (chưa giao) | Nhỏ | **~1 – 2 %** | 0 | một file SQL |

## Codex (% còn lại)

| Ngày | Đề bài / lượt | Cỡ | Còn trước | Còn sau | Tốn | Ghi chú |
|---|---|---|---|---|---|---|
| 2026-11-15 | GD2-01 | Vừa | 95 % | 61 % | **~34 %** | Đề bài đầu theo quy trình mới; dịch 11 file docs (~780 dòng), 5 bước wip, không lượt sửa |
| 2026-11-15 | GD3-01 | Vừa | 61 % | 36 % | **~25 %** | N1: 3 sửa Admin, 12 file, 4 bước wip, không lượt sửa |
| 2026-11-15 | GD3-02 | Nhỏ | 36 % | 27 % | **~9 %** | N3a: CSS 2 file + test, 3 bước wip, không lượt sửa; đo bằng tools/portfolio-credentials-check.mjs |

## Claude — cửa sổ code (% đã dùng)

| Ngày | Đề bài / lượt | Cỡ | Đã dùng trước | Đã dùng sau | Tốn | Ghi chú |
|---|---|---|---|---|---|---|
| 2026-11-15 | GD3-03 | Lớn | 53 % | 56 % | **~3 %** | N3b: 13 file, 1 lượt (3 bước gộp một commit wip), không chạy đo trình duyệt (làm ở review); không lượt sửa |
| 2026-11-15 | GD3-04 | Lớn | 70 % | 76 % | **~6 %** | N2: 10 file, 5 bước wip, đo trên Admin thật; không lượt sửa. "Đã dùng trước" 70 % (không phải 56 %) vì % của Claude tính chung cả tài khoản: gồm cả phiên thiết kế / review chạy giữa hai đề bài |
| 2026-11-15 | GD3-05 | Vừa | 16 % | 28 % | **~12 %** | N5: 16 file, 5 bước wip, không lượt sửa; "trước" 16 % thấp hơn "sau" 76 % của GD3-04 vì hạn mức tài khoản đã làm mới giữa hai đề bài |
| 2026-11-15 | GD3-06 | Nhỏ | 37 % | 38 % | **~1 %** | N7: 3 file, 2 commit, không lượt sửa; Website bấm nhanh 3.880 → 22 ms |
| 2026-11-15 | GD3-07 | Vừa | 43 % | 50 % | **~7 %** | N6: link "▶ Video" Portfolio; đo bằng tools/portfolio-video-link-check.mjs |
| 2026-11-15 | GD3-08 | Nhỏ | 52 % | 53 % | **~1 %** | N8: lưới 2×2 lên đầu / xuống cuối, bỏ menu ⋯ ở Projects / Tools |
| 2026-11-15 | GD3-09 | Vừa | 60 % | 69 % | **~9 %** | N4a: bút chì sửa từ preview Portfolio (chỉ ô của form Portfolio) |
| 2026-11-15 | GD3-10 | Vừa | 6 % | 10 % | **~4 %** | N11: chi tiết trình bày Portfolio; đo bằng tools/portfolio-detail-check.mjs |
| 2026-11-15 | GD3-11 | Nhỏ | 12 % | 17 % | **~5 %** | N9: chỉ số dự án (số lớn + đơn vị nhỏ) |
| 2026-11-17 | GD3-12 | Lớn | 16 % | 31 % | **~15 %** | N12: trang chủ Blueprint (nền, hero, điện thoại); đo bằng tools/home-viewport-check.mjs |
| 2026-11-17 | GD3-13 | Vừa | 15 % | 24 % | **~9 %** | N12: thẻ dự án SHEET + chip lọc |
| 2026-11-24 | GD3-15 | Vừa | | | |
| 2026-11-24 | GD3-16 | Nhỏ | | | |
| 2026-11-24 | GD3-17 | Nhỏ | 43 % | 47 % | **~4 %** |
| 2026-11-24 | GD3-18 | Nhỏ | | | |
| 2026-11-24 | GD3-19 | Nhỏ | | | |
| 2026-11-24 | GD3-20 | Nhỏ | | | |
| 2026-11-24 | GD3-21 | Nhỏ | | | |
| 2026-11-24 | GD3-22 | Nhỏ | | | |
| 2026-11-24 | GD3-23 | Vừa | 80 % | 84 % | **~4 %** (dự báo 10 %); lượt sửa 2: 4 % → 9 % (~5 %, dự báo 2 %) |
| 2026-11-24 | GD3-24 | Nhỏ | | | |
| 2026-11-24 | GD3-25 | Nhỏ | 22 % | 25 % | **~3 %** (dự báo 4 %) |
| 2026-11-28 | GD3-26 | Vừa | 13 % | 18 % | **~5 %** (dự báo 10 %) |
| 2026-11-28 | GD3-28 | Nhỏ | 8 % | 14 % | **~6 %** (dự báo 3 %) |
| 2026-11-28 | GD3-29 | Nhỏ | 0 % | 14 % | **~14 %** (dự báo 3 %); lượt sửa 16 % → 17 % (~1 %, dự báo 2 %) |
| 2026-11-29 | GD3-30 | Vừa | 20 % | 29 % | **~9 %** (đúng dự báo); lượt sửa 33 % → 36 % (~3 %) |
| 2026-11-29 | GD3-33 | Nhỏ | 47 % | 51 % | **~4 %** (dự báo 6 %) |
| 2026-11-29 | GD3-34 | Nhỏ | | | |
| 2026-11-29 | GD3-32 | Vừa | | | |
| 2026-11-29 | GD3-35 | Nhỏ | 71 % | 75 % | **~4 %** (dự báo 5 %) |
| 2026-11-29 | GD3-36 | Nhỏ | 0 % | 10 % | **~10 %** (dự báo 5 %; hạn mức vừa làm mới) |
| 2026-11-29 | GD3-38 | Nhỏ | | | |
| 2026-11-29 | GD3-39 | Nhỏ | | | |
| 2026-11-29 | GD3-37 | Nhỏ | | | |
| 2026-11-29 | GD3-31 | Nhỏ | 40 % | 43 % | **~3 %** (dự báo 4 %) |
| 2026-11-28 | GD3-27 | Vừa | | | |
| 2026-11-17 | GD3-14 | Vừa | | | | N12: ô Hero tagline Admin + migration |
| 2026-12-06 | GD3-44 (Codex) | Lớn | 100 % còn | 58 % còn | **~42 %** (dự báo 15 %; Codex dùng gấp ~2,8 lần ước tính) |
| 2026-12-06 | GD3-44 sửa lần 1 – 2 (Codex) | Nhỏ | 58 % còn | 54 % còn, rồi 50 % còn | **~8 %** (hai lượt sửa); tổng GD3-44 **~50 %** |
| 2026-12-06 | GD3-45 Cover Letter (Codex) | Vừa | 50 % còn | 43 % còn | **~7 %** (dự báo 15 %; ít hơn vì một mảng logic thuần) |
