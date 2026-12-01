# GD3-40 — Cover Letter: dòng link web ở cuối trang (nhóm N42)

> **Trạng thái:** ĐẠT (gộp 2026-12-01, người vận hành duyệt) · **Nhánh:** `gd3/40-link-web-trong-cover-letter` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Nhỏ (~6 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước: 2 / 2 (1: công cụ đo và mốc; 2: sửa, test).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/40-link-web-trong-cover-letter` · `wip(GD3-40 bước 2)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi:
  - **Dùng chung:** `src/shared/documentWebLinks.ts` (host `cover-letter`: trang chủ, CV, Portfolio), `src/styles/document-typography.css` (kiểu dòng link dời từ `cv-screen.css` sang đây; mọi trang tài liệu và Admin đều nạp), `src/styles/cv-screen.css`, `src/shared/previewLinks.ts` + test (dời từ `src/portfolio/`), `src/portfolio/main.ts` (đổi đường nhập).
  - **Cover Letter:** `src/cover-letter/renderCoverLetter.ts`, `src/cover-letter/defaults.ts`, `src/admin/coverLetterWorkspace.ts`, `src/styles/cover-letter-screen.css`, `src/cover-letter/renderCoverLetter.test.ts` (mới, 5 test).
  - `tools/document-web-links-check.mjs` (phần thư).
- Cách làm: `coverLetterSenderDefaults.portfolioUrl` = địa chỉ Portfolio (từ `documentWebUrl`); `updateCoverLetterSharedProfile` dùng lại giá trị đó, nên Finalize chụp đúng vào `sender_snapshot` (RPC `finalize_cover_letter_draft` chuyển thẳng `p_sender`; không migration). Có URL thì in dòng link cuối trang, bỏ link ở đầu thư. Dòng link đặt tuyệt đối `bottom: 7mm`, lề 19 mm.
- `verify:admin`: đạt từ `D:\…` (58 file, 460 test; Admin JS 92,9 / 115 kB; **Admin CSS 27,1 → 27,3** / 28,0 kB vì kiểu dòng link nay nằm trong file Admin nạp).
- Công cụ đo (mốc → sau):
  - Phần thư: mốc **7 FAIL → 0**. Cả công cụ 287 PASS, 1 FAIL (`cv vi dài fits`, ca đã chấp nhận ở GD3-27).
  - Thư Draft thật: dòng link ở 286,8 – 290 mm, lề 19 / 19 mm, nội dung tới 266,9 mm; tương phản 6,84 : 1; PDF 1 trang, 3 / 3 `/URI`.
  - Thư dài sát ngưỡng (thêm 323 từ): vẫn vừa, nội dung tới 276,6 mm. Thêm một từ: báo tràn, nội dung tới 281,7 mm, **vẫn trên dòng link** (286,8 mm).
  - Thư Final thật và người gửi cũ (`portfolioUrl: null`): không có dòng link.
  - Preview Admin: bấm link mở tab mới, Admin giữ nguyên; `mailto:` không bị chặn.
  - `document-images-check`, `public-document-language-check`, `portfolio-video-link-check`, `preview-language-check`: All PASS.
  - Chỉ đọc: không lưu, không Final thư nào.
- **Checklist giao diện từng mục** (`ui-guidelines` §9):
  1. `verify:admin`: đạt.
  2. Website: không áp dụng.
  3. Website: không áp dụng.
  4. Không tràn, đúng số trang: đạt (1 trang), kể cả thư sát ngưỡng.
  5. Hai theme: dòng link dùng màu muted cố định, không theo màu công ty (6,84 : 1 trên trắng); không đo riêng preset thứ hai.
  6. Preview nhúng Admin: đạt; ảnh ở chế độ Fit; chưa thử mức zoom khác.
  7. – 9. Portfolio: không đổi bố cục (chỉ đường nhập của bộ bắt link).
  10. Chữ chỉ dùng token (`--document-type-xs`, semibold); thư một trang, CV hai trang, Portfolio không lỗi layout.
- Checklist `docs/92` §2:
  1. Đã chạy §9 ở trên.
  2. UI-xx: UI-19 (mở xem ảnh), UI-02 (một hàng), UI-01 (thư thật, thư dài, trang xem và preview Admin).
  3. Container thật: trang `/cover-letter/` và preview trong Admin.
  4. Dữ liệu dài: thư sát ngưỡng một trang.
  5. Số đo: ở trên.
  6. File dùng chung: đã liệt kê.
  7. Lỗi mới thấy khi xem ảnh: link ở thư bị gạch chân (khác CV / Portfolio) — đã sửa trong quy tắc chung (`text-decoration: none; color: inherit`).
  - Ảnh đã mở xem: thư Draft thật (trước và sau khi bỏ gạch chân), thư dài sát ngưỡng, Admin preview (trước khi bỏ gạch chân).
- Chỗ làm khác đề bài và lý do: không. Ghi chú: `docs/cover-letter.md` đã mô tả sẵn hành vi đích, không sửa.
- Câu hỏi: không có.

### Bổ sung theo người vận hành (đường kẻ A1, 2026-12-01)

- Đã xong bước 3: đường kẻ mảnh phía trên dòng link của thư. Commit `wip(GD3-40 bước 3)` (phép đo, rồi sửa).
- File: `src/styles/cover-letter-screen.css` (`padding-top: 3mm; border-top: .25mm solid var(--document-border)` trên `.cover-letter-page > .document-web-links`), `src/cover-letter/renderCoverLetter.test.ts` (+1 test), `tools/document-web-links-check.mjs` (phép `rule`; `placed` kiểm cả lề phải 19 mm). CV, Portfolio không đổi; thư không có dòng link thì không có đường.
- Đo (mốc → sau): phép `rule` **2 FAIL → 0**. Cả công cụ 289 PASS, 1 FAIL (`cv vi dài fits`, đã chấp nhận).
  - Đường: liền, .26 mm trên màn (1 px), đệm 3 mm, màu đúng `--document-border`; đổi cặp màu trong bộ nhớ thì đổi theo (đỏ nhạt → xanh lục nhạt).
  - Khối đường + link: 283,5 – 290 mm, lề 19 / 19 mm. Thư sát ngưỡng: nội dung 276,6 mm; vừa vượt: 281,7 mm, đã báo tràn khi chữ **chưa** chạm đường (cách 1,8 mm).
  - PDF thư vẫn 1 trang, 3 / 3 `/URI`. Chỉ đọc.
- `verify:admin`: đạt (58 file, 461 test; Admin CSS 27,3 / 28,0 kB, JS 92,9 / 115 kB).
- Checklist (§9): 1 đạt; 4 đạt (một trang, kể cả sát ngưỡng); 5 đạt (hai cặp màu, đường trang trí không mang chữ); 10 đạt (không đổi chữ). `docs/92` §2: UI-19 mở xem ảnh thư Draft và thư dài sát ngưỡng.
- Chỗ làm khác: không. Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-01, `b9df720`.
- **Token:** dự báo ~6 % (4 – 9 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` 460 test, Admin CSS 27,3 / 28,0 kB; `document-web-links-check` 287 PASS, 1 FAIL (ca CV đã chấp nhận ở GD3-27), phần thư đều PASS (một trang, 3 / 3 `/URI`, thư Final cũ không có dòng link); `document-images-check`, `public-document-fit-check`, `public-document-language-check`, `preview-language-check`, `portfolio-video-link-check` All PASS. **Đo thêm:** sau nhiều lần dựng lại màn Cover Letter, một lần bấm mở đúng **một** tab. **Ảnh đã mở:** thư Draft, thư dài sát ngưỡng, preview Admin 1440 × 900, đầu CV và trang kết Portfolio (CSS dời chỗ không đổi giao diện hai tài liệu).
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) CSS Admin +0,2 kB, còn trong ngân sách. (2) Chưa in ra giấy thật.
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF Cover Letter).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.

### Bổ sung theo người vận hành (2026-12-01, "đường kẻ A1")

- **Nên sửa:** (1) thêm **đường kẻ mảnh** phía trên dòng link của Cover Letter: `border-top: .25mm solid var(--document-border)`, `padding-top: 3mm`, rộng bằng cột chữ (lề 19 mm); chỉ thư (CV, Portfolio không đổi). Thư không có dòng link (Final cũ) thì không có đường. Đường và dòng link vẫn nằm trọn trong lề dưới 18 mm; thư dài vẫn bị báo tràn **trước** khi chữ chạm đường.
- Công cụ đo: phép `placed` của thư tính cả đường (mép trên của khối), thêm kiểm màu đường bằng `--document-border` và đổi theo khi đổi cặp màu (trong bộ nhớ); ghi mốc FAIL trước khi sửa. Ảnh cuối thư (mở xem).

### Review 2 (2026-12-01, `7797ae6`)

- **Đã làm:** đường kẻ chân thư theo ADR-057 (A1). Chỉ `cover-letter-screen.css`; CV, Portfolio không đổi.
- **Đo:** `verify:admin` 461 test, Admin CSS 27,4 / 28,0 kB; `document-web-links-check` 289 PASS, 1 FAIL (ca CV đã chấp nhận): đường .25 mm, đệm 3 mm, màu bằng `--document-border` và đổi theo cặp màu, khối 283,5 – 290 mm, thư vừa vượt ngưỡng báo tràn khi chữ tới 281,7 mm (trên đường); `document-images-check` All PASS. **Ảnh đã mở:** thư Draft.
- **Phải sửa:** không. **Nên sửa:** không.
- **Cần người vận hành chốt:** duyệt gộp.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
