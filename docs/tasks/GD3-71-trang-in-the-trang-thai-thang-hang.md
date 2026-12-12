# GD3-71 — Trang in: thẻ trạng thái thẳng hàng với tờ giấy, hai khoảng cách bằng nhau

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/71-the-trang-thai-trang-in` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 – 3 file CSS, có thể 1 test, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang in công khai (CV, Cover Letter, Portfolio) → **cần người vận hành duyệt**. Không migration, không đổi PDF.

## 1. Mục tiêu

W-132 (ảnh người vận hành gửi trong chat). Thẻ trạng thái ở đầu trang in ("Ready for one-page A4 PDF · 183 body words · …", `.document-print-status`) lệch với tờ giấy bên dưới. Người vận hành chốt **phương án A** (2026-12-12). Nguyên nhân đã đọc trong mã (`src/styles/document-print-preview.css`, dòng ~141–160):

- `.document-print-status-wrap` đặt lề trái / phải bằng `max(1rem, calc((100vw - var(--document-print-content-width, 210mm)) / 2))`, mà `100vw` **gồm thanh cuộn**; thẻ có `width: min(100%, 50rem)` nên 100% là phần còn lại sau trừ thanh cuộn: thẻ **hẹp hơn tờ giấy đúng bằng độ rộng thanh cuộn (~15 px)** ở mép phải, mép trái vẫn thẳng. Tờ giấy là khối cố định 210 mm nên không bị.
- Khoảng trên thẻ (`padding-top: 1.5rem` = 24 px) khác khoảng dưới thẻ (đệm của vùng giấy, ví dụ `.cover-letter-screen { padding-block: var(--space-8) }` = 32 px): thẻ không nằm giữa thanh đầu và tờ giấy.

Làm: (1) **thẻ rộng đúng bằng tờ giấy, hai mép trái và phải thẳng hàng** với tờ giấy ở CV và Cover Letter (A4 đứng); (2) **khoảng cách từ thanh đầu tới thẻ bằng khoảng cách từ thẻ tới tờ giấy**. **Portfolio** (A4 ngang, tờ rộng 297 mm) **giữ thẻ hẹp căn giữa như hiện nay** (tối đa 50 rem), không đổi vị trí; chỉ cần hai khoảng cách bằng nhau.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (tài liệu in), `docs/92` UI-16 (so cạnh anh em), AGENTS §5 mục 1, 6, 7. Mã: `src/styles/document-print-preview.css` (`.document-print-status-wrap`, `.document-print-status`, biến `--document-print-content-width`), `src/shared/documentPrintPreview.ts` (markup thẻ, dòng ~57–61), `src/styles/cover-letter-view.css` (`.cover-letter-screen`, `.cover-letter-screen__canvas`), `src/styles/cv-screen.css`, `src/styles/portfolio-screen.css`. **Không đổi** HTML của tờ giấy, kích thước tờ, bản in (`@media print` ẩn thẻ như hiện nay) hay PDF.

## 3. Phạm vi và bước

1. **Mép:** bỏ cách tính lề dựa vào `100vw`; làm sao cho mép trái và mép phải của thẻ **trùng với mép tờ giấy** (±1 px) ở A4 đứng, **kể cả khi trang có thanh cuộn dọc và khi không có**. Gợi ý: cho vùng thẻ và vùng giấy dùng **cùng một cách đặt cột** (cùng một khung có `width: min(100% - 2rem, var(--document-print-content-width, 210mm))`, căn giữa), thay vì mỗi nơi tự tính từ `100vw`; thẻ `width: 100%` của khung đó, giữ trần `50rem` cho Portfolio (`min(..., 50rem)`).
2. **Khoảng cách dọc:** thanh đầu → thẻ và thẻ → tờ giấy **bằng nhau** (±1 px) ở cả ba tài liệu, chọn một giá trị theo token (`--space-6` hoặc `1.5rem` đang dùng); điều chỉnh đệm của vùng giấy chứ không đổi vị trí tờ giấy so với nội dung bên dưới nếu không cần.
3. **Điện thoại và cửa sổ hẹp:** ở 390 px và 768 px thẻ và tờ giấy vẫn cùng khung (tờ giấy có thể cuộn ngang trong canvas như hiện nay; thẻ không được rộng hơn khung nhìn). Không cuộn ngang trang.
4. **Đo:** trang in công khai CV, Cover Letter (dùng thư thật hoặc dữ liệu giả của người vận hành; **chỉ đọc, không ghi, không Finalize**) và Portfolio ở 1440, 1180, 768, 390 px, có và không có thanh cuộn: mép trái và phải của thẻ và của tờ giấy (CV, Cover Letter) chênh ≤ 1 px; khoảng trên = khoảng dưới ±1 px (cả ba); Portfolio: thẻ vẫn căn giữa, không đổi bề rộng. Mở ảnh ở 1440 và 390 px. Trạng thái lỗi và đang tải của thẻ (`data-kind="error"`, nút "Reload images") không vỡ. Preview nhúng trong Admin không đổi.
5. `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** đổi chữ thẻ, màu, cỡ chữ, nút; đổi tờ giấy; đổi chế độ in; migration.

## 4. Tiêu chí nghiệm thu

- [ ] CV và Cover Letter: mép trái và mép phải thẻ trùng mép tờ giấy (±1 px), có hoặc không có thanh cuộn.
- [ ] Ba tài liệu: khoảng thanh đầu → thẻ bằng khoảng thẻ → tờ giấy (±1 px).
- [ ] Portfolio: thẻ vẫn hẹp, căn giữa như trước.
- [ ] Không cuộn ngang trang ở 390 px; PDF và bản in không đổi.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Chữ in mới đến từ đâu (E-012):** (dự kiến: không có chữ mới)
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
