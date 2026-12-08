# GD3-55 — Portfolio: thẻ Credential một kiểu; trang Workflow khung ảnh rộng bằng lưới bước

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/55-credential-va-workflow` từ `main` · **Ngày giao:** 2026-12-09 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- **Sổ #81 (W-107), [ADR-071](../../decisions/ADR-REGISTER.md):** hai thẻ Credential trình bày khác kiểu (TOEIC là một câu, bằng cấp là ba dòng nhãn / giá trị).
- **Sổ #82 (W-108), [ADR-072](../../decisions/ADR-REGISTER.md):** trang Automation Workflow, khung ảnh hẹp hơn lưới bước và đáy lưới không thẳng đáy cột trái.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 và §8.4 (hai đoạn ADR-071, ADR-072), `docs/92-ui-rules.md` **UI-23**, UI-21, UI-22, [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 8 và §6 (test dùng tên giả). Mã: `src/portfolio/credentialDescription.ts`, `src/portfolio/renderPortfolioV2.ts` (`credentialDescription`, `credentialFactLabels`, nhánh `automation.workflow`), `src/styles/portfolio-screen.css` (`.portfolio-automation__workflow-grid`, đang có `main:has(.portfolio-workflow-steps) > figure { width: min(100%, 120mm) }`; mẫu khung theo vùng chứa: `container-type: size` ở Credentials Dual).

**Số đo hiện tại (bản publish):** cột phải 193 mm; cột trái từ 61,1 đến 192 mm; khung ảnh 120 × 61,9 mm, ảnh 111,5 × 47,8 mm; đáy lưới cách đáy cột trái 7,7 mm.

**Demo đã chốt (A2):** khung 193 mm, ảnh ~145 × 62 mm, đáy lưới thẳng đáy cột trái, không chú thích mặc định. Ảnh demo ở `D:\\wt\\demo-workflow\\2-A-bo-chu-thich.png` (ngoài repo).

## 3. Phạm vi và bước

1. **Credential một kiểu.** Câu "Nhãn: giá trị" luôn thành một dòng `<dl>`, **kể cả khi mô tả chỉ có một câu**; nhãn có chứa "score" (EN) hoặc "điểm" (VI) rút thành "Score" / "Điểm" qua `copy` (TOEIC: "Score · 570/990"). Câu không có nhãn in thành đoạn văn ở cùng vị trí, cùng cỡ. Áp cho **cả Bands và Dual** (Dual hiện bỏ mô tả một dòng: nay cũng in). Giữ các quy tắc cũ: dấu hai chấm trong giờ hoặc URL không tách, bỏ câu gần trùng tiêu đề. Test: một dòng có nhãn, một dòng không nhãn, ba dòng, EN và VI.
2. **Khung ảnh Workflow (chỉ khi trang có lưới bước).** Khung viền rộng hết cột phải; ảnh 21 : 9 căn giữa, **to nhất còn vừa** phần chiều cao còn lại (CSS theo vùng chứa, không số mm cứng cho ảnh); đáy lưới thẳng đáy cột trái (± 0,5 mm). Không in chú thích mặc định (`captionToolOutput`); chú thích người dùng nhập cho ảnh vẫn in và ảnh nhỏ lại. Trang không có bước, và bản không ảnh, giữ như hiện nay. Bản xem trong Admin (có chữ nhắc giữ chỗ) không vỡ.
3. **Ca đầy:** 1, 3, 4, 6 bước (nhiều hàng hơn thì ảnh nhỏ đi, không đè footer), tên công cụ dài hai dòng, có link Video, EN và VI: `findPortfolioLayoutIssues` rỗng, **chữ in bằng chữ nguồn** (UI-23), ảnh vẫn 21 : 9. Nếu ca nào ảnh thấp hơn ~35 mm thì ghi vào báo cáo.
4. Test, `verify:admin`, checklist `ui-guidelines` §9 và `docs/92` §2, ảnh các trang đã đổi (mở xem).

**Không làm:** đổi khổ crop, đổi Classic và Input to Geometry, đổi cách Admin sinh mô tả, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] TOEIC và bằng cấp cùng kiểu nhãn / giá trị ở Bands và Dual, EN và VI; không tràn.
- [ ] Trang Workflow dữ liệu thật: khung = bề ngang lưới; đáy lưới thẳng đáy cột trái; ảnh 21 : 9, rộng ≥ 140 mm.
- [ ] Các ca đầy ở bước 3 đạt.
- [ ] `npm run verify:admin` đạt (từ `D:\\…`), trong ngân sách bundle.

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
