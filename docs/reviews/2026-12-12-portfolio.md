# Review tab Portfolio lần cuối (docs/97, ADR-046) — 2026-12-12

Commit đã review: `d1f2469` (`main`, sau GD3-55, 56, 59, 60). Phép đo công khai không đăng nhập; phép đo Admin có đăng nhập, **chỉ đọc** (ghi bị chặn). Không có dữ liệu riêng tư trong báo cáo.

**Kết luận: ĐẠT.** Người vận hành chấp nhận PDF 14,4 MB (phương án A, 2026-12-12) và nâng đích từ 10 MB lên 15 MB.

## 1. Đã đo

| Nhóm | Kết quả | Công cụ |
|---|---|---|
| 2. Bản in, trang công khai | **Đạt** | `public-document-fit-check`, `portfolio-index-check` (24 trang in = 24 trang dựng, ba layout index), `document-images-check` (Portfolio 27 trang A4 ngang, 62 ảnh; ảnh hỏng chặn nút in đúng), `document-web-links-check`, `portfolio-video-link-check` |
| 2. Chữ không cắt giữa câu, không tràn, không chữ giữ chỗ | **Đạt** | `portfolio-text-fit-check` All PASS (clamp, frame, placeholder) |
| 3. Font, màu | **Đạt** | các phép đo `public-document-fit-check`; chỉ dùng token tài liệu |
| 5. EN và VI | **Đạt** | `public-document-language-check`, `preview-language-check` All PASS |
| 1. Admin khớp đầu ra | **Đạt** | `portfolio-selection-check`, `portfolio-detail-check`, `portfolio-edit-markers-check` All PASS; ma trận trường ([báo cáo](2026-12-10-portfolio-field-matrix.md)): chữ không mất; "Portfolio version" không in là đúng thiết kế |
| 4. UI trong Admin | **Đạt phần đo được** | `dialog-backdrop-check`, `admin-checkbox-size-check`, `portfolio-credentials-check` All PASS; **chưa chạy lại trọn 16 mục §14** (như tab Cover Letter) |
| 8. Riêng tư và ổn định | **Đạt phần đo được** | trang Credentials không lộ số định danh (E-008, `portfolio-credentials-check`); PDF công khai khóa (ADR-076) |
| Ảnh công khai | **Đạt** | `image-weight-check`: `/portfolio/` 7,67 MB (đích ≤ 8 MB), trang chủ 1,21 MB (đích ≤ 2,5 MB) |

## 2. Câu hỏi về trọng lượng PDF (đã trả lời: chấp nhận)

**PDF Portfolio nặng 14,38 MB** (27 trang), tiêu chí docs/97 §3.2 ghi "không nặng hơn 10 MB". Đã giảm từ 23,5 MB (12-03) nhưng chưa tới 10 MB. Gửi email vẫn được (giới hạn 25 MB). Nguyên nhân đã ghi ở docs/admin-operations: bản crop dạng WebP bị Chrome đổi sang dữ liệu không mất mát; phương án chưa làm: xuất bản crop dạng JPEG. Chờ người vận hành chọn: chấp nhận 14,4 MB (nâng đích lên ≤ 15 MB) hay làm đề bài nén crop.

Công cụ `image-weight-check --section=pdf` còn báo FAIL ở dòng so sánh "JPEG không nặng hơn gốc": phép so sánh này dành cho quyết định chọn định dạng ở GD3-42 (ảnh đã nén sẵn nên bản nén lại nặng hơn), không phải tiêu chí nghiệm thu.
