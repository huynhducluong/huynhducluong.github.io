# GD3-53 — Dọn sáu mục Nên sửa: cảnh báo Cover Letter, câu gần trùng tiêu đề ở Credentials, trang Flow không ảnh, nhớ kết quả Check ảnh, Flow tên dài kèm Video

> **Trạng thái:** GIAO CODE (làm **sau** GD3-52) · **Nhánh:** `gd3/53-don-nen-sua` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

**Không làm:** đổi sức chứa 280, đổi nội dung thư, đổi nhãn Credentials, migration.

## 4. Tiêu chí nghiệm thu

- [ ] "Close to the page limit" chỉ hiện khi số đo thật còn ≤ ~28 từ; test.
- [ ] Gọi tắt tên công ty không bị báo thừa; không có từ nào thì báo; test.
- [ ] Bản VI Credentials không in câu gần trùng tiêu đề; câu khác ý vẫn in; `findPortfolioLayoutIssues` rỗng.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
