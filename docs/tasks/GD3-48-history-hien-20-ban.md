# GD3-48 — History publish chỉ hiện 20 bản gần nhất (nhóm N50)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, review 1 sạch) · **Nhánh:** `gd3/48-history-hien-20-ban` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** chỉ Admin, không migration, không đổi giao diện công khai → Claude tự gộp được nếu review sạch.

## 1. Mục tiêu

Sổ #72 (W-98), [ADR-065](../../decisions/ADR-REGISTER.md) phương án B: hộp **History** của CV, Portfolio và Homepage chỉ **hiện 20 bản gần nhất**. **Không xóa** bản nào (bảng release chỉ cho thêm), không migration.

## 2. Căn cứ

- `docs/admin-ui-guidelines.md` §14, §6.2; [AGENTS §5](../../AGENTS.md) mục 3, 4, 5, 6.
- Mã: `src/services/profileDocumentRepository.ts` (`listProfileDocumentReleases`), `src/services/websiteRepository.ts` (`listWebsiteReleases`), nút "History (n)" và hộp thoại ở `src/admin/profileDocumentWorkspace.ts` (~dòng 1231) và `src/admin/siteWorkspace.ts` (~dòng 847, `data-website-history-open`).
- Hiện: Portfolio "History (12)".

## 3. Phạm vi

1. Truy vấn lấy **20 bản mới nhất** theo thời gian publish giảm dần, kèm **tổng số** bản (để biết còn bản cũ hơn). Bản **đang dùng** (published hiện tại) luôn có trong danh sách, kể cả khi cũ hơn 20 bản (ví dụ sau khi khôi phục bản cũ): thêm vào đầu hoặc đúng thứ tự, có test.
2. Nút ghi "History (n)" khi n ≤ 20 và "History (20+)" khi nhiều hơn; trong hộp thoại có một dòng ghi chú khi bị giới hạn: "Showing the latest 20 of N versions." (EN, qua renderer chung).
3. Khôi phục và so sánh bản cũ (nếu có) vẫn hoạt động với các bản trong danh sách. Không thay đổi quy tắc ai được xem / khôi phục.
4. Test thuần cho phần cắt danh sách (0, 12, 20, 21, 37 bản; bản đang dùng ngoài 20); `verify:admin`; checklist admin-ui §14 từng mục (hộp thoại, nút, trạng thái rỗng); `docs/92` §2.

**Không làm:** xóa bản; migration; đổi trang công khai; tài liệu khác ngoài ba chỗ History trên.

## 4. Tiêu chí nghiệm thu

- [ ] History của CV, Portfolio, Homepage chỉ liệt kê tối đa 20 bản (+ bản đang dùng); ghi chú và "20+" đúng.
- [ ] Không có `delete` nào trong thay đổi; không migration.
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước 1–4, mỗi bước có commit `wip`: (1) giới hạn truy vấn, tổng số, giữ bản active và test thuần; (2) renderer chung cho `History (n)` / `History (20+)` và ghi chú; (3) nối CV, Portfolio, Homepage, giữ hành vi dialog; (4) verify, đo và mở ảnh giao diện.
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đo token trước/sau.
- Nhánh và commit cuối trước báo cáo: `gd3/48-history-hien-20-ban` · `3b87b78`.
- File đã đổi: `src/services/{releaseHistory,releaseHistory.test,profileDocumentRepository,websiteRepository}.ts`, `src/admin/{profileDocumentWorkspace,siteWorkspace,ui,ui.test}.ts`. File dùng chung: `src/services/releaseHistory.ts` và `src/admin/ui.ts`. Không đổi CSS, token, theme, Vite, dependency hay migration.
- `verify:admin`: PASS một lần từ `D:\…`; typecheck, 71 file / 575 test và build đạt. Admin initial JS 94,0 / 115,0 kB gzip; CSS 27,5 / 28,0 kB gzip. Diff không thêm thao tác xóa dữ liệu.
- **Công cụ đo (mốc → sau):** mã cũ giới hạn 12; dữ liệu thật sau sửa hiện Homepage `History (11)`, CV `History (16)`, Portfolio `History (14)`, số hàng khớp từng nút. Playwright dùng cache storage đo 18 ca: Homepage/CV/Portfolio × 1.440/1.180/820 px × comfortable/compact. Cả 18 ca: dialog nằm trọn viewport, trang không cuộn ngang, nút nằm trọn viewport và không cắt chữ; Escape và focus nút Close + Enter đều đóng dialog. Dialog 608 × 650 px, mép trái lần lượt 416/286/106 px. DOM-only mô phỏng 37 bản (không ghi Supabase) trên ba màn ở 820 px hiện đúng `History (20+)` và `Showing the latest 20 of 37 versions.`, chữ và dialog không cắt/tràn. `shots --stress` đúng ba view ở 1.180 px không báo overflow hay `NO TOOLTIP`; chỉ có cắt gọn `with tooltip` hợp lệ. Đã mở và so cạnh ba ảnh History; ảnh tạm đã xóa.
- **Checklist `admin-ui-guidelines` §14:** (1) PASS. (2) CV, Portfolio và Homepage dùng cùng hai renderer; Profile/Cover Letter không có History này. (3) PASS comfortable và compact trên cả ba màn. (4) PASS 1.440, 1.180 và 820 px. (5) nút có tên nhìn thấy; Homepage được bổ sung `aria-haspopup` / `aria-controls`; Escape và Close bằng Enter đạt. (6) không thêm dropdown. (7) giữ dialog chung hiện có, cùng header/gutter/footer; đã mở và so cạnh cả ba. (8) không đổi preview hay output đã lưu. (9) số đếm cố định không cắt; stress dữ liệu dài không overflow/`NO TOOLTIP`. (10) không thêm trường/card. (11) không đổi điều hướng/reveal. (12) không chạm hàng form hay toggle. (13) không chạm upload/pending. (14) không chạm selection heading. (15) không thêm lựa chọn lặp. (16) không chạm disclosure hay nhãn bắt buộc.
- **Checklist `docs/92` §2:** (1) checklist Admin ghi trên. (2) áp UI-01 (container thật), UI-02 (copy cố định), UI-14 (stress), UI-16 (ghi từng mục) và UI-19 (phần tử nhìn thấy trọn vẹn). (3) đo dialog trong workspace thật, hai density; History không có toggle nội dung. (4) dữ liệu người dùng ở đây chỉ là version/ngày; stress toàn view bằng chuỗi 130 ký tự đạt theo quy tắc tooltip. (5) số đo viewport/dialog/nút và tràn ghi trên. (6) file dùng chung ghi trên. (7) không phát hiện lỗi UI mới.
- Chỗ làm khác đề bài và lý do: không. Khi bản active cũ nằm ngoài 20 bản mới nhất, đặt nó sau 20 bản theo đúng thứ tự thời gian (một trong hai cách đề bài cho phép), để metadata “latest” không đổi nghĩa. Không có thao tác restore/compare sẵn trong ba dialog nên không thêm mới; hành vi xem và đóng dialog giữ nguyên.
- Câu hỏi: không.

## 6. Review của Claude

### Review 1 (2026-12-06, `2ebc0a8`)

- **Token:** Codex không ghi số trước / sau; dự báo 4 – 12 %.
- **`verify:admin` đạt:** 71 file / 575 test, JS 94,0 / 115,0 kB, CSS 27,5 / 28,0 kB. Diff không có thao tác xóa, không migration.
- **Đo trên Admin thật (chỉ đọc, mọi lượt ghi bị chặn; phiên và ảnh đã xóa):** dữ liệu thật Homepage "History (11)" 11 hàng, CV "History (16)" 16 hàng, Portfolio "History (14)" 14 hàng (trước đây dừng ở 12), không ghi chú vì chưa quá 20. **Mô phỏng 37 bản** (chặn phản hồi truy vấn, đúng mã dựng): cả ba màn hiện "History (20+)", đúng 20 hàng, ghi chú "Showing the latest 20 of 37 versions."; hộp 608 × 701 px (1440, 820) và 356 × 722 px (390), nằm trọn viewport, không cuộn ngang, ghi chú không bị cắt; danh sách cuộn trong hộp; ảnh Portfolio 1440 đã mở xem.
- **Checklist UI-16 / UI-19:** hộp thoại dùng chung một renderer cho ba màn; hàng đều nhau; nút nằm trọn viewport; không chữ bị cắt ở 1440, 820, 390.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** không.
- Kết luận: **ĐẠT**, đủ điều kiện ADR-018 (chỉ Admin, không migration, không đổi giao diện công khai) nên gộp.
