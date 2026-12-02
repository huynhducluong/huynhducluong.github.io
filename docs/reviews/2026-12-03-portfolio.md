# Review tab Portfolio (docs/97, ADR-046) — 2026-12-03

Commit đã review: `6ff8c89` (bản đã publish, đọc qua trình dựng thật; dữ liệu giống web công khai). Phần Admin đo sau khi người vận hành đăng nhập lại (xem §1 dòng 1, 4 và §5).

**Kết luận tạm: CHƯA ĐẠT.** In ra đúng khổ, không tràn trang, ảnh đủ, link sống; nhưng nhiều đoạn chữ bị cắt giữa câu, vài chỉ số tràn khỏi khung, và trang công cụ còn chữ giữ chỗ.

## 1. Claude đã đo (trang công khai, EN và VI)

| Nhóm | Kết quả | Bằng chứng |
|---|---|---|
| 2. Bản in / trang công khai | **Đạt phần khổ giấy, chưa đạt phần chữ** | 26 trang A4 ngang 297 × 210, không trang tràn, `findPortfolioLayoutIssues` rỗng, 61 ảnh không hỏng và đều có `alt`, 12 link `/URI` (6 video, CV, trang chủ, email) giữ `?lang=vi`. **Nhưng** công cụ mới `portfolio-text-fit-check`: 11 đoạn tóm tắt bị cắt giữa câu (EN), 3 chỉ số tràn khỏi khung xanh (EN), 9 chữ giữ chỗ |
| 3. Font, màu, kích thước | **Đạt** | Một họ chữ (Be Vietnam Pro); chữ nhỏ nhất 7 pt; không chữ nào dưới 4,5 : 1 trên nền phẳng (công cụ báo số trang `01 / 26` ở bìa 1,29 nhưng đó là chữ trắng trên nền xanh, nhìn bằng mắt đạt; ghi nhận công cụ) |
| 5. EN và VI | **Chưa đạt** | VI không còn từ tiếng Anh thường, nhưng nhãn **"Step 1 / 2 / 3"** của công cụ vẫn tiếng Anh trong bản VI |
| 7. Máy đọc (ATS) | **Chưa đạt nhẹ** | `pdftotext`: EN 2.744 từ, VI 3.713 từ, đọc được; còn chữ giữ chỗ "HDL" (W-85); PDF **23,5 MB**, sát giới hạn 25 MB của email |
| 8. Riêng tư và ổn định | **Đạt phần đo được** | Không lộ dữ liệu Admin, không lỗi console; mất kết nối đã báo đúng từ GD3-43. Bản publish hiện chưa có trang Credentials nên không có giấy tờ cá nhân trong PDF |
| 1. Admin khớp đầu ra | **Đạt phần đo được** | Admin chọn 19 dự án = 19 trang dự án trong preview; 2 công cụ = 2 trang; index 2 trang; tổng 26 trang như bản đã publish; layout đang chọn: bìa ngang, hồ sơ chân dung, index lưới ảnh, dự án "evidence" (Technical), kết cổ điển. Chưa đo Save draft → tải lại (cần ghi dữ liệu: bạn test, P4) |
| 4. UI trong Admin | **Đạt phần đo được** | `portfolio-edit-markers-check`, `portfolio-detail-check`, `portfolio-credentials-check`, `portfolio-video-link-check`, `portfolio-selection-check`, `dialog-backdrop-check`, `preview-language-check` đều All PASS; chữ dài ở ba màn hình mục tiêu và 1180 chỉ "cắt có tooltip" (nhãn "In Portfolio" ẩn có chủ ý ở hàng hẹp); không lỗi console. Chưa chạy lại đủ 16 mục §14. **Lưu ý:** `portfolio-detail-check` đạt dù chỉ số tràn khung xanh, vì nó không đo chữ ra ngoài khung (xem §2.2) |

## 2. Lỗi tìm được

1. **Cắt giữa câu (W-19, W-22 mở rộng, W-86):** **11 / 19 dự án** (EN) và 4 / 19 (VI) có đoạn tóm tắt bị cắt bằng "…" ở cột xanh của layout Technical (giới hạn 6 dòng; đoạn dài 212 – 271 ký tự). Ví dụ trang 9: "…BIM is applied during the basic design stage to…". Cột xanh còn trống phía dưới nên có chỗ để hiện đủ.
2. **Chỉ số tràn khung (W-87):** trang 9 "Site infrastructure" nhô 40 px ra khỏi cột xanh; trang 22 và 23 "Construction drawing design" nhô 29 px. Công cụ hiện có không bắt được.
3. **Chữ giữ chỗ in ra (W-88):** trang 24 và 25 in "Step 1 / 2 / 3", ô kết quả "None", khung ảnh "PROJECT VISUALS COMING SOON"; trang 25 là **"Test tool"** (trùng nội dung công cụ trước).
4. **Định dạng số (W-89):** trang 8 in "≈143,1 m²" trong khi đoạn mô tả viết "143,051 m²": người đọc tiếng Anh hiểu 143,1 m² (một căn phòng). Số điện thoại in "0348299911" ở CV, Portfolio và "0348 299 911" ở Cover Letter.
5. **PDF nặng (W-90):** 23,5 MB cho 26 trang (ảnh); GD3-42 xử lý.

## 3. Nội dung cần bạn xác nhận (nhóm 6)

1. Bỏ **"Test tool"** khỏi Portfolio (và Homepage); nếu giữ "Bridge Deck Generator" thì điền các bước thật hoặc ẩn phần Workflow, thêm ảnh thật.
2. Sửa số trang 8: "≈143,1 m²" thành giá trị đúng (ví dụ "≈143.051 m²" hoặc "≈143 nghìn m²").
3. **Thì động từ:** dự án đang làm nhưng viết quá khứ ("Cai Nuoc - Dat Mui": "Led…") và dự án đã xong nhưng viết hiện tại ("Research and Development Center": "Lead…").
4. **Chức danh không đồng nhất:** "BIM Coordinator", "BIM Coordinator - Site Infrastructure", "BIM Modeling Team Leader & BIM Coordinator", "BIM Modeling Team Leader".
5. Bốn dự án cuối (15 – 17) có đoạn "Coordinated model overview / Supporting detail" nhưng chưa có đóng góp riêng; xác nhận chủ ý.
6. Số liệu dự án (tổng mức đầu tư, diện tích, số người): xác nhận được phép công khai.

## 4. Bạn test

| # | Làm gì | Đạt khi | Kết quả |
|---|---|---|---|
| P1 | Chrome: mở `/portfolio/` → Download PDF, **để mặc định** hộp thoại in | 26 trang A4 ngang; nền xanh và màu vẫn in; không mất mép | |
| P2 | In ra giấy ba trang: bìa, một trang dự án (ví dụ trang 9), trang công cụ | Chữ đọc thoải mái; ghi lại chỗ chữ bị cắt | |
| P3 | Bấm link trong PDF đã lưu (6 video, CV, trang chủ, email) | Mở đúng | |
| P4 | Admin › Portfolio › Projects & tools: tắt một dự án, đổi thứ tự một dự án; Save draft; tải lại | Preview đổi ngay, số trang và index đổi; sau tải lại còn nguyên; `/portfolio/` công khai **chưa** đổi. Trả lại như cũ | |
| P5 | Admin › Layouts: thử đổi layout bìa, layout dự án (mỗi loại một lần) | Preview đổi đúng, không chữ tràn; trả lại | |
| P6 | Admin › Appearance: thử 2 theme, bật / tắt overlay ảnh | Chữ đọc được trên mọi trang; trả lại | |
| P7 | Bật "Edit markers", bấm vài bút chì | Nhảy đúng ô cần sửa | |
| P8 | Mở `/portfolio/?lang=vi`, đọc hết 26 trang | Không còn tiếng Anh ngoài tên riêng và tên công cụ; câu tự nhiên | |
| P9 | Đọc §3 và quyết từng mục | Đã sửa hoặc chủ ý giữ | |
| P10 | Gửi thử PDF qua email cho chính bạn | Gửi được (dưới 25 MB); mở trên điện thoại được | |
| P11 | Đưa cho một người xem 30 giây | Nói được "điều phối BIM hạ tầng" và nhớ một dự án | |

**Tab Portfolio ĐẠT** khi lỗi §2 (1 – 3) đã sửa, P1 – P8 đạt, bạn đã xác nhận §3 và chấp nhận hoặc sửa W-89, W-90.

## 5. Quyết định và bước tiếp

- **W-86 chữ bị cắt: người vận hành chọn A** (2026-12-03): nới số dòng theo chỗ còn trống, cắt ở cuối câu khi vẫn dài, Admin hiện bộ đếm và cảnh báo.
- Tiếp theo: một đề bài sửa Portfolio gồm W-86, W-87, W-88, W-85 (và W-89 nếu bạn chốt cách ghi số); bạn chạy P1 – P11 và quyết §3 trong lúc đó.
