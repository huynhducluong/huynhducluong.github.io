# GD3-41 — Admin trên điện thoại: sửa được CV và Portfolio (nhóm N43)

> **Trạng thái:** ĐẠT (review 1 sạch, tự gộp 2026-12-01 theo ADR-018) · **Nhánh:** `gd3/41-admin-dien-thoai-sua-duoc` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

W-74: ở bề ngang ≤ 720 px, Admin › Curriculum Vitae và Portfolio **không sửa được**: `.admin-document-editor` cao **1 px**, chỉ thấy tiêu đề và preview (đo ở 360 × 800, 390 × 844, 430 × 932; 768 px trở lên bình thường).

## 2. Căn cứ

- `docs/admin-ui-guidelines.md` (đoạn "Editor và preview trên điện thoại" ở phần breakpoint), §14; [UI-19](../92-ui-rules.md#ui-19) ("thấy" là không bị che / cắt); [AGENTS §5](../../AGENTS.md) mục 1, 6, 7.
- Nguyên nhân (Claude đọc code, người code xác nhận lại): `src/styles/admin-ui.css`, khối `@media (max-width: 720px)` đặt `.admin-document-layout { grid-template-rows: minmax(0, 1fr) minmax(24rem, 50rem) }`; hàng preview lấy hết chiều cao (tới 50 rem) trước khi hàng `1fr` của editor được chia, nên editor bằng 0.
- **Ngân sách CSS Admin** 27,1 / 28,0 kB.

## 3. Phạm vi

**Làm:**

1. Ở ≤ 720 px, editor và preview xếp dọc và **cả hai dùng được**: vào được mọi tab (Content, Projects & tools…), cuộn tới được mọi trường, header (Save draft / Publish) và preview vẫn tới được. Dùng lại breakpoint 720 px; không thêm công tắc hay JavaScript nếu CSS đủ.
2. Kiểm cả Profile và Homepage (dùng chung quy tắc) để không hỏng.
3. **Công cụ đo mới `tools/admin-phone-editor-check.mjs`:** CV, Portfolio, Homepage, Profile ở 360 × 800, 390 × 844, 430 × 932, 720 × 900 (và 768 × 1024 làm đối chứng): editor có phần **nhìn thấy thật** ≥ 320 px sau khi cuộn tới (`elementFromPoint` rơi trong editor, không chỉ có kích thước); tab bấm được; preview cuộn tới được; không cuộn ngang. **Chạy trên mốc trước khi sửa, ghi số FAIL.** Chỉ đọc.
4. Test CSS dương; checklist §14 và `docs/92` §2 từng mục; ảnh ở 390 (mở xem).

**Không làm:** thiết kế lại Admin cho điện thoại; đổi desktop; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/admin-phone-editor-check.mjs` All PASS.
- [ ] Ở ≥ 768 px không đổi (`portfolio-selection-check`, `admin-checkbox-size-check` vẫn PASS).
- [ ] `npm run verify:admin` đạt (từ `D:\…`), CSS Admin ≤ 28,0 kB.

## 5. Báo cáo của người code

- Đã xong bước: 2 / 2 (1: công cụ đo; 2: CSS và test).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/41-admin-dien-thoai-sua-duoc` · `wip(GD3-41 bước 2)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/styles/admin-ui.css` (**dùng chung** cho mọi workspace Admin; chỉ khối `@media (max-width: 720px)`), `src/admin/adminStyles.test.ts` (+1 test), `tools/admin-phone-editor-check.mjs` (mới).
- Nguyên nhân (xác nhận): hàng preview `minmax(24rem, 50rem)` được chia trước hàng `1fr` của editor, trong khung cao cố định, nên editor còn 1 px.
- Cách sửa: ở ≤ 720 px, **một mạch cuộn** cho cả header, editor và preview. Khung ngoài (`.admin-document-library__workspace`, `.admin-cl-workspace`, `.admin-workspace` của Homepage / Profile) cuộn; layout và editor cao tự nhiên; preview giữ chiều cao xác định `75svh` (tối thiểu 24 rem) để khung preview tính được cỡ trang; header tài liệu thôi dính; khung preview cho vuốt tiếp ra trang (`overscroll-behavior: auto`). Không JavaScript, không công tắc, không breakpoint mới.
- `verify:admin` (CSS gzip trước / sau): đạt từ `D:\…` (58 file, 462 test; **Admin CSS 27,3 → 27,4** / 28,0 kB; JS 92,9 / 115 kB). Đề bài ghi 27,1; mức trước đề bài này là 27,3 sau GD3-40.
- Công cụ đo (mốc FAIL trước → sau):
  - `admin-phone-editor-check` (CV, Portfolio, Homepage, Profile, Cover letters × 360×800, 390×844, 430×932, 720×900, 768×1024): mốc **98 PASS / 52 FAIL → 150 PASS / 0 FAIL**. Ở mốc: CV, Portfolio, Homepage, **Cover letters** editor 0 px; Profile 308 – 332 px ở 360 / 390.
  - Sau sửa, phần editor nhìn thấy thật: 612 px (360×800), 656 (390×844), 744 (430×932), 712 (720×900); preview 436 – 700 px; không cuộn ngang. 768 × 1024 (đối chứng) giữ nguyên bố cục (editor cao 722 / 788 px như trước).
  - `portfolio-selection-check`, `admin-checkbox-size-check --all-widths`, `dialog-backdrop-check`, `preview-language-check`: All PASS.
  - Stress chữ dài (bản sao phần dò của `shots`): ba màn hình mục tiêu không *overflows*, không *NO TOOLTIP*. Ở 390×844 không *overflows its container*; còn các cảnh báo ở phần **không đổi** trong đề bài này: thanh menu cuộn ngang (*past right edge*), tên màn bị cắt trên header (*NO TOOLTIP* "Professional Profile", "Curriculum Vitae"), "Updated …" trong thư viện, nhãn "In Portfolio" ẩn có chủ ý ở hàng hẹp. Không so với mốc vì trước đó editor cao 1 px nên chưa đo được phần bên trong.
- **Checklist giao diện từng mục** (admin-ui-guidelines §14):
  1. `verify:admin`: đạt.
  2. Giống nhau giữa Homepage, Profile, CV, Portfolio, Cover Letter: đạt (cùng một khối quy tắc).
  3. Mật độ header: đạt cả hai (Portfolio header 251 / 159 px, Homepage 211 / 143 px; tab bám đỉnh khi cuộn).
  4. Desktop, ~1180, dưới 900: đạt (≥ 721 px không đổi quy tắc).
  5. Điều khiển mới: không có. Bàn phím không đo riêng.
  6. Dropdown: không đổi.
  7. Dialog: không đổi; `dialog-backdrop-check` đạt.
  8. Preview file: không đổi cách tính.
  9. Dữ liệu dài: đạt như trên.
  10. Trường / card mới: không có.
  11. `revealAdminElement`: đạt ở 390 (trường cuối vào tầm nhìn, hai mật độ).
  12. Hàng form: không *uneven field row*.
  13. – 16. Danh sách, số đếm, segmented, disclosure: không đổi.
- Checklist `docs/92` §2: (1) §14 ở trên; (2) UI-19 (đo bằng `elementFromPoint` sau khi cuộn như người dùng, mở xem ảnh), UI-01 (mọi tab); (3) Admin thật; (4) dữ liệu dài: có; (5) số đo ở trên; (6) file dùng chung: `admin-ui.css`; (7) lỗi mới thấy khi xem ảnh, **chưa sửa** (ngoài phạm vi): ở 390 px thanh preview Portfolio chật, tiêu đề bị cắt "Portfolio pr…" và dòng trạng thái xuống ba hàng.
  - Ảnh đã mở xem ở 390 px: Portfolio (editor, preview), CV preview, Homepage editor, Profile cuối trang, Cover letters preview.
- Chỗ làm khác đề bài và lý do:
  - Sửa cả **Cover letters** (đề bài chỉ nêu CV, Portfolio, kiểm Profile và Homepage): nó dùng chung quy tắc và hỏng y hệt.
  - Không để editor và preview tự cuộn riêng: cuộn lồng trên cảm ứng dễ kẹt (khung đang dùng `overscroll-behavior: contain`). Cái giá: form dài thì phải vuốt nhiều mới tới preview (Portfolio tab Content khoảng 3 màn).
  - Chưa thử trên điện thoại thật.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-01, `cdb6797`.
- **Token:** dự báo ~5 % (3 – 9 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; admin-ui §14, docs/92 §2):** `verify:admin` 462 test, Admin CSS 27,4 / 28,0 kB; `admin-phone-editor-check` 150 PASS, 0 FAIL; `portfolio-selection-check`, `admin-checkbox-size-check`, `dialog-backdrop-check`, `preview-language-check` All PASS. Diff CSS chỉ nằm trong `@media (max-width: 720px)`; 721 px: editor 698 px như bố cục cũ. **Ảnh đã mở** ở 390: Portfolio editor, CV preview, Homepage editor.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không. Sửa thêm Cover letters (cùng quy tắc, cùng lỗi): chấp nhận.
- **Ghi nhận (có sẵn, ngoài đề bài):** (1) điện thoại **xoay ngang** (844 × 390, 932 × 430) editor chỉ 88 / 192 px (W-76); (2) thanh preview và breadcrumb chật ở 390 (W-77). (3) Chưa thử trên điện thoại thật.
- Kết luận: **ĐẠT**.
