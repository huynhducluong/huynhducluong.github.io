# GD3-47 — Portfolio: thẻ Credential in thông tin thành dòng "nhãn: giá trị" (nhóm N49)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-46) · **Nhánh:** `gd3/47-portfolio-credentials-dong` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
