# GD3-69 — Link vào công cụ chi tiết ở thẻ trang chủ; nút quay lại ở CV và Portfolio PDF

> **Trạng thái:** ĐẠT (gộp 2026-12-12, người vận hành duyệt) · **Nhánh:** `gd3/69-link-cong-cu-nut-quay-lai` từ `main` · **Ngày giao:** 2026-12-12 · **Cỡ:** Vừa (~6 file, không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước: 1–6. Mỗi bước có commit `wip`: bước 1 `dbad584`, bước 2 `09e5908`, bước 3 `e61006f`, bước 4 `3e22562`, bước 5 `9f301d2`, bước 6 ở commit báo cáo kế tiếp.
- Người code · đã dùng trước / sau: Codex · phiên làm việc không hiện bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/69-link-cong-cu-nut-quay-lai` · code, test và phép đo ở `9f301d2`, báo cáo bước 6 ở commit kế tiếp.
- File đã đổi: `src/main.ts`, `src/styles/home.css`; file dùng chung Website `src/site/renderers.ts`, `src/site/stickyHeader.ts`, `src/site/documentNavigation.ts`; file dùng chung CV / Portfolio `src/shared/documentLanguage.ts`, `src/shared/documentPrintPreview.ts`; test `src/site/renderers.test.ts`, `src/site/homeHero.test.ts`, `src/site/documentNavigation.test.ts`, `src/shared/documentLanguage.test.ts`, `src/shared/documentPrintPreview.test.ts`.
- Kết quả: Homepage dùng `renderHomeToolCard`; tiêu đề và thanh đáy cùng trỏ trang chi tiết công cụ, giữ `?lang=vi`, URL và chữ động escape đúng một lần. CV / Portfolio công khai dùng Back / Quay lại với `history.back()` khi referrer nội bộ hợp lệ, ngược lại giữ Home / Trang chủ. Link Home theo ngôn ngữ luôn còn làm fallback; toolbar in và preview Admin không nhận handler này.
- Giữ vị trí cuộn: lượt đo đầu bằng `history.back()` mặc định quay đúng `/projects/` nhưng 500 px → 0 px do trang dữ liệu dựng bất đồng bộ. Bản sửa lưu `{x,y}` trong `history.state` của trang nguồn khi bấm CV / Portfolio và khôi phục một lần sau render; không dùng `sessionStorage`. Lượt cuối 500 px → 500 px (delta 0).
- Test theo bước: bước 1 có 11 test renderer đạt; bước 2 có 15 test referrer / ngôn ngữ đạt; bước 3 có 20 test toolbar đạt; bước 4 có 31 test hồi quy đạt; bước 5 có 47 test scroll / header / Back đạt.
- `verify:admin`: chạy đúng một lần, đạt typecheck, 85 file / 724 test, build và ngân sách bundle. Admin initial JS 95,4 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Công cụ đo (mốc → sau): Playwright bọc `cacheStorage`, chỉ đọc. Homepage trước không có action → sau có 4 action ở 390 / 1440 px, EN / VI; action cao 60 px (≥44), title/action cùng href, VI giữ `lang=vi`, scroll ngang 0, chênh chiều cao card cùng hàng 0 px. Projects → CV → Back: 500 → 0 trước bản sửa scroll, 500 → 500 sau sửa. Mở thẳng CV: Home, không handler; Home → Portfolio: Back về `/`; VI: Quay lại, `/portfolio/?lang=vi` → `/?lang=vi`. Iframe Admin có title/action cùng `/tool/?id=bridge-deck-generator` và `View tool →`.
- Ảnh đã mở xem: Automation EN / VI ở 390 và 1440 px; thanh action nằm dưới đường kẻ, bám đáy, card desktop cùng hàng thẳng đáy, mobile một cột không tràn. Đo thêm 360 / 900 px EN / VI: scroll ngang và tràn card đều 0; Tab tới link tiêu đề và action đều có outline solid 3 px. Tên công cụ giả lập 120 ký tự: tràn card 0, chênh chiều cao card cùng hàng 0 px.
- **Chữ in mới đến từ đâu (E-012):** `Back` / `Quay lại` là nhãn cố định EN / VI trong `copy` của `documentLanguage.ts`; `VIEW TOOL` / `XEM CÔNG CỤ` dùng lại `copy[language].viewTool` của renderer chung, CSS chỉ đổi thành in hoa. Không có ô nhập hay giá trị tính mới.
- **Checklist `ui-guidelines` §9 từng mục:**
  1. Đạt — `verify:admin` như trên.
  2. Đạt — EN / VI ở 1440, 900, 390 và 360 px; hai link mới dùng được bằng Tab, focus 3 px.
  3. Đạt — 360 px không scroll ngang; không thêm ảnh; title/action giữ `?lang=vi`.
  4. Đạt trong phạm vi — không đổi nội dung / layout trang in; toolbar vẫn bị ẩn bởi `[data-print-toolbar]` khi in và test khóa việc không thêm handler vào toolbar print / Admin.
  5. Không áp dụng — không đổi theme hay cặp màu; dùng token Website hiện có.
  6. Đạt — preview Homepage trong Admin có đúng link tiêu đề và action như trang công khai; không đổi zoom Fit.
  7. Không áp dụng — không đổi layout Portfolio PDF.
  8. Không áp dụng — không đổi kicker, header / footer hay rail của Portfolio PDF.
  9. Không áp dụng — không đổi overlay hoặc ảnh Portfolio PDF.
  10. Đạt trong phạm vi — không đổi typography / renderer nội dung CV, Portfolio, Cover Letter; nút chỉ thuộc toolbar màn hình và không hiện trong bản in.
- **Checklist `docs/92` §2 từng mục:**
  1. Đạt — đã chạy đủ 10 mục `ui-guidelines` §9 ở trên.
  2. Đạt — áp UI-14 (tên 120 ký tự không tràn), UI-16 (so cạnh thẻ Automation listing: cùng thanh kẻ 2 px, action 60 px, card cùng hàng lệch 0 px), UI-19 (đã mở bốn ảnh thật); các UI-xx Admin / Portfolio in khác không thuộc thành phần đổi.
  3. Đạt — đo bốn thẻ dữ liệu thật trong trang công khai, iframe Admin, và các trạng thái Back / Home, EN / VI.
  4. Đạt — tên công cụ giả lập 120 ký tự không tràn; card cùng hàng vẫn cao bằng nhau.
  5. Đạt — số đo: action 60 px, scroll ngang / tràn card 0 px, chênh chiều cao 0 px, scroll quay lại delta 0 px.
  6. Đạt — đã liệt kê mọi file dùng chung ở dòng File đã đổi; không đổi token, theme, `vite.config.ts` hay CSS Admin.
  7. Đạt — lỗi mới do tự đo là mất vị trí cuộn; đã sửa bằng `history.state` và test / đo lại đạt. Không phát sinh quy tắc giao diện mới cần UI-xx.
- Chỗ làm khác đề bài và lý do: không làm khác thiết kế. Có thêm helper `documentNavigation.ts` vì phép đo thật chứng minh `history.back()` đơn thuần không khôi phục scroll sau khi trang nguồn dựng dữ liệu; helper chỉ áp dụng link CV / Portfolio và vẫn dùng `history.back()`.
- Câu hỏi: không có.

## 6. Review của Claude

(chưa review)
**Review 2026-12-12 (commit `2740603`): ĐẠT sạch.** Bản chạy thật, EN và VI, 390 px: thẻ công cụ trang chủ có link tiêu đề và thanh `VIEW TOOL →` / `XEM CÔNG CỤ →` (thanh cao 60 px, giữ `?lang=`); từ `/projects/` (cuộn 500 px) vào CV, nút "Back" / "Quay lại" về đúng `/projects/` và đúng vị trí cuộn; vào thẳng `/cv/` nút "Home" / "Trang chủ". Preview Website trong Admin (chỉ đọc, chặn mọi ghi) ở Desktop, Laptop, Tablet, Mobile: khối Automation có hai link, không cuộn ngang; CV và Portfolio nhúng không có nút quay lại. Codex báo `verify:admin` 85 file / 724 test đạt (Claude chưa chạy lại).