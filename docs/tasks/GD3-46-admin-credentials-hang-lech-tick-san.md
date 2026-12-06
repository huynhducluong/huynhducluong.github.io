# GD3-46 — Admin Credentials: hàng upload hết lệch, ô "Show in Portfolio" đúng chỗ và tick sẵn lần đầu (nhóm N48)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-45) · **Nhánh:** `gd3/46-admin-credentials-hang-lech` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai; **nhưng đổi mặc định công khai của ảnh minh chứng (ADR-064)** → Claude gộp được nếu review sạch, và báo người vận hành biết.

## 1. Mục tiêu

Sổ #69 và #70 (W-95, W-96; [ADR-064](../../decisions/ADR-REGISTER.md)):

1. **#69** Admin › Professional Profile › Credentials › Evidence: hàng chọn file chờ tải lên (`.admin-credential-pending`: tên file, nhãn "Type" + ô chọn, nút Upload, Cancel) **lệch**: nhãn "Type" nằm trên ô chọn làm hai nút thấp hơn tên file.
2. **#70** hộp "Adjust evidence crops" (`projectCoverCropper.ts`, khối `data-project-cover-crop-evidence`): ô "Show in Portfolio" bị **xếp dọc và chữ bị cắt ra ngoài khung** ("Sho…" nằm ngoài panel, ô tick nằm trên chữ). Phải một dòng: ô tick + chữ, chữ đọc đủ trong panel.
3. **#70 (hành vi):** lần đầu lưu crop của một minh chứng, ô "Show in Portfolio" **tick sẵn**; lần sau theo giá trị đã lưu. Lời nhắc ID / ngày sinh vẫn hiện; hộp xác nhận hiện tại khi bật: không hiện cho lần tick sẵn, vẫn hiện khi người dùng tắt rồi bật lại.
4. **Download file minh chứng (W-97, Sổ #71):** thêm "Download" vào menu "…" của file minh chứng, cạnh "Hide from Portfolio" và "Delete file" (mẫu: "Download original" ở `src/admin/mediaRows.ts`). File là **riêng tư**: tải bằng link ký tạm (`createSignedUrl`, có sẵn trong `credentialRepository.ts` cho nút Open) với tên file gốc; không đưa file vào bộ nhớ công khai; lỗi hiện toast, có test.
5. **W-101 (Sổ #75):** hộp Edit credential: dòng ngày đã định dạng ("14 Sept 2021") dưới ô Issue date để khoảng trống thừa; kéo sát ô, bỏ khoảng dư, kiểm cả Expiry date; không đổi chiều cao các ô khác.
6. **Tìm và sửa chỗ tương tự:** mọi nơi dùng `.admin-inline-check` hoặc checkbox + nhãn trong panel / hộp thoại hẹp, và mọi hàng "file + ô chọn + nút" khác của Admin, có cùng kiểu lệch hoặc chữ nhô khỏi khung.

## 2. Căn cứ

- `docs/admin-ui-guidelines.md` §14, §7.1 (đã sửa: mặc định bật lần đầu), §6.3 (hàng đều nhau), `docs/92-ui-rules.md` UI-14, UI-16, UI-17, UI-18, UI-19; [AGENTS §5](../../AGENTS.md) mục 1, 6.
- Mã: `src/admin/credentialWorkspace.ts` (~dòng 168 – 180), `src/admin/projectCoverCropper.ts` (~dòng 112 – 118, 168 – 169, 418 – 430, 501), `src/styles/admin-*.css` (`admin-credential-pending`, `admin-crop-evidence-settings`, `admin-inline-check`). **Ngân sách CSS Admin** 27,4 / 28,0 kB: không tăng quá 27,6.
- Dữ liệu: ảnh minh chứng ở Admin đang đặt lỗi hiển thị với tệp "BIM project visuals coming soon.png" (1,5 MB).

## 3. Phạm vi

1. Sửa hai chỗ trên theo token `--admin-*`, dùng lại các lớp có sẵn; **cùng chiều cao điều khiển** (ô chọn = nút, 40 px như các hàng khác), căn giữa theo chiều dọc; ở 390 px hàng được xuống dòng gọn (tên file một dòng cắt có `title`, ô chọn và hai nút xuống hàng dưới, không lệch).
2. Mặc định tick sẵn (mục 3 ở §1), có test thuần cho quyết định "tick sẵn hay không" (lần đầu / đã lưu).
3. **Quét chỗ tương tự:** liệt kê trong báo cáo mọi nơi dùng `.admin-inline-check`, `.admin-switch` trong panel hẹp, và hàng file + chọn + nút; đánh dấu chỗ nào đã đúng, chỗ nào đã sửa. Thêm test CSS dương (E-002) cho quy tắc sửa (nhãn không bị `overflow: hidden` cắt, `flex-wrap`, `min-width: 0`). Claude chạy phép đo thị giác khi review (bạn không có phiên đăng nhập thì ghi chưa chạy).
4. Checklist admin-ui §14 từng mục và `docs/92` §2; kiểm kê điều khiển UI-17 (hàng upload, hộp crop).

**Không làm:** đổi luồng upload, định dạng crop, quyền riêng tư của file gốc (vẫn riêng tư); migration.

## 4. Tiêu chí nghiệm thu

- [ ] Hàng upload và ô "Show in Portfolio" không lệch, không bị cắt ở 1440, 1180, 768, 390 (đo hoặc ghi chưa chạy để Claude đo).
- [ ] Lần đầu lưu crop: ô tick sẵn; lần sau theo giá trị đã lưu; test.
- [ ] Báo cáo liệt kê các chỗ tương tự đã kiểm.
- [ ] `npm run verify:admin` đạt, CSS Admin ≤ 27,6 kB.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin` (CSS gzip trước / sau):
- Các chỗ tương tự đã quét:
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
