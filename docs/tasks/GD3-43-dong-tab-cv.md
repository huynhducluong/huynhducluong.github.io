# GD3-43 — Đóng tab CV: năm dự án đồng nhất, báo đúng khi không tải được, PDF cho máy đọc (nhóm N45)

> **Trạng thái:** ĐẠT (gộp 2026-12-02, người vận hành duyệt) · **Nhánh:** `gd3/43-dong-tab-cv` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Vừa (~9 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước: 4 / 4 (1: công cụ đo và mốc; 2: năm dự án; 3: trạng thái tải; 4: PDF CV).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không đọc được số token từ trong phiên, người vận hành điền.
- Nhánh, commit cuối: `gd3/43-dong-tab-cv` · `wip(GD3-43 bước 4)`, sau đó là commit báo cáo này. Chưa gộp, chưa push.
- File đã đổi:
  - **Mới:** `src/shared/projectYears.ts`, `src/shared/loadState.ts`, `src/shared/noPublishedRelease.ts`, `src/shared/documentFileName.ts`, `src/styles/load-state.css`, các test tương ứng (`projectYears`, `loadState`, `documentFileName`), `tools/cv-close-check.mjs`.
  - **Dùng chung / công khai:** `src/cv/renderDynamicCv.ts`, `src/cv/dynamicMain.ts`, `src/portfolio/renderPortfolioV2.ts`, `src/portfolio/main.ts`, `src/main.ts`, bốn trang con `src/pages/{projects,tools,project,tool}.ts`, `src/shared/documentLanguage.ts` (bỏ chuỗi lỗi công khai không còn dùng), `src/styles/cv-print.css`.
  - **Dịch vụ (dùng chung với Admin):** `src/services/{cv,document,website}Repository.ts`.
  - Test sửa theo ý mới: `factsN9.test.ts`, `projectFrames.test.ts` (bỏ ngày của dự án mẫu để chỉ kiểm key facts, snapshot giữ nguyên); snapshot `detailN11`, `editMarkers`, `renderDynamicCv` cập nhật có chủ ý, đã kiểm bằng máy: khác biệt **chỉ** là các ô Year (12 + 24) và thẻ bọc "HDL" (2).
- `verify:admin`: đạt từ `D:\…` (61 file, 482 test; **Admin JS 92,9 → 93,0** / 115 kB; Admin CSS 27,4 / 28,0 kB không đổi).
- Công cụ đo (mốc FAIL trước → sau): `cv-close-check` **4 PASS / 45 FAIL → 49 PASS / 0 FAIL**. Cùng lần chạy: `public-document-fit-check`, `public-document-language-check`, `home-viewport-check --section=phone` All PASS.
  - **Năm:** CV 8 / 8 dự án gọn có năm trước địa điểm (mốc 2 / 8), EN và VI, vẫn 2 trang; Portfolio 19 / 19 ô Year đúng chuỗi (mốc 5 / 19), 7 ô dạng khoảng, không xuống dòng, không tràn, `findPortfolioLayoutIssues` rỗng, ở ba layout có ô chỉ số (Technical, Balanced, Editorial; các layout khác không in chỉ số).
  - **Không tải được** (cv/, portfolio/, trang chủ; chặn mạng, HTTP 402, truy vấn rỗng): trạng thái "đang tải" hiện đầu tiên; chặn mạng báo "không tải được" ở **9,1 – 9,2 s** (CV, Portfolio) và 7,2 s (trang chủ) (mốc: CV, Portfolio trắng 12 s và hết thời gian, trang chủ báo sai "chưa publish" sau 7 s); 402 báo lỗi trong 0,7 s (mốc: báo sai "chưa publish"); có nút Thử lại, đường về trang chủ (trừ chính trang chủ), `role="alert"`, EN và VI; Thử lại tải được trang sau khi mạng trở lại; truy vấn rỗng mới báo "chưa publish".
  - **PDF CV:** `pdftotext` không còn "HDL" (EN 814 từ, VI 1108 từ); tên file khi in `Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV` (VI thêm `-VI`); tên tab được trả lại sau khi in.
- **Checklist giao diện từng mục** (`ui-guidelines` §9):
  1. `verify:admin`: đạt.
  2. EN / `?lang=vi`: trạng thái tải đo ở 390 px EN và VI; trang đã tải đo ở 1500 px. Chỉ dùng bàn phím: nút Thử lại là `<button>`, link là `<a>`, viền focus 3 px; chưa bấm thử bằng phím.
  3. Không cuộn ngang ở 360 px: trang tải xong đo qua `public-document-fit-check` (320 – 430 px, đạt); trạng thái lỗi đo ở 390 px, chưa đo ở 360. Link giữ `?lang=vi`: đạt (test).
  4. Tài liệu: CV 2 trang, không trang tràn; Portfolio không lỗi layout. Chưa xem Print preview thật của Chrome.
  5. Hai preset theme: không áp dụng (không đổi màu tài liệu).
  6. Preview nhúng Admin: **chưa đo** (phiên Admin hết hạn); các nhánh preview và `?mode=print` không đổi (test giữ thứ tự mã).
  7. Portfolio mọi layout đã đổi (các layout có ô chỉ số) EN và VI với dữ liệu thật: đạt.
  8. Kicker, tiêu đề, header / footer: không đổi.
  9. Overlay ảnh: không đổi.
  10. Chữ tài liệu chỉ dùng token; `documentTypography.test` đạt; CV hai trang, Portfolio không lỗi layout.
- Checklist `docs/92` §2: (1) §9 ở trên; (2) UI-19 (mở xem ảnh), UI-01 (các trạng thái đang tải / lỗi / rỗng, EN / VI); (3) trang công khai thật, CSS thật; (4) dữ liệu thật; ô Year "2026 – Present" dài nhất không xuống dòng; (5) số đo ở trên; (6) file dùng chung: kể trên; (7) lỗi mới: **Portfolio vẫn còn chữ "HDL"** trong ô ảnh hồ sơ giữ chỗ (ngoài phạm vi đề bài, chỉ CV).
  - Ảnh đã mở xem: trang 2 CV (Selected Projects), trang dự án Portfolio có "2026 – Present", trạng thái lỗi của CV ở 390 px. Chưa chụp riêng trạng thái "đang tải" và "chưa publish" (đã đo bằng chữ và vai trò).
- Chỗ làm khác đề bài và lý do:
  - **Ngưỡng chờ 9 s** (không phải 10 s): thư viện Supabase tự thử lại khi mất mạng (đến ~7 s mỗi truy vấn), CV cần hai truy vấn nên chạm 10 s sát mép; 9 s cho biên an toàn. Trang luôn có trạng thái "đang tải" suốt thời gian chờ.
  - **Đo năm bằng bản đã publish** (công khai), không bằng bản nháp: phiên đăng nhập Admin (`.auth/admin.json`) đã hết hạn nên không đọc được nháp. Mốc cũ trên nháp và trên bản publish giống hệt (2 / 8 và 5 / 19). Muốn đo nháp thì cần `npm run shots:login`.
  - **Làm luôn bốn trang con của Website** (Projects, Automation, chi tiết dự án, công cụ) dùng cùng trạng thái, vì chúng dùng chung bộ tải; công cụ chỉ đo trang chủ, bốn trang con chưa đo riêng.
  - Ô Year của Portfolio nay hiện ở **mọi dự án không có key facts** (trước: chỉ 3 dự án có Year nhập tay). Dự án đã có key facts thì không đổi vì key facts thay cho ô Year.
  - "HDL" vẫn hiện trên màn hình làm chỗ giữ khi ảnh chưa tải; chỉ ẩn khi in.
  - Tên file dựa vào `beforeprint` / `afterprint` (đo bằng cách bắn hai sự kiện này); chưa thử hộp thoại in thật của Chrome, Safari, Firefox.
- Ghi chú vận hành cho Claude: lớp `NoPublishedReleaseError` nằm riêng (`noPublishedRelease.ts`) để gói Admin không kéo theo CSS trạng thái tải; Admin JS +0,1 kB.
- Câu hỏi: không có.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-02, `561891a` (dev server cổng 5199, nhánh `gd3/43-dong-tab-cv`).
- **Token:** dự báo ~10 % (7 – 15 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` 482 test, Admin JS 93,0 / 115 kB, CSS 27,4 / 28,0 kB; `cv-close-check` **49 PASS, 0 FAIL**; `public-document-fit-check`, `public-document-language-check`, `home-viewport-check --section=phone` All PASS. Công cụ đã dùng ảnh lưu sẵn (0 MB qua mạng). **Đo thêm:** năm trên CV EN và VI đúng ("2026", "2025", "2022 – 2025", "2024"), một dòng; tên file in `Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV-VI` và tên tab được trả lại; chặn mạng rồi bật lại, bấm Thử lại thì Portfolio tải đủ 26 trang. **Ảnh đã mở:** trạng thái lỗi của CV ở 390 px, mục Dự án tiêu biểu bản VI. **Diff:** đọc `loadState`, `projectYears`, `documentFileName` và ba kho dữ liệu; lỗi của truy vấn đầu không còn bị nuốt thành "chưa publish".
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF CV và trang công khai).
- **Ghi nhận:** (1) chưa đo preview nhúng trong Admin vì phiên đăng nhập hết hạn; preview dùng cùng `renderDynamicCv`, nên khác biệt do snapshot đã kiểm. (2) Chữ "HDL" còn trong PDF Portfolio (ô ảnh hồ sơ giữ chỗ): việc nhỏ riêng. (3) Ô Year của Portfolio nay hiện cả ở dự án chưa có key facts (đúng ý ADR-060). (4) Bốn trang con của website dùng chung trạng thái lỗi, chưa có phép đo riêng. (5) Chưa thử hộp thoại in thật và điện thoại thật.
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
