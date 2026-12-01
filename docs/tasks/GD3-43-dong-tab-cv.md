# GD3-43 — Đóng tab CV: năm dự án đồng nhất, báo đúng khi không tải được, PDF cho máy đọc (nhóm N45)

> **Trạng thái:** GIAO CODE (làm **trước** GD3-42) · **Nhánh:** `gd3/43-dong-tab-cv` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi PDF CV / Portfolio và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-060](../../decisions/ADR-REGISTER.md): đóng ba việc còn lại của [review tab CV](../reviews/2026-12-01-cv.md): W-83 (Sổ #67), W-80, W-81.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (hai đoạn ADR-060), §8; [AGENTS §5](../../AGENTS.md) mục 3, 4, 6, 8; `docs/coding-conventions.md`.
- Năm: `src/cv/renderDynamicCv.ts` (`selectedProjects`, `project.year`), `src/portfolio/renderPortfolioV2.ts` (chỉ số Year), kiểu `startDate` / `endDate` (`null` = đang làm). Dữ liệu thật: cả 14 dự án có ngày, chỉ 3 có Year.
- Tải dữ liệu: `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, `src/main.ts`, `src/services/documentRepository.ts`, `websiteRepository.ts` (lỗi đang bị nuốt thành "No published … release"). Đo trên web thật khi chặn Supabase hoặc trả HTTP 402: `cv/` trắng > 8 s rồi báo chưa publish.
- PDF: `.cv-photo__placeholder` ("HDL", `aria-hidden`) vẫn nằm trong chữ của PDF; tên file lấy từ `document.title` khi in.

## 3. Phạm vi

**Làm:**

1. **Năm:** một hàm thuần dùng chung (có test mọi ca: cùng năm, khác năm, đang làm, thiếu ngày kết thúc, không có ngày + có Year, không có gì); CV in "năm · địa điểm" cho **mọi** dự án gọn; Portfolio dùng cùng hàm cho chỉ số Year. Chữ "Present / Hiện tại" qua `copy`. Đo: không tràn (`portfolio-detail-check`; "2026 – Present" trong ô chỉ số không xuống dòng), CV vẫn 2 trang.
2. **Không tải được:** CV, Portfolio và Website: thấy trạng thái đang tải ngay; lỗi tải (mạng, 4xx, 5xx, 402) báo "không tải được lúc này", nút **Thử lại**, link về trang chủ, EN / VI, đọc được bằng trình đọc màn hình; chỉ báo "chưa publish" khi truy vấn **thành công** mà không có bản publish; không để trắng quá 10 s. Gộp W-71 (trang lỗi không có đường về).
3. **PDF CV:** "HDL" không còn trong chữ của PDF (vẫn hiện làm chỗ giữ khi ảnh chưa tải trên màn hình, nếu cần); khi in / Download, tên file là `Huynh-Duc-Luong-<chức danh EN không dấu>-CV` (VI thêm `-VI`; Portfolio: `-Portfolio`), tên tab trình duyệt không đổi sau khi in.
4. Công cụ đo (bọc `cacheStorage`; chặn hoặc giả lỗi Supabase để đo trạng thái lỗi) chạy trên mốc trước khi sửa; test; checklist `ui-guidelines` §9 và `docs/92` §2 từng mục; ảnh (mở xem).

**Không làm:** đổi thứ tự chữ trong PDF; bản đọc cho điện thoại (W-82); nén ảnh (GD3-42); đổi nội dung của người vận hành; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] Mọi dự án gọn của CV có năm trước địa điểm; Portfolio đồng nhất; không tràn.
- [ ] Chặn Supabase / trả 402: ba trang báo đúng trong ≤ 10 s, Thử lại hoạt động; truy vấn rỗng mới báo chưa publish.
- [ ] `pdftotext` của PDF CV không có "HDL"; tên file đúng mẫu.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc FAIL trước → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
