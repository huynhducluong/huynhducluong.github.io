# GD3-34 — Portfolio: khung ảnh trang dự án đồng nhất + trang Editorial lấp cột trái (nhóm N36)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-33) · **Nhánh:** `gd3/34-portfolio-khung-anh-du-an` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-052](../../decisions/ADR-REGISTER.md) (Sổ #58, "khung A"): mọi hình trên trang dự án dùng **cùng khung với trang Automation**.

**Mục tiêu 2 (ADR-053, Sổ #59 phương án B):** trang Editorial còn trống lớn dưới ảnh trên cột màu.

## 2. Căn cứ

- `docs/ui-guidelines.md` §8.1 – §8.4.
- Mẫu đã có: `src/styles/portfolio-screen.css` ~dòng 428 `.portfolio-page .portfolio-automation figure { padding: 4mm; border: .25mm solid var(--document-border); background: var(--document-surface); }` (dùng lại, không tạo bản thứ hai: tách thành một quy tắc chung).
- Claude đã dựng demo (chèn CSS, dữ liệu thật, Balanced / Editorial / Technical / Evidence): khung A **không tràn, 0 vấn đề bố cục** trên 4 layout đã thử.

## 3. Phạm vi

**Làm:**

1. Một quy tắc khung dùng chung cho `figure` của trang dự án và trang Automation (`box-sizing: border-box`, lề 4 mm, viền `.25mm` token, nền `--document-surface`), chú thích trong khung; mọi layout dự án có `figure` (kể cả Classic, Portrait, Structured, Dual… nếu có), cả trên cột màu (rail).
2. Ảnh co trong khung, giữ tỉ lệ / crop đang dùng; không tràn, không đè chữ / chrome; `findPortfolioLayoutIssues` sạch ở mọi layout × EN / VI với dữ liệu dài.
3. Overlay màu ảnh (`::after`) vẫn chỉ nhuộm ảnh, không nhuộm khung / chú thích (§9 mục 9).
4. Test CSS dương + snapshot cập nhật có chủ ý; công cụ `portfolio-detail-check` / `portfolio-video-link-check` không xấu đi; checklist §9 và `docs/92` §2 (mở ảnh).

5. **Editorial (ADR-053):** chuyển khối ba chỉ số (`.portfolio-project-facts`, trong `renderPortfolioV2.ts` nhánh `project.editorial`) sang **cột màu (section) ngay dưới `figure`** ảnh đại diện, nền trong suốt, chữ `--document-on-primary`, một đường kẻ `.25mm` ngăn; ảnh đại diện giữ tỉ lệ (không cắt); ảnh phụ ở cột phải rộng hết cột; cột phải bố trí lại sao cho thẻ công nghệ vẫn ở đáy, không đè footer. Không có chỉ số thì không để khung trống. Đủ cả EN / VI, `projectText` "story" và "summary". Demo của Claude: `D:\\wt\\demo-editorial\\B.png` (không vào Git).

**Không làm:** đổi layout, vị trí hay kích thước ảnh ngoài phần lề khung và ADR-053; thẻ index; CV; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Mọi hình trang dự án có khung giống trang Automation; không trang nào tràn (mọi layout × EN / VI).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Đo tràn theo layout:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
