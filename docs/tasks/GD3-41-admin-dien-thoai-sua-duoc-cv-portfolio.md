# GD3-41 — Admin trên điện thoại: sửa được CV và Portfolio (nhóm N43)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-40, một thư mục làm việc) · **Nhánh:** `gd3/41-admin-dien-thoai-sua-duoc` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin` (CSS gzip trước / sau):
- Công cụ đo (mốc FAIL trước → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
