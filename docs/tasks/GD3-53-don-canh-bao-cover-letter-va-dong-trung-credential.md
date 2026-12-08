# GD3-53 — Dọn sáu mục Nên sửa: cảnh báo Cover Letter, câu gần trùng tiêu đề ở Credentials, trang Flow không ảnh, nhớ kết quả Check ảnh, Flow tên dài kèm Video

> **Trạng thái:** PHẢI SỬA (review 1: một lỗi mục 3; mục 4 – 6 chưa làm) · **Nhánh:** `gd3/53-don-nen-sua` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi chữ in của PDF Portfolio (bỏ một câu trùng) → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sáu mục "Nên sửa" từ review ([GD3-45](GD3-45-cover-letter-ban-in-so-tu-ten-cong-ty.md) mục 6, [GD3-47](GD3-47-portfolio-credentials-dong-nhan-gia-tri.md) mục 6):

1. **Cover Letter, cảnh báo "close to the page limit"** (`src/cover-letter/validation.ts`, ngưỡng cố định 252 từ = 90 % của `COVER_LETTER_BODY_CAPACITY` 280) không khớp sức chứa thật (phụ thuộc số đoạn, khối địa chỉ): có thư đầy trang ở 242 từ, có thư còn ~25 từ ở 238 từ. Chuyển sang **số đo thật**: báo khi số từ còn lại (`measureCoverLetterWordsLeft`, `src/admin/coverLetterWorkspace.ts`) ≤ ~10 % sức chứa (≈ 28 từ) hoặc "Page is full"; bỏ ngưỡng từ cố định trong `validateCoverLetter` (cảnh báo được thêm ở nơi có số đo: Admin). Giữ cảnh báo "concise" (< 200 từ).
2. **Cover Letter, cảnh báo "The company name is not mentioned in the letter."**: hiện báo khi thiếu **bất kỳ** từ đặc trưng (≥ 4 ký tự) của tên công ty (`some`), nên gọi tắt "Example" cho "Example Infrastructure Ltd." vẫn bị báo. Đổi thành báo khi **không có từ đặc trưng nào** xuất hiện (`every` thiếu).
3. **Portfolio Credentials, câu gần trùng tiêu đề** (`parseCredentialDescription`, `src/portfolio/credentialDescription.ts`): chỉ bỏ câu *bằng đúng* tiêu đề, nên bản VI còn in "Bằng Kỹ sư ngành Kỹ thuật xây dựng công trình giao thông." dưới ba dòng nhãn trong khi tiêu đề là "Bằng Kỹ sư – Kỹ thuật xây dựng công trình giao thông" (AGENTS §5.8: một thông tin không in hai lần). Bỏ cả câu **gần trùng tiêu đề**: so tập từ (không phân biệt hoa thường, bỏ dấu câu), coi là trùng khi ≥ 80 % từ của câu nằm trong tiêu đề hoặc ≥ 80 % từ của tiêu đề nằm trong câu. Câu có "Nhãn: giá trị" không bị bỏ (chỉ xét câu không nhãn).

4. **Portfolio Automation "Input to Geometry", trang không có ảnh** ([GD3-49](GD3-49-portfolio-automation-flow.md) mục 6): dải ba cột cỡ chữ nhỏ nằm giữa trang, trống ~60 mm trên và dưới. Với ca **không ảnh**: tăng một bậc cỡ chữ ba cột (token `--document-type-*`) và dồn lên sát tiêu đề (hoặc xếp lại thành khối lớn hơn), để trang không còn thừa trắng; ca đủ ảnh và một ảnh giữ nguyên. `findPortfolioLayoutIssues` rỗng, EN và VI, có test.

5. **Admin Overview, nhớ kết quả Check ảnh** ([GD3-50](GD3-50-admin-overview-images-vao-needs-attention.md) mục 6): sang Projects rồi quay lại Overview thì hàng "Images not checked" hiện lại, nên Needs attention không bao giờ báo "Everything is ready". Nhớ kết quả trong phiên (`sessionStorage` kèm giờ, hết hạn ~30 phút): đã Check ổn thì không hiện lại hàng (giữ dòng "Images are optimized."); còn ảnh nặng thì giữ hàng "N heavy images" + nút Optimize; hết hạn thì về "chưa kiểm". Có test thuần (ổn, còn nặng, hết hạn). **CSS Admin còn ~0,2 kB: không thêm CSS.**

6. **Portfolio Input to Geometry, tên công cụ dài kèm Video** ([GD3-51](GD3-51-portfolio-automation-suc-chua-the-buoc.md) mục 6): tên ~75 ký tự xuống hai dòng và link Video đẩy dải ba cột lấn footer ~9,5 px (1 vấn đề `findPortfolioLayoutIssues`, EN và VI). Cho dải ba cột `.portfolio-automation__flow-details` co theo chiều cao còn lại (hoặc giảm khoảng cách / khung ảnh khi tiêu đề xuống dòng); 0 vấn đề ở ca tên dài + Video; có test.

## 2. Căn cứ

`docs/cover-letter.md` (đoạn "Bản in, kiểm tra và tên file"), `docs/ui-guidelines.md` §6 (Credentials), [AGENTS §5, §6](../../AGENTS.md) (test dùng tên giả: "Example Infrastructure Ltd.", "Example University"; **không dữ liệu thật**).

## 3. Phạm vi và bước

1. Cảnh báo "gần đầy" theo số đo thật + test hàm thuần (ngưỡng ở một chỗ). 2. Cảnh báo tên công ty (`every`) + test (gọi tắt không báo; không từ nào báo). 3. So khớp gần trùng ở `parseCredentialDescription` + test (cặp VI giả tương tự, EN, câu khác ý vẫn giữ, TOEIC một dòng không đổi). 4. `verify:admin`, báo cáo.

**Bổ sung 2026-12-08 (mục tiêu 4 – 6 ở §1; Claude thêm mục tiêu mà quên ghi vào phần này):**

5. Sửa điều kiện "gần trùng tiêu đề" (mục 6). 6. Trang Flow **không ảnh** bớt trắng (mục tiêu 4). 7. Overview nhớ kết quả Check trong phiên (mục tiêu 5). 8. Flow tên dài + Video không lấn footer (mục tiêu 6). 9. `verify:admin`, cập nhật báo cáo.

**Không làm:** đổi sức chứa 280, đổi nội dung thư, đổi nhãn Credentials, migration.

## 4. Tiêu chí nghiệm thu

- [ ] "Close to the page limit" chỉ hiện khi số đo thật còn ≤ ~28 từ; test.
- [ ] Gọi tắt tên công ty không bị báo thừa; không có từ nào thì báo; test.
- [ ] Bản VI Credentials không in câu gần trùng tiêu đề; câu khác ý vẫn in; `findPortfolioLayoutIssues` rỗng.
- [ ] Trang Flow không ảnh: cỡ chữ ba cột lớn hơn một bậc, khối dồn lên sát tiêu đề; `findPortfolioLayoutIssues` rỗng EN và VI; ca có ảnh không đổi.
- [ ] Overview: đã Check ổn thì rời đi rồi quay lại không hiện lại hàng ảnh (trong ~30 phút); còn ảnh nặng thì giữ hàng Optimize; hết hạn về "chưa kiểm"; test.
- [ ] Flow tên ~75 ký tự + link Video: `findPortfolioLayoutIssues` rỗng EN và VI.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle (CSS Admin không tăng).

## 5. Báo cáo của người code

- Đã xong bước:
  1. Cảnh báo gần đầy Cover Letter chuyển từ mốc 252 từ sang số đo thật: hàm thuần cảnh báo khi còn ≤ 28 từ; Admin ghép cảnh báo sau khi trang render; giữ cảnh báo concise dưới 200 từ.
  2. Tên công ty: chỉ báo thiếu khi mọi từ đặc trưng đều vắng; gọi tắt `Example` cho `Example Infrastructure Ltd.` không báo, không có từ nào thì báo.
  3. Credentials: bỏ câu không nhãn gần trùng tiêu đề khi tập từ một phía được bao phủ ≥ 80 %; giữ câu khác ý, `Nhãn: giá trị` và TOEIC một dòng.
  4. Chạy test liên quan từng bước, `verify:admin` và đối chiếu checklist bắt buộc.
- Người code · đã dùng trước / sau: Codex · phiên này không cung cấp chỉ số token trước / sau.
- Nhánh, commit cuối: `gd3/53-don-nen-sua` · `f943b3e` (bước 3; commit báo cáo theo sau). Các bước trước: `6b48d41`, `01debff`.
- File đã đổi (ghi rõ file dùng chung): `src/cover-letter/validation.ts` (dùng chung Admin và bản in Cover Letter), `src/cover-letter/validation.test.ts`, `src/admin/coverLetterWorkspace.ts`, `src/portfolio/credentialDescription.ts` (dùng chung renderer Credentials), `src/portfolio/credentialDescription.test.ts`; file đề bài này (chỉ mục 5). Không đổi CSS, token, theme hay cấu hình build.
- `verify:admin`: PASS — TypeScript; 73 file / 598 test; build; ngân sách Admin JS 94,3 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - Bước 1, `npx.cmd vitest run src/cover-letter/validation.test.ts`: PASS 16 / 16; mốc cố định 252 từ bị bỏ; số đo còn `29 → không báo`, `28 → báo`, `0 → báo`; thân thư 280 từ không tự báo nếu chưa có số đo trang.
  - Bước 2, cùng test: PASS 17 / 17; gọi tắt một từ đặc trưng không báo; thiếu mọi từ đặc trưng báo; greeting không thay cho thân thư; tên chỉ có từ ngắn không báo rỗng.
  - Bước 3, `npx.cmd vitest run src/portfolio/credentialDescription.test.ts`: PASS 7 / 7; cặp gần trùng VI / EN giả bị bỏ, prose khác ý và câu nhãn được giữ, TOEIC một dòng không đổi.
  - `npm.cmd run verify:admin`: PASS toàn bộ 598 test, gồm test layout / safe-area hiện có; không chạy công cụ ảnh nặng vì không đổi CSS/layout, Claude đo trình duyệt đủ layout khi review theo mục 1.1.
- **Checklist giao diện từng mục:**
  - Admin §14: (1) PASS `verify:admin`; (2) PASS — thay đổi có chủ ý chỉ ở validation Cover Letter, dùng mẫu status/dialog sẵn có; (3) N/A — không đổi header; (4) N/A — không đổi responsive/layout; (5) N/A — không thêm điều khiển; (6) N/A — không thêm dropdown; (7) PASS — không đổi cấu trúc dialog, chỉ cập nhật nội dung warning bằng renderer sẵn có; (8) PASS — warning và dòng “words left” cùng lấy số đo từ preview render hiện tại; (9) PASS — dữ liệu test dùng tên giả dài, HTML động vẫn qua `escapeHtml`; (10)–(16) N/A — không thêm/sửa form grid, card, điều hướng, hàng form, upload, selection, segmented hay disclosure.
  - `ui-guidelines.md` §9: (1) PASS; (2)–(3) N/A — không đổi Website; (4) PASS theo full suite, chỉ bỏ nội dung trùng nên không tăng tràn; (5) N/A — không đổi màu/theme; (6) PASS — Admin vẫn render cùng Cover Letter/Credential output, không đổi zoom; (7) PASS theo parser EN/VI và test layout hiện có, công cụ trình duyệt để review; (8)–(9) N/A — không đổi chrome/overlay; (10) PASS — không đổi typography/CSS, hợp đồng số trang không đổi.
  - `docs/92-ui-rules.md` §2: (1) đã chạy hai checklist trên; (2) áp UI-21/UI-22 — không thêm cắt chữ/placeholder, bỏ nội dung trùng; (3) không có toggle mới; (4) test dùng `Example Infrastructure Ltd.`, `Example University` và câu dài giả; (5) không có yêu cầu căn hàng mới, full suite layout đạt; (6) đã liệt kê hai file dùng chung, không đổi CSS/token/theme/config; (7) không phát hiện lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: Không. Thực hiện đúng bốn bước tại mục 3 và tiêu chí mục 4; không code các mục Mục tiêu 4–6 vì chúng không nằm trong “Phạm vi và bước” hay tiêu chí nghiệm thu, tránh tự mở rộng phạm vi theo AGENTS §1.1.
- Câu hỏi: Đề bài nêu sáu mục ở Mục tiêu nhưng chỉ giao ba sửa đổi trong Phạm vi. Khuyến nghị Claude tách Mục tiêu 4–6 thành đề bài code riêng (ba phần độc lập: layout Flow, sessionStorage Overview, sức chứa Flow) để có bước/test/nghiệm thu rõ; cái giá là thêm một vòng giao code, nhưng tránh gộp thay đổi chưa có phạm vi. Mẫu trả lời ngắn: “Tách 4–6 thành đề bài mới.”

## 6. Review của Claude

### Review 1 (2026-12-08, `4f2be63`) — mục tiêu 1 – 3

- **Mục tiêu 4 – 6 chưa làm: lỗi của đề bài, không phải của người code.** Claude thêm ba mục vào §1 nhưng không thêm vào §3 và §4. Đã bổ sung hai phần đó ở trên; làm tiếp trên cùng nhánh.
- **Đọc diff:** cảnh báo "gần đầy" lấy từ số đo thật ở một chỗ (`coverLetterPageFitWarnings`) và gộp đúng vào danh sách cảnh báo; tên công ty chỉ báo khi không từ đặc trưng nào xuất hiện. Hai mục này đúng.
- **Phải sửa (1):** `repeatsTitle` (`src/portfolio/credentialDescription.ts`) bỏ câu khi **một trong hai** tỉ lệ ≥ 80 %. Vế "≥ 80 % từ của tiêu đề nằm trong câu" làm **mất câu có thông tin**: tiêu đề ngắn "PMP Certification" và mô tả "The PMP certification covers 35 hours of training." thì cả câu bị bỏ khỏi PDF. Công thức này do đề bài ghi sai (lỗi của Claude). Sửa thành: chỉ bỏ khi **cả hai** tỉ lệ ≥ 80 % (câu và tiêu đề gần như cùng tập từ). Ca VI cần bỏ vẫn bị bỏ (11/12 và 11/11). Thêm test: câu dài chứa trọn tiêu đề ngắn **được giữ**.
- **Chưa đo:** mục tiêu 1 – 3 trên giao diện thật; Claude đo cùng lượt review sau.
- Kết luận: **PHẢI SỬA** + làm tiếp mục tiêu 4 – 6.
