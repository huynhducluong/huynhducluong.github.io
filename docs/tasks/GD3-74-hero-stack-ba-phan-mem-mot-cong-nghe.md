# GD3-74 — Hero trang chủ: ô STACK lấy ba phần mềm từ dự án và một công nghệ từ công cụ

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/74-hero-stack` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (2 file mã + test, không migration, không ô nhập mới) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi **chữ in** ở trang chủ công khai → **cần người vận hành duyệt**.

## 1. Mục tiêu

W-133, [ADR-089](../../decisions/ADR-REGISTER.md), người vận hành chốt phương án **B** (2026-12-12). Ô STACK ở bảng thông tin của hero (`src/site/homeHero.ts` `heroStack`, gọi ở `src/main.ts` dòng ~190) là **giá trị tính ra**: hiện đếm công nghệ của dự án nổi bật **và** công cụ nổi bật cộng chung rồi lấy 4 nhãn nhiều nhất. Dữ liệu thật: C# 8, WPF 8 (bốn công cụ), Revit 6, Civil 3D 6, Navisworks 6, nên ra "C# · WPF · Revit · Civil 3D": công cụ lấn át phần mềm BIM.

**Quy tắc mới:** bốn nhãn gồm **ba nhãn nhiều nhất từ dự án nổi bật** + **một nhãn nhiều nhất từ công cụ nổi bật** (không trùng ba nhãn trước, so sánh không phân biệt hoa thường).
- Trong mỗi nhóm: xếp theo số lần xuất hiện giảm dần; hòa thì giữ thứ tự gặp đầu tiên (như hiện nay, gộp không phân biệt hoa thường, giữ cách viết gặp đầu tiên).
- Thứ tự in: ba nhãn của dự án rồi nhãn của công cụ.
- Thiếu: nếu dự án chỉ có < 3 nhãn thì lấy hết; nếu công cụ không còn nhãn không trùng thì nhãn thứ tư lấy tiếp từ dự án (nhãn nhiều nhất chưa dùng); tổng không quá 4; không có gì thì ô không hiện (như hiện nay, `sheetCell` bỏ ô trống).
- Trên dữ liệu thật hiện tại: **"Revit · Civil 3D · Navisworks · C#"**.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (đoạn hero), [AGENTS §5](../../AGENTS.md) mục 3, 4, §11.4 (chữ in tính ra: nêu nguồn). Mã: `src/site/homeHero.ts` (`heroStack`, `HeroInput.stack`), `src/main.ts` (dòng ~190: `heroStack([...sortedProjects, ...sortedTools].map(...))`), `src/site/homeHero.test.ts` (nhóm `heroStack`).

## 3. Phạm vi và bước

1. Đổi chữ ký `heroStack` để nhận **hai nhóm** (`projectLists`, `toolLists`) và các giới hạn (3 và 1, hằng đặt ở một chỗ), cài quy tắc trên. Cập nhật chỗ gọi ở `src/main.ts` (dự án nổi bật đã sắp xếp và công cụ nổi bật đã sắp xếp như hiện nay).
2. **Test** (`homeHero.test.ts`): dữ liệu thật rút gọn → "Revit, Civil 3D, Navisworks, C#"; hòa số đếm giữ thứ tự gặp đầu; công cụ trùng với dự án thì lấy nhãn kế; dự án < 3 nhãn; không có công cụ → nhãn thứ tư từ dự án; không có dự án; gộp không phân biệt hoa thường; chuỗi rỗng bị bỏ.
3. `verify:admin`; mở ảnh hero ở 390 và 1440 px (EN và VI): ô STACK / CÔNG NGHỆ ≤ hai dòng, không tràn; Preview Website trong Admin khớp (Claude đo khi review).

**Không làm:** thêm ô nhập trong Admin; đổi nhãn "Stack" / "Công nghệ"; đổi các ô khác của bảng; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Dữ liệu thật hiện ra "Revit · Civil 3D · Navisworks · C#" (Claude kiểm bằng bản chạy thật).
- [ ] Các nhánh thiếu dữ liệu không lỗi và không in nhãn trùng.
- [ ] Ô không tràn ở 390 px; EN và VI.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3.
- Người code · đã dùng trước / sau: Codex · phiên không hiển thị bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/74-hero-stack` · `a2409ab` (`wip(GD3-74 bước 3)`).
- File đã đổi: `src/site/homeHero.ts`, `src/main.ts`, `src/site/homeHero.test.ts`; file đề bài này chỉ điền báo cáo.
- `verify:admin`: đạt — 86 file test / 739 test; typecheck, build và ngân sách Admin đạt (JS 95,4 / 115,0 kB gzip; CSS 27,8 / 28,0 kB gzip).
- **Chữ in mới đến từ đâu (E-012):** giá trị tính ra từ công nghệ của dự án và công cụ nổi bật (không có ô nhập, không chuỗi mới)
- Kiểm hero: dữ liệu thật hiện `Revit · Civil 3D · Navisworks · C#`; tại 390 × 844 và 1440 × 731, EN / VI đều đúng 2 dòng, `scrollWidth` bằng bề rộng ô (153 / 154 px), `clipped: false`; đã mở xem cả bốn ảnh và ảnh riêng khung bản vẽ. Preview Website trong Admin để Claude đo khi review như đề bài.
- Checklist Website §9: (1) đạt; (2) đạt phần liên quan ở desktop và ≤ 650 px bằng EN / VI, ~900 px và bàn phím không đổi tương tác / bố cục; (3) không đổi ảnh, link hay CSS; (4–5, 7–10) không áp dụng tài liệu in / Portfolio; (6) Preview Admin do Claude đo khi review.
- Checklist `docs/92` §2: (1) đã chạy Website §9; (2) áp UI-19 bằng đo trình duyệt thật và mở ảnh; (3) kiểm trong trang thật, không có toggle; (4) test đủ nhánh dữ liệu của đề bài; (5) số đo 2 dòng, 153 / 154 px, không cắt / tràn; (6) không đổi file dùng chung; (7) không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: không.
- Câu hỏi: không.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `2dd8e1d`): ĐẠT sạch.** Diff: `heroStack(projectLists, toolLists)` lấy ba nhãn nhiều nhất từ dự án nổi bật + một nhãn nhiều nhất từ công cụ không trùng, thiếu thì lấp từ dự án. Claude chạy lại `verify:admin`: 86 file / 739 test đạt, Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB. Đo bản chạy thật với dữ liệu thật ở 1440 / 390 / 320 px, EN và VI: ô hiện "Revit · Civil 3D · Navisworks · C#", đúng hai dòng, không cuộn ngang. Preview Website trong Admin chưa đo (cùng mã).