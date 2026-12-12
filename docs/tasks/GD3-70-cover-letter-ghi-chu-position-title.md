# GD3-70 — Cover Letter: ghi rõ vai trò của ô "Position title"

> **Trạng thái:** ĐẠT (gộp 2026-12-12, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/70-position-title-hint` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 file chính + test, chỉ đổi chữ Admin, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF (chỉ chữ trong Admin).

## 1. Mục tiêu

W-131 (sổ #97). Người vận hành thắc mắc ô **Position title** (Admin › Cover letters › Content › Application details) có dùng trong thư không. Mã nguồn: ô **không in ra thân thư**; dùng cho tên tệp PDF gợi ý và tiêu đề tab của trang in (GD3-45), tìm kiếm và thẻ trong danh sách thư, kiểm tra chữ giữ chỗ; bắt buộc nhập. Người vận hành chốt **phương án A** (2026-12-12): giữ ô, **ghi rõ vai trò ngay dưới ô**, bằng tiếng Anh như mọi chữ Admin, cùng kiểu với các ghi chú ô hiện có.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` §6 (form, ghi chú dưới ô `.admin-field-hint`; mẫu đang dùng: ô Hero tagline ở `src/admin/siteWorkspace.ts`, GD3-14), UI-16 (hai ô cùng hàng không lệch), UI-14 (chữ dài, một dòng), W-114 (ghi chú ngắn đủ **một dòng**), [AGENTS §5](../../AGENTS.md) mục 1, 2, 6. Mã: `src/admin/coverLetterWorkspace.ts` (hàm `input(...)` dòng ~94; dòng ~344 dựng lưới `admin-cl-application-grid`).

## 3. Phạm vi và bước

1. Thêm **ghi chú ngắn dưới ô Position title** (class `admin-field-hint`, màu và cỡ đúng mẫu hiện có), chữ chính: **`Used for the PDF file name. Not printed in the letter.`** Nếu ở độ rộng ô thực tế (1440, 1180, 768 px, và 390 px) ghi chú xuống **hai dòng**, rút theo thang: `Used for the PDF file name. Not printed.` → `For the PDF file name; not printed.`; chọn câu dài nhất vẫn **một dòng** ở 1440 và 1180 px; ghi câu đã chọn ở mục 5. Cho phép `input(...)` nhận tham số `hint` tùy chọn (không bắt các ô khác đổi).
2. **Không đổi** nhãn, thứ tự, tính bắt buộc, tên tệp PDF, bản in hay tìm kiếm. Hai ô nằm cạnh nhau trong lưới (Company name và Position title) **không lệch hàng** sau khi thêm ghi chú: đo chênh đầu hàng ≤ 1 px ở 1440, 1180, 768 px, thử cả khi thư bị khóa (Final / Archived, ô disabled): ghi chú vẫn hiện và đọc được.
3. Test: ghi chú có trong HTML dựng ra của ô `positionTitle` và **chỉ** ở ô đó; escape đúng một lần.
4. `verify:admin` (ngân sách CSS Admin nay 27,8 / 28,0 kB: **không thêm CSS**, dùng lớp `.admin-field-hint` có sẵn); mở ảnh Admin › Cover letters ở 1440 và 768 px.

**Không làm:** in dòng "Re:" ra thư (đã loại, phương án B); đổi tên ô; thêm ghi chú cho ô khác; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Dưới ô "Position title" có ghi chú một dòng nói rõ dùng cho tên tệp PDF và không in trong thư.
- [ ] Hàng "Company name | Position title" không lệch ở 1440, 1180, 768 px, cả khi thư khóa.
- [ ] Không đổi bản in, tên tệp, kiểm tra Finalize.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1–4; mỗi bước có commit `wip(GD3-70 bước k)`. Bước 1 thêm hint + đo câu; bước 2 kiểm responsive/disabled và giữ nguyên hành vi; bước 3 test markup/call-site/escape; bước 4 mở ảnh, checklist và `verify:admin`.
- Người code · đã dùng trước / sau: Codex · giao diện phiên làm việc không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/70-position-title-hint` · code `af0841f`; commit cuối là commit báo cáo bước 4 này.
- File đã đổi: `src/admin/coverLetterWorkspace.ts`; `src/admin/coverLetterPositionHint.test.ts`; file đề bài này (chỉ mục 5). Không đổi CSS.
- Câu ghi chú đã chọn (và độ rộng đã đo): **`Used for the PDF file name. Not printed.`** — một dòng tại viewport 1440 / 1180 / 768 / 390 px; bề rộng text 226,3 px, bề rộng ô hint lần lượt 435,3 / 342,1 / 245,3 / 290,4 px. Câu đầy đủ ban đầu xuống hai dòng ở 768 và 390 nên đã rút đúng một bậc. Đã mở ảnh 1440 và 768 bằng dữ liệu giả.
- `verify:admin`: **Đạt** — typecheck; 86 file / 729 test đạt; build đạt; Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Không thêm CSS; lazy chunk Cover Letter tăng khoảng 0,08 kB gzip (8,11 → 8,19 kB).
- **Chữ in mới đến từ đâu (E-012):** chữ Admin cố định truyền qua tham số `hint`, escape đúng một lần; chỉ giải thích metadata dùng cho tên tệp PDF, không đi vào renderer/bản in Cover Letter.
- **Checklist giao diện từng mục:**
  - Admin §14: (1) `verify:admin` đạt; (2) dùng lại `.admin-field-hint` như Hero tagline, chỉ nội dung Cover Letter khác có chủ ý; (3) không đổi header, comfortable/compact không bị tác động; (4) đã đo 2560/1440/1180/768/390; (5) không thêm điều khiển, input và hint hiện có vẫn đọc/điều hướng bình thường; (6) không dropdown; (7) không dialog; (8) không đổi preview/output; (9) copy cố định một dòng, không tràn ngang; (10) giữ trường cũ trong form grid, required và disabled không đổi, hint vẫn hiện khi disabled; (11) không di chuyển/focus mới; (12) container thật: ở 2560 grid hai cột, đầu input lệch 0 px; các mốc còn lại xếp một cột theo container query sẵn có; (13) không upload; (14) không danh sách lựa chọn; (15) không option; (16) không disclosure/static field.
  - `docs/92` §2: (1) đã chạy đủ Admin §14; (2) áp UI-14 (một dòng, không tràn) và UI-16 (so với hint Hero tagline, đo căn input); (3) đã kiểm container thật Draft và mô phỏng đúng thuộc tính `disabled` của trạng thái khóa; (4) không đổi vùng dữ liệu người dùng, ảnh dùng dữ liệu giả; (5) có số đo dòng, bề rộng, đầu input và overflow; (6) không đổi file dùng chung/token/theme/Vite; (7) không tìm thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: dữ liệu cục bộ chỉ có thư Draft, nên trạng thái Final/Archived được kiểm không ghi bằng cách đặt cùng input thành `disabled` trong DOM; hint vẫn hiện một dòng. Ở 1440/1180/768, grid hiện hành đã xếp một cột do container dưới 34rem, nên không có hai ô cùng hàng để đo chênh; mốc 2560 nơi grid thực sự hai cột cho chênh 0 px. Không đổi breakpoint/layout ngoài phạm vi.
- Câu hỏi: không.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `4ef18a6`): ĐẠT, có một việc đo bù.** Diff: hàm `renderCoverLetterInput` nhận `hint` tùy chọn (escape một lần, chỉ ô Position title truyền hint "Used for the PDF file name. Not printed."), 3 test (hint có, escape một lần, không lan sang ô khác), không thêm CSS. Claude chạy lại `verify:admin`: 86 file / 729 test đạt, Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB. **Chưa đo lại bố cục trong Admin** (một dòng và hàng không lệch ở 1440, 1180, 768 px, thư khóa): cần phiên đăng nhập; Claude đo bù ở phiên đăng nhập kế tiếp (review GD3-71); số đo của Codex trong mục 5 là nguồn tạm thời.

**Đo bù 2026-12-12 (commit `427002a` của GD3-71, cùng mã Admin):** ghi chú "Used for the PDF file name. Not printed." đúng **một dòng** ở 1440, 1180, 768 px; hai ô Company name và Position title xếp dọc một cột nên không có chuyện lệch hàng. Việc đo bù đã xong.