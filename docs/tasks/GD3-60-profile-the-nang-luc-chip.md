# GD3-60 — Portfolio trang Profile: mục trong thẻ năng lực là danh sách dọc (tên file giữ "chip" theo đề bài đầu)

> **Trạng thái:** ĐẠT, CHỜ DUYỆT (review 1 sạch) (tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/60-profile-chip` · **Ngày giao:** 2026-12-10 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

Sổ #86 (W-115), [ADR-077](../../decisions/ADR-REGISTER.md) (đã **đổi sang phương án B sau demo**, 2026-12-10). Thẻ năng lực trang Profile in các mục thành một chuỗi cách nhau bằng dấu chấm giữa ("Autodesk Revit · Autodesk Civil 3D · …"), tên phần mềm dài bị bẻ giữa chừng, khó đọc. Đích: **mỗi mục một dòng** trong danh sách dọc, có **chấm tròn nhỏ màu chính** ở đầu dòng; chữ cỡ `--document-type-xs`, màu `--document-text`; khoảng cách dòng ~1,6 mm; khoảng cách từ tiêu đề thẻ tới danh sách ~3,5 mm. **Demo đã chốt:** `D:\wt\demo-chips\2-B-danh-sach-doc.png` (ngoài repo; người vận hành có thể gửi lại). **Không** dùng chip.

## 2. Căn cứ

`docs/ui-guidelines.md` §6 (đoạn ADR-077), §8.1 – §8.4, `docs/92-ui-rules.md` UI-21, UI-23, [AGENTS §5](../../AGENTS.md) mục 1, 3, 8. Mã: `src/portfolio/renderPortfolioV2.ts` (`capabilityCards` trong `renderProfile`, `tagList`, `PORTFOLIO_PROFILE_CARD_ITEMS` = 4), `src/styles/portfolio-screen.css` (thẻ `.portfolio-profile article`, `.portfolio-tags`).

**Chữ in mới:** không có chữ mới. Mỗi chip là một mục kỹ năng người vận hành nhập ở Professional Profile › Skills (đã có ô nhập).

## 3. Phạm vi và bước

1. `capabilityCards` (trong `renderProfile`) dựng các mục thành `<ul class="portfolio-profile__skills">` mỗi mục một `<li>`; giữ tối đa 4 mục mỗi thẻ và tối đa 3 thẻ; thứ tự và chữ không đổi; `escapeHtml` đúng một lần; **không** dùng `tagList`.
2. CSS dùng token `--document-*`: chấm tròn bằng `::before` (đường kính ~1,6 mm, màu `--document-primary`), chữ `--document-type-xs`; thẻ vẫn **cao bằng nhau** khi các thẻ có số mục khác nhau; không tràn thẻ, không lấn vùng an toàn; tên rất dài **xuống dòng trong cùng mục** (thụt vào sau chấm), không cắt chữ.
3. Áp cho mọi layout Profile có thẻ năng lực (Portrait và Capability); Classic không có thẻ, không đổi.
4. Test dựng (2 và 3 nhóm, nhóm có 1 và 4 mục, tên rất dài), `verify:admin`, ảnh trang Profile EN và VI (mở xem), `findPortfolioLayoutIssues` rỗng, **chữ in bằng chữ nguồn** (UI-23).

**Không làm:** đổi số thẻ hay số mục tối đa, thêm trường nhập, đổi chỉ số hay layout khác, migration, thêm CSS Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Mỗi mục một dòng có chấm tròn nhỏ; không còn dấu chấm giữa và không bị bẻ giữa tên (trừ khi tên dài hơn bề ngang thẻ); EN và VI.
- [ ] Các thẻ cao bằng nhau, không tràn; `findPortfolioLayoutIssues` rỗng.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3 và 4. Chromium xác nhận các thẻ cao bằng nhau và không lấn vùng an toàn trong ca hai và ba thẻ EN/VI. Test xác nhận Portrait và Capability dùng danh sách mới, Classic giữ tag cũ.
- Người code · đã dùng trước / sau: Codex. Phiên này không cung cấp số đếm token trước / sau.
- Nhánh, commit cuối: `gd3/60-profile-chip`, tách từ `main` tại `59c0ff4`. Commit WIP cuối `91c16e5`, tiếp theo là commit báo cáo này.
- File đã đổi (ghi rõ file dùng chung): `src/portfolio/renderPortfolioV2.ts`, `src/styles/portfolio-screen.css`, `src/portfolio/layouts.test.ts`, snapshot của `editMarkers.test.ts` và mục 5. Renderer và stylesheet Portfolio dùng chung chỉ đổi quy tắc của thẻ Profile. Không migration.
- `verify:admin`: Đạt TypeScript, 79 file / 662 test, build và ngân sách Admin. JS 95,1 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Không thêm CSS Admin.
- Công cụ đo (mốc → sau):
  - Chromium trên route Portfolio thật với dữ liệu giả cục bộ, so `main` với bản sửa. Kiểm Portrait và Capability, EN/VI, 2–3 thẻ với 1–4 mục. Tên dài 121 ký tự EN xuống 6 dòng trong Portrait, không mất chữ. Không tràn thẻ hay tràn trang. `findPortfolioLayoutIssues` trả `[]` ở cả 8 ca và ở chế độ in của 4 ca ba thẻ.
  - Ca ba thẻ EN: Portrait cao 37,5 mm → 56,7 mm mỗi thẻ, còn 19,1 mm tới footer. Capability cao 19,9 / 19,9 / 23,5 mm → 33,9 mm đều nhau, còn 8,9 mm tới footer. Bản VI còn lần lượt 28,1 mm và 14,0 mm. Đo được chấm 1,6 mm, khoảng cách mục 1,6 mm và khoảng cách tiêu đề tới danh sách 3,5 mm. Đã đối chiếu ảnh demo phương án B.
  - Mở cả bốn ảnh Poppler của trang Profile A4 ngang xuất từ Chromium, hai layout × hai ngôn ngữ. So chữ trích bằng `pdftotext` sau khi chuẩn hóa khoảng trắng do xuống dòng: mỗi bản khớp đủ 9 mục nguồn.
- **Checklist giao diện từng mục:**
  1. §9.1 — Đạt `verify:admin`.
  2. §9.2 — Đạt trong phạm vi. Kiểm trang Portfolio EN và VI ở desktop, 900 và 390 px. Dùng Enter để đổi ngôn ngữ.
  3. §9.3 — Đạt. Không cuộn ngang ở 360 px trên fixture. Ảnh Profile dùng alt của renderer hiện có. Link đổi ngôn ngữ vẫn hoạt động.
  4. §9.4 — Đạt trong ma trận đo. Không overflow và mỗi PDF trích đúng một trang Profile. Không tạo thêm trang từ renderer.
  5. §9.5 — Đã kiểm Personal Blue và Professional Navy. Chấm dùng màu chính, chữ dùng màu văn bản.
  6. §9.6 — Đạt. Preview nhúng Admin cục bộ nhận đúng 9 mục ở cả hai layout. Đã chuyển Zoom In về Fit bằng Enter.
  7. §9.7 — Đạt trong ma trận đo Portrait / Capability. Bản in EN/VI giữ nguyên tên nguồn, vùng chrome không bị lấn. Không đo số đếm issue trên Admin production.
  8. §9.8 — Đạt. Đối chiếu ảnh cho thấy kicker vẫn ở đầu vùng nội dung, header/footer của Capability vẫn nằm trên phần nền trắng. Thay đổi chỉ ở thẻ, giữ lưới và chrome.
  9. §9.9 — Không áp dụng. Không sửa overlay hay khung ảnh.
  10. §9.10 — Đạt trong phạm vi. Chữ 8 pt qua `--document-type-xs`. Không thêm chữ in mới. Tất cả mục lấy từ Professional Profile › Skills theo thứ tự nguồn.
  - `docs/92` §2 — Áp UI-21 và UI-23. Đo chữ trong khung, so chữ in với nguồn và mở ảnh ca tên dài. Đã đối chiếu Portrait với Capability và xác nhận Classic giữ danh sách tag cũ. Không sửa token, theme hay CSS Admin.
- Chỗ làm khác đề bài và lý do: Không. Làm theo phương án B trên `main` mới nhất. Khoảng trắng của Capability được giảm riêng để ba thẻ đều cao, đủ chỗ và giữ nguyên chữ.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-10, `2f59014`)

- **`verify:admin` đạt:** 79 file / 662 test, JS 95,1 / 115,0 kB, CSS 27,8 / 28,0 kB (không tăng).
- **Đo (dữ liệu publish thật, ép số năm và thêm nhóm trong bộ nhớ, EN và VI, không đăng nhập):** Portrait 2 nhóm, 3 nhóm và 3 nhóm có **tên rất dài** (~90 ký tự); Capability 3 nhóm; Classic. Mọi ca: 0 vấn đề bố cục; **chữ của danh sách bằng đúng chữ nguồn** (so từng mục, thứ tự, tối đa 4 mục mỗi thẻ); không còn dấu chấm giữa; các thẻ **cao bằng nhau** (142 / 171 / 200 px). Tên dài xuống dòng và thụt sau chấm, không bị cắt. Classic không có thẻ (như thiết kế).
- **Ảnh đã mở xem:** Portrait 3 nhóm có tên dài (chấm tròn thẳng, chữ đọc rõ, ba thẻ đều nhau) và Capability (ba khối xếp dọc, mỗi mục một dòng có chấm). Đúng demo B đã chốt.
- **Ghi nhận:** layout Capability đổi khoảng cách (cách trên thẻ theo `--pf-kicker-gap`, hàng đều nhau); không lỗi bố cục.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
