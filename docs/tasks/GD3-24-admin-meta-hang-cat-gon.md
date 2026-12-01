# GD3-24 — Admin › Portfolio › Projects & tools: dòng meta cắt gọn có tooltip ở mọi độ rộng (nhóm N23)

> **Trạng thái:** ĐẠT (review 1 sạch, tự gộp 2026-12-01 theo ADR-018) · **Nhánh:** `gd3/24-admin-meta-hang-cat-gon` từ `main` · **Ngày giao:** 2026-11-24 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

[UI-18](../92-ui-rules.md#ui-18): ở hàng dự án / công cụ Portfolio, dòng meta (`<small>` gồm địa điểm và trạng thái) **không được tràn** khi chuỗi dài, ở **mọi** độ rộng cột. Hiện `[data-portfolio-project-state]` có `text-overflow: clip`, `overflow: visible` ngoài cột hẹp nên tràn khỏi hàng.

## 2. Căn cứ

- `docs/92-ui-rules.md` UI-14, UI-18; `docs/admin-ui-guidelines.md` §6.2 (giá trị cắt mang `title`), §14 mục 9; [AGENTS §5](../../AGENTS.md) mục 6.
- **Số đo của Claude** (stress: thay nhãn dòng meta của 3 hàng bằng chuỗi ~130 ký tự): phần tử trạng thái tràn ở **1440** (mép phải 1066 px, hàng kết thúc ở 717 px) và **1920** (1068 px so với 926 px); không tràn ở 2560, 1180, 768, 390. **Mốc: 2 FAIL** (1440, 1920) ở phép `meta-clip` chưa có (coder thêm). `npm run shots -- --stress` báo *overflows its container → span (in small)* ở laptop và monitor2 › portfolio-projects-tools.
- Code: `src/styles/admin-documents.css` (khối "Portfolio project / tool rows": `.admin-portfolio-project .admin-cv-project__identity small`, `[data-portfolio-project-state]`; quy tắc cắt hiện nằm trong `@container pf-row (max-width: 22rem)`), `src/admin/portfolioProjectSelection.ts` (đã có `title` cho cả hai span).
- **Ngân sách CSS Admin** (cập nhật 2026-11-29): hiện 27,1 / 28,0 kB (ADR-041); không tăng quá 27,1 kB; dời quy tắc cắt từ khối cột hẹp ra ngoài (dùng chung) thay vì thêm bản thứ hai.

## 3. Phạm vi

**Làm:**

1. Mọi `small > span` của hàng Portfolio (địa điểm và trạng thái): `min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap` **ở mọi độ rộng**; `small` là flex một dòng (có sẵn) với địa điểm co trước, trạng thái co sau (`flex: 0 1 auto`); `title` đầy đủ giữ nguyên. Quy tắc trong `@container pf-row` chỉ giữ phần **khác** (ẩn địa điểm, chip xuống dòng), không lặp thuộc tính cắt.
2. **Phép `meta-clip`** trong `tools/portfolio-selection-check.mjs`: ở 2560, 1920, 1440, 1180, 768, 390 thay nhãn dòng meta của 3 hàng đầu bằng chuỗi ~130 ký tự (chỉ DOM, không lưu), kiểm mép phải của mọi `small > span` ≤ mép phải của hàng và `text-overflow: ellipsis`; chạy trên mốc hiện tại, ghi số FAIL (kỳ vọng 2) vào mục 5.
3. Test CSS dương (E-002) trong `adminStyles.test.ts`: `small > span` của hàng có `overflow: hidden` và `text-overflow: ellipsis` **ngoài** khối `@container`; không `!important`.
4. **Chạy lại** `node tools/portfolio-selection-check.mjs` (All PASS, hàng vẫn 67 / 64 px) và `node tools/admin-checkbox-size-check.mjs --all-widths` (All PASS); `npm run shots -- --stress` (tắt dev server cổng 5199 trước) không còn *overflows → span (in small)*.
5. **Kiểm kê điều khiển (UI-17 điều 2) và checklist từng mục (§14 × 16, docs/92 §2)** như UI-16, đo ở 2560, 1920, 1440, 1180, 768, 390.

**Không làm:** đổi nội dung chuỗi trạng thái; hàng CV; tab khác; migration; dependency mới.

## 3b. Các bước

1. Phép `meta-clip` + mốc FAIL.
2. Sửa CSS (cắt gọn ở mọi độ rộng, bỏ lặp trong container); công cụ All PASS.
3. Test CSS, `shots --stress`, kiểm kê, `verify:admin` một lần (CSS không tăng), điền mục 5.

## 4. Tiêu chí nghiệm thu

- [ ] `meta-clip` All PASS ở 6 độ rộng (mốc 2 FAIL → 0); `portfolio-selection-check` và `admin-checkbox-size-check` vẫn All PASS.
- [ ] `npm run shots -- --stress` không còn *overflows its container → span (in small)*, không có *NO TOOLTIP*.
- [ ] CSS Admin không tăng (≤ 27,1 kB gzip); `npm run verify:admin` đạt (từ `D:\…`).
- [ ] Mục 5 có checklist từng mục và số đo ở 6 độ rộng.

## 5. Báo cáo của người code

- Đã xong bước: 3 / 3.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/24-admin-meta-hang-cat-gon` · `wip(GD3-24 bước 3)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi: `src/styles/admin-documents.css` (**dùng chung** với hàng CV và thư viện tài liệu), `src/admin/adminStyles.test.ts`, `tools/portfolio-selection-check.mjs`.
- Cách sửa: bỏ `[data-portfolio-project-state]` khỏi khối UI-15 (khối đó ghi đè quy tắc cắt chung), nên dòng trạng thái Portfolio nhận lại `overflow: hidden` + "…" ở mọi độ rộng; địa điểm co trước (`flex-shrink: 999`); bỏ ba dòng cắt lặp trong `@container pf-row`. Hàng CV không đổi.
- `verify:admin` (CSS gzip trước / sau): đạt từ `D:\…` (56 file, 450 test; Admin CSS **27,1 → 27,1** / 28,0 kB; JS 92,8 / 115 kB).
- Công cụ đo (mốc FAIL trước → sau):
  - `portfolio-selection-check`, phép `meta-clip` mới: mốc **3 FAIL** (1920 tràn 235 px, 1440 tràn 442 px; 2560 chưa tràn nhưng không có "…") → 0. Cả công cụ **30 PASS / 0 FAIL**.
  - Số đo sau (rộng hàng / cao): 2560 919 / 67 · 1920 637 / 67 · 1440 431 / 67 · 1180 338 / 64 · 768 241 / 64 · 390 270 / 64 px; tràn quá mép hàng 0 px ở cả sáu.
  - `admin-checkbox-size-check --all-widths`: 28 PASS / 0 FAIL.
  - Long-text stress mọi view, ba màn hình mục tiêu: **không còn *overflows its container*, không *NO TOOLTIP***; chỉ còn dòng *truncated with tooltip*. Chạy bằng **bản sao** phần dò của `scripts/admin-screenshots.mjs` (để ngoài repo) trên dev server đang chạy, không phải `npm run shots` (xem "Chỗ làm khác").
  - Dữ liệu thật: ≥ 1180 px không dòng nào bị cắt; địa điểm hẹp nhất 41 px (không bị chèn thêm khoảng); 768 / 390 có 4 dòng trạng thái cắt "…" như trước.
- **Checklist giao diện từng mục (§14 × 16, docs/92 §2):**
  1. `verify:admin`: đạt.
  2. Giống nhau giữa các màn: hàng Portfolio nay cắt được dòng trạng thái, hàng CV giữ nguyên (UI-15) — khác có chủ ý theo UI-18.
  3. Mật độ header comfortable / compact: không áp dụng (không đụng header); không đo riêng.
  4. Desktop, ~1180, dưới 900: đạt (6 độ rộng trên).
  5. Điều khiển mới: không có.
  6. Dropdown mới: không có.
  7. Dialog: không đổi.
  8. Preview file: không đổi.
  9. Dữ liệu dài: đạt (stress, `meta-clip`); mọi giá trị cắt còn `title`.
  10. Trường / card mới: không có.
  11. Nhảy vị trí: không đổi.
  12. Hàng form: không đổi; stress không báo *uneven field row*.
  13. Danh sách upload: không đổi.
  14. Số đếm lựa chọn: không đổi ("19 of 19 selected").
  15. Segmented / disclosure: không đổi.
  16. Disclosure group: không đổi.
  - Kiểm kê UI-17: không thêm hay đổi loại điều khiển; checkbox 16 × 16, chevron vuông.
  - `docs/92` §2: (1) §14 ở trên; (2) UI-14, UI-15, UI-16 (meta không mở đầu bằng "·"), UI-18, UI-19 (mở xem ảnh 1440 dữ liệu thật và dữ liệu ép dài); (3) trong Admin thật, hàng thu gọn; (4) dữ liệu dài: có; (5) số đo ở trên; (6) file dùng chung: `admin-documents.css`; (7) lỗi mới tìm thấy trong lúc làm: địa điểm bị ép về 0, dòng meta mở đầu bằng "·" — đã sửa trong đề bài này, Claude cân nhắc ghi vào UI-18.
- Chỗ làm khác đề bài và lý do:
  - Thêm giới hạn `max-width: calc(100% - 4rem)` cho trạng thái (bỏ giới hạn ở hàng hẹp, nơi địa điểm vốn ẩn). Chỉ làm đúng đề bài thì khi trạng thái dài hơn hàng, địa điểm co mất hẳn và dòng mở đầu bằng "·" (thấy trong ảnh ép dài, phép đo ban đầu không bắt).
  - Phép `meta-clip` đo thêm "cắt bằng …", "còn tooltip" và "địa điểm không bị ép dưới 32 px", nên mốc là 3 FAIL thay vì 2.
  - **Không chạy được `npm run shots -- --stress` nguyên bản:** dev server của lượt này còn sót trên cổng 5199 sau khi dừng tác vụ (PID 2800, bật 14:50 ngày 2026-12-01), và lệnh tắt tiến trình bị chặn quyền. Đã chạy cùng phép dò trên server đó. Người vận hành tắt tiến trình rồi chạy `npm run shots -- --stress` nếu muốn kiểm đúng lệnh.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-01, `f589154`.
- **Token:** dự báo ~3 % (2 – 5 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; admin-ui §14, docs/92 §2):** `verify:admin` 450 test, Admin CSS 27,1 / 28,0 kB; `portfolio-selection-check` All PASS (gồm `meta-clip` 6 độ rộng); `admin-checkbox-size-check --all-widths` All PASS. **Stress:** chạy bản sao của `admin-screenshots.mjs` (chỉ bỏ phần tự bật server, cổng 5199 đang bận) cho mọi tab CV và Portfolio ở ba màn hình mục tiêu: chỉ còn "truncated with tooltip", không tràn, không "NO TOOLTIP". **Ảnh đã mở:** hàng ở 1440 (dữ liệu thật và ép dài) và 1180 ép dài: không hàng nào mở đầu bằng "·"; hàng CV giữ nguyên.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không.
- **Ghi nhận:** (1) giới hạn `max-width` thêm ngoài đề bài: chấp nhận, đã ghi vào UI-18. (2) Lỗi **có sẵn, ngoài đề bài** (W-74): ở 360 – 430 px khung soạn CV / Portfolio cao 1 px nên không sửa được trên điện thoại; phép `meta-clip` ở 390 đo phần tử đang bị che, nên kết quả 390 chỉ nói về bề ngang.
- Kết luận: **ĐẠT**.
