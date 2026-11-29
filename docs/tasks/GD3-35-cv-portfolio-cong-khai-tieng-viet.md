# GD3-35 — CV và Portfolio công khai có tiếng Việt (nhóm N37)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/35-cv-portfolio-cong-khai-tieng-viet` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-054](../../decisions/ADR-REGISTER.md) (W-62): `cv/` và `portfolio/` công khai luôn tiếng Anh, không đọc `?lang=vi`.

## 2. Căn cứ

- [AGENTS §5.4](../../AGENTS.md); `docs/ui-guidelines.md` §4; renderer CV / Portfolio đã nhận `language` (preview Admin dùng được VI).
- Code: `src/cv/dynamicMain.ts` (và `main.ts`), `src/portfolio/main.ts`, thanh công cụ công khai (`.cv-toolbar`, tương tự portfolio), `readWebsiteLanguage` / `withWebsiteLanguage` (`src/site/shell.ts`) để dùng chung, thông báo ảnh hỏng (GD3-30, đã có EN / VI).

## 3. Phạm vi

**Làm:**

1. `?lang=vi` → render tiếng Việt, `document.documentElement.lang = "vi"`, tiêu đề trang theo ngôn ngữ; thiếu bản VI thì dùng EN.
2. Công tắc EN / VI trên thanh công cụ công khai (link giữ tham số khác; `aria` đúng; bàn phím; không in ra).
3. Link từ trang chủ `?lang=vi` sang `cv/` và `portfolio/` giữ ngôn ngữ (kiểm `withWebsiteLanguage`).
4. **Công cụ đo:** thêm phép vào `tools/preview-language-check.mjs` hoặc công cụ mới: `cv/?lang=vi`, `portfolio/?lang=vi` không còn nhãn tiếng Anh cố định, `lang` đúng, số trang PDF đúng (CV 2), không tràn. **Ghi mốc FAIL trước khi sửa.**
5. Test + checklist `ui-guidelines` §9 và `docs/92` §2.

**Không làm:** dịch nội dung dữ liệu; đổi trang chủ; Cover Letter; migration.

## 4. Tiêu chí nghiệm thu

- [ ] `cv/?lang=vi` và `portfolio/?lang=vi` hiển thị tiếng Việt, không tràn, CV vẫn 2 trang.
- [ ] Công tắc EN / VI hoạt động; `npm run verify:admin` đạt.

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3). Một tiêu chí còn hở do dữ liệu đang publish, xem dưới.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/35-cv-portfolio-cong-khai-tieng-viet`, code `bb6e4d9` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - Mới: `src/shared/documentLanguage.ts` (đọc `?lang=vi` qua `readWebsiteLanguage`, công tắc, thông báo lỗi tải), test cùng tên, `tools/public-document-language-check.mjs`.
  - `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, `src/cv/renderDynamicCv.ts` (alt ảnh và `aria-label` trang), `src/main.ts` (hai link hero), `src/site/shell.ts` (hai link header).
  - **Dùng chung:** `src/styles/document-print-preview.css` (công tắc; không in).
  - Không đổi token, theme, `vite.config.ts`; không migration, không dependency.
- `verify:admin`: đạt từ `D:\…`, 52 file / **432 test**; Admin JS 92,8 / 115,0 kB, CSS 27,1 / 28,0 kB (gzip).
- Công cụ đo (mốc → sau): **14 FAIL → 2 FAIL** (29 phép).
  - Đạt: `lang` đúng EN / VI; trang VI không còn nhãn tiếng Anh cố định; tiêu đề VI "… | CV tiếng Việt"; Portfolio 26 / 26 trang, 0 tràn (EN, VI); CV 2 trang, PDF 2 trang; công tắc 44 × 44, giữ tham số khác, Enter chuyển được, không in, trong màn hình ở 390; link từ `/`, `/projects/`, `/tools/` giữ `?lang=vi`.
  - **2 FAIL còn lại (`cv en pages`, `cv vi pages`) có từ mốc:** **bản CV đang publish** tràn trang 1 (EN 4 mm, VI 1 mm; cột chính đáy 293 / 289 mm). Khách vào `cv/` đang thấy **viền đỏ** quanh trang 1. **Bản nháp đang active thì vừa cả EN lẫn VI** (đo bằng cùng renderer: tràn 0 mm). Cách sửa là người vận hành **Publish lại CV**, không phải sửa code.
  - `preview-language-check` (Admin), `document-images-check`, `home-viewport-check`: All PASS.
- Checklist `ui-guidelines` §9: 1 đạt. 2: EN và `?lang=vi` ở 1440 và 390; **~900 không đo**; bàn phím: công tắc Tab / Enter. 3: link giữ tham số ngôn ngữ (đạt); ảnh có alt (VI đã dịch). 4: số trang PDF đúng; CV publish có trạng thái overflow (trên). 5, 9, 10: không đổi màu, overlay, kiểu chữ. 6: preview Admin không đổi (công cụ ngôn ngữ All PASS; công tắc không gắn vào preview nhúng). 7, 8: Portfolio EN và VI, 0 lỗi layout.
- `docs/92` §2: UI-19 đã mở xem ảnh: CV VI 1440, CV VI 390 có công tắc, Portfolio VI 1440. Dữ liệu: bản publish thật. Số đo: trên. File dùng chung: `document-print-preview.css`. Lỗi mới: xem ghi nhận.
- Chỗ làm khác đề bài và lý do:
  - **Không có "thanh công cụ công khai" sẵn:** `dynamicMain.ts` gỡ `.cv-toolbar`, Portfolio chưa từng có. Đã thêm một công tắc nổi góc trên phải (chỉ công tắc, không nút in, không panel màu).
  - Trên màn hẹp, công tắc đè lên góc trên phải của vùng đang xem (trang A4 rộng hơn màn hình).
  - Tiêu đề bản in tiếng Việt đổi từ "Vietnamese CV" thành "CV tiếng Việt" (cũng là tên file PDF gợi ý).
  - Link header ở `/projects/`, `/tools/`, trang chi tiết cũng giữ ngôn ngữ (đề bài nêu trang chủ).
- Ghi nhận ngoài phạm vi (nên vào sổ vướng mắc): `renderDynamicCv.ts` chèn nhiều chuỗi nội dung (`localized(...)`) vào HTML **không qua `escapeHtml`**, trái AGENTS §5.3; có từ trước, chỉ admin nhập được nội dung này.
- Cần Claude ghi vào docs khi review: `ui-guidelines` §4 (câu "CV và Portfolio là tài liệu tiếng Anh" không còn đúng); AGENTS §10 thêm dòng công cụ mới.
- Câu hỏi: không. **Việc của người vận hành:** Publish lại CV để hết viền đỏ trên trang công khai.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `cd21f01` (dev server cổng 5199; đo thêm web thật).
- **Token:** dự báo ~5 % (3 – 8 %); người vận hành báo **71 % → 75 % = ~4 %**.
- **Checklist (UI-16; ui-guidelines §9, docs/92 §2):** `verify:admin` **432** test, Admin CSS 27,1 / 28,0 kB; `public-document-language-check` **All PASS, 29 dòng** (coder còn 2 FAIL do bản CV publish tràn; **bản đang publish hiện không tràn**: đo `/cv/` trên web thật 2 trang, 0 trang `--overflow`, nên người vận hành đã publish lại); `document-images-check` All PASS. **Đo:** `cv/?lang=vi` `lang=vi`, 2 trang, không tràn; `portfolio/?lang=vi` 26 trang, không tràn; công tắc EN / VI 44 × 44. **Ảnh đã mở:** CV VI 1440 (đủ tiếng Việt, công tắc góc trên phải), CV VI 390.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) `escapeHtml` thiếu ở nhiều chỗ của trình dựng CV (có sẵn, trái AGENTS §5.3): ghi W-66. (2) Ở điện thoại trang A4 không co theo màn hình, phải kéo ngang (có sẵn): ghi W-67.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
