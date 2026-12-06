# GD3-50 — Admin Overview: thẻ Images gộp vào Needs attention (nhóm N52)

> **Trạng thái:** GIAO CODE (sau GD3-49) · **Nhánh:** `gd3/50-overview-images` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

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
