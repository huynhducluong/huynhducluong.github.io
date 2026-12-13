# GD3-86 — Dọn trước đóng băng (trang công khai): mục tiêu bấm, ảnh hero cho điện thoại, thẻ chia sẻ, mô tả

> **Trạng thái:** ĐÃ GIAO · **Nhánh:** `gd3/86-don-trang-cong-khai` từ `main` (**sau khi GD3-85 gộp**) · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp:** có đổi giao diện công khai → **người vận hành duyệt**.

## 1. Mục tiêu

1. **Mục tiêu bấm ≥ 24 px (MASTER_PLAN #20, WCAG 2.5.8):** link menu trang công khai (đo cũ: 19 px ở 1024, 23 px ở 390) và mọi link / nút khác của Website dưới 24 px (đo lại bằng trình duyệt, liệt kê ở mục 5). Tăng vùng bấm bằng đệm, **không** đổi cỡ chữ, chiều cao header không đổi quá 2 px. Không tính link trong CV / Portfolio in.
2. **Ảnh chân dung hero cho điện thoại (#24):** trang chủ tải bản nhỏ hơn trên màn hẹp (`srcset` / `sizes`), tạo trong bước chụp bản tĩnh từ ảnh đã publish; ảnh gốc giữ cho màn lớn; `?lang=vi`, preview Admin và trường hợp không có bản tĩnh vẫn hiện ảnh. Mục tiêu LCP mobile < 2,5 s (Lighthouse đo 2,9 s, tiết kiệm ước 145 KiB). Nếu cần phụ thuộc mới ngoài những gì đã có (`@resvg/resvg-js`, `playwright`): **dừng, hỏi**. Không đổi ảnh trong Storage.
3. **Thẻ chia sẻ:** thêm `og:image:alt` (trang chủ đang rỗng), `og:image:width`, `og:image:height` cho ảnh chia sẻ mặc định.
4. **Mô tả CV / Portfolio:** `meta description` và `og:description` **≥ 100 ký tự** (LinkedIn cảnh báo khi ngắn hơn), ghép từ tóm tắt Professional Profile đã publish (nguồn hiện trong Admin), cắt ở ranh giới từ, ≤ 160; **không** đưa email, số điện thoại, địa chỉ (ADR-091). Không có tóm tắt thì giữ câu hiện tại. Ghi chuỗi ra thật ở mục 5.
5. **Logo trang chủ:** tên truy cập / `aria-label` của logo nhất quán giữa trang chủ và trang con.

6. **Test hay quá giờ:** `src/services/backupRepository.test.ts`, test "pages through over 1,000 rows and files" thỉnh thoảng quá 5 giây khi máy tải (review GD3-85). Nâng thời hạn riêng của test đó (60 s), vì CI quá giờ là triển khai trượt.

**Không làm:** đổi bố cục, màu, chữ hiển thị; dọn màu viết cứng; migration.

## 2. Căn cứ

`docs/ui-guidelines.md` §1–§5 và checklist §9; `docs/static-build.md`; ADR-087, ADR-088, ADR-091; [AGENTS §5](../../AGENTS.md) mục 1, 3, 6, 7.

## 3. Nghiệm thu

- [ ] Đo ở 390 / 768 / 1024 / 1440: không còn mục tiêu bấm < 24 px trên Website; header không nhảy.
- [ ] 390 px tải ảnh hero bản nhỏ; 1440 px tải bản lớn; không lỗi khi thiếu bản tĩnh.
- [ ] Thẻ và mô tả đúng trong HTML dựng sẵn.
- [ ] `verify:admin`; checklist §9 và `docs/92` §2; chụp trang chủ 390 và 1440 (không commit ảnh).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- Mục tiêu bấm trước → sau:
- Dung lượng ảnh hero trước → sau:
- Chuỗi mô tả CV / Portfolio thật:
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
