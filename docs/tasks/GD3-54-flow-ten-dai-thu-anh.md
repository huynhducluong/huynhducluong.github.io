# GD3-54 — Portfolio Input to Geometry: tên công cụ dài không đè footer

> **Trạng thái:** ĐẠT (gộp 2026-12-08, người vận hành duyệt) · **Nhánh:** `gd3/54-flow-ten-dai` từ `main` · **Ngày giao:** 2026-12-08 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Mục "Nên sửa" còn lại của [GD3-53](GD3-53-don-canh-bao-cover-letter-va-dong-trung-credential.md) (review 3): trang `automation.input-geometry` với tên công cụ ~75 ký tự (tiêu đề hai dòng) làm đáy dải ba cột **đè lên footer**: không Video lấn 5,5 mm; có Video và chữ ~230 ký tự + 7 thẻ lấn 7,7 mm. EN và VI.

## 2. Căn cứ

`docs/92-ui-rules.md` **UI-23** (nhường bằng ảnh, không bằng chữ; so chữ in với chữ nguồn), UI-21, `docs/ui-guidelines.md` §6 (Input to Geometry), ADR-062, ADR-066. Mã: `src/portfolio/renderPortfolioV2.ts` (nhánh `automation.input-geometry`), `src/styles/portfolio-screen.css` (`.portfolio-automation__media-flow`, biến thể có `.portfolio-video-link` 108 mm), `src/portfolio/textFit.ts` (bước chạy sau khi font và ảnh ổn định).

## 3. Phạm vi và bước

1. Bước đo trong trình duyệt (cùng chỗ gọi `fitPortfolioText`): nếu đáy dải `.portfolio-automation__flow-details` vượt vùng an toàn thì **thu bề rộng khung ảnh** từng nấc (biến CSS, ví dụ 120 → 108 → 96 → 84 mm, giữ 4 : 3, căn giữa) cho tới khi vừa. **Không** đụng chữ, không cho dải co lại, không `flex: 1; min-height: 0` trên dải.
2. Trang vừa sẵn (tên ngắn) giữ nguyên 120 mm (108 mm khi có Video) như hiện nay.
3. Test: hàm thuần chọn nấc; test dựng 5 ca (tên ngắn / dài × có / không Video, và dài + Video + chữ ~230 ký tự + 7 thẻ), EN và VI: **chữ in bằng chữ nguồn** và `findPortfolioLayoutIssues` rỗng; mở ảnh ca dài nhất.
4. `verify:admin`, báo cáo.

**Không làm:** đổi chữ, đổi cỡ chữ ca có ảnh, đổi layout khác, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Năm ca, EN và VI: chữ nguyên văn, không đè footer, `findPortfolioLayoutIssues` rỗng.
- [ ] Tên ngắn không đổi (khung 120 mm).
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
  1. Thêm biến CSS độ rộng khung Flow và phép đo đồng bộ trong `fitPortfolioText`: đo đáy dải chi tiết với mép trên footer, rồi chọn trong các nấc 120 → 108 → 96 → 84 mm; giữ tỉ lệ Landscape 4 : 3 và căn giữa. Không thay đổi chữ, cỡ chữ hay cho dải chi tiết co.
  2. Khóa trường hợp đã vừa: tên ngắn không Video giữ 120 mm; có Video giữ 108 mm; Flow một ảnh dùng cùng biến độ rộng.
  3. Thêm test hàm thuần chọn nấc và năm ca renderer; đo Chromium đủ 5 ca × EN/VI, so nguyên văn DOM với nguồn và mở hai ảnh ca nặng nhất.
  4. Chạy `verify:admin`, hoàn tất checklist và báo cáo.
- Người code · đã dùng trước / sau: Codex · phiên này không cung cấp chỉ số token trước / sau.
- Nhánh, commit cuối: `gd3/54-flow-ten-dai` · `5e5d449` (bước 3; commit báo cáo bước 4 theo sau). Bước 1: `54b755c`; bước 2: `465b0bd`.
- File đã đổi (ghi rõ file dùng chung): `src/portfolio/textFit.ts` (fitter dùng chung cho Portfolio công khai, preview nhúng và trước khi in), `src/styles/portfolio-screen.css` (mọi bản xem/in Portfolio), `src/portfolio/textFit.test.ts`, `src/portfolio/layouts.test.ts`; file đề bài này (chỉ mục 5). Không đổi renderer, CSS Admin, token, theme hay cấu hình build.
- `verify:admin`: PASS — TypeScript; 73 file / 605 test; build; ngân sách Admin JS 94,5 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Không migration, không thêm phụ thuộc.
- Công cụ đo (mốc → sau):
  - Mốc đề bài: tên dài không Video lấn footer 5,5 mm; tên dài + Video + chữ dày + 7 thẻ lấn 7,7 mm.
  - Test đích `textFit.test.ts` + `layouts.test.ts`: PASS 61 / 61. Hàm thuần giữ nấc khi đã vừa và chọn `120 + 5,5 mm lấn → 108`, `108 + 7,7 mm lấn → 96`, tối thiểu 84 mm.
  - Chromium, tên ngắn không Video: EN/VI giữ 120 mm, cách footer 9,9 / 14,2 mm. Tên ngắn có Video: giữ 108 mm, cách footer 16,3 / 20,7 mm.
  - Chromium, tên dài không Video: chọn 108 mm, cách footer 3,5 / 7,9 mm. Tên dài có Video, chữ thường: giữ 108 mm, cách footer 1,0 / 5,3 mm.
  - Chromium, tên dài + Video + 7 thẻ + hai đoạn 225–233 ký tự: chọn 96 mm, cách footer 1,3 / 5,6 mm. Cả 10 lượt đều `actual === source`, `data-portfolio-fit-shortened = 0`, `findPortfolioLayoutIssues = []`. Đã mở ảnh stress EN và VI: chữ đủ, hai khung cân giữa, không chạm footer.
- **Checklist giao diện từng mục:**
  - `ui-guidelines.md` §9: (1) PASS — `verify:admin`; (2)–(3) N/A — không đổi shell responsive, điều khiển, link hay ảnh/alt; (4) PASS — 10 lượt trên trang A4 cố định không overflow, không đổi số/cấu trúc trang; (5) N/A — không đổi theme hay màu; (6) PASS — phép co nằm trong fitter dùng chung của preview nhúng và trước khi in, không đổi zoom; (7) PASS — toàn bộ family Input to Geometry được đo EN/VI với năm ca, issues rỗng và khoảng cách footer dương; (8) PASS — chỉ khung ảnh co và vẫn căn giữa, heading/header/footer không đổi; (9) N/A — không đổi overlay hoặc markup ảnh; (10) PASS — không đổi kiểu chữ/token, chữ EN/VI nguyên văn và không có lỗi layout.
  - `docs/92-ui-rules.md` §2: (1) đã chạy checklist §9; (2) áp UI-21/UI-23 — so chữ DOM với nguồn và mở ảnh ca dài nhất, không chỉ tin layout issues; (3) N/A không có toggle; (4) đã thử tên ~75 ký tự, hai đoạn tới 233 ký tự và 7 thẻ; (5) đã ghi độ rộng, khoảng cách footer, `shortened` và issues ở trên; (6) file dùng chung đã liệt kê, không đổi Admin/token/theme/config; (7) không phát hiện lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: Vẫn dùng đúng bốn nấc, nhưng hàm thuần tính nấc đầu tiên đủ bù phần lấn theo tỉ lệ 4 : 3 trong một lượt đồng bộ, thay vì chờ một frame trình duyệt sau từng nấc. `fitPortfolioText` còn được gọi đồng bộ trong `beforeprint`; cách này giữ kết quả in xác định và đã được Chromium xác nhận ở cả 10 lượt.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-08, `76ced6e`)

- **`verify:admin` đạt:** 73 file / 605 test, JS 94,5 / 115,0 kB, CSS 27,8 / 28,0 kB.
- **Đo (dữ liệu publish thật, ép trong bộ nhớ, chỉ đọc), EN và VI, chữ in so với chữ nguồn:** cả 5 ca chữ **nguyên văn**, `findPortfolioLayoutIssues` rỗng. Khung ảnh: tên ngắn 120 mm (có Video 108 mm, như trước); tên dài 108 mm (cách footer 3,5 mm; có Video 1 mm); tên dài + Video + chữ 230 ký tự + 7 thẻ 96 mm (1,3 mm). Bề ngang 390 px cho cùng kết quả. Ảnh ca nặng nhất đã mở xem: không đè footer, hai khung cân giữa.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
