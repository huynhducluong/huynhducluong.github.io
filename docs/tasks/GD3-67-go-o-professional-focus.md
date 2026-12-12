# GD3-67 — Gỡ ô "Professional focus" khỏi Admin › Homepage

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/67-go-professional-focus` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~6 file, không migration, không đổi giao diện công khai) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF.

## 1. Mục tiêu

W-125, [ADR-083](../../decisions/ADR-REGISTER.md), kết quả review tab Homepage ([báo cáo](../reviews/2026-12-12-homepage.md)). Ô **Professional focus** (EN / VI, giá trị "BIM · Revit · Civil 3D") **không in ra ở đâu** trên trang công khai, nhưng là ô **bắt buộc** (để trống thì không Publish được). Người vận hành chốt (2026-12-12, phương án B): **bỏ ô khỏi Admin, bỏ yêu cầu bắt buộc, giữ cột cơ sở dữ liệu** (không migration).

Cột `website_content.focus` khai báo `jsonb not null` và hàm `publish_website` đọc `content->'focus'` (migration `202610050003`, `202612130001`). Vì vậy bản nháp và payload Publish **vẫn phải mang một giá trị** `focus`: dùng **một hằng cố định** trong mã, người dùng không thấy và không sửa.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` (§6 form), `docs/coding-conventions.md` (§6 test), [AGENTS §5](../../AGENTS.md) mục 2, 3. Mã: `src/types/website.ts` (`WebsiteContent.focus`), `src/data/websiteSeed.ts`, `src/services/websiteRepository.ts` (dòng ~26 kiểu hàng `focus`, ánh xạ hàng ↔ `WebsiteContent`, ghi hàng nháp, `publishWebsite` dựng payload), `src/admin/siteWorkspace.ts` (dòng ~317 ô, ~424 đọc form), `src/admin/contentValidation.ts` (dòng ~105 `requireLocalized(content.focus, …)`), các test tương ứng.

## 3. Phạm vi và bước

1. **Kiểu và seed:** bỏ `focus` khỏi `WebsiteContent` và `websiteContentSeed`. Thêm hằng `LEGACY_WEBSITE_FOCUS` (`{ en: "BIM · Revit · Civil 3D", vi: "BIM · Revit · Civil 3D" }`, giá trị đang dùng) ở một chỗ trong `websiteRepository.ts` với chú thích ngắn: cột còn `not null`, đọc bởi `publish_website`.
2. **Repository:** đọc hàng: bỏ ánh xạ `focus`. Ghi hàng nháp: luôn ghi `focus: LEGACY_WEBSITE_FOCUS`. `publishWebsite`: payload `content` có thêm `focus: LEGACY_WEBSITE_FOCUS` (để `content->'focus'` không null). Bản phát hành cũ có sẵn `focus` thì bỏ qua khi đọc.
3. **Admin:** bỏ `bilingual("Professional focus", …)` khỏi form Homepage (`siteWorkspace.ts`), bỏ `focus: readLocalized(form, "focus")` khỏi đọc form, bỏ `requireLocalized(content.focus, …)` khỏi `contentValidation.ts`. Kiểm không còn chỗ nào nhảy tới ô này (liên kết lỗi kiểm tra, danh sách ô bắt buộc).
4. **Test:** (a) form Homepage không còn ô `focus_en` / `focus_vi`; (b) kiểm tra publish không còn lỗi "Professional focus"; (c) payload Publish và hàng nháp luôn có `focus` bằng hằng; (d) đọc một bản phát hành cũ có `focus` vẫn bình thường.
5. `verify:admin`; ma trận trường `node tools/website-field-matrix.mjs` (cần `.auth/`) **không còn** dòng `focus_*`; những ô còn lại không đổi kết quả.

**Không làm:** migration (cột `focus` giữ nguyên cho tới đợt dọn cơ sở dữ liệu ở giai đoạn đóng băng, W-127); đổi trang công khai; đổi hàm `publish_website`; bỏ ô khác (Specialization vẫn in ở bảng Hero).

## 4. Tiêu chí nghiệm thu

- [ ] Admin › Homepage không còn ô "Professional focus"; để trống / không có ô thì Publish không lỗi.
- [ ] Bản nháp và Publish vẫn ghi được (cột `focus` luôn có giá trị hằng); trang công khai **không đổi** (giá trị trang trước và sau Publish giả lập như nhau).
- [ ] Không còn tham chiếu `content.focus` trong `src/` ngoài hằng ở repository.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
