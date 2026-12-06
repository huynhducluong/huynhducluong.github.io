# GD3-44 — Sửa Portfolio: chữ không bị cắt, không tràn, không chữ giữ chỗ; số điện thoại một dạng (nhóm N46)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/44-sua-portfolio-chu` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Lớn (nhiều layout, Admin và PDF) · **Người đang code:** Codex (hoặc Claude — cửa sổ code nếu Codex dừng)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-062](../../decisions/ADR-REGISTER.md); kết quả [review Portfolio 2026-12-03](../reviews/2026-12-03-portfolio.md). Năm việc, **làm theo thứ tự bước ở §3b**:

1. **W-89:** số điện thoại một dạng "0348 299 911".
2. **W-85 và W-88:** bản xuất không in chữ giữ chỗ.
3. **W-87:** chỉ số dài không nhô khỏi cột xanh.
4. **W-86:** tóm tắt không bị cắt giữa câu; Admin có bộ đếm.

## 2. Căn cứ

- [AGENTS §5](../../AGENTS.md) mục 3, 4, 6, 8; `docs/ui-guidelines.md` §6 (hai đoạn mới "Số điện thoại", "Chữ trong Portfolio") và §8.1 – §8.4; `docs/92-ui-rules.md` UI-21; `docs/coding-conventions.md`.
- **Công cụ đo có sẵn và là thước nghiệm thu:** `node tools/portfolio-text-fit-check.mjs [--list]` (không cần đăng nhập; đo bản **đã publish** qua trình dựng thật; EN và VI). **Mốc trước khi sửa: EN clamp 11, frame 3, placeholder 9; VI clamp 4, frame 0, placeholder 7.** Công cụ dùng `cacheStorage` (`tools/lib/storage-cache.mjs`): mọi công cụ mới cũng phải bọc, không tải lại ảnh mỗi lần (AGENTS §10, W-78).
- **Việc của người vận hành, không phải của đề bài này:** dòng "Test tool" (Portfolio, Homepage), nội dung "Step n" thật, ảnh thật, số "≈143,1 m²". Sau khi bạn làm xong phần mã, các dòng "Test tool" còn lại là nội dung, **chấp nhận** trong phép `placeholder` (ghi rõ ở mục 5).
- Mã liên quan (gợi ý nơi tìm, người code tự xác nhận): `src/portfolio/renderPortfolioV2.ts` (`keyFactMarkup`, `isWideFact`, `profilePhoto`, bước workflow của công cụ ~dòng 305, chỉ số Year), `src/styles/portfolio-screen.css` (`-webkit-line-clamp` ở tóm tắt Technical / Editorial, `.portfolio-project-story dd`, `.portfolio-project-facts`, `.portfolio-workflow-steps`), `src/portfolio/layouts.ts` và `indexFit.ts` (mẫu "ước tính rồi đo" có sẵn), `src/cv/renderDynamicCv.ts` và `src/cv/renderCv.ts`, `src/cover-letter/renderCoverLetter.ts` (`formatPhone` đang ở đây), `src/main.ts`, `src/admin/profileDocumentWorkspace.ts` (ô Summary / Story), `src/shared/format.ts`.

## 3. Phạm vi

### Bước 1 — Số điện thoại (W-89)

Một hàm dùng chung (ví dụ `formatPhone` đưa vào `src/shared/`, bỏ bản riêng trong Cover Letter): số Việt Nam 10 chữ số bắt đầu bằng 0 → "0348 299 911"; chuỗi khác (có +84, đã có dấu cách, nước ngoài) **giữ nguyên**. Dùng ở CV (`renderDynamicCv`; `renderCv` nếu còn nạp), Portfolio (trang hồ sơ, trang kết, mọi layout), Cover Letter, trang chủ. `href="tel:…"` giữ chuỗi chữ số liền (không dấu cách). Test mọi dạng đầu vào; snapshot cập nhật có chủ ý (khác biệt chỉ là số điện thoại).

### Bước 2 — Chữ giữ chỗ (W-85, W-88)

Bản xuất (**trang công khai và PDF**, tức mọi lần dựng không phải preview nhúng của Admin) **không in**:

- bước workflow của công cụ có chữ rỗng hoặc là chuỗi mặc định ("Step 1/2/3", ô kết quả "None"): bước đó **ẩn**, lưới còn lại co hoặc giãn cho gọn (không ô trống);
- khung ảnh giữ chỗ "PROJECT VISUALS COMING SOON" (và tương đương ở các layout khác): không in; trang co lại / giãn phần còn lại cho cân (đo bằng `findPortfolioLayoutIssues` và `portfolio-text-fit-check`);
- chữ "HDL" trong ô ảnh hồ sơ giữ chỗ của Portfolio (làm như CV: ẩn khi in, `cv-print.css` là mẫu).

**Admin preview** (`embedded=1`) vẫn hiện nhắc "chưa có ảnh / chưa điền" để người vận hành biết. Nhãn "Step n" (nếu còn dùng) dịch qua `copy` EN / VI.

### Bước 3 — Chỉ số tràn khung (W-87)

Trang 9 "Site infrastructure" nhô 40 px; trang 22 – 23 "Construction drawing design" nhô 29 px (đo bằng công cụ). Chỉ số dài phải **xuống dòng** hoặc chiếm cả hàng và **không nhô khỏi cột xanh** ở mọi layout có chỉ số (Technical, Balanced, Editorial), EN và VI. `white-space: nowrap` của `.portfolio-fact__value` là nguyên nhân gần nhất; giữ chỉ số số liệu ngắn (ví dụ "143,051 m²") trên một dòng.

### Bước 4 — Tóm tắt không bị cắt giữa câu (W-86, phương án A)

Hiện layout Technical (và các chỗ tương tự) cắt bằng `-webkit-line-clamp` (6 dòng) và in "…" giữa câu: 11 / 19 dự án (EN), 4 / 19 (VI). Cột xanh còn trống phía dưới.

1. **Nới theo chỗ còn trống, đo thật:** sau khi bố cục và phông đã xong, đo chỗ còn lại của khối và đặt số dòng (hoặc chiều cao tối đa) cho đoạn tóm tắt / Challenge · Approach · Outcome theo chỗ đó; không để lấn vào chỉ số, ảnh, thẻ công nghệ hay dải footer. Cùng một kết quả ở **preview Admin, trang công khai và PDF** (chạy sau `document.fonts.ready`, trước khi in; chạy lại khi đổi EN / VI). Tham khảo cách "ước tính rồi đo" đã có ở `indexFit.ts` và các lượt đo sau tải ảnh (ADR-048).
2. **Vẫn dài thì rút gọn ở cuối câu:** bỏ các câu cuối cho vừa, **không "…" giữa câu**; nếu một câu đầu tiên đã quá dài thì mới cắt ở cuối từ kèm "…". Chữ nguồn trong Admin không bị sửa.
3. **Bộ đếm trong Admin** (ô Summary / Story của dự án trong Portfolio): hiện "đã dùng / sức chứa" theo layout dự án đang chọn (hằng số sức chứa đo từ bước 1, ghi một chỗ, có test); vượt thì cảnh báo màu cảnh báo (token `--admin-*`) "Sẽ được rút gọn trong layout <tên>" (EN); không chặn lưu. Dùng lại renderer Admin chung (`ui.ts`), không tạo kiểu mới nếu đã có ghi chú đếm ký tự ở chỗ khác; tiêu chí Admin §14.
4. Tool: `portfolio-text-fit-check` phép `clamp` phải còn **0** (không còn đoạn bị `line-clamp` cắt); thêm phép nếu bạn rút gọn bằng JS để kiểm kết quả kết thúc bằng dấu câu.

### Bước 5 — Kiểm và báo cáo

Test thuần cho từng hàm (điện thoại, ẩn bước trống, rút gọn cuối câu, sức chứa); `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2 từng mục; ảnh các trang đã đổi (mở xem); các công cụ Portfolio có sẵn (`public-document-fit-check`, `public-document-language-check`, `home-viewport-check --section=phone`) vẫn PASS. Công cụ cần đăng nhập Admin (`portfolio-detail-check`, `portfolio-credentials-check`, `portfolio-video-link-check`, `portfolio-edit-markers-check`, `shots`) **không bắt buộc** nếu bạn không có phiên đăng nhập: ghi rõ ở mục 5 chưa chạy, Claude chạy khi review.

**Không làm:** đổi nội dung của người vận hành; layout mới; nén ảnh (GD3-42 đã làm); migration; dependency mới.

## 3b. Các bước (commit `wip` mỗi bước, chạy test liên quan)

1. Số điện thoại. 2. Chữ giữ chỗ. 3. Chỉ số tràn. 4. Tóm tắt không bị cắt + bộ đếm (bước lớn nhất, có thể chia 4a đo-rồi-nới / 4b rút gọn / 4c bộ đếm). 5. `verify:admin` một lần, báo cáo.

## 4. Tiêu chí nghiệm thu

- [ ] `portfolio-text-fit-check`: `clamp` 0 và `frame` 0 ở EN và VI; `placeholder` chỉ còn dòng "Test tool" (nội dung của người vận hành).
- [ ] Mọi tài liệu và trang chủ in "0348 299 911"; `tel:` không dấu cách.
- [ ] Bản xuất không in "Step n", "None", khung "coming soon", "HDL"; Admin preview vẫn nhắc.
- [ ] Không trang nào có `findPortfolioLayoutIssues`; PDF vẫn 26 trang với dữ liệu hiện tại (nếu bỏ "Test tool" thì 25).
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle (Admin JS ≤ 115 kB, CSS ≤ 28 kB).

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
