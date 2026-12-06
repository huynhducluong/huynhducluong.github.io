# GD3-50 — Admin Overview: thẻ Images gộp vào Needs attention (nhóm N52)

> **Trạng thái:** ĐẠT (gộp 2026-12-07, người vận hành duyệt; một mục Nên sửa chuyển sang GD3-53) · **Nhánh:** `gd3/50-overview-images` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

Sổ #76 (W-102), [ADR-067](../../decisions/ADR-REGISTER.md) phương án A. Thẻ "Images" của Overview (`admin-images-title`, `src/admin/main.ts` ~dòng 983, logic `src/admin/imageOptimization.ts`) đứng riêng cạnh "Needs attention" (~dòng 988). Gộp: ảnh cần xử lý là **một mục** trong danh sách Needs attention.

## 2. Căn cứ

`docs/admin-ui-guidelines.md` §6, §14, `docs/92-ui-rules.md` UI-08, UI-16, UI-17, UI-19; [AGENTS §5](../../AGENTS.md) mục 2, 3, 5, 6; ADR-059 (luồng Check / Optimize giữ nguyên). Ngân sách bundle Admin: ghi lại mức tăng. **CSS Admin chỉ còn 0,2 kB** (27,8 / 28,0 sau GD3-49): tái dùng kiểu hàng `.admin-attention-list` có sẵn, thêm không quá ~0,1 kB CSS.

## 3. Phạm vi

1. Mục "Images" nằm **trong** danh sách Needs attention: có ảnh nặng hoặc chưa kiểm → một hàng "N ảnh nặng cần tối ưu" (hoặc "Chưa kiểm ảnh") + nút **Check images** mở đúng luồng Check / Optimize có sẵn; số trên đầu thẻ Needs attention tính cả mục này; cùng kiểu hàng với mục bản nháp (cùng chiều cao, nút ở cuối hàng).
2. Khi ảnh ổn: **không** hiện hàng; chỉ một dòng trạng thái nhỏ ("Ảnh đã tối ưu") ở chân thẻ hoặc trong khối health. Không còn thẻ Images riêng; mô tả "Large images slow the website…" đưa vào tooltip hoặc dòng phụ của hàng.
3. Thẻ Needs attention đổi tiêu đề phụ cho đúng ("Draft content and images that need action").
4. Giữ nguyên luồng, hộp thoại Check / Optimize, `bindImageOptimization`; test thuần cho việc dựng danh sách (có / không ảnh cần xử lý); cập nhật test hiện có.
5. Checklist admin-ui §14 từng mục và docs/92 §2; ảnh Overview ở 1440, 1180, 768, 390 (có và không ảnh cần xử lý, nếu dữ liệu cho phép; không bấm Optimize trên dữ liệu thật).

**Không làm:** đổi luồng Optimize; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Không còn thẻ Images riêng; ảnh cần xử lý là một hàng có nút Check images trong Needs attention; ảnh ổn thì không hàng.
- [ ] Hàng đều nhau với các hàng khác, không cắt chữ ở 4 độ rộng.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
  1. Renderer thuần + test + bỏ thẻ Images riêng, gộp hàng ảnh vào Needs attention — `5d7073f`.
  2. Nối lại nguyên luồng Check / Optimize; cập nhật hàng, số đếm và trạng thái ảnh ổn — `5dcdf6d`.
  3. Sửa responsive ở breakpoint Admin 900 px, đo/chụp 4 độ rộng, chạy cổng nghiệm thu — `93f9712`.
- Người code · đã dùng trước / sau: Codex · phiên không cung cấp số token trước/sau.
- Nhánh, commit cuối: `gd3/50-overview-images` · code cuối `93f9712`; báo cáo ở commit chứa cập nhật mục 5 này.
- File đã đổi (ghi rõ file dùng chung):
  - `src/admin/main.ts`: dùng renderer mới trong Overview; bỏ thẻ Images riêng; sửa subtitle và số đếm.
  - `src/admin/overviewAttention.ts` (mới): renderer thuần cho hàng nội dung/ảnh, empty state và copy tooltip.
  - `src/admin/imageOptimization.ts`: giữ repository + dialog Optimize, đổi binding sang hàng trong Needs attention và cập nhật trạng thái động.
  - `src/admin/overviewAttention.test.ts` (mới), `src/admin/adminStyles.test.ts`: test có/không ảnh cần xử lý và hợp đồng không còn thẻ riêng/responsive.
  - **Dùng chung:** `src/styles/admin-ui.css` — thêm đúng một quy tắc trong breakpoint 900 px có sẵn để `.admin-overview-grid` về một cột; không tạo breakpoint/token mới.
- `verify:admin`: đạt — TypeScript đạt; 72 file test / 585 test đạt; build đạt; Admin initial JS **94,3 / 115,0 kB gzip**, CSS **27,8 / 28,0 kB gzip**; không migration.
- Công cụ đo (mốc → sau):
  - Playwright thật + phiên `.auth/`, bọc `cacheStorage`; Overview tại 1440×731, 1180×800, 768×1024, 390×844; đã mở xem ảnh thẻ trước/sau, ảnh chỉ ở `tmp/` và đã xóa sau kiểm.
  - Mốc phát hiện trong lúc làm: dòng phụ tràn 8 px (1180) / 213 px (768); ở 390 thẻ anh em chặn click do lưới hai cột. Sau sửa: cả 4 cỡ `rowOverflow = titleOverflow = descriptionOverflow = 0`; nút nằm trong hàng và hàng nằm trong card.
  - Hàng chưa kiểm cao **66,92 px** ở cả 4 cỡ; số đếm **1 → 0** sau Check. Dữ liệu production không có ảnh nặng nên trạng thái thật sau Check là bỏ hàng + dòng chân thẻ “Images are optimized.”; không bấm Optimize.
  - Test thuần kiểm trạng thái chưa kiểm, 3 ảnh nặng (vẫn tính một mục) và ảnh ổn không có hàng; 44 test liên quan đạt trước cổng cuối.
- **Checklist giao diện từng mục:**
  - **Admin §14:** (1) đạt `verify:admin`; (2) thay đổi chỉ ở Overview, các workspace khác không đổi; hàng nội dung/ảnh dùng cùng button trực tiếp trong `.admin-attention-list`; (3) N/A — toggle density bị ẩn trên Overview theo giao diện hiện có; (4) đạt ở 1440/1180/768/390; (5) hàng là `<button type="button">`, có `aria-label`, thao tác Check thật đạt; (6) N/A không dropdown; (7) không đổi dialog, giữ `confirmAdmin` của Optimize; (8) N/A không preview; (9) copy mới là copy cố định, không dữ liệu người dùng, 0 px tràn/cắt và câu đầy đủ có tooltip; (10) N/A không trường/card mục mới; (11) N/A không nhảy/focus sang entry; (12) N/A không form row/toggle; (13) N/A không upload; (14) N/A không selection list; (15) N/A không lựa chọn option; (16) đạt — hàng nằm trực tiếp dưới divider, không box lồng.
  - **docs/92 §2:** (1) đã chạy đủ §14 ở trên; (2) UI-08 N/A, UI-16 dùng nguyên mẫu hàng/nút hiện có, UI-17 không thêm loại điều khiển, UI-19 đo phần thấy/bấm được thật ở 4 cỡ; (3) kiểm thật trạng thái chưa kiểm + ảnh ổn, trạng thái ảnh nặng bằng test thuần; (4) N/A — hàng mới không có dữ liệu người dùng; (5) có số đo 66,92 px và overflow 0 ở trên; (6) file dùng chung duy nhất là `admin-ui.css`; (7) lỗi chồng card 390 do người code tìm thấy đã sửa bằng breakpoint có sẵn, không phát sinh quy tắc UI mới cần ghi docs.
- Chỗ làm khác đề bài và lý do: khi có ảnh nặng, phần nhìn thấy dùng “N heavy image(s)” cạnh nút “Optimize images”; câu đầy đủ “N heavy images need optimizing” nằm trong tooltip. Cách này giữ đủ nghĩa nhưng không cắt chữ ở 390 px. Không đổi luồng Optimize.
- Câu hỏi: Không.

## 6. Review của Claude

### Review 1 (2026-12-07, `16741b4`)

- **Token:** Codex không ghi số trước / sau; dự báo 4 – 12 %.
- **`verify:admin` đạt:** 72 file / 585 test, JS 94,3 / 115,0 kB, **CSS 27,8 / 28,0 kB (không tăng)**.
- **Đo trên Admin thật (chỉ đọc; ghi bị chặn; bấm "Check images" thật, không bấm Optimize; phiên và ảnh đã xóa):** ở 1440, 1180, 768 và 390 px: không còn thẻ Images riêng; một hàng "Images not checked" trong Needs attention, cao **66,9 px** ở cả 4 cỡ, nút nằm trong thẻ, không chữ bị cắt, không nút lồng nút (hàng là `<button>`, "Check images" là `<span class="button">`); số đếm 1. Bấm Check (dữ liệu thật không có ảnh nặng): hàng biến mất, số đếm **1 → 0**, thẻ hiện "Everything is ready" và dòng chân thẻ "Images are optimized." Ảnh 390 px (trước) và 1440 px (sau) đã mở xem. Không lỗi console.
- **Phải sửa:** không.
- **Nên sửa (1):** kết quả Check **không được nhớ**: rời Overview sang Projects rồi quay lại (không tải lại trang), hàng "Images not checked" **hiện lại**, số đếm về 1. Vì lúc chưa kiểm cũng tính là cần xử lý, thẻ Needs attention **không bao giờ báo "Everything is ready"** nếu người vận hành không bấm Check lại mỗi lần vào Overview; thành thông báo luôn bật. Gợi ý: nhớ kết quả trong phiên (biến module hoặc `sessionStorage` kèm giờ, ví dụ 30 phút): đã Check ổn thì không hiện lại hàng; còn ảnh nặng thì giữ hàng "N heavy images" kèm nút Optimize; hết hạn thì về "chưa kiểm". Có test.
- **Ghi nhận:** hàng ảnh nặng hiện "N heavy images" cạnh "Optimize images", câu đầy đủ trong tooltip (Codex làm khác chút để không cắt chữ ở 390 px; chấp nhận). Trạng thái ảnh nặng thật chưa thấy được trên dữ liệu (không có ảnh nặng); có test thuần.
- **Cần người vận hành chốt:** không (chỉ Admin, không migration).
- Kết luận: **ĐẠT, một mục Nên sửa.** Theo ADR-018 có Nên sửa chưa làm thì chờ người vận hành.
