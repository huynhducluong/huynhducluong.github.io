# GD3-48 — History publish chỉ hiện 20 bản gần nhất (nhóm N50)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-47) · **Nhánh:** `gd3/48-history-hien-20-ban` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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
