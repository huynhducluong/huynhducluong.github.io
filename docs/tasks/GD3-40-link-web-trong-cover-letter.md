# GD3-40 — Cover Letter: dòng link web ở cuối trang (nhóm N42)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-37, một thư mục làm việc) · **Nhánh:** `gd3/40-link-web-trong-cover-letter` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Nhỏ (~6 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra PDF Cover Letter → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-057](../../decisions/ADR-REGISTER.md) (Sổ #63): thư có **một dòng link chữ kèm icon** ở cuối trang: trang chủ (địa chỉ hiện thành chữ), CV, Portfolio.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Link web trong Cover Letter"), §8.0 (thang chữ); `docs/cover-letter.md`; [AGENTS §5](../../AGENTS.md) mục 3, 4, 6, 8.
- Dùng lại `src/shared/documentWebLinks.ts` (GD3-27): thêm host cho thư với ba đích `home`, `cv`, `portfolio`, ngôn ngữ `en`. Không viết bản sao thứ hai.
- Kiểu `.document-web-links` đang ở `cv-screen.css` (thư không nạp file này): đưa về **một chỗ chung** mà CV, Portfolio, thư (trang xem, trang in, preview Admin) cùng nạp. Ngân sách CSS Admin ≤ 28,0 kB.
- `src/cover-letter/renderCoverLetter.ts`: `sender.portfolioUrl` đang in ở đầu thư và luôn `null`. Nay dùng nó làm điều kiện in dòng link cuối trang, **bỏ** chỗ in ở đầu thư.
- Đặt `portfolioUrl` (hằng số chung, không rải chuỗi) ở `src/cover-letter/defaults.ts` và `updateCoverLetterSharedProfile` (`coverLetterWorkspace.ts`). Thư Final đọc `senderSnapshot` cũ (`null`) nên không đổi; kiểm đường Final chụp đúng giá trị mới (cột `sender_snapshot` là jsonb, không cần migration).
- **Preview thư trong Admin dựng thẳng vào trang Admin** (không phải iframe): bấm link ở đó sẽ rời Admin. Dùng lại `openPreviewLinksInNewTab` (chuyển vào `src/shared/` nếu cần); `mailto:` giữ nguyên.

## 3. Phạm vi

**Làm:**

1. Dòng link nằm **trong lề dưới** của trang (lề đang 18 mm), căn theo lề trái / phải của thư, không lấy chỗ của nội dung; chữ `--document-type-xs`, màu muted; không làm trang tràn; thư đang "Fits one page" vẫn vậy và thư dài vẫn bị báo tràn **trước** khi chữ chạm dòng link.
2. PDF: ba link thành `/URI` bấm được.
3. Preview Admin: bấm link mở tab mới, Admin giữ nguyên.
4. **Công cụ đo:** mở rộng `tools/document-web-links-check.mjs` cho thư (dữ liệu thật và thư dài sát ngưỡng một trang; thư Final cũ không có dòng link; `/URI`; preview Admin không rời trang). **Chạy trên mốc trước khi sửa, ghi số FAIL.** Chỉ đọc, không lưu, không Final thư thật.
5. Test thuần; checklist `ui-guidelines` §9 và `docs/92` §2 từng mục; ảnh cuối thư (mở xem).

**Không làm:** đổi nội dung thư; tiếng Việt cho thư; nút bật tắt; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/document-web-links-check.mjs` PASS cho thư (ca CV tên cực dài đã được chấp nhận ở GD3-27).
- [ ] Thư Final cũ không đổi; thư Draft có đúng một dòng link, không còn link ở đầu thư.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc FAIL trước → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
