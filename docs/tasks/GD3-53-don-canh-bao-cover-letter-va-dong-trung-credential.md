# GD3-53 — Dọn sáu mục Nên sửa: cảnh báo Cover Letter, câu gần trùng tiêu đề ở Credentials, trang Flow không ảnh, nhớ kết quả Check ảnh, Flow tên dài kèm Video

> **Trạng thái:** ĐẠT (gộp 2026-12-08, người vận hành duyệt; một mục Nên sửa chuyển sang GD3-54) · **Nhánh:** `gd3/53-don-nen-sua` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
  3. Credentials: bỏ câu không nhãn gần trùng tiêu đề; giữ câu khác ý, `Nhãn: giá trị` và TOEIC một dòng.
  4. Chạy test liên quan và `verify:admin` cho mục tiêu 1–3.
  5. Sửa Review 1: chỉ bỏ câu Credential khi **cả hai** tỷ lệ tập từ cùng ≥ 80 %; câu dài chứa tiêu đề ngắn được giữ.
  6. Flow không ảnh: bỏ kéo giãn/căn giữa, dồn dải chi tiết lên cách heading 6 mm và tăng body một bậc `--document-type-sm → --document-type-base`.
  7. Overview: nhớ trạng thái Check ảnh trong `sessionStorage` 30 phút; khôi phục healthy/heavy, hết hạn hoặc storage lỗi về unchecked; không thêm CSS Admin.
  8. Flow tên dài + Video: dải chi tiết co theo chiều cao còn lại; khung Landscape có Video thu 120 → 108 mm và giảm khoảng để không lấn footer hoặc tràn container.
  9. Chạy phép đo Chromium EN/VI, sửa scope CSS Video do full suite phát hiện, chạy lại `verify:admin` và cập nhật báo cáo.
  10. Sửa Review 2: bỏ quy tắc ép `.portfolio-automation__flow-details` co vào chiều cao còn lại và loại riêng Challenge/Approach của Input to Geometry khỏi fitter động. Vì vậy renderer không thể âm thầm cắt từ hoặc bỏ câu; thiếu chỗ phải hiện thành layout issue. Giữ khung 108 mm khi có Video.
- Người code · đã dùng trước / sau: Codex · phiên này không cung cấp chỉ số token trước / sau.
- Nhánh, commit cuối: `gd3/53-don-nen-sua` · `41d3b53` (snapshot Review 2); sửa code Review 2: `35b4b8e`; commit báo cáo theo sau. Bước 5–9: `b446fb3`, `183d198`, `0f2ce33`, `580f0b2`, `1aff28b`; bước 1–3: `6b48d41`, `01debff`, `f943b3e`.
- File đã đổi (ghi rõ file dùng chung): `src/cover-letter/validation.ts` (Admin + bản in Cover Letter), `src/cover-letter/validation.test.ts`, `src/admin/coverLetterWorkspace.ts`; `src/portfolio/credentialDescription.ts` (renderer Credentials), `src/portfolio/credentialDescription.test.ts`, `src/portfolio/renderPortfolioV2.ts`, `src/portfolio/layouts.test.ts`, hai snapshot Portfolio và `src/styles/portfolio-screen.css` (mọi preview/bản in Portfolio); `src/admin/overviewAttention.ts`, `src/admin/overviewAttention.test.ts`, `src/admin/imageOptimization.ts`, `src/admin/main.ts`, `src/admin/adminStyles.test.ts`; file đề bài này (chỉ mục 5). Không đổi CSS Admin, token, theme hay cấu hình build.
- `verify:admin`: PASS lần cuối — TypeScript; 73 file / 604 test; build; ngân sách Admin JS 94,5 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Lần chạy đầu Review 2 dừng ở snapshot edit-markers còn phản ánh markup fitter cũ (603 / 604); đã cập nhật ở `41d3b53`, test đích 26 / 26 và chạy lại toàn bộ đạt.
- Công cụ đo (mốc → sau):
  - Bước 1, `npx.cmd vitest run src/cover-letter/validation.test.ts`: PASS 16 / 16; mốc cố định 252 từ bị bỏ; số đo còn `29 → không báo`, `28 → báo`, `0 → báo`; thân thư 280 từ không tự báo nếu chưa có số đo trang.
  - Bước 2, cùng test: PASS 17 / 17; gọi tắt một từ đặc trưng không báo; thiếu mọi từ đặc trưng báo; greeting không thay cho thân thư; tên chỉ có từ ngắn không báo rỗng.
  - Bước 3 + 5, `npx.cmd vitest run src/portfolio/credentialDescription.test.ts`: PASS 8 / 8; cặp gần trùng VI / EN giả bị bỏ; câu PMP dài chứa tiêu đề ngắn, prose khác ý, câu nhãn và TOEIC một dòng được giữ.
  - Bước 6, `layouts.test.ts`: PASS 54 / 54. Chromium dữ liệu publish chỉ đọc + biến thể giả trong bộ nhớ: không ảnh EN/VI đều `findPortfolioLayoutIssues = []`, body 12 px (`--document-type-base`), dải bắt đầu cách heading 22,67 px ≈ 6 mm; ca có ảnh không Video vẫn dùng quy tắc gốc.
  - Bước 7, `overviewAttention.test.ts` + `adminStyles.test.ts`: PASS 39 / 39; typecheck đạt. Test thuần: healthy và `3 heavy images` được khôi phục trước 30 phút; đúng 30 phút trở về unchecked.
  - Bước 8, `layouts.test.ts`: PASS 55 / 55. Chromium tên giả dài + Video, hai ảnh: EN/VI đều `findPortfolioLayoutIssues = []`; dải chi tiết `clientHeight = scrollHeight = 63 px`, cách footer 22,69 px; fitter rút hai đoạn theo câu hoàn chỉnh, không che overflow.
  - Bước 9: `videoLink.test.ts` + `layouts.test.ts` PASS 60 / 60 sau khi scope rule dưới `.portfolio-page`; `npm.cmd run verify:admin` PASS toàn bộ 604 test.
  - Sửa Review 2: `layouts.test.ts` + `textFit.test.ts` + `detailN11.test.ts` PASS 82 / 82; `editMarkers.test.ts` PASS 26 / 26. Chromium đủ 8 tổ hợp tên ngắn/dài × Video/không Video × EN/VI: cả hai đoạn Challenge/Approach **khớp tuyệt đối chuỗi nguồn**, `data-portfolio-fit-shortened = 0`, `findPortfolioLayoutIssues = []`. Khung không Video 120 mm; có Video 108 mm. Đã mở kiểm tra trực quan bốn ảnh tên dài EN/VI, có/không Video: chữ đủ, không lấn footer.
- **Checklist giao diện từng mục:**
  - Admin §14: (1) PASS; (2) PASS — validation Cover Letter và Needs attention dùng mẫu sẵn có; (3) N/A header; (4) PASS — không đổi CSS/layout Admin, trạng thái khôi phục đi qua cùng renderer; (5) N/A không thêm điều khiển; (6) N/A dropdown; (7) PASS không đổi cấu trúc dialog; (8) PASS warning/words-left cùng preview render, Portfolio dùng cùng renderer; (9) PASS dữ liệu test giả dài và escape giữ nguyên; (10)–(16) N/A — không thêm form/card/điều hướng/hàng/upload/selection/segmented/disclosure. CSS Admin không tăng.
  - `ui-guidelines.md` §9: (1) PASS; (2)–(3) N/A Website; (4) PASS — Chromium EN/VI 0 issues, không tràn container/footer và không cắt chữ; (5) N/A không đổi theme; (6) PASS cùng renderer/CSS, không đổi zoom; (7) PASS Input to Geometry EN/VI cho không ảnh và đủ bốn ca tên ngắn/dài × Video/không Video; (8) PASS bốn ảnh tên dài đã mở, chrome/footer không bị lấn; (9) N/A overlay; (10) PASS dùng token `--document-type-*`, không đổi hợp đồng số trang.
  - `docs/92-ui-rules.md` §2: (1) đã chạy hai checklist; (2) áp UI-16/UI-21/UI-22 — phép đo so trực tiếp nội dung DOM với chuỗi nguồn, không chỉ tin `findPortfolioLayoutIssues`; (3) không có toggle mới; (4) dùng tên ~75 ký tự, Video, EN/VI và dữ liệu giả; (5) ghi số đo exact/shortened/issues và kích thước khung ở trên; (6) file dùng chung đã liệt kê, chỉ đổi renderer/CSS Portfolio, không đổi CSS Admin/token/theme/config; (7) full suite tìm ra snapshot cũ, đã cập nhật và không còn lỗi mới.
- Chỗ làm khác đề bài và lý do: Rule thu khung 108 mm áp cho mọi Input to Geometry có Video, không chỉ khi tên thực tế đã wrap; CSS không có selector ổn định cho “text đang xuống dòng”. Cách này dự phòng chiều cao Video một cách xác định, giữ đúng tỉ lệ Landscape. Ở Review 2 không thu thêm khung không Video: sau khi bỏ quy tắc `flex: 1; min-height: 0` sai, khung 120 mm vẫn giữ nguyên văn nguồn và 0 layout issues; ca Video tiếp tục dùng 108 mm đã được chấp nhận.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-08, `4f2be63`) — mục tiêu 1 – 3

- **Mục tiêu 4 – 6 chưa làm: lỗi của đề bài, không phải của người code.** Claude thêm ba mục vào §1 nhưng không thêm vào §3 và §4. Đã bổ sung hai phần đó ở trên; làm tiếp trên cùng nhánh.
- **Đọc diff:** cảnh báo "gần đầy" lấy từ số đo thật ở một chỗ (`coverLetterPageFitWarnings`) và gộp đúng vào danh sách cảnh báo; tên công ty chỉ báo khi không từ đặc trưng nào xuất hiện. Hai mục này đúng.
- **Phải sửa (1):** `repeatsTitle` (`src/portfolio/credentialDescription.ts`) bỏ câu khi **một trong hai** tỉ lệ ≥ 80 %. Vế "≥ 80 % từ của tiêu đề nằm trong câu" làm **mất câu có thông tin**: tiêu đề ngắn "PMP Certification" và mô tả "The PMP certification covers 35 hours of training." thì cả câu bị bỏ khỏi PDF. Công thức này do đề bài ghi sai (lỗi của Claude). Sửa thành: chỉ bỏ khi **cả hai** tỉ lệ ≥ 80 % (câu và tiêu đề gần như cùng tập từ). Ca VI cần bỏ vẫn bị bỏ (11/12 và 11/11). Thêm test: câu dài chứa trọn tiêu đề ngắn **được giữ**.
- **Chưa đo:** mục tiêu 1 – 3 trên giao diện thật; Claude đo cùng lượt review sau.
- Kết luận: **PHẢI SỬA** + làm tiếp mục tiêu 4 – 6.

### Review 2 (2026-12-08, `2a0430c`)

- **`verify:admin` đạt:** 73 file / 604 test, JS 94,5 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đạt (đo trên giao diện thật, chỉ đọc):** Overview: Check xong thì hàng ảnh biến mất và **không hiện lại** khi sang Projects rồi quay lại, cả sau khi tải lại trang. Cover Letter: bản nháp "About 25 words left" hiện thêm "close to the page limit" (3 cảnh báo). Credentials Dual VI: câu gần trùng tiêu đề không còn in. Flow **không ảnh**: khối chữ dồn lên (đỉnh ở 61 mm), 0 vấn đề. Flow có Video tên ngắn: khung ảnh 108 mm, chữ đủ nguyên, 0 vấn đề. Sửa điều kiện "gần trùng" đúng như review 1.
- **Phải sửa (1), nặng:** trang Input to Geometry với **tên công cụ dài** làm **mất gần hết chữ Challenge và Approach** trong PDF:
  - tên ~75 ký tự, **không** Video: chữ còn **"Manua…" / "Develo…"** (EN), **"Dự…" / "Ph…"** (VI);
  - tên dài **có** Video: cắt giữa câu "Manual modeling of complex bridge deck geometry is…".
  - `findPortfolioLayoutIssues` vẫn trả rỗng nên phép đo ở mục 5 không thấy (đúng kiểu lỗi UI-21). Trên `main` ca này chỉ lấn footer ~9,5 px, **chữ còn đủ**: bản sửa làm kết quả xấu hơn.
  - Nguyên nhân: `.portfolio-automation__flow-details { flex: 1; min-height: 0 }` khi có ảnh làm dải ba cột co theo chỗ còn lại, tiêu đề hai dòng thì chỗ còn rất ít và bộ rút gọn cắt tới từng từ.
  - **Cách sửa:** nhường chỗ bằng **ảnh**, không bằng chữ: khi tiêu đề xuống hai dòng (có hay không Video) thu nhỏ khung ảnh đủ để dải ba cột giữ nguyên chữ (hoặc giảm cỡ tiêu đề một bậc). Chữ trong dải ba cột chỉ được rút **ở cuối câu** (ADR-062), không bao giờ cắt giữa câu hay giữa từ.
  - **Tiêu chí:** 4 ca (tên ngắn / dài × có / không Video), EN và VI: chữ trong dải **bằng đúng chữ nguồn** (dữ liệu thật ~120 – 150 ký tự), `findPortfolioLayoutIssues` rỗng. Test phải **so nội dung chữ**, không chỉ đếm vấn đề bố cục.
- **Ghi nhận:** có link Video thì khung ảnh thu từ 120 xuống 108 mm (ADR-066 ghi "~120 mm"); chấp nhận được, sẽ báo người vận hành khi xin duyệt.
- Kết luận: **PHẢI SỬA** (một mục); năm mục còn lại đạt.

### Review 3 (2026-12-08, `fc18256`)

- **`verify:admin` đạt:** 73 file / 604 test, JS 94,5 / 115,0 kB, CSS 27,8 / 28,0 kB.
- **Đo trang Flow, so chữ in với chữ nguồn, EN và VI (dữ liệu publish thật, ép trong bộ nhớ, chỉ đọc):**

| Ca | Nhánh này | `main` (đang chạy) |
|---|---|---|
| Tên ngắn, có / không Video | chữ nguyên, 0 vấn đề, cách footer 9,9 / 16,3 mm | không đo |
| Tên dài, có Video | chữ nguyên, 0 vấn đề (cách footer 1 mm) | **cắt giữa câu**, 1 vấn đề |
| Tên dài, không Video | chữ nguyên, **lấn footer 5,5 mm** | chữ nguyên, lấn 5,5 mm |
| Tên dài + Video + chữ ~230 ký tự + 7 thẻ | chữ nguyên, **lấn footer 7,7 mm** | **mất toàn bộ chữ** (0 ký tự), lấn 14,6 mm |

- **Đính chính review 2:** `main` **có** lỗi mất chữ (ở ca có Video), không chỉ nhánh này. Nhánh này tốt hơn `main` ở mọi ca đã đo.
- **Phải sửa:** không (không còn mất chữ; không ca nào tệ hơn `main`).
- **Nên sửa (1):** tên dài làm đáy chữ **đè lên footer** (ảnh đã mở xem: thấy rõ) khi không có Video hoặc chữ dài. Tiêu chí "4 ca đều rỗng" của review 2 **chưa đạt** ở ca tên dài không Video. Cách làm đề xuất: bước đo trong trình duyệt **thu bề rộng khung ảnh** (biến CSS) từng nấc cho tới khi dải ba cột nằm trên vùng an toàn, không đụng chữ; test 4 ca + ca chữ dài, so nội dung chữ và `findPortfolioLayoutIssues`.
- Dữ liệu thật (tên công cụ ngắn) không gặp ca nào ở trên.
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai; khung ảnh trang có Video thu 120 → 108 mm).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
