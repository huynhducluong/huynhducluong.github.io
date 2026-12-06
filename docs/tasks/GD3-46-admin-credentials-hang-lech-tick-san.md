# GD3-46 — Admin Credentials: hàng upload hết lệch, ô "Show in Portfolio" đúng chỗ và tick sẵn lần đầu (nhóm N48)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, review 1 sạch) · **Nhánh:** `gd3/46-admin-credentials-hang-lech` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bốn bước, mỗi bước có commit `wip`: (1) hàng upload, checkbox crop và hint ngày, (2) mặc định tick lần đầu và xác nhận khi bật bằng tay, (3) Download file gốc bằng link ký, (4) hoàn thiện hàng hẹp, quét chỗ tương tự và kiểm cuối.
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đo token trước/sau.
- Nhánh và commit cuối trước báo cáo: `gd3/46-admin-credentials-hang-lech` · `3356b4e`.
- File đổi: `src/admin/{credentialWorkspace,credentialWorkspace.test,projectCoverCropper,adminStyles.test}.ts`, `src/services/{credentialRepository,credentialRepository.test}.ts`. File dùng chung: `src/styles/admin-site.css`, `src/shared/credentialPreviews.ts` và test. Không đổi token, theme hay Vite.
- `verify:admin` PASS một lần từ `D:\…`, 69 file / 555 test, typecheck và build đạt. Admin CSS gzip **27,4 → 27,5 kB**, dưới trần 27,6. JS initial 93,8 / 115,0 kB gzip. Không có migration hay dependency mới.
- **Số đo Chromium với fixture:** 1.440 / 1.180 / 768 / 390 px. Hàng upload rộng 939 / 679 / 271 / 256 px. Ô chọn và hai nút đều cao 40 px, tại 1.440 và 1.180 lệch tâm dọc 0 px. Ở panel 271 và 256 px, ô chọn xuống dưới tên file, cặp nút xuống cùng một hàng kế tiếp và lệch tâm 0 px. Tên file dài giữ một dòng, cắt có `title`, không tràn ngang. Issue/Expiry date cao 43,48 px trong cả hai trạng thái, cùng y khi xếp hai cột, khoảng cách từ input tới hint 0 px.
- **Crop và Download:** checkbox cạnh nhãn ở cả bốn cỡ. Hộp tick 16 × 16 px, nhãn cao 32 px, hai lời nhắc đều thấy và đo điểm bấm thật đạt. Mở lần đầu tick sẵn và không hỏi, mở lại minh chứng có crop đã lưu và đã tắt giữ trạng thái tắt. Tắt rồi bật bằng Space mở xác nhận, hủy giữ tắt. Download qua signer giả lập 300 giây và Chromium nhận đúng tên gốc. Giả lập lỗi signer hiện thông báo lỗi. Không gửi lượt ghi lên Supabase.
- **Các chỗ tương tự đã quét:**
  - `.admin-inline-check`: Crop **Show in Portfolio** và Edit credential **Does not expire** đã sửa các selector container áp nhầm và kiểm hai trạng thái. Dialog crop Media Project/Tool và Profile Photo dùng cùng lớp preview, các trường ảnh hiện có vẫn theo selector dành cho trường thường.
  - `.admin-switch`: CV Projects **Show summary**, CV selected tools, CV Background, Portfolio Projects và Portfolio Tools đã so cấu trúc, dùng flex hoặc grid chung với cột chữ co được. Checkbox CV so cạnh bằng Chromium 16 × 16 px ở cả bốn cỡ. Các nhóm checkbox sát cạnh gồm CV/Portfolio responsibilities, Portfolio Appearance (overlay, trang tùy chọn), Website sections và Content selection, Cover Letter Evidence đều có hàng/label riêng, không có quy tắc crop hay field-date ghi đè. Giữ nguyên các chỗ này.
  - Hàng file + lựa chọn + nút: Credentials đã sửa. Media Project/Tool dùng chung `renderPendingMediaRow` với Cover/Gallery segmented, nút di chuyển và More, hàng bọc sẵn ở cỡ hẹp. Đo tên dài có `title`, 0 tràn ngang và nút 40 × 40 ở bốn cỡ. Profile Photos và logo theme chọn file mà không có hàng pending kèm select. Giữ nguyên.
- **Checklist `admin-ui-guidelines` §14:** (1) PASS. (2) đã so nút Media và checkbox CV, thay đổi theo ngữ cảnh Credentials. (3) chưa đo mật độ header với phiên Admin. (4) đo đủ 1.440 / 1.180 / 768 / 390 px. (5) checkbox bấm Space, select/nút có tên, Download ở More. (6) Type dùng `renderAdminSelectControl` và chevron chung. (7) giữ thứ tự và nút đóng của dialog hiện có, đã mở Edit và Adjust crops. (8) giữ cùng nguồn hình học crop, đã dựng preview fixture, chưa chạy lượt lưu thật. (9) đã ép tên file dài và kiểm `title`, chưa chạy `shots --stress`. (10) giữ form grid và trạng thái No expiry, Download cạnh hành động hiện có trong More. (11) giữ focus khi Cancel upload và khi bật lại Expiry date. (12) đã kiểm hàng ngày trong hai trạng thái và checkbox crop trong panel thật với fixture. (13) file input vẫn ẩn, tên và nút theo hàng pending, Cancel ẩn lại hàng. (14) không đổi selection heading. (15) không thêm lựa chọn lặp. (16) không thêm box/disclosure hay đổi nhãn bắt buộc.
- **Checklist `docs/92` §2:** (1) checklist Admin ở trên. (2) đối chiếu UI-14/16/17/18/19. (3) đo trong markup Credentials và cropper thật với fixture. (4) thử tên file dài và các trạng thái ngày/crop. (5) số đo tâm dọc, kích thước, tràn và ảnh đã mở tại 1.440 / 390 px. (6) liệt kê file dùng chung ở trên. (7) không phát hiện lỗi UI mới ngoài phạm vi.
- Chỗ làm khác đề bài và lý do: không đổi thiết kế. Phiên kiểm Chromium dùng fixture chặn mạng ghi, chưa chạy Admin có đăng nhập hoặc lưu crop thật. Lần đầu được nhận diện bằng việc chưa có crop hoặc hướng xoay đã lưu; ảnh đã có crop đọc lại cờ đã lưu.
- Câu hỏi: không.

## 6. Review của Claude

### Review 1 (2026-12-06, `ae9644d`)

- **Token:** Codex không ghi số trước / sau (người vận hành chưa báo); dự báo 10 %.
- **`verify:admin` đạt:** 69 file / 555 test, JS 93,8 / 115,0 kB, CSS 27,5 / 28,0 kB (trần đề bài 27,6).
- **Đo trên Admin thật (chỉ đọc; mọi lượt ghi bị chặn, không bấm Upload / Save; ảnh chụp và phiên đã xóa):**
  - **W-95 hàng upload** ở 1440 / 1180 / 768 / 390 px: ô chọn Type, Upload, Cancel đều cao 40 px; ở 1440 và 1180 một hàng, lệch tâm dọc 0 px; ở 768 và 390 ô chọn xuống dưới tên file, hai nút cùng hàng lệch 0 px; tên file dài một dòng, cắt có `title`; không tràn ngang.
  - **W-96 hộp Adjust crops:** ô "Show in Portfolio" cùng hàng với chữ, ô tick 16 × 16, nhãn cao 32 px, chữ nằm trong panel, hai dòng nhắc đều thấy, ở cả bốn cỡ (ảnh 390 px đã mở xem).
  - **W-101 hộp Edit credential:** khoảng cách từ ô ngày tới dòng ngày đã định dạng **0 px** ở Issue date và Expiry date (1440 và 390 px); ô cao 43,5 px đều nhau; không tràn.
  - **W-97 Download:** mục `data-credential-asset-download` có ở cả 3 file minh chứng (tải bằng link ký 300 giây, giữ tên gốc; test cho lỗi ký).
  - Không lỗi console.
- **Chưa đo được:** lần đầu lưu crop với file chưa có crop (dữ liệu thật đều đã có crop; có test thuần `initialCredentialCropVisibility`), và bấm Download thật (không tải file riêng tư trong lúc review).
- **Checklist UI-16 / UI-17 / UI-18 / UI-19 (từng mục):** hàng đều nhau và cùng chiều cao điều khiển (40 px) ✔; không chữ nhô khỏi khung ✔; hàng xuống dòng gọn ở hẹp ✔; ô tick thấy đủ trong hộp ✔; ảnh đã mở xem ✔.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không (đổi mặc định công khai của ảnh minh chứng đã chốt ở ADR-064; E-008 vẫn [GIỮ]: người vận hành tự kiểm crop trước khi tick).
- Kết luận: **ĐẠT**, đủ điều kiện ADR-018 (chỉ Admin, không migration) nên gộp.
