# Review tab Cover Letter (docs/97, ADR-046) — 2026-12-06

Commit đã review: `f435b73` (Admin thật, dev server riêng, đăng nhập Admin; **chỉ đọc**: không lưu, không Finalize, không nhân bản, không lưu trữ thư nào). Báo cáo này **không ghi tên công ty, người nhận hay nội dung thư** (repo công khai); phần nội dung nhạy cảm chỉ nêu bằng lời chung.

**Kết luận tạm: CHƯA ĐẠT.** In đúng một trang A4, riêng tư an toàn, giao diện Admin ổn; nhưng bản in của thư Draft **khác preview** ở khối thông tin người gửi, lời khuyên số từ sai so với sức chứa trang, và bộ kiểm tra không bắt được tên công ty lạc từ thư mẫu.

## 1. Claude đã đo

| Nhóm | Kết quả | Bằng chứng |
|---|---|---|
| 1. Admin khớp đầu ra | **Chưa đạt** | Form và preview khớp cả 9 trường nội dung; ghi chú riêng không in; 2 dự án tham chiếu của Draft không in. **Nhưng** khối người gửi ở preview Admin ("Thu Duc City, Ho Chi Minh, Viet Nam") **khác** trang in `/cover-letter/?id=` ("Ho Chi Minh City, Viet Nam") của cùng thư Draft (W-91) |
| 2. Bản in | **Đạt** | A4 210 × 297, **1 trang**, không tràn (nội dung tới 266,9 mm trên 279 mm); PDF 28 – 35 KB, chữ chọn được; 4 link `/URI` ở Draft (email, trang chủ, CV, Portfolio), Final chỉ có email (đúng ADR-057); số điện thoại "0348 299 911" |
| 3. Font, màu, kích thước | **Đạt** | Chữ nhỏ nhất 8 pt (dòng link) / 9 pt; mười cặp màu công ty thử (vàng chanh, gần trắng, xanh neon, hồng, đen, đỏ cam…): chữ tối thiểu **5,31 : 1** ở cả mười, vì màu chữ tên và tiêu đề được bảo đảm tương phản (ADR-047) |
| 4. UI trong Admin | **Đạt phần đo được** | Chữ dài ở ba màn hình mục tiêu và 1180: chỉ "cắt có tooltip"; bốn tab bấm được trên điện thoại 360 – 430 px; không lỗi console. Bàn phím: 29 / 30 điểm dừng thấy viền, ô ngày (`input type=date`) chưa thấy viền khi đo, cần xem bằng mắt (C9). Chưa chạy lại đủ 16 mục §14 |
| 5. EN và VI | **Không áp dụng** | Thư chỉ có tiếng Anh (docs/cover-letter.md) |
| 7. Máy đọc (ATS) | **Đạt phần nội dung, chưa đạt tên file** | `pdftotext`: dòng đầu là tên, có email và số điện thoại, 294 – 297 từ. Tên file lưu ra lấy từ tiêu đề trang ("<công ty> - <chức danh> | <tên>"), dấu "|" đổi thành "_" (W-94) |
| 8. Riêng tư và ổn định | **Đạt phần đo được** | Người chưa đăng nhập đọc bảng thư: `permission denied`; mở `/cover-letter/?id=` khi chưa đăng nhập: chuyển sang trang đăng nhập, không lộ thư. Chưa đo khóa thư Final (cần ghi dữ liệu: bạn test, C7) |

## 2. Lỗi tìm được

1. **Bản in Draft ≠ preview (W-91):** trang in của thư Draft dùng người gửi mặc định cố định trong mã, còn preview Admin dùng hồ sơ hiện tại. Hôm nay khác nhau ở địa chỉ; sửa hồ sơ (số điện thoại, chức danh, địa chỉ) thì PDF Draft **không cập nhật** trong khi preview thì có. Thư Final chụp người gửi từ preview, nên PDF Draft và PDF Final của cùng một thư cũng lệch.
2. **Lời khuyên số từ sai sức chứa (W-92):** trang chứa được khoảng **278 từ nội dung chính** (thêm 40 từ vào thư hiện tại là tràn), nhưng kiểm tra chỉ cảnh báo "dài" khi trên 450 từ và gợi ý "250 – 400 từ". Người viết theo gợi ý sẽ tràn trang; Finalize bị chặn nhưng thông báo không nói vì sao hay còn bao nhiêu chỗ.
3. **Không bắt được tên công ty lạc (W-93):** thư Draft và thư Final đều còn một tên công ty (có "Ltd.") **khác** công ty nhận, rõ là từ thư mẫu. Kiểm tra chỉ bắt dấu `[…]`, TODO, TBC, nên vẫn báo "Ready".

## 3. Nội dung cần bạn xác nhận (nhóm 6)

1. **Sửa tên công ty lạc** trong đoạn mở đầu và đoạn "Why this company" của Draft. **Thư Final cũng chứa tên đó:** nếu thư Final đã gửi đi cho công ty thật, bạn nên kiểm xem người nhận có thấy không.
2. **Ngày thư** của Draft đã cũ khoảng hai tháng; đặt lại ngày gửi.
3. Thư nhắc "đã đính kèm CV và portfolio" trong khi cuối trang đã có link tới CV và Portfolio: xác nhận cả hai cùng có là chủ ý.
4. Địa chỉ người gửi: chọn **một** dạng cho mọi tài liệu (CV, Portfolio ghi quận Thủ Đức; thư mặc định ghi "Ho Chi Minh City"). Sau W-91 thư sẽ lấy từ hồ sơ.
5. Chức danh người gửi và cách xưng hô cuối thư ("Sincerely,"): xác nhận.

## 4. Bạn test

Ghi **Đạt / Không đạt** và ghi chú vào cột cuối.

| # | Làm gì | Đạt khi | Kết quả |
|---|---|---|---|
| C1 | Mở Draft, bấm **Print / PDF**, để hộp thoại in mặc định, lưu PDF | Đúng 1 trang A4; màu đủ; ghi lại **tên file** gợi ý | |
| C2 | So PDF với preview trong Admin, nhìn khối người gửi (địa chỉ, số điện thoại) | Giống nhau (hiện đang **khác**, W-91) | |
| C3 | Bấm email, trang chủ, CV, Portfolio trong PDF | Mở đúng | |
| C4 | Admin › Evidence: chọn thêm một dự án tham chiếu | Không in ra thư | |
| C5 | Admin › Appearance: thử cặp màu của một công ty thật | Chữ đọc được; PDF đúng màu; trả lại màu cũ | |
| C6 | Admin › Notes: gõ một ghi chú | Không in ra thư | |
| C7 | **Nhân bản thư Final** thành Draft thử, sửa một chữ, kiểm thư Final gốc không đổi, rồi **xóa Draft thử** | Final khóa không sửa được; nhân bản thành Draft sửa được; xóa được Draft chưa từng Final. **Không Finalize thư thử** (không xóa được, chỉ lưu trữ) | |
| C8 | Trên Draft thử (không lưu), thêm chữ cho đến khi báo tràn | Thấy báo tràn; nút Finalize bị chặn; ghi lại số từ lúc tràn | |
| C9 | Tab bằng bàn phím qua ô ngày | Thấy viền focus | |
| C10 | Gửi PDF cho chính bạn qua email, mở trên điện thoại | Mở được, link bấm được | |
| C11 | Đưa cho một người đọc 30 giây | Hiểu đúng vị trí ứng tuyển và lý do phù hợp | |

**Tab Cover Letter ĐẠT** khi W-91 đã sửa, C1 – C10 đạt, bạn đã xác nhận §3 và chấp nhận hoặc sửa W-92, W-93, W-94.
