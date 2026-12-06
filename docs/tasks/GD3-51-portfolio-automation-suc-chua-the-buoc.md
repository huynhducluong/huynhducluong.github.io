# GD3-51 — Portfolio Automation: Classic chia trang theo sức chứa, thẻ bước Workflow 3 dòng (nhóm N53)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-49, cùng file trình dựng) · **Nhánh:** `gd3/51-automation-suc-chua` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #77, #78 (W-103, W-104), [ADR-068](../../decisions/ADR-REGISTER.md):

1. **Classic Overview:** với 4+ công cụ, trang tràn vùng in. Mỗi trang Classic chứa tối đa **3 công cụ**; công cụ dư sang trang Classic kế tiếp (cùng tiêu đề, kicker nhắc "tiếp"). `renderClassicAutomation` (`src/portfolio/renderPortfolioV2.ts` ~dòng 301, gọi ~408) hiện nhồi mọi công cụ Classic vào một trang; tổng số trang (`src/portfolio/layouts.ts` ~dòng 222) và mục lục / đánh số trang phải đúng theo số trang Classic mới.
2. **Workflow:** thẻ bước (`.portfolio-workflow-steps li`, `portfolio-screen.css` ~dòng 333) cao **3 dòng** thay vì 2; chữ dài tự rút gọn ở cuối câu bằng `fitPortfolioText` (GD3-44), không cắt giữa câu; lỗi dữ liệu tràn ở trang 24 – 26 (`automation.workflow`, đã báo ở review GD3-44) hết.
3. **UI-22** ([docs/92](../92-ui-rules.md#ui-22)): số dòng thẻ khai báo ở **một** hằng số dùng chung; đo ở ca đầy nhất.
4. **Trả lời câu hỏi #77 bằng số đo:** Project Index (3 layout) và Credentials (2 layout) ở ca đầy nhất cũng không tràn; nếu tràn thì sửa trong đề bài này.

## 2. Căn cứ

`docs/ui-guidelines.md` §8.1 – §8.4 (đoạn ADR-068), ADR-062, `docs/92-ui-rules.md` UI-21, UI-22, [AGENTS §5](../../AGENTS.md) mục 3, 4, 8. Công cụ: `tools/portfolio-detail-check.mjs`, `tools/portfolio-text-fit-check.mjs` (phần public / stress), `findPortfolioLayoutIssues`. **Layout Input to Geometry do GD3-49 đảm nhận**, không đụng ở đây.

## 3. Phạm vi và bước

1. Hằng số sức chứa (3 công cụ mỗi trang Classic; 3 dòng thẻ bước) ở một chỗ; hàm chia trang thuần có test (1, 3, 4, 6, 7 công cụ).
2. Trình dựng Classic chia trang; số trang, mục lục, hình thu nhỏ Admin đúng; mỗi công cụ vẫn có thể có layout riêng (override).
3. Workflow 3 dòng + `data-portfolio-fit-*`; không "…" giữa câu; bộ đếm Admin nếu có thì khớp hằng số.
4. **Đo ca đầy:** bản nháp Admin 4 và 5 công cụ ở Classic, Workflow, Input-to-geometry (EN, VI); Index và Credentials ở sức chứa tối đa. `findPortfolioLayoutIssues` rỗng. Ghi bảng trước / sau vào mục 5. Nếu thiếu phiên Admin: ghi chưa chạy, Claude đo khi review.
5. `verify:admin`, checklist ui-guidelines §9 và docs/92 §2; ảnh các trang đã đổi (mở xem).

**Không làm:** đổi khổ crop, migration, đổi dữ liệu của người vận hành.

## 4. Tiêu chí nghiệm thu

- [ ] 4 và 5 công cụ ở Classic: đúng số trang, không trang nào tràn.
- [ ] Thẻ bước Workflow đủ 3 dòng, kết thúc ở cuối câu; trang 24 – 26 hết báo tràn.
- [ ] Index và Credentials ở ca đầy nhất: 0 vấn đề (hoặc đã sửa).
- [ ] `verify:admin` đạt, trong ngân sách bundle.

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

### Review 1 (2026-12-07, `56ac6f2`)

- **Token:** Codex không ghi số trước / sau; dự báo 10 – 30 %.
- **`verify:admin` đạt:** 72 file / 594 test, JS 94,3 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đã đo (dữ liệu publish thật, ép layout và thêm công cụ trong bộ nhớ, không đăng nhập, không ghi gì), EN và VI:**
  - **Classic:** 5 công cụ (4 được chọn) → **2 trang Automation** (3 + 1), tổng 26 trang, 0 vấn đề; kicker trang tiếp hiện "continued" / "tiếp"; ảnh trang Classic đã mở xem: ba thẻ đều nhau, thẻ công nghệ ghim đáy, không lấn footer.
  - **Workflow** 4 công cụ: 3 trang, 0 vấn đề; ba trang Workflow 24 – 26 từng báo tràn nay **hết lỗi**.
  - **Input to Geometry** 4 công cụ: 0 vấn đề.
- **Phải sửa:** không.
- **Nên sửa (1, thuộc GD3-49):** Input to Geometry với **tên công cụ rất dài (~75 ký tự) kèm link Video**: còn **1 vấn đề bố cục** (đáy nội dung lấn footer ~9,5 px), cả EN và VI (Codex chỉ thấy EN), dữ liệu thật tên ngắn không bị. Tiêu đề hai dòng + link Video đẩy dải ba cột xuống. Gợi ý: cho dải ba cột (`.portfolio-automation__flow-details`) co theo chiều cao còn lại hoặc giảm khoảng cách trên khi tiêu đề xuống dòng; có test với tên giả dài. Chuyển sang GD3-53.
- **Ghi nhận:** không có bộ đếm "số dòng" cho thẻ bước Workflow ở Admin (chỉ đếm số bước); chấp nhận theo đề bài. Câu đơn quá dài để vừa ba dòng bị bỏ cả câu (không in nửa câu), đúng ADR-062.
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, một mục Nên sửa (thuộc GD3-49), chờ duyệt.**
