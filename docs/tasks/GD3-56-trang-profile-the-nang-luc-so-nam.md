# GD3-56 — Portfolio trang Profile: thẻ năng lực không đánh số, chỉ số "Years of experience"

> **Trạng thái:** PHẢI SỬA (review 2: Admin không cho thấy nguồn của số năm, E-012) · **Nhánh:** `gd3/56-profile-nang-luc` · **Ngày giao:** 2026-12-09 · **Cỡ:** Nhỏ (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

Sổ #83 (W-109), [ADR-073](../../decisions/ADR-REGISTER.md): trang Profile in hai thẻ "01 Software", "02 Automation" và chỉ số "2 Capabilities", làm người xem tưởng chỉ có hai năng lực.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (đoạn "Trang Profile của Portfolio"), §8.4, `docs/92-ui-rules.md` UI-21, UI-23, `docs/architecture.md` (Output chọn, Profile sở hữu), [AGENTS §5](../../AGENTS.md) mục 3, 4, 8, 9.
Mã: `src/portfolio/renderPortfolioV2.ts` (`profileFigures`, `capabilityCards` — số trong `<span>`), `src/types/portfolio.ts` (`PortfolioProfileStat`), `src/admin/profileDocumentWorkspace.ts` (`profileStatOptions`, "First / Second figure", chỗ dựng dữ liệu Portfolio từ Professional Profile), `src/portfolio/layouts.ts`.
**Lưu ý:** dữ liệu Portfolio (bản nháp và bản publish) hiện **không mang** danh sách Experience; cần đưa **một số** (năm bắt đầu sớm nhất hoặc số năm) vào dữ liệu lúc dựng / đồng bộ từ Professional Profile. Bản publish cũ chưa có số này thì bỏ chỉ số, không in sai.

## 3. Phạm vi và bước

1. Hàm thuần tính số năm tròn từ ngày bắt đầu sớm nhất trong Experience đến năm của tài liệu (hoặc ngày dựng); không có ngày hợp lệ → không có giá trị. In dạng "5+". Test: nhiều mục, mục đang làm, thiếu ngày, dưới một năm.
2. Đưa giá trị vào dữ liệu Portfolio khi dựng / đồng bộ; `PortfolioProfileStat`: thay "capabilities" bằng "experience" (giá trị "capabilities" đã lưu **đọc thành** "experience"); nhãn "Years of experience" / "Năm kinh nghiệm" qua `copy`; mục chọn trong Admin đổi theo.
3. Thẻ năng lực bỏ số thứ tự; giữ tiêu đề nhóm và danh sách; cân lại khoảng trên thẻ. Mọi layout Profile.
4. Test, `verify:admin`, checklist `ui-guidelines` §9 và admin-ui §14 (mục chọn), ảnh trang Profile EN và VI với 2 và 3 nhóm (mở xem), `findPortfolioLayoutIssues` rỗng.

**Không làm:** đổi dữ liệu Professional Profile; đổi số thẻ tối đa (3) hay số mục (4); migration; thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Thẻ không còn "01 / 02"; 2 và 3 nhóm đều cân.
- [ ] Chỉ số "Years of experience" đúng theo Experience; thiếu dữ liệu thì không in; không còn "Capabilities".
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4. Mỗi bước đã test và commit `wip` riêng.
- Người code · đã dùng trước / sau: Codex · giao diện phiên này không cung cấp số token trước / sau.
- Nhánh, commit cuối: `gd3/56-profile-nang-luc` · `33547b0` (`wip(GD3-56 bước 4): cập nhật snapshot và verify`).
- File đã đổi (ghi rõ file dùng chung):
  - Dùng chung: `src/shared/experienceYears.ts`, `src/types/portfolio.ts`, `src/data/portfolioSeed.ts`, `src/services/documentRepository.ts`.
  - Admin: `src/admin/profileDocumentWorkspace.ts`.
  - Renderer / giao diện Portfolio: `src/portfolio/renderPortfolioV2.ts`, `src/styles/portfolio-screen.css`.
  - Test / snapshot: `src/shared/experienceYears.test.ts`, `src/portfolio/layouts.test.ts`, `src/portfolio/__snapshots__/editMarkers.test.ts.snap`.
- `verify:admin`: ĐẠT — typecheck; 74 file / 617 test; build; Admin initial JS 94,5 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau):
  - Chromium thật, có `cacheStorage`: 12 / 12 ca (3 layout Profile × EN / VI × 2 / 3 nhóm) có `findPortfolioLayoutIssues = []`; 0,0 MB qua mạng, 7,7 MB từ cache.
  - Số thứ tự thẻ: `01 / 02 / 03` → không còn ở mọi layout Profile.
  - Portrait 2 nhóm: bề rộng thẻ 309,94 / 309,95 px (lệch 0,01 px); 3 nhóm: 200,33 / 200,33 / 200,33 px. Capability: mọi thẻ 729,48 px.
  - Đã mở xem bốn ảnh Portrait EN / VI × 2 / 3 nhóm trong `tmp`: `5+`, nhãn song ngữ, nội dung thẻ và header / footer đều đầy đủ; ảnh tạm đã xóa, không vào Git.
- **Checklist giao diện từng mục:**
  - `docs/ui-guidelines.md` §9:
    1. ĐẠT — `verify:admin` đạt.
    2. N/A — không đổi Website công khai.
    3. N/A — không đổi Website công khai, link hay ảnh Website.
    4. ĐẠT — 12 ca không overflow / safe-area issue; renderer giữ 16 trang, ảnh mở xem không có trang trắng hay va chrome.
    5. ĐẠT — không thêm màu; toàn bộ màu vẫn qua document theme token, test theme / contrast trong bộ 617 test đạt.
    6. ĐẠT — dùng chính renderer chung của preview; không đổi zoom / shell preview.
    7. ĐẠT — cả ba layout Profile, EN / VI, 2 / 3 nhóm; `findPortfolioLayoutIssues` rỗng.
    8. ĐẠT — kicker / tiêu đề và header / footer giữ vị trí; ảnh mở xem cho thấy rail / nền trắng không đổi.
    9. N/A — trang Profile không dùng image overlay cho thẻ; ảnh Profile vẫn không bị nhuộm theo hợp đồng hiện có.
    10. ĐẠT — không thêm kiểu chữ cứng; dùng token `--document-*`; EN / VI không có lỗi layout.
  - `docs/admin-ui-guidelines.md` §14 (mục chọn Figure):
    1. ĐẠT — `verify:admin` đạt.
    2. ĐẠT — chỉ đổi option từ Capabilities sang Years of experience trong component chọn Figure hiện có.
    3. N/A — không đổi header hay density.
    4. ĐẠT — không thêm CSS / breakpoint; select dùng form grid hiện có.
    5. ĐẠT — không thêm điều khiển; select native giữ bàn phím và tên từ label First / Second figure.
    6. ĐẠT — tiếp tục dùng `renderAdminSelectControl`.
    7. N/A — không đổi dialog.
    8. ĐẠT — preview và payload lưu cùng đọc `content.experienceYears` / `profilePage.stats`.
    9. ĐẠT — nhãn cố định, không đưa dữ liệu người dùng dài vào hàng chọn.
    10. N/A — không thêm trường / card mới.
    11. N/A — không đổi điều hướng / focus.
    12. ĐẠT — hàng First / Second figure giữ nguyên form grid và trạng thái.
    13. N/A — không đổi upload / pending item.
    14. ĐẠT — Capability cards vẫn dùng `renderAdminSelectionHeading`; tổng lựa chọn không đổi.
    15. N/A — Figure có bốn option nên đúng thiết kế select, không dùng segmented.
    16. ĐẠT — disclosure group và field hiện có không đổi cấu trúc.
  - `docs/92-ui-rules.md` §2:
    1. ĐẠT — đã ghi đủ checklist Website / tài liệu và Admin ở trên.
    2. ĐẠT — áp UI-21, UI-23: không `line-clamp`, mở ảnh ca 3 nhóm, chữ đầy đủ và phép đo safe-area rỗng.
    3. N/A — không có toggle mới / đổi toggle.
    4. ĐẠT — kiểm ca đầy nhất 3 nhóm và cả EN / VI.
    5. ĐẠT — có số đo bề rộng thẻ và 12 kết quả `findPortfolioLayoutIssues` ở trên.
    6. ĐẠT — đã liệt kê file dùng chung; không đổi `admin-ui.css`, `tokens.css`, theme hay `vite.config.ts`.
    7. ĐẠT — không phát hiện lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: Không.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-10, `95caa30`)

- **`verify:admin` đạt:** 74 file / 617 test, JS 94,5 / 115,0 kB, CSS 27,8 / 28,0 kB.
- **Đo (dữ liệu publish thật, ép số năm = 5 và thêm nhóm kỹ năng trong bộ nhớ, EN và VI, không ghi gì):** Profile Portrait với 2 và 3 nhóm: thẻ **không còn số**, chỉ số "5+ Years of experience" / "5+ Năm kinh nghiệm", không còn "Capabilities", 0 vấn đề bố cục; Capability 3 thẻ không số; Classic không in thẻ và chỉ số (đúng thiết kế). Tài liệu đã lưu chọn "capabilities" được đọc thành "experience". Ảnh trang Portrait với 3 nhóm đã mở xem: ba thẻ đều nhau.
- **Ghi nhận:** bản publish hiện tại **chưa có số năm** (dữ liệu mới) nên chỉ số "Years of experience" chỉ hiện sau khi người vận hành bấm đồng bộ hồ sơ trong tab Portfolio rồi Publish.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.


### Review 2 (2026-12-10) — người vận hành hỏi "số năm nhập ở đâu?"

- **Phải sửa (1):** chỉ số "Years of experience" là **giá trị tính ra** nhưng Admin không có ô nhập và **không nói nó từ đâu** ([E-012](../91-error-bank.md#e-012)); đề bài do Claude viết thiếu yêu cầu này. Sửa trên cùng nhánh: trong Admin › Portfolio › Background › Profile page, ngay cạnh lựa chọn chỉ số ("First / Second figure"), khi chọn **Years of experience** hiện một dòng gợi ý: `Calculated from the earliest Start date in Professional Profile › Experience: 5+ years (as of <năm bìa>). Edit the dates there.` (giá trị lấy từ `portfolioExperienceYears`; nếu không có ngày hợp lệ: `No valid Start date in Experience, so this figure is not printed.`). Dùng renderer gợi ý có sẵn (`admin-field-hint`), cập nhật khi đổi lựa chọn và khi bấm đồng bộ hồ sơ; **không thêm CSS Admin**. Test cho chuỗi gợi ý (có giá trị, không có ngày). Điền mục 5 loại (c) "giá trị tính ra có hiển thị nguồn" cho chỉ số này.
- Kết luận: **PHẢI SỬA** (một mục), phần PDF vẫn đạt như review 1.
