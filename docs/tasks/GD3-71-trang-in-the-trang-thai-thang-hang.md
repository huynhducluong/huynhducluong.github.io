# GD3-71 — Trang in: thẻ trạng thái thẳng hàng với tờ giấy, hai khoảng cách bằng nhau

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/71-the-trang-thai-trang-in` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 – 3 file CSS, có thể 1 test, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: 1–5; mỗi bước có commit `wip(GD3-71 bước k)` riêng. Bước 1 dùng chung một khung ngang; bước 2 cân hai khoảng dọc; bước 3 khóa hồi quy màn hình hẹp / bản in; bước 4 đo ba trang và loại preview nhúng Admin khỏi gutter công khai; bước 5 checklist + `verify:admin`.
- Người code · đã dùng trước / sau: Codex · giao diện phiên làm việc không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/71-the-trang-thai-trang-in` · code, test và phép đo ở `7079618`; commit cuối là commit báo cáo bước 5 này.
- File đã đổi (ghi rõ file dùng chung): file dùng chung ba trang `src/styles/document-print-preview.css`; `src/styles/cover-letter-view.css`; test dùng chung `src/shared/documentPrintPreview.test.ts`; file đề bài này (chỉ mục 5).
- `verify:admin`: **Đạt**, chạy đúng một lần — typecheck; 86 file / 732 test đạt; build đạt; Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - Playwright có `cacheStorage`, chỉ đọc, CV / Cover Letter / Portfolio ở 1440 / 1180 / 768 / 390 px, ép `overflow-y: hidden` và `scroll`. Chromium headless dùng scrollbar overlay nên cả hai trạng thái báo rộng 0 px; tuy vậy mã sau sửa không còn căn gutter bằng `100vw`, và hai lượt cho cùng số đo.
  - 1440 / 1180: CV và Cover Letter có chênh mép trái / phải **0 / 0 px** sau sửa; Portfolio giữ thẻ rộng **800 px**, căn giữa, hai phía cách tờ giấy bằng nhau **161,3 px** như thiết kế.
  - 768: mép trái thẻ → giấy của CV **16 → 0 px**, Cover Letter **4 → 0 px**, Portfolio **16 → 0 px**; 390: Cover Letter **4 → 0 px**, CV / Portfolio giữ 0 px. Ở hai mốc hẹp, giấy cố định rộng hơn viewport và cuộn trong canvas theo thiết kế; thẻ rộng đúng khung nhìn trừ gutter 16 px mỗi bên.
  - Khoảng thanh đầu → thẻ / thẻ → giấy: trước **24 / 32 px** (chênh 8 px) ở 1440 / 1180 / 768 → sau **24 / 24 px**; 390 giữ **16 / 16 px**. Cả 12 tổ hợp có `horizontalOverflow = 0`; trạng thái checking và error (có nút Reload images) có `statusOverflow = 0`.
  - Đã mở ảnh CV, Cover Letter và Portfolio ở 1440 / 390 px; so cạnh ba màn anh em thấy cùng nhịp dọc, A4 đứng cùng mép, Portfolio giữ thẻ hẹp. Preview Admin: CV / Portfolio vẫn không có thẻ và padding shell **0 / 0 px**; Cover Letter không có thẻ và giữ rộng **793,688 px**.
- **Chữ in mới đến từ đâu (E-012):** không có; chỉ đổi CSS bố cục và test, không đổi chữ thẻ, renderer hay nội dung PDF.
- **Checklist giao diện từng mục:**
  - `ui-guidelines` §9: (1) đạt `verify:admin`; (2)–(3) không áp dụng, không đổi Website; (4) đạt trong phạm vi — ba trang Chrome render bình thường, thẻ không tràn, quy tắc `@media print` vẫn ẩn toolbar / status và không đổi tờ giấy; (5) không áp dụng, không đổi preset theme hay màu tài liệu; (6) đạt — preview nhúng Admin đo như trên, quy tắc gutter loại `.document-embedded`, zoom Fit không bị đổi; (7)–(9) không áp dụng, không đổi family layout / rail / overlay Portfolio; (10) đạt trong phạm vi — không đổi typography, renderer, số trang hay quy tắc layout tài liệu.
  - `docs/92` §2: (1) đã chạy đủ 10 mục Website / tài liệu §9; (2) áp UI-01 (checking / error), UI-14 (không tràn) và UI-16 (so cạnh CV / Cover Letter / Portfolio); (3) đo container công khai thật, hai trạng thái overflow dọc, checking / error và preview nhúng Admin; (4) dùng dữ liệu thật chỉ đọc, không Finalize, trạng thái dài nhất có nút Reload images không vỡ; (5) có số đo mép, khoảng, chiều rộng và overflow ở trên; (6) đã liệt kê file dùng chung, không đổi token / theme / Vite / CSS Admin; (7) tự phát hiện gutter công khai có thể lấn preview nhúng Admin và đã sửa bằng ngoại lệ `.document-embedded`, không phát sinh quy tắc giao diện mới cần UI-xx.
- Chỗ làm khác đề bài và lý do: không. Giới hạn phép đo là Chromium headless dùng scrollbar overlay nên không tạo được thanh cuộn rộng khoảng 15 px; đã đo cả hai trạng thái cưỡng bức và loại tận nguồn phép căn `100vw`.
- Câu hỏi: không.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `427002a`): ĐẠT sạch.** Đo bản chạy thật với thanh cuộn (10 px) ở 1440 / 1180 / 768 / 390 px trên trang in CV, Portfolio và Cover Letter (chỉ đọc): CV và Cover Letter ở 1440 và 1180 px: thẻ 794 px trùng tờ giấy (mép trái và phải 0 px); khoảng thanh đầu → thẻ = thẻ → tờ giấy = 24 px ở cả ba; Portfolio: thẻ 800 px căn giữa đối xứng, hai khoảng 24 px; 768 và 390 px: thẻ không rộng hơn khung nhìn, không cuộn ngang trang. Đã xem ảnh trang in thư ở 1440 px. Codex báo `verify:admin` 732 test đạt (Claude chưa chạy lại). Đo bù GD3-70: ghi chú Position title một dòng ở 1440 / 1180 / 768 px.