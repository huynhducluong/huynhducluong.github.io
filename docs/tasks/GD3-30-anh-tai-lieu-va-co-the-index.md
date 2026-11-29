# GD3-30 — Tài liệu chờ ảnh và chặn xuất khi ảnh hỏng; thẻ Project index cùng cỡ (nhóm N31)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt sau lượt sửa 1B) · **Nhánh:** `gd3/30-anh-tai-lieu-va-co-the-index` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Vừa (~6 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra / hành vi PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

- [ADR-048](../../decisions/ADR-REGISTER.md) (Sổ #44, W-46): ảnh dự án, thu nhỏ index, minh chứng **không được kiểm**; preview báo "Ready" và có thể xuất PDF với ô trống.
- [ADR-049](../../decisions/ADR-REGISTER.md) (Sổ #45, W-47): thẻ index trang 2 to hơn trang 1.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Ảnh"), §8.4 (index), [AGENTS §5.8](../../AGENTS.md).
- Code: `src/shared/documentPrintPreview.ts` (trạng thái "checking / success / error", `bindDocumentPrintButton`), `src/portfolio/main.ts` (~dòng 70 – 105: chỉ kiểm ảnh hồ sơ; `findPortfolioLayoutIssues`), `src/cv/dynamicMain.ts` (~dòng 40 – 80), trang Cover Letter, preview Admin (iframe) và `renderIndex` trong `renderPortfolioV2.ts` (`is-dense` theo `items.length`), `portfolio-screen.css` (`.portfolio-index-visual`).

## 3. Phạm vi

**Làm:**

1. **Một hàm dùng chung** chờ mọi `img` trong vùng tài liệu (kể cả `loading="lazy"`: ép tải), trả về danh sách ảnh hỏng kèm số trang và mục; ảnh đã có placeholder chủ ý không tính là hỏng.
2. CV, Portfolio, Cover Letter (trang công khai và preview trong Admin): trạng thái "Loading images…" khi đang tải; ảnh hỏng → trạng thái lỗi "PDF export needs attention" nêu trang / mục; **nút in bị chặn** khi còn tải hoặc có ảnh hỏng (có cách tải lại).
3. **Index:** khi có từ hai trang, mọi trang dùng cùng `is-dense` / cỡ thẻ như trang đầy nhất; trang cuối trống phía dưới; một trang giữ nguyên như cũ (snapshot).
4. **Công cụ đo mới `tools/document-images-check.mjs`:** giả lập một ảnh lỗi (chặn request) và một ảnh chậm; kiểm trạng thái, thông báo, nút in bị chặn ở CV, Portfolio, Cover Letter; và thẻ index trang 1 / 2 cùng chiều cao (19 dự án giả). **Ghi mốc FAIL trước khi sửa.**
5. Test thuần + snapshot; checklist `ui-guidelines` §9 và `docs/92` §2 (UI-19: mở ảnh đã chụp).

**Không làm:** đổi cách upload / lưu ảnh; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/document-images-check.mjs` All PASS (ảnh lỗi → báo đúng trang, không in được; ảnh chậm → chờ rồi mới "Ready").
- [ ] Thẻ index hai trang cùng cỡ; một trang không đổi.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3). Có hai câu hỏi bên dưới.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/30-anh-tai-lieu-va-co-the-index`, code `b9fa9c0` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - **Dùng chung:** `src/shared/documentImages.ts` (mới), `src/shared/documentPrintPreview.ts`, `src/styles/document-print-preview.css`, `src/styles/admin-documents.css` (một quy tắc disabled).
  - `src/cv/dynamicMain.ts`, `src/portfolio/main.ts`, `src/cover-letter/main.ts`, `src/portfolio/renderPortfolioV2.ts`, `src/admin/profileDocumentWorkspace.ts`.
  - Test: `src/shared/documentImages.test.ts` (mới), `src/portfolio/indexPages.test.ts` và snapshot (một dòng: `index.visual` trang 2 thêm `is-dense`).
  - `tools/document-images-check.mjs` (mới). Không đổi token, theme, `vite.config.ts`; không migration, không dependency.
- `verify:admin`: đạt từ `D:\…`, 49 file / **399 test**; Admin JS 92,8 / 115,0 kB, CSS **27,0 / 28,0 kB** (gzip).
- Công cụ đo (mốc → sau): `document-images-check` **18 FAIL → All PASS (34)**. Mốc đo bằng bản đầu của công cụ (24 phép); sau đó thêm phép tải lại, thông báo ảnh chậm, không in, 390 px. `portfolio-index-check` (đã có): All PASS.
  - Mốc: ảnh hỏng vẫn "Ready", nút in mở; Portfolio thật ghi "Ready" khi 17 ảnh còn đang tải; thẻ index trang 1 cao 173,5 px, trang 2 215,4 px.
  - Sau: thẻ 173,5 px ở cả hai trang (19 dự án giả, EN và VI). PDF: CV 2 / 2 trang, Portfolio EN và VI 26 / 26, Cover Letter 1 / 1.
- Cách làm:
  - Print preview: "Loading images…" (nút in chặn) → ảnh hỏng thì "PDF export needs attention", "Page N: … failed to load." và nút **Reload images** (tải lại đúng ảnh hỏng, không tải lại trang).
  - Trang `cv/`, `portfolio/` (không có thanh in): thông báo nổi ở đáy, chỉ hiện khi ảnh còn tải quá 0,6 giây hoặc hỏng; không in ra PDF.
  - Preview Admin: chip "Loading images…" / "N issues", More › Print / PDF bị tắt, Pre-publish check liệt kê trang và có nút Reload images. **Không chặn Publish** (như lỗi layout hiện có).
  - Ảnh không có `src` coi là placeholder chủ ý.
- **Checklist giao diện từng mục:**
  - `ui-guidelines` §9:
    1. `verify:admin`: đạt.
    2. EN / VI: index và PDF đo cả hai; thông báo trạng thái là tiếng Anh như thanh in hiện có. Desktop và 390 px đã đo; **~900 px không đo**. Bàn phím: Reload images ở trang công khai bấm bằng Enter, có `:focus-visible`.
    3. 390 px: thông báo nằm trong 16 – 374 px, nút cao 44 px. Website: không đổi.
    4. Print preview đúng số trang (trên). Trạng thái overflow: không đổi.
    5. Theme: không đổi màu tài liệu; không kiểm hai preset.
    6. Preview nhúng trong Admin: vẫn đồng bộ, đã xem ảnh; zoom Fit không đổi.
    7, 8. Portfolio: chỉ đổi cỡ thẻ `index.visual`; `portfolio-index-check` EN và VI, 1 – 40 dự án và trường hợp xấu nhất: không lỗi layout, không chạm header / footer.
    9. Overlay ảnh: không đổi. 10. Kiểu chữ tài liệu: không đổi.
  - Admin §14:
    1. Đạt. 2. CV và Portfolio cùng hành vi; Cover Letter trong Admin không có ảnh nên không đổi. 3. Mật độ compact: **không kiểm**. 4. Chỉ đo 1440; hộp thoại thêm đo nút ẩn ở 1180 và 390; ảnh chụp ba màn hình mục tiêu để review. 5. Nút mới có chữ, là `<button>`; bàn phím trong Admin không bấm thử. 6. Không có dropdown mới. 7. Hộp Pre-publish: nút "Reload images" đứng sau "Close", cùng kiểu `button--secondary`. 8, 11, 12, 14 – 16: không áp dụng. 9. Không thêm chỗ hiện dữ liệu có cắt; thông điệp dài tự xuống dòng. 10. Nút Print / PDF bị tắt **trông tắt** (ban đầu giống hệt nút bật, đã sửa). 13. Nút `hidden` thật sự vô hình (đo `display: none`).
  - `docs/92` §2: 1 – 2 như trên (UI-19: đã mở xem ảnh print hỏng, CV đang tải, công khai hỏng 1440 và 390, Pre-publish, menu More, index trang 2). 3. Trạng thái: đang tải, hỏng, tải lại, đủ. 4. Dữ liệu dài: index trường hợp xấu nhất bằng `portfolio-index-check`; thông báo nhiều ảnh hỏng ở trang công khai cuộn trong 40 vh (chưa thử hàng chục ảnh). 5. Số đo ở trên. 6. File dùng chung: liệt kê trên. 7. Lỗi mới: nút disabled trong menu More không có kiểu disabled (đã sửa trong đề bài này).
- Chỗ làm khác đề bài và lý do:
  - Cover Letter **không có ảnh** nào, nên phép "ảnh hỏng thì chặn" đo bằng cách chèn một ảnh thử vào module ngay trong trình duyệt (không sửa source).
  - Thêm quy tắc `.admin-document-more button:disabled` (đề bài không nêu `admin-documents.css`).
  - `tools/document-images-check.mjs` dùng bản nháp thật (chỉ đọc); số ảnh và số khuyến nghị đổi giữa các lần đo vì dữ liệu nháp đổi. Đã so cùng thời điểm có / không thay đổi Admin: danh sách khuyến nghị giống hệt.
  - Không chặn được Ctrl+P của trình duyệt (chỉ chặn nút); PDF in bằng Ctrl+P vẫn có thể thiếu ảnh.
- Cần Claude ghi vào docs khi review: dòng lệnh `node tools/document-images-check.mjs` ở AGENTS §10.
- Câu hỏi:
  1. **Thông báo trên trang công khai `cv/`, `portfolio/`.** Ví dụ: nhà tuyển dụng mở `portfolio/` bằng mạng chậm sẽ thấy "Loading images… 55 images are still loading." nổi ở đáy; ảnh hỏng thì thấy "PDF export needs attention" kèm "Reload images" (ảnh `portfolio-public-broken.png`).
     - A: giữ cả hai (đúng chữ đề bài §3.2, đang làm vậy).
     - B: trang công khai chỉ báo khi ảnh **hỏng**, không báo đang tải.
     - C: trang công khai không báo gì, chỉ print preview và Admin báo.
     - **Khuyến nghị B:** ảnh đang tải là chuyện thường, người xem không cần biết; ảnh hỏng thì đáng báo vì họ có thể tự in PDF. Cái giá: ai bấm Ctrl+P lúc đang tải sẽ không được nhắc. C bỏ cả lời nhắc ảnh hỏng, A làm trang trông như lỗi ở mỗi lần mạng chậm. B sửa vài dòng trong `showDocumentImageNotice`.
  2. **Pre-publish check.** Ảnh hỏng đang nằm dưới "Required fixes", dưới câu "Required fixes block publishing", nhưng **không chặn Publish** (lỗi layout đã như vậy từ trước).
     - A: giữ nguyên. B: ảnh hỏng chặn cả Publish. C: đổi câu giải thích.
     - **Khuyến nghị A cho đề bài này:** ADR-048 chỉ chốt chặn xuất PDF; ảnh hỏng do mạng tạm thời không nên chặn Publish. Câu chữ lệch nên ghi vào sổ vướng mắc, sửa riêng (C). B có rủi ro không publish được vì mạng.
     - Mẫu trả lời: "1B, 2A".

### 5.1 Sửa theo "Người vận hành chốt" (1B)

- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Commit code: `03de87e`. File: `src/shared/documentPrintPreview.ts`, `src/styles/document-print-preview.css`, `src/shared/documentImages.test.ts`, `tools/document-images-check.mjs`.
  - `cv/`, `portfolio/`: ảnh đang tải **không hiện gì**; ảnh hỏng hiện "Some images didn't load." + "Reload images" (VI: "Một số ảnh chưa tải được." + "Tải lại ảnh"), không trang / mục, không chữ PDF. Câu chữ ở một bảng `publicImageCopy`.
  - Đang tải lại: thông báo giữ nguyên, nút disabled + `aria-busy`; vẫn hỏng thì nút bật lại và nhận lại focus. Trang công khai không có nút in.
  - Print preview, Admin preview, Pre-publish check: **không đổi** (2A giữ nguyên).
- `verify:admin`: đạt từ `D:\…`, **402 test**; Admin JS 92,8 kB, CSS 27,0 / 28,0 kB (gzip).
- `tools/document-images-check.mjs`: **All PASS (38)**: công khai ảnh chậm → không thông báo; ảnh hỏng → câu EN và VI; tải lại vẫn hỏng thì giữ thông báo; tải lại bằng Enter; 390 px; không in ra. Mọi phép print / Admin / Cover Letter / index vẫn PASS.
- Checklist: đã mở xem ảnh VI 1440 và EN 390: một dòng chữ, nút ≥ 44 px, không tràn. Bàn phím: Enter. Các mục khác như mục 5.
- Lưu ý: `cv/` và `portfolio/` công khai **luôn dựng tiếng Anh** (không đọc `?lang=vi`, có từ trước), nên khách xem trang công khai hiện chỉ thấy câu EN. Câu VI hiện khi tài liệu được dựng tiếng Việt (đo bằng cách đặt ngôn ngữ trang trong trình duyệt). Nên ghi vào sổ vướng mắc nếu muốn trang công khai có tiếng Việt.
- Chỗ làm khác đề bài: không. Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `b4e42f8` (dev server cổng 5199).
- **Token:** dự báo ~9 % (6 – 12 %); người vận hành báo **20 % → 29 % = ~9 %** (đúng dự báo).
- **Checklist (UI-16; ui-guidelines §9, docs/92 §2, UI-19):** `verify:admin` **399** test, Admin CSS 27,0 / 28,0 kB; `document-images-check` **All PASS, 34 dòng** (CV, Portfolio, Cover Letter: ảnh hỏng báo đúng trang, chặn nút in; ảnh chậm chờ rồi mới sẵn sàng); `portfolio-index-check` và `portfolio-edit-markers-check` All PASS. **Dữ liệu thật:** preview Admin Portfolio "26 pages · Ready", CV "2 pages · Ready" (không kẹt ở trạng thái đang tải). **Ảnh đã mở xem:** trang công khai `portfolio/` với một ảnh bị chặn: thông báo nổi ở đáy "PDF export needs attention · Page 2: profile photo failed to load." và nút "Reload images".
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** Ctrl+P của trình duyệt không chặn được (đã ghi); câu chữ "PDF export needs attention" trên trang công khai là từ kỹ thuật, người xem có thể hiểu là lỗi web (xem câu 1).
- **Cần người vận hành chốt:** (a) **duyệt gộp**; (b) trang công khai báo gì: **A** giữ (cả "Loading images…"), **B** chỉ báo khi ảnh hỏng, câu chữ thân thiện (khuyến nghị), **C** không báo; (c) câu "Required fixes block publishing" khi ảnh hỏng không chặn Publish: **A** giữ, ghi sổ sửa sau (khuyến nghị), **B** chặn cả Publish.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.

### Người vận hành chốt (2026-11-29): "gộp GD3-30, 1B, 2A"

- **Phải sửa (1B):** trên **trang công khai** (`cv/`, `portfolio/` và trang công khai khác dùng cùng thông báo):
  1. **Không** hiện thông báo "Loading images…" khi ảnh đang tải (nút in nếu có vẫn chặn / disabled tới khi tải xong, `aria-busy`).
  2. Chỉ hiện thông báo khi có ảnh **hỏng**, câu thân thiện qua `copy`: EN "Some images didn't load." / VI "Một số ảnh chưa tải được.", nút "Reload images" / "Tải lại ảnh". Không dùng "PDF export needs attention" và không liệt kê trang / mục ở trang công khai.
  3. **Admin preview, Pre-publish check và trang xem trước khi in giữ nguyên** (có "Loading images…", trang và mục).
  4. Cập nhật `tools/document-images-check.mjs` (công khai: ảnh chậm → không thông báo; ảnh hỏng → câu mới EN / VI) và test.
- **2A:** không đổi câu chữ Pre-publish check (W-61, làm sau).
- Sau lượt sửa Claude review lại và **gộp luôn** (đã được duyệt).
- **Dự báo token:** ~2 % (1 – 4 %).

### Review 2 (2026-11-29, `fc146b1`)

- **Token lượt sửa:** dự báo ~2 %; người vận hành báo **33 % → 36 % = ~3 %**.
- `verify:admin` **402** test; `document-images-check` **All PASS, 38 dòng** (trang công khai: ảnh chậm không báo; ảnh hỏng câu thân thiện EN / VI, nút 44 px, bấm được bằng bàn phím, không in ra; Admin và trang xem trước in giữ nguyên); `portfolio-index-check` All PASS.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** `cv/` và `portfolio/` công khai luôn tiếng Anh, không đọc `?lang=vi` (có sẵn từ trước, trái AGENTS §5.4): ghi W-62.
- Kết luận: **ĐẠT**; đã được duyệt gộp.
