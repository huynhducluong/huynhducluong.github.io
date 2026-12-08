# GD3-56 — Portfolio trang Profile: thẻ năng lực không đánh số, chỉ số "Years of experience"

> **Trạng thái:** GIAO CODE (làm **sau** khi GD3-55 được gộp; tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/56-profile-nang-luc` · **Ngày giao:** 2026-12-09 · **Cỡ:** Nhỏ (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
