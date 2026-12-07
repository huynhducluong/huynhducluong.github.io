# GD3-51 — Portfolio Automation: Classic chia trang theo sức chứa, thẻ bước Workflow 3 dòng (nhóm N53)

> **Trạng thái:** ĐẠT (gộp 2026-12-07, người vận hành duyệt; một mục Nên sửa chuyển sang GD3-53) · **Nhánh:** `gd3/51-automation-suc-chua` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
  1. Sức chứa dùng chung và test chia trang: `b178bc2`.
  2. Render Classic, số trang, override từng công cụ và thumbnail Admin: `da25774`.
  3. Workflow ba dòng và fit theo câu: `9ceed68`.
  4. Đo ca đầy EN/VI trên bản sao bản nháp Admin trong bộ nhớ: `381288b`.
  5. `verify:admin`, kiểm ảnh và hoàn tất checklist: commit báo cáo này.
- Người code · đã dùng trước / sau: Codex · phiên không cung cấp số token trước/sau.
- Nhánh, commit cuối: `gd3/51-automation-suc-chua` · code cuối `9ceed68`, HEAD là commit báo cáo bước 5.
- File đã đổi (ghi rõ file dùng chung): `src/portfolio/{layouts,renderPortfolioV2,textFit}.ts` dùng chung cho public, PDF và preview nhúng. `src/styles/portfolio-screen.css` dùng chung cho màn hình và bản in. `src/styles/admin-documents.css` thêm thumbnail Classic. Test trong `src/portfolio/{layouts,textFit}.test.ts`.
- `verify:admin`: đạt typecheck, 594 test trong 72 file, build và kiểm bundle. JS Admin 94,3/115,0 kB gzip, CSS Admin 27,8/28,0 kB gzip, cùng mức báo cáo GD3-50. Không migration.
- Công cụ đo (mốc → sau): Chromium + `cacheStorage`, `findPortfolioLayoutIssues`, bản sao bản nháp Admin. Mỗi ca dưới đây chạy EN và VI. Cột kết quả chỉ đếm lỗi trên family đang đo.

  | Ca | Mốc | Sau |
  |---|---|---|
  | Classic 4/5 công cụ, tên dài và link Video | 1 trang chứa 4/5 mục, 1 lỗi mỗi ca | 2 trang (3+1 / 3+2), 0 lỗi. Đáy thẻ cách footer tối thiểu 9,9 px EN và 40,8 px VI |
  | Workflow 4/5 công cụ, mỗi công cụ 3 bước + Outcome, ~500–600 ký tự mỗi thẻ | 4/5 trang lỗi, 16/20 thẻ bị clamp mỗi ca | 0 lỗi, 0 clamp, 16/20 thẻ rút ở cuối câu và không thẻ nào mất toàn bộ chữ. Khoảng cách footer tối thiểu 21,6 px |
  | Workflow bản nháp, trang 24–26 | 3 lỗi mỗi ngôn ngữ, clamp 9 EN / 6 VI | 0 lỗi, 0 clamp, tối đa 3 dòng, giữ nguyên toàn bộ nội dung bước gốc ở cả hai ngôn ngữ |
  | Input to Geometry 4/5 công cụ, tên và link gốc | Chưa đo riêng biến thể này tại mốc | 0 lỗi, khoảng cách footer tối thiểu 20,8 px EN / 33,2 px VI |
  | Input to Geometry 4/5 công cụ, ép tên dài và thêm Video | 1 lỗi EN mỗi ca, 0 VI | Vẫn 1 lỗi EN mỗi ca, đáy nội dung lấn footer 9,5 px. Đây là layout GD3-49; đề bài này chỉ đo |
  | Index Classic / Visual / Editorial (16 / 12 / 10 mục ngắn và ca tên trên 100 ký tự có Video) | 0 lỗi Index | 0 lỗi Index. Mép gần nhất là Visual tên dài, cách footer 7,8 px. Ca tên Project giả lập cũng sinh lỗi ở các trang chi tiết Project, ngoài phạm vi kiểm Index |
  | Credentials Dual / Bands (2 mục, tiêu đề dài) | 0 lỗi | 0 lỗi, khoảng cách footer tối thiểu 15,1 / 24,9 px |

  Chrome in đúng 6 trang cho fixture Classic 5 công cụ và 9 trang cho Workflow 5 công cụ, khớp DOM ở EN/VI. Preview Admin đổi Classic, VI và Zoom Fit thành công, 25 trang khớp số đếm, 0 lỗi layout. Thumbnail rộng 88 px, ba cột đều 23,34 px. Workflow giữ crop Wide 2,333; bật/tắt overlay cho cùng hình học, lớp màu hiện/mất đúng trạng thái.

  `portfolio-detail-check --section=n11` đạt. `portfolio-text-fit-check` đạt cả public (clamp, frame, placeholder ở EN/VI) và stress (Technical/Editorial, Summary/Story, 1.100 ký tự). Đã mở xem 8 ảnh các trang Classic/Workflow và 1 ảnh thumbnail Admin. Ảnh và PDF trung gian ở thư mục tạm, không đưa vào Git.
- **Checklist giao diện từng mục:**
  - **ui-guidelines §9:** (1) đạt `verify:admin`. (2) và (3) N/A cho giao diện Website, phần Portfolio công khai đã chạy kiểm EN/VI. (4) Classic/Workflow, Index và Credentials đạt ca nêu ở bảng; số trang PDF bằng DOM. (5) đã mở ảnh Personal Blue và Professional Navy. (6) preview Admin đổi VI và Zoom Fit, số đếm khớp iframe. (7) đo EN/VI ba layout Automation; Flow tên thật đạt, stress tên dài EN còn lỗi GD3-49 ghi ở bảng. (8) mở ảnh đối chiếu hai trang Classic liền nhau và hai trang Workflow, kicker và tiêu đề thẳng trong từng layout, chrome trên nền trắng. (9) tỷ lệ crop Workflow 2,333 và cùng hình học khi bật/tắt overlay; Classic không có ảnh. (10) cỡ/line-height dùng token tài liệu; cổng test đạt, không in lại CV/Cover Letter trong đề này.
  - **Admin §14, phần thumbnail:** (1) đạt verify. (2) cùng thành phần radio và bố cục như thumbnail Workflow/Flow liền bên, ba cột minh họa giới hạn của Classic. (3) comfortable/compact đều đạt. (4) 1440/1180/820 px, thumbnail và copy nằm trong option, overflow 0 px. (5) giữ radio native và tên từ nội dung label; đã chọn Classic trong preview thật. (6–7) N/A cho dropdown/dialog. (8) dùng cùng trình dựng và đã đối chiếu preview/PDF. (9) copy cố định và đã đo, dữ liệu dài kiểm ở bảng. (10–16) N/A cho trường, điều hướng entry, form row, upload, selection list, điều khiển lặp hoặc disclosure mới.
  - **docs/92 §2:** (1) đã đối chiếu checklist trên. (2) UI-21 kiểm clamp/frame/placeholder, UI-22 đo ca đầy và dùng chung hằng số. (3) chạy public, bản nháp thử và preview nhúng; thử overlay/Fit/EN–VI. (4) đã thử tên dài và đoạn Workflow dài. (5) số đo trang, footer, crop, thumbnail ở trên. (6) file dùng chung đã liệt kê. (7) ghi ca tràn Flow tên dài đã có tại mốc để Claude xem trong phạm vi GD3-49.
- Chỗ làm khác đề bài và lý do: Workflow dùng chiều rộng cột bước lớn hơn và khung ảnh nhỏ hơn khi có bước để đủ ba dòng mà giữ crop Wide. Với một câu đơn quá dài để chứa trọn, fitter không in một phần câu. Dữ liệu Workflow gốc sau kiểm vẫn giữ đủ nội dung, và Admin chỉ có bộ đếm số bước, không có bộ đếm số dòng. Flow giữ nguyên theo phạm vi đề bài.
- Câu hỏi: Không.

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
