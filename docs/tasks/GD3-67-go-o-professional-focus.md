# GD3-67 — Gỡ ô "Professional focus" khỏi Admin › Homepage

> **Trạng thái:** ĐẠT (gộp 2026-12-12, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/67-go-professional-focus` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (~6 file, không migration, không đổi giao diện công khai) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: 1–5. Mỗi bước có commit `wip`: bước 1 `2bee80f`, bước 2 `aacaa71`, bước 3 `40756e6`, bước 4 `b337497`, bước 5 ở commit báo cáo kế tiếp.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không hiện bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/67-go-professional-focus` · code và test ở `b337497`, báo cáo bước 5 ở commit kế tiếp.
- File đã đổi: `src/types/website.ts`, `src/data/websiteSeed.ts`, `src/services/websiteRepository.ts`, `src/services/websiteRepository.test.ts`, `src/admin/siteWorkspace.ts`, `src/admin/contentValidation.ts`, `src/admin/contentValidation.test.ts`.
- Kết quả: `WebsiteContent` và seed không còn `focus`; form Homepage không render / đọc `focus_en`, `focus_vi`; validation không còn lỗi Professional focus. Hàng nháp và payload `publish_website` luôn nhận `LEGACY_WEBSITE_FOCUS`; dữ liệu draft / release cũ có `focus` được đọc mà không đưa trường này trở lại `WebsiteContent`. Không còn chuỗi `content.focus`, `focus_en` hay `focus_vi` trong `src/`.
- Test theo bước: bước 1 và 2 mỗi lượt 9 test repository đạt; bước 3 có 8 test validation / handler Publish đạt; bước 4 có 18 test hợp đồng đạt. Test hồi quy dùng giá trị `focus` cũ bị sửa / để trống để chứng minh repository luôn ghi hằng, validation không chặn và release cũ không làm đổi nội dung công khai.
- `verify:admin`: chạy đúng một lần, đạt typecheck, 84 file / 706 test, build và ngân sách bundle. Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- `website-field-matrix`: chạy chỉ đọc sau khi làm mới phiên `.auth/`; form Homepage từ 92 còn 90 ô, giảm đúng hai dòng `focus_en` / `focus_vi`. 36 ô chữ còn lại vẫn đều `IN` đúng trang / ngôn ngữ; năm toggle section và các toggle dự án / công cụ không đổi; ba ô theme vẫn là dữ liệu quản lý cố ý không in. Không có ô chữ nào khác đổi kết quả so với `docs/reviews/2026-12-12-homepage.md`.
- Checklist Admin §14:
  1. Đạt — `verify:admin` như trên.
  2. Đạt — chỉ Homepage chủ ý bỏ một cặp ô; cấu trúc `renderAdminSectionCard` / `admin-site-bilingual` giống các form anh em và Professional Profile, CV, Portfolio, Cover Letter không đổi.
  3. Đạt — đo comfortable và compact; hình học các ô không đổi giữa hai mật độ.
  4. Đạt — đã mở ảnh Homepage ở ba màn hình mục tiêu; đo thêm 1440, 1180 và 768 px. Không tràn ngang ở cả ba (`scrollWidth - innerWidth = 0`).
  5. Không áp dụng — không thêm hay đổi điều khiển; bàn phím và tên truy cập hiện có không đổi.
  6. Không áp dụng — không thêm / đổi dropdown hay chevron.
  7. Không áp dụng — không thêm / đổi dialog.
  8. Không áp dụng — không đổi luồng tạo preview / file; test release cũ và ma trận xác nhận nội dung công khai không đổi.
  9. Đạt trong phạm vi — không thêm nơi hiển thị dữ liệu người dùng. `shots` không báo overflow / NO TOOLTIP; cảnh báo duy nhất là slug bị cắt **có tooltip**, đúng quy tắc có sẵn.
  10. Không áp dụng — không thêm trường / card; trường Specialization còn lại vẫn nằm trong lưới song ngữ dùng chung.
  11. Đạt — đã bỏ cả validation và đích `focus`; không còn hành vi nhảy tới ô đã gỡ, không thêm hành vi nhảy mới.
  12. Đạt — kiểm trong container thật: ô Hero, SEO và Listings cùng cao 41 px; bề rộng tương ứng 435 / 342 / 245 px tại 1440 / 1180 / 768 px; `shots` không báo *uneven field row*.
  13. Không áp dụng — không chạm danh sách upload / pending.
  14. Không áp dụng — không chạm danh sách lựa chọn hay số đếm.
  15. Không áp dụng — không thêm lựa chọn option.
  16. Không áp dụng — không chạm disclosure group / `.admin-field-static`.
- Checklist `docs/92` §2 và so màn anh em: UI-01 / UI-07 đạt trong container thật (không chồng, các ô cao 41 px); UI-02 giữ label một dòng; UI-04 giữ EN trước VI; UI-14 / UI-18 không có tràn ngang hay dữ liệu mới cần cắt; UI-16 đã so Website Hero cạnh Website SEO và Website Listings (cùng chiều cao / bề rộng ô ở từng cỡ); UI-19 đã mở ảnh chụp; UI-20 đạt tại 768 px. UI-03, UI-05, UI-06, UI-08–UI-13, UI-15, UI-17 và UI-21–UI-23 không thuộc thành phần bị đổi.
- Chỗ làm khác đề bài và lý do: không có. Không migration, không đổi hàm `publish_website`, không đổi giao diện / chữ trang công khai và không bỏ ô Specialization.
- Câu hỏi: không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `7347f65`): ĐẠT sạch.** Diff: bỏ `focus` khỏi `WebsiteContent`, seed, form Homepage và kiểm tra bắt buộc; thêm hằng `LEGACY_WEBSITE_FOCUS` ở `websiteRepository.ts` cho cột `not null` (bản nháp và payload Publish); đọc bản phát hành cũ bỏ qua `focus`. Claude chạy lại `verify:admin`: 84 file / 706 test đạt, Admin JS 95,4 / 115,0 kB, CSS 27,8 / 28,0 kB. `grep` không còn `content.focus` trong `src/` ngoài hằng. Không migration, không đổi giao diện công khai.