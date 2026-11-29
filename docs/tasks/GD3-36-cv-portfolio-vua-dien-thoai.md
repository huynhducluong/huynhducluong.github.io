# GD3-36 — CV và Portfolio công khai co vừa màn hình điện thoại (nhóm N38)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/36-cv-portfolio-vua-dien-thoai` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-055](../../decisions/ADR-REGISTER.md) (W-67): nhà tuyển dụng mở `cv/`, `portfolio/` trên điện thoại chỉ thấy một góc trang. Co trang vừa bề ngang, **dọc và ngang**, PDF không đổi.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Màn hình điện thoại"), [AGENTS §5.8](../../AGENTS.md) (khổ cố định khi in).
- Code: `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, CSS `cv*.css`, `portfolio-screen.css`, `portfolio-print.css`, `cv-print.css`; công tắc EN / VI (GD3-35), thông báo ảnh hỏng (GD3-30); preview Admin dùng iframe riêng (**không được đổi**).
- **Công cụ đo:** `node tools/public-document-fit-check.mjs` (4 cỡ dọc, 2 cỡ ngang: `fit`, `ratio`, `zoom`, `print`). **Mốc trước khi làm: 10 FAIL `fit`** (trang rộng 794 px trên màn 320 – 430 px; Portfolio còn rộng hơn).

## 3. Phạm vi

**Làm:**

1. Trên màn hình hẹp hơn khổ giấy: co **cả trang** theo bề ngang (ví dụ `zoom` hoặc `transform: scale` có bù chiều cao, tính từ bề rộng khung; cập nhật khi xoay máy / đổi cỡ), giữ nguyên bố cục bên trong (không xếp lại cột); khoảng cách giữa trang gọn. Không cuộn ngang.
2. **In / PDF không đổi:** quy tắc co chỉ trong `@media screen`; `beforeprint` không để lại tỉ lệ; số trang PDF như cũ (CV 2, Portfolio như hiện nay).
3. Vẫn phóng to bằng hai ngón (không `user-scalable=no`, không `maximum-scale=1`).
4. Công tắc EN / VI và thông báo ảnh hỏng không đè mất nội dung trang trên điện thoại.
5. Không đổi preview Admin, trang xem trước khi in và màn hình rộng hơn khổ giấy.
6. Test + checklist `ui-guidelines` §9, `docs/92` §2 (UI-19: **mở xem ảnh** 360 × 800 dọc và 844 × 390 ngang cho cả hai tài liệu, EN và VI).

**Không làm:** bố cục lại cho điện thoại (không phải responsive layout); Cover Letter; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/public-document-fit-check.mjs` **All PASS** (mốc 10 → 0).
- [ ] PDF in từ điện thoại / máy tính không đổi khổ và số trang.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Công cụ đo (mốc → sau):
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
