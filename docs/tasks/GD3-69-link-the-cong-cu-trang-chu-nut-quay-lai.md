# GD3-69 — Link vào công cụ chi tiết ở thẻ trang chủ; nút quay lại ở CV và Portfolio PDF

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/69-link-cong-cu-nut-quay-lai` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~6 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi giao diện trang công khai → **cần người vận hành duyệt**. Không migration.

## 1. Mục tiêu

W-128, W-129 (sổ #93 – #95), [ADR-085](../../decisions/ADR-REGISTER.md).

1. **Thẻ công cụ ở trang chủ (khối Automation, GD3-62):** hiện không có link vào công cụ chi tiết (tiêu đề không bấm được, đáy thẻ trống), trong khi thẻ dự án có "View project →". Làm: **tiêu đề là link** tới `/tool/?id=…` (giữ `?lang=`), và thêm **thanh hành động ở đáy thẻ** `VIEW TOOL →` giống thẻ ở trang Automation (GD3-64, `renderToolCard`): chữ `copy[lang].viewTool` đã có, in hoa bằng CSS, ngăn bằng đường kẻ 2 px, vùng bấm ≥ 44 px.
2. **Nút quay lại ở `/cv/` và `/portfolio/` công khai:** hiện luôn là "← Home". Khi người xem **đến từ một trang khác của site** (ví dụ từ Projects hoặc Tools) thì nút phải đưa về **đúng trang trước đó**: dùng `history.back()` (giữ vị trí cuộn và ngôn ngữ); nhãn **"← Back" / "← Quay lại"**. Vào thẳng (không có trang trước thuộc site, mở trong tab mới, link ngoài) thì vẫn **"← Home"** về trang chủ.

## 2. Căn cứ

`docs/ui-guidelines.md` §2.1 (ADR-078, ADR-085), §3, §4 (EN / VI), §5; [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 4, 6. Mã: `src/main.ts` (khối Automation, `renderToolCard` của trang chủ hoặc markup trong `main.ts`), `src/site/homeBlueprintLabels.ts` (nhãn dùng chung), `src/site/renderers.ts` (`renderToolCard`, mẫu thanh hành động), `src/styles/home.css` (`.tool-card`, GD3-62) và `src/styles/content.css` (`.listing-card--tool`), nút "Home" của CV / Portfolio (`src/shared/documentPrintPreview.ts` hoặc `src/cv/`, `src/portfolio/` — tìm nơi dựng thanh đầu trang tối của trang tài liệu công khai). **Admin `?mode=print` và preview nhúng trong Admin không đổi** (không có nút quay lại kiểu này).

## 3. Phạm vi và bước

1. **Thẻ công cụ trang chủ:** dùng lại hàm dựng thẻ chung nếu có thể (AGENTS §5.2: không sao chép lần thứ ba); tiêu đề `<a>` có `:focus-visible`, thanh `VIEW TOOL →` ở đáy thẻ; thẻ vẫn khung 2 px, dải "TOOL nn" giữ nguyên, thẻ cùng hàng cao bằng nhau (thanh bám đáy). Điện thoại: thanh cao ≥ 44 px.
2. **Quyết định "đến từ trang khác của site":** hàm nhỏ có test, ví dụ `cameFromSitePage()`: đúng khi `document.referrer` cùng `origin` và cùng thư mục gốc dự án (`import.meta.env.BASE_URL`) **và** không phải chính trang hiện tại, hoặc `history.length > 1` cùng referrer hợp lệ. Không dùng `sessionStorage` nếu không cần. Trường hợp referrer bị chặn (rỗng) → "← Home".
3. **Nút ở CV và Portfolio:** khi đúng thì nhãn "← Back" / "← Quay lại" (chữ cố định mới qua `copy`, có bản VI) và `click` gọi `history.back()` (giữ `href` về trang chủ để vẫn dùng được khi tắt JS); khi sai thì như cũ. `aria-label` đúng nghĩa. **Không** hiện trong chế độ in và không ảnh hưởng PDF.
4. **Test:** hàm quyết định (cùng origin, khác origin, rỗng, chính trang), nhãn EN / VI, thẻ công cụ trang chủ có link và thanh `VIEW TOOL →`, escape đúng một lần.
5. **Đo:** ảnh thẻ Automation ở trang chủ 390 và 1440 px (EN và `?lang=vi`); chuỗi thao tác bằng trình duyệt: (a) mở `/projects/` → CV → "← Back" về `/projects/` đúng vị trí cuộn; (b) mở thẳng `/cv/` → nút "← Home"; (c) từ trang chủ → Portfolio PDF → "← Back" về trang chủ; (d) `?lang=vi` giữ ngôn ngữ. Preview Website trong Admin khớp (khối Automation có link).
6. `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** đổi menu, thẻ ở trang Automation, trang chi tiết công cụ, nút Download PDF, chế độ in, Admin.

## 4. Tiêu chí nghiệm thu

- [ ] Thẻ công cụ ở trang chủ bấm được (tiêu đề và thanh `VIEW TOOL →`), khớp thẻ ở trang Automation; cùng hàng cao bằng nhau.
- [ ] Từ trang khác của site vào CV / Portfolio PDF: nút "← Back" về đúng trang trước (giữ cuộn, ngôn ngữ); vào thẳng thì "← Home".
- [ ] Nhãn mới có bản VI; không ảnh hưởng in và PDF.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Chữ in mới đến từ đâu (E-012):** (dự kiến: "Back" / "Quay lại" là nhãn cố định qua `copy`; `VIEW TOOL` dùng lại `viewTool`)
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
