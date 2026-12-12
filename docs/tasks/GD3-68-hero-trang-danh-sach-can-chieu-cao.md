# GD3-68 — Hero trang danh sách: cân tiêu đề và mô tả theo chiều cao, đều nhịp khoảng cách

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/68-hero-can-chieu-cao` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Nhỏ (1 file CSS, có thể 1 test, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-126, [ADR-084](../../decisions/ADR-REGISTER.md). Hero của `/projects/` và `/tools/` (từ GD3-63) có tiêu đề bên trái và mô tả bên phải cạnh một vạch dọc 2 px, mô tả đang **bám đáy**. Hệ quả đã đo trên trang thật ở 1440 / 1920 / 2560 px: Projects (mô tả 3 dòng) trông cân, Tools (mô tả 2 dòng) khối chữ và vạch chỉ ở nửa dưới, nửa trên trống, trông lệch. Độ cân đang **phụ thuộc số dòng của mô tả**.

Người vận hành chốt phương án **E** (2026-12-12):

1. **Vạch dọc cao bằng đúng chiều cao khối tiêu đề** (cả hàng), mô tả **căn giữa theo chiều dọc** cạnh vạch. Dù mô tả 2 hay 3 dòng, hai trang trông như nhau. Nếu mô tả cao hơn tiêu đề thì hàng giãn theo và vạch cao theo khối cao hơn.
2. **Đều nhịp khoảng cách** đường dẫn → kicker → tiêu đề: hiện khoảng từ đường dẫn tới kicker lớn hơn từ kicker tới tiêu đề vì vùng bấm 44 px của đường dẫn nằm phía trên chữ. Giữ vùng bấm 44 px, **bù bằng lề âm hoặc padding** để khoảng nhìn thấy giữa chữ đường dẫn và chữ kicker bằng khoảng nhìn thấy giữa chữ kicker và đỉnh chữ tiêu đề (±2 px).

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (ADR-079, ADR-084), §2.2, [AGENTS §5](../../AGENTS.md) mục 1, 7; `docs/92` UI-14, UI-16 (so cạnh anh em). Mã: `src/styles/content.css` khối "The listing hero precedes the cards" (`.page-hero:has(+ .section)`, dòng ~90–115, `@media (min-width: 651px)`: `align-items: end`, mô tả có `border-inline-start`), `.site-breadcrumb` (dòng ~24–46). Không đổi HTML.

## 3. Phạm vi và bước

1. Máy tính (≥ 651 px): `align-items: stretch` cho hàng tiêu đề / mô tả; mô tả `display: flex; align-items: center` và giữ `border-inline-start: 2px solid var(--color-primary)`, `margin-top: 0`. Kicker và đường dẫn vẫn chiếm cả hàng như hiện nay.
2. Điện thoại (≤ 650 px): giữ như hiện nay (một cột, khoảng 16 px giữa tiêu đề và mô tả; không có vạch dọc).
3. Nhịp khoảng cách: đo bằng trình duyệt khoảng từ **đáy chữ đường dẫn** tới **đỉnh chữ kicker**, và từ **đáy chữ kicker** tới **đỉnh chữ tiêu đề dòng đầu**; chỉnh để chênh ≤ 2 px ở 1440, 1920, 2560 px và 390 px. Không giảm vùng bấm của đường dẫn.
4. Đo: ảnh `/projects/` và `/tools/` ở 1440 và 2560 px (mở xem); số đo: chiều cao vạch dọc = chiều cao hàng tiêu đề (±2 px), tâm dọc của khối mô tả trùng tâm dọc của hàng (±2 px), cho cả Projects (mô tả 3 dòng) và Tools (2 dòng); thử mô tả giả 1 dòng và 5 dòng trong trình duyệt (chỉ đổi DOM) không vỡ và không tràn; EN và `?lang=vi`; Preview Website trong Admin (1440, 1280, 768, 390) khớp.
5. `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** đổi hero trang chi tiết, đường dẫn (HTML), chữ, kicker, token; thêm chữ mới; migration.

## 4. Tiêu chí nghiệm thu

- [ ] Projects và Tools: vạch dọc cao bằng tiêu đề, mô tả căn giữa; hai trang trông cân như nhau.
- [ ] Khoảng cách đường dẫn → kicker → tiêu đề đều (±2 px) ở các cỡ đo.
- [ ] Mô tả 1 dòng và 5 dòng không vỡ bố cục; không cuộn ngang; EN và VI.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Chữ in mới đến từ đâu (E-012):** (dự kiến: không có)
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
