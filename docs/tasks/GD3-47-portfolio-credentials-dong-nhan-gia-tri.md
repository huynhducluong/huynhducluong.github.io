# GD3-47 — Portfolio: thẻ Credential in thông tin thành dòng "nhãn: giá trị" (nhóm N49)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, người vận hành duyệt; một mục Nên sửa chuyển sang GD3-53) · **Nhánh:** `gd3/47-portfolio-credentials-dong` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai của Portfolio → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

Sổ #73 (W-99), [ADR-065](../../decisions/ADR-REGISTER.md) phương án A. Hiện bằng cấp in mô tả thành **một hàng dài khắp thẻ** ("Engineer Degree in … Degree classification: Excellent. Mode of study: Full-time. Year of graduation: 2021.") trong khi dưới thẻ còn trống; thẻ TOEIC một dòng thì đẹp.

Đích:

```text
02 / ACADEMIC DEGREE
Engineer Degree in Transportation Engineering
Mien Trung University of Civil Engineering · 2021

Classification    Excellent
Mode of study     Full-time
Graduated         2021
```

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Thẻ Credential của Portfolio"), §8.1 – §8.4, `docs/92-ui-rules.md`, [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 8.
- Mã: trình dựng trang Credentials trong `src/portfolio/renderPortfolioV2.ts` (`portfolioCredentialPages` ở `layouts.ts`; tìm nơi in `description` của credential), `src/styles/portfolio-screen.css`; câu mô tả bằng cấp do Admin sinh ở `src/admin/profileDocumentWorkspace.ts` (~dòng 710: "Degree classification: …"), bản VI tương ứng ("Xếp loại tốt nghiệp: …", "Hình thức đào tạo: …", "Năm tốt nghiệp: …").
- Mốc đo: `node tools/portfolio-credentials-check.mjs <thư-mục-tạm>` (cần đăng nhập Admin; Claude chạy khi review), `findPortfolioLayoutIssues`, `node tools/portfolio-text-fit-check.mjs`.

## 3. Phạm vi

1. **Hàm thuần** tách mô tả thành các mục: cắt câu (dấu `.`, `!`, `?` cuối câu, giữ số thập phân), câu dạng "Nhãn: giá trị" thành cặp; **bỏ câu trùng tiêu đề** (so không phân biệt hoa thường, bỏ dấu câu); các câu còn lại (không có nhãn) giữ thành **một đoạn**. Có test: bằng cấp EN và VI, TOEIC ("TOEIC Listening & Reading score: 570/990." không biến thành bảng thừa: thẻ chỉ có một cặp và câu trùng tiêu đề thì **giữ một dòng như hiện nay**), mô tả tự do không có nhãn, dấu hai chấm trong giá trị (ví dụ giờ "10:30"), chuỗi rỗng.
2. **Trình dựng và CSS:** cặp nhãn / giá trị thành danh sách (`<dl>`) hai cột ở cột hẹp bên trái của thẻ (nhãn muted, giá trị đậm), dùng token `--document-*`, dùng lại kiểu đã có nếu Portfolio có (chỉ số dự án, danh sách đóng góp); mọi layout Credentials (single, dual, list…) EN và VI; **thẻ một dòng giữ nguyên**. Chữ có sẵn trong dữ liệu (nhãn "Degree classification") rút gọn thành nhãn ngắn qua `copy` EN / VI ("Classification", "Mode of study", "Graduated"; VI tương ứng): bảng ánh xạ nhãn gốc → nhãn ngắn, nhãn lạ in nguyên văn.
3. Không tràn trang, không lấn header / footer (`findPortfolioLayoutIssues`), số trang Credentials không đổi so với dữ liệu hiện tại (hoặc ghi rõ nếu đổi); test dùng **dữ liệu giả** ("Example University").
4. Checklist `ui-guidelines` §9, `docs/92` §2, ảnh các trang Credentials EN và VI (mở xem). Công cụ cần đăng nhập Admin không bắt buộc nếu bạn không có phiên: ghi chưa chạy.

**Không làm:** đổi dữ liệu hay cách Admin sinh câu mô tả; layout Credentials mới; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] Bằng cấp in thành các dòng nhãn / giá trị, không còn một hàng dài; TOEIC không đổi.
- [ ] EN và VI đúng nhãn; không tràn; `findPortfolioLayoutIssues` rỗng.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong ba bước, mỗi bước có commit `wip`: (1) hàm tách mô tả và test, (2) renderer, CSS và test EN/VI, (3) đo bố cục, mở ảnh PDF và verify.
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đo token trước/sau.
- Nhánh và commit cuối trước báo cáo: `gd3/47-portfolio-credentials-dong` · `b28471c`.
- File đổi: `src/portfolio/credentialDescription.ts` và test, `src/portfolio/renderPortfolioV2.ts`, `src/portfolio/layouts.test.ts`. Dùng chung trong Portfolio: `src/styles/portfolio-screen.css` và `src/portfolio/safeArea.ts` (bộ đo nhận thêm hộp danh sách Credential). Không đổi token, theme hay Vite.
- `verify:admin` PASS một lần từ `D:\…`, 70 file / 564 test, typecheck và build đạt. Admin JS 93,8 / 115,0 kB và CSS 27,5 / 28,0 kB gzip. Không có migration hoặc dependency mới.
- **Công cụ đo:** Chromium chạy 8 ca Bands/Dual × EN/VI × tiêu đề thường/dài với bằng cấp và TOEIC giả. Mỗi ca có 1 trang Credentials (2 thẻ), 0 `findPortfolioLayoutIssues`, không chữ vượt thẻ. Khung ảnh 1,333 (4:3), hai khung Dual lệch y 0 px; chữ cách footer ít nhất 38,8 px và mép thẻ ít nhất 15,1 px. Cụm nhãn/giá trị rộng khoảng 139 px EN và 161 px VI. Bốn PDF mẫu Bands/Dual × EN/VI đúng một trang A4 ngang, đã render PNG và mở xem. Ảnh/PDF tạm đã dọn.
- **Đối chiếu bản publish:** cùng dữ liệu, renderer `main` và nhánh đều có 27 trang, 0 trang Credentials. `portfolio-text-fit-check --list` đạt `frame` và `placeholder` ở hai ngôn ngữ; `clamp` báo 9 đoạn EN và 6 đoạn VI trên ba trang Automation Workflow (24–26). Đo đối chứng thấy cùng số đoạn bị clamp và cùng 3 lỗi vùng an toàn ở `main`, ngoài GD3-47. Số trang của bản nháp Admin chưa được đo ở lượt này.
- **Checklist `ui-guidelines` §9:** (1) PASS. (2)–(3) không áp dụng cho Website, phạm vi là renderer tài liệu Portfolio. (4) fixture ở cả 8 ca không tràn; 4 PDF mẫu một trang, không trang trắng; lỗi Workflow của bản publish ghi trên. (5) đã mở mẫu Personal Blue và Professional Navy. (6) preview dùng chung renderer, chưa đo zoom Fit trong Admin đăng nhập. (7) Bands và Dual đã đo cả EN/VI, tiêu đề dài và 0 lỗi Credentials; số đếm Admin chưa đo. (8) khung Dual thẳng hàng 0 px, đã mở ảnh và kiểm vùng header/footer trên trắng, giữ vị trí kicker/tiêu đề theo token. (9) giữ renderer ảnh Credential hiện có, chưa chạy toggle overlay live. (10) dùng token kiểu chữ tài liệu, không đổi CSS CV/Cover Letter.
- **Checklist `docs/92` §2:** (1) đã đối chiếu checklist tài liệu. (2) áp UI-08/11/19/21 cho hàng ảnh, vùng an toàn, chữ trong thẻ và mở ảnh. (3) đo trong container A4 thật bằng Chromium với Bands/Dual; Admin đăng nhập chưa chạy. (4) dùng bằng cấp giả có tiêu đề dài và mô tả ba mục. (5) số đo khung, chữ, khoảng footer và số trang ghi trên. (6) file dùng chung ghi trên. (7) không phát hiện lỗi mới ở Credentials; Workflow đã có ở `main`.
- Chỗ làm khác đề bài và lý do: không đổi dữ liệu hay phân trang. Bands giữ nguyên câu điểm TOEIC, Dual giữ dòng đơn vị cấp/năm như trước. Chưa chạy `portfolio-credentials-check.mjs` với phiên Admin; ca thay thế đã dựng và in bằng dữ liệu giả.
- Câu hỏi: không.

## 6. Review của Claude

### Review 1 (2026-12-06, `8f2a47d`)

- **Token:** Codex không ghi số trước / sau; dự báo 8 – 20 %.
- **`verify:admin` đạt:** 70 file / 564 test, JS 93,8 / 115,0 kB, CSS 27,5 / 28,0 kB.
- **Đã đo (dữ liệu publish thật, ép layout trong bộ nhớ, không đăng nhập, không ghi gì):** Bands và Dual × EN và VI, trang Credentials (27 – 28 / 29): **0 vấn đề bố cục ở trang Credentials** (chỉ còn ba trang Workflow 24 – 26 đã có trên `main`, chờ GD3-51); nhãn đúng "Classification · Mode of study · Graduated" (EN) và "Xếp loại · Hình thức đào tạo · Tốt nghiệp" (VI); thẻ TOEIC giữ một dòng như cũ. Ảnh Bands EN và Dual VI đã mở xem: bằng cấp thành ba dòng nhãn / giá trị, không còn hàng dài, không lấn header / footer, khung ảnh 4 : 3.
- **Phải sửa:** không.
- **Nên sửa (1):** bản VI in thêm dòng "Bằng Kỹ sư ngành Kỹ thuật xây dựng công trình giao thông." dưới ba dòng nhãn, **trùng ý với tiêu đề** ("Bằng Kỹ sư – Kỹ thuật xây dựng công trình giao thông"): hàm `parseCredentialDescription` chỉ bỏ câu *bằng đúng* tiêu đề (EN thì bị bỏ vì trùng hẳn). Vi phạm AGENTS §5.8 ("một thông tin không in hai lần"). Nên bỏ cả câu **gần trùng tiêu đề** (một câu chứa gần hết từ của tiêu đề hoặc ngược lại, ví dụ ≥ 80 % từ trùng), có test với cặp VI này (dùng chữ giả tương tự, không dữ liệu thật).
- **Ghi nhận:** thẻ TOEIC ở Dual để trống phía dưới ảnh vì không có thêm dòng (chấp nhận, đúng đề bài "thẻ một dòng giữ nguyên").
- **Cần người vận hành chốt:** duyệt gộp (đổi giao diện PDF Portfolio, ADR-018).
- Kết luận: **ĐẠT, một mục Nên sửa, chờ duyệt.**
