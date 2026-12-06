# GD3-44 — Sửa Portfolio: chữ không bị cắt, không tràn, không chữ giữ chỗ; số điện thoại một dạng (nhóm N46)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, người vận hành duyệt) · **Nhánh:** `gd3/44-sua-portfolio-chu` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Lớn (nhiều layout, Admin và PDF) · **Người đang code:** Codex (hoặc Claude — cửa sổ code nếu Codex dừng)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-062](../../decisions/ADR-REGISTER.md); kết quả [review Portfolio 2026-12-03](../reviews/2026-12-03-portfolio.md). Năm việc, **làm theo thứ tự bước ở §3b**:

1. **W-89:** số điện thoại một dạng "0348 299 911".
2. **W-85 và W-88:** bản xuất không in chữ giữ chỗ.
3. **W-87:** chỉ số dài không nhô khỏi cột xanh.
4. **W-86:** tóm tắt không bị cắt giữa câu; Admin có bộ đếm.

## 2. Căn cứ

- [AGENTS §5](../../AGENTS.md) mục 3, 4, 6, 8; `docs/ui-guidelines.md` §6 (hai đoạn mới "Số điện thoại", "Chữ trong Portfolio") và §8.1 – §8.4; `docs/92-ui-rules.md` UI-21; `docs/coding-conventions.md`.
- **Công cụ đo có sẵn và là thước nghiệm thu:** `node tools/portfolio-text-fit-check.mjs [--list]` (không cần đăng nhập; đo bản **đã publish** qua trình dựng thật; EN và VI). **Mốc trước khi sửa: EN clamp 11, frame 3, placeholder 9; VI clamp 4, frame 0, placeholder 7.** Công cụ dùng `cacheStorage` (`tools/lib/storage-cache.mjs`): mọi công cụ mới cũng phải bọc, không tải lại ảnh mỗi lần (AGENTS §10, W-78).
- **Việc của người vận hành, không phải của đề bài này:** dòng "Test tool" (Portfolio, Homepage), nội dung "Step n" thật, ảnh thật, số "≈143,1 m²". Sau khi bạn làm xong phần mã, các dòng "Test tool" còn lại là nội dung, **chấp nhận** trong phép `placeholder` (ghi rõ ở mục 5).
- Mã liên quan (gợi ý nơi tìm, người code tự xác nhận): `src/portfolio/renderPortfolioV2.ts` (`keyFactMarkup`, `isWideFact`, `profilePhoto`, bước workflow của công cụ ~dòng 305, chỉ số Year), `src/styles/portfolio-screen.css` (`-webkit-line-clamp` ở tóm tắt Technical / Editorial, `.portfolio-project-story dd`, `.portfolio-project-facts`, `.portfolio-workflow-steps`), `src/portfolio/layouts.ts` và `indexFit.ts` (mẫu "ước tính rồi đo" có sẵn), `src/cv/renderDynamicCv.ts` và `src/cv/renderCv.ts`, `src/cover-letter/renderCoverLetter.ts` (`formatPhone` đang ở đây), `src/main.ts`, `src/admin/profileDocumentWorkspace.ts` (ô Summary / Story), `src/shared/format.ts`.

## 3. Phạm vi

### Bước 1 — Số điện thoại (W-89)

Một hàm dùng chung (ví dụ `formatPhone` đưa vào `src/shared/`, bỏ bản riêng trong Cover Letter): số Việt Nam 10 chữ số bắt đầu bằng 0 → "0348 299 911"; chuỗi khác (có +84, đã có dấu cách, nước ngoài) **giữ nguyên**. Dùng ở CV (`renderDynamicCv`; `renderCv` nếu còn nạp), Portfolio (trang hồ sơ, trang kết, mọi layout), Cover Letter, trang chủ. `href="tel:…"` giữ chuỗi chữ số liền (không dấu cách). Test mọi dạng đầu vào; snapshot cập nhật có chủ ý (khác biệt chỉ là số điện thoại).

### Bước 2 — Chữ giữ chỗ (W-85, W-88)

Bản xuất (**trang công khai và PDF**, tức mọi lần dựng không phải preview nhúng của Admin) **không in**:

- bước workflow của công cụ có chữ rỗng hoặc là chuỗi mặc định ("Step 1/2/3", ô kết quả "None"): bước đó **ẩn**, lưới còn lại co hoặc giãn cho gọn (không ô trống);
- khung ảnh giữ chỗ "PROJECT VISUALS COMING SOON" (và tương đương ở các layout khác): không in; trang co lại / giãn phần còn lại cho cân (đo bằng `findPortfolioLayoutIssues` và `portfolio-text-fit-check`);
- chữ "HDL" trong ô ảnh hồ sơ giữ chỗ của Portfolio (làm như CV: ẩn khi in, `cv-print.css` là mẫu).

**Admin preview** (`embedded=1`) vẫn hiện nhắc "chưa có ảnh / chưa điền" để người vận hành biết. Nhãn "Step n" (nếu còn dùng) dịch qua `copy` EN / VI.

### Bước 3 — Chỉ số tràn khung (W-87)

Trang 9 "Site infrastructure" nhô 40 px; trang 22 – 23 "Construction drawing design" nhô 29 px (đo bằng công cụ). Chỉ số dài phải **xuống dòng** hoặc chiếm cả hàng và **không nhô khỏi cột xanh** ở mọi layout có chỉ số (Technical, Balanced, Editorial), EN và VI. `white-space: nowrap` của `.portfolio-fact__value` là nguyên nhân gần nhất; giữ chỉ số số liệu ngắn (ví dụ "143,051 m²") trên một dòng.

### Bước 4 — Tóm tắt không bị cắt giữa câu (W-86, phương án A)

Hiện layout Technical (và các chỗ tương tự) cắt bằng `-webkit-line-clamp` (6 dòng) và in "…" giữa câu: 11 / 19 dự án (EN), 4 / 19 (VI). Cột xanh còn trống phía dưới.

1. **Nới theo chỗ còn trống, đo thật:** sau khi bố cục và phông đã xong, đo chỗ còn lại của khối và đặt số dòng (hoặc chiều cao tối đa) cho đoạn tóm tắt / Challenge · Approach · Outcome theo chỗ đó; không để lấn vào chỉ số, ảnh, thẻ công nghệ hay dải footer. Cùng một kết quả ở **preview Admin, trang công khai và PDF** (chạy sau `document.fonts.ready`, trước khi in; chạy lại khi đổi EN / VI). Tham khảo cách "ước tính rồi đo" đã có ở `indexFit.ts` và các lượt đo sau tải ảnh (ADR-048).
2. **Vẫn dài thì rút gọn ở cuối câu:** bỏ các câu cuối cho vừa, **không "…" giữa câu**; nếu một câu đầu tiên đã quá dài thì mới cắt ở cuối từ kèm "…". Chữ nguồn trong Admin không bị sửa.
3. **Bộ đếm trong Admin** (ô Summary / Story của dự án trong Portfolio): hiện "đã dùng / sức chứa" theo layout dự án đang chọn (hằng số sức chứa đo từ bước 1, ghi một chỗ, có test); vượt thì cảnh báo màu cảnh báo (token `--admin-*`) "Sẽ được rút gọn trong layout <tên>" (EN); không chặn lưu. Dùng lại renderer Admin chung (`ui.ts`), không tạo kiểu mới nếu đã có ghi chú đếm ký tự ở chỗ khác; tiêu chí Admin §14.
4. Tool: `portfolio-text-fit-check` phép `clamp` phải còn **0** (không còn đoạn bị `line-clamp` cắt); thêm phép nếu bạn rút gọn bằng JS để kiểm kết quả kết thúc bằng dấu câu.

### Bước 5 — Kiểm và báo cáo

Test thuần cho từng hàm (điện thoại, ẩn bước trống, rút gọn cuối câu, sức chứa); `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2 từng mục; ảnh các trang đã đổi (mở xem); các công cụ Portfolio có sẵn (`public-document-fit-check`, `public-document-language-check`, `home-viewport-check --section=phone`) vẫn PASS. Công cụ cần đăng nhập Admin (`portfolio-detail-check`, `portfolio-credentials-check`, `portfolio-video-link-check`, `portfolio-edit-markers-check`, `shots`) **không bắt buộc** nếu bạn không có phiên đăng nhập: ghi rõ ở mục 5 chưa chạy, Claude chạy khi review.

**Không làm:** đổi nội dung của người vận hành; layout mới; nén ảnh (GD3-42 đã làm); migration; dependency mới.

## 3b. Các bước (commit `wip` mỗi bước, chạy test liên quan)

1. Số điện thoại. 2. Chữ giữ chỗ. 3. Chỉ số tràn. 4. Tóm tắt không bị cắt + bộ đếm (bước lớn nhất, có thể chia 4a đo-rồi-nới / 4b rút gọn / 4c bộ đếm). 5. `verify:admin` một lần, báo cáo.

## 4. Tiêu chí nghiệm thu

- [ ] `portfolio-text-fit-check`: `clamp` 0 và `frame` 0 ở EN và VI; `placeholder` chỉ còn dòng "Test tool" (nội dung của người vận hành).
- [ ] Mọi tài liệu và trang chủ in "0348 299 911"; `tel:` không dấu cách.
- [ ] Bản xuất không in "Step n", "None", khung "coming soon", "HDL"; Admin preview vẫn nhắc.
- [ ] Không trang nào có `findPortfolioLayoutIssues`; PDF vẫn 26 trang với dữ liệu hiện tại (nếu bỏ "Test tool" thì 25).
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle (Admin JS ≤ 115 kB, CSS ≤ 28 kB).

## 5. Báo cáo của người code

### Lượt giao code ban đầu

- Đã xong bước: 1 số điện thoại dùng chung; 2 ẩn chữ/khung giữ chỗ ở bản xuất nhưng giữ lời nhắc trong preview Admin; 3 cho chỉ số dài xuống dòng và giữ số liệu ngắn trên một dòng; 4 bỏ `line-clamp`, đo box thật sau font/ảnh, rút gọn cuối câu và thêm bộ đếm Admin theo layout; 5 test, đo và mở ảnh kiểm tra. Mỗi bước có một commit `wip`.
- Người code · đã dùng trước / sau: Codex · giao diện phiên này không cung cấp bộ đếm token trước/sau, không ghi số ước đoán.
- Nhánh, commit cuối phần code/kiểm: `gd3/44-sua-portfolio-chu` · `0122e42` (`wip(GD3-44 bước 5): hoàn tất kiểm tra và đo giao diện`). Không push, không gộp.
- File đã đổi (ghi rõ file dùng chung):
  - Dùng chung: `src/shared/format.ts`, `src/admin/ui.ts`, `src/styles/portfolio-screen.css`.
  - Admin: `src/admin/portfolioProjectSelection.ts`, `src/admin/profileDocumentWorkspace.ts` và test tương ứng (`portfolioProjectSelection.test.ts`, `ui.test.ts`).
  - Output: `src/main.ts`; `src/cover-letter/renderCoverLetter.ts`; `src/cv/renderCv.ts`, `renderDynamicCv.ts` và snapshot; `src/portfolio/main.ts`, `renderPortfolioV2.ts`, `textContent.ts`, `textFit.ts` cùng test/snapshot Portfolio liên quan (`detailN11`, `editMarkers`, `factsN9`, `indexPages`, `layouts`).
  - Không đổi `tokens.css`, theme, `vite.config.ts`; không thêm dependency hay migration.
- `verify:admin`: PASS, chạy đúng một lần từ ổ `D:`; TypeScript đạt, 67 file / 531 test đạt, build đạt; Admin initial JS 94,1 / 115 kB gzip, CSS 27,4 / 28 kB gzip.
- Công cụ đo (mốc → sau):
  - `portfolio-text-fit-check --list`: EN `clamp 11 → 0`, `frame 3 → 0`, `placeholder 9 → 1`; VI `clamp 4 → 0`, `frame 0 → 0`, `placeholder 7 → 1`. Một dòng còn lại ở mỗi ngôn ngữ là `Test tool` trang 25, nội dung người vận hành được §2 cho phép. Phép ép dữ liệu dài: đã rút gọn, vừa box và kết thúc bằng dấu câu.
  - `public-document-fit-check`: PASS toàn bộ CV/Portfolio ở 320, 360, 390, 430, 844, 932 và 1440 px; tỉ lệ CV 0,707, Portfolio 1,414; khổ in CV 794 px và Portfolio 1123 px; toolbar, vùng bấm 44 px, link ngôn ngữ và chế độ in đều đạt.
  - `public-document-language-check`: PASS EN/VI; CV 2 trang, Portfolio 26 trang trên màn hình và khi in, 0 overflow/`findPortfolioLayoutIssues`, không trang trắng cuối.
  - `home-viewport-check --section=phone`: PASS toàn bộ ma trận số điện thoại. Các output hiển thị `0348 299 911`; test xác nhận `tel:` bỏ khoảng trắng và chuỗi không phải số Việt Nam 10 chữ số được giữ nguyên.
  - Đã mở xem ảnh Portfolio trang 9, 22, 23 bằng EN/VI. Dòng vai trò trang 22 EN đo lại trong DOM: mép trái cách trang 42 px, không bị cắt; header/footer và các khung ảnh không chạm nhau.
  - Không chạy các tool cần đăng nhập Admin (`portfolio-detail-check`, `portfolio-credentials-check`, `portfolio-video-link-check`, `portfolio-edit-markers-check`, `shots`) theo ngoại lệ §3 bước 5; Claude chạy khi review.
- **Checklist giao diện từng mục:**
  - `docs/ui-guidelines.md` §9: (1) PASS `verify:admin`; (2) PASS EN/VI và các cỡ 320–1440 px bằng các tool công khai, thao tác bàn phím của toolbar PASS; (3) PASS không scroll ngang ở 360 px, link giữ ngôn ngữ, alt ảnh không đổi; (4) PASS 2 trang CV / 26 trang Portfolio, 0 overflow/issues và không trang trắng cuối; (5) không đổi màu/theme, đã xem preset đang publish, chưa đổi sang preset thứ hai vì lượt code không dùng phiên Admin; (6) renderer preview nhúng dùng cùng mã và test xác nhận vẫn giữ lời nhắc, zoom Fit live chưa chạy do không chạy tool đăng nhập; (7) PASS Technical/Editorial và toàn bộ trang đã publish ở EN/VI với dữ liệu dài, `clamp/frame/issues = 0`; (8) PASS khi mở trang 9/22/23, kicker/tiêu đề thẳng hàng, header/footer trên nền trắng; (9) không đổi overlay/ảnh, test snapshot giữ markup nhuộm ảnh, chưa chạy toggle overlay live; (10) không thêm kiểu chữ ngoài token, CV EN/VI 2 trang và Portfolio 0 lỗi; Cover Letter không đổi layout, test renderer đạt.
  - `docs/admin-ui-guidelines.md` §14: (1) PASS; (2) định dạng điện thoại đồng nhất năm output, bộ đếm chỉ thuộc Portfolio có chủ ý; (3)–(4) chưa chạy mật độ header và ba cỡ Admin live vì không dùng phiên đăng nhập; (5) không thêm điều khiển; (6) không thêm dropdown; (7) không đổi dialog; (8) preview và output gọi cùng `renderPortfolioV2`/`fitPortfolioText`, test embedded/public đạt, chưa so live sau Save; (9) test dữ liệu Summary/Story dài và cảnh báo đạt, `shots --stress` chưa chạy; (10) không thêm trường/card; (11) không đổi điều hướng/focus; (12) chỉ thêm ghi chú đếm trong disclosure hiện có, test markup đạt, `shots` live chưa chạy; (13) không đổi upload/pending; (14) không đổi selection heading; (15) bộ đếm đọc đúng layout Technical/Editorial đang chọn và có test, không thêm select; (16) ghi chú nằm trong disclosure hiện có, không thêm box/cấp lồng.
  - `docs/92-ui-rules.md` §2: (1) đã ghi riêng §9 và Admin §14 ở trên; (2) đã đọc §1 và áp UI-21: `clamp/frame/placeholder` đều được đo; (3) output công khai đã đo trong container thật, preview Admin live/toggle chưa chạy và đã nêu; (4) đã ép Summary/Story dài quá sức chứa ở cả EN/VI, không sửa nội dung người dùng; (5) số đo: `frame = 0`, `findPortfolioLayoutIssues = 0`, tỉ lệ 0,707/1,414, mép trái dòng vai trò trang 22 là 42 px; (6) file dùng chung là `src/shared/format.ts`, `src/admin/ui.ts`, `src/styles/portfolio-screen.css`, không đổi token/theme/Vite; (7) không phát hiện lỗi giao diện mới cần thêm UI-xx hay quy tắc mới.
- Chỗ làm khác đề bài và lý do: không có. Các phép live cần đăng nhập và preset theme thứ hai được ghi rõ là chưa chạy, đúng ngoại lệ của đề bài; phần còn lại dùng test và tool công khai.
- Câu hỏi: không.

### Lượt sửa theo review 1

- Đã xử lý hai mục “Phải sửa” trên nhánh `gd3/44-sua-portfolio-chu`. `src/portfolio/textFit.ts` đo đáy các khối trong cột so với đáy vùng nội dung A4, chừa dải footer và đệm của layout. Editorial vẫn kiểm tràn bên trong cột khi khung ảnh co. Khi đo lại trước lúc in, hàm dùng lại nguyên văn để chọn đoạn vừa chỗ.
- Bộ đếm Admin dùng ngưỡng Summary / mỗi mục Story là **350 / 150** cho Technical và **600 / 600** cho Editorial. `--section=capacity` xác nhận Technical chưa phải rút ở 350 và 150. Ở mốc kế tiếp, Summary 400 ký tự phải rút 2/19 đoạn, Story 200 ký tự phải rút 8/57 đoạn. Editorial vừa tới mốc cao nhất đã đo là 600. `textFit.ts` là nguồn ngưỡng chung, có test đối chiếu cả bốn giá trị và test cảnh báo Admin tại 351 ký tự.
- `--section=stress` PASS với 1.100 ký tự mỗi đoạn. Technical từ 19/19 trang tràn ở review xuống 0 lỗi, 19/19 Summary và 57/57 đoạn Story rút gọn đúng cuối câu. Editorial cũng 0 lỗi, cả 19 Summary và 57 đoạn Story rút đúng cuối câu.
- Đã mở ảnh Technical với Summary EN ở 1.500 px và Story VI ở 390 px, đối chiếu cột chữ với cột ảnh và vùng footer. Mọi trang Technical trong hai lượt đo có 0 lỗi bố cục. Khoảng cách nhỏ nhất tới footer lần lượt là 24,1 px và 7,6 px ở kích thước hiển thị tương ứng. Văn bản rút gọn khớp giữa màn hình và chế độ in Chromium.
- `public-document-language-check` PASS. Portfolio đang publish có 28 trang EN/VI ở cả màn hình và bản in, 0 tràn. Đối chứng với module trước sửa (`977ae22`) trên cùng dữ liệu cũng có 28 trang. `portfolio-text-fit-check --list` vẫn có `clamp = 0`, `frame = 0` cho EN/VI. Mỗi ngôn ngữ chỉ còn `Test tool` ở trang 25, ngoại lệ nội dung trong đề bài.
- Checklist lượt sửa: UI guideline §9 mục 4 và 7–8 đã kiểm lại bằng Chromium, số đo và ảnh ở trên. Admin §14 mục 2, 9 và 15 đã kiểm lại hiển thị ngưỡng và cảnh báo bằng test renderer. `docs/92` §2 mục 3–6 có container thật, dữ liệu dài, số đo và file dùng chung `src/portfolio/textFit.ts`. Hai file test là `src/portfolio/textFit.test.ts` và `src/admin/portfolioProjectSelection.test.ts`. Lượt này chưa chạy preview Admin có đăng nhập, `shots --stress` hay kiểm preset theme thứ hai. Các mục khác giữ kết quả ở lượt giao code.
- `verify:admin` PASS một lần từ `D:\…` với 67 file / 531 test, build đạt. Bundle Admin JS 94,1 / 115,0 kB và CSS 27,4 / 28,0 kB gzip. Không có migration, thay đổi dependency hay bước thủ công. Không có câu hỏi.

### Lượt sửa theo review 2

- **Phải sửa — N9.** Đưa chỉ số thường về CSS của `main`: số và đơn vị cùng đường chân chữ, một dòng, giữ bề rộng theo nội dung. Chỉ `.is-wide` được co và xuống dòng. Test `factsN9.test.ts` đối chiếu riêng khai báo CSS của hai quy tắc.
- **Nên sửa — bộ đếm Admin.** Dùng chung renderer cho lần dựng đầu và khi Appearance đổi. Bộ đếm cập nhật cùng nhãn layout khi đổi layout mặc định, layout riêng hoặc Summary/Story. Khi chọn Evidence, vùng đếm được ẩn. Test `portfolioProjectSelection.test.ts` kiểm tra hiện, đổi ngưỡng, đổi nhóm đếm và ẩn lại trên cùng hàng.
- **Đo `[N9] facts`.** Lệnh `node tools/portfolio-detail-check.mjs --section=n9` đã thử nhưng dừng trước phép đo bản nháp vì phiên Admin lưu sẵn không làm mới được (`/auth/v1/token` trả 400). Chạy cùng phép đo Chromium trên dữ liệu đã publish, ép layout trong bộ nhớ: Technical, Editorial và Balanced đều PASS EN/VI, mỗi lượt 57 chỉ số, 0 xuống dòng hoặc tràn trong mẫu. `findPortfolioLayoutIssues` trả 0. Bản nháp Admin cần kiểm lại ở review 3 với phiên hợp lệ.
- **Checklist giao diện.** Website/tài liệu §9 mục 4, 7–8 và `docs/92` §2 mục 3–6: đã đo trên trình dựng thật, mở ảnh Technical EN và Editorial VI, kiểm chữ nằm trong khung và không chạm header/footer. `portfolio-text-fit-check --section=stress` vẫn PASS bốn tổ hợp Technical/Editorial × Summary/Story với 1.100 ký tự và 0 lỗi bố cục. Admin §14 mục 4, 9, 12, 15–16: dùng renderer và bộ xử lý thật với dữ liệu nạp trong bộ nhớ, thử Evidence → Technical Summary → Technical Story → Editorial theo layout riêng → Evidence ở 1.440 và 390 px. Đã mở ảnh hai cỡ. Vùng đếm rộng lần lượt 509 và 248 px, không tràn ngang trong ca thử có cảnh báo. Cả 3 trách nhiệm đang chọn được giữ nguyên và không có lượt ghi lên Supabase. Phiên kiểm thử này chưa xác nhận dữ liệu nháp Admin thật.
- **File đổi.** CSS dùng chung cho Portfolio: `src/styles/portfolio-screen.css`. Admin: `src/admin/portfolioProjectSelection.ts`, `src/admin/profileDocumentWorkspace.ts`. Test: `src/portfolio/factsN9.test.ts`, `src/admin/portfolioProjectSelection.test.ts`. Không có migration, dependency mới hay bước thủ công.
- `verify:admin` PASS một lần từ `D:\…` với 67 file / 532 test. Typecheck, build và ngân sách bundle đạt, JS 94,1 / 115,0 kB và CSS 27,4 / 28,0 kB gzip. Đã sửa trên nhánh `gd3/44-sua-portfolio-chu`. Không có câu hỏi.

## 6. Review của Claude

- Ngày, commit đã review: 2026-12-06, `f252af9` (thư mục review riêng, dev server cổng 5198, đăng nhập Admin).
- **Token:** dự báo ~15 % (10 – 22 %); Codex dùng **42 %** (trước 100 %, sau 58 % còn).
- **Dữ liệu thật đã đổi:** từ sau 3/12 người vận hành đã đổi layout: 19 trang dự án đang dùng **Evidence**, bìa Split image, công cụ Input-geometry; Evidence không in tóm tắt. Vì vậy phép đo trên bản publish **không thử được** phần sửa Technical / Editorial; tôi ép dữ liệu thật vào từng layout trong bộ nhớ và thêm hai phần đo vào `portfolio-text-fit-check` (`--section=capacity`, `--section=stress`).
- **Đạt:** `verify:admin` 531 test, Admin JS 94,1 / 115 kB, CSS 27,4 / 28,0 kB; `portfolio-text-fit-check` (bản publish): clamp 0, frame 0, placeholder chỉ còn "Test tool"; ép Technical, Editorial, Balanced, Classic với dữ liệu thật: 26 trang, 0 trang tràn, 0 vấn đề bố cục, **cả 19 tóm tắt (dài tới 271 ký tự) hiện đủ** (trước đây 11 / 19 bị cắt); **số điện thoại "0348 299 911"** ở trang chủ, CV (EN, VI), Portfolio, `tel:` không dấu cách; PDF EN không còn "HDL", "Step n", "None", "coming soon" (PDF 14,3 MB); chỉ số tràn khung đã hết (frame 0 ở mọi layout).
- **Phải sửa (2):**
  1. **`fitPortfolioText` không chạy được ở layout Technical.** Khối cần co (`<aside data-portfolio-fit-container>`) cao tự nhiên theo nội dung, nên `scrollHeight <= clientHeight` luôn đúng và không đoạn nào bị rút gọn; đoạn dài làm **cả trang tràn**. Đo (`--section=stress`, 1100 ký tự): Technical **19 / 19 trang tràn, 0 rút gọn** (trước khi sửa, `line-clamp` ít nhất còn giữ trang trong khung); Editorial đúng (19 đoạn rút gọn ở cuối câu, 0 vấn đề). Cần so với chỗ **còn lại của trang** (đáy vùng nội dung / dải footer), không so khối với chính nó.
  2. **Hằng số sức chứa của bộ đếm Admin sai.** `PORTFOLIO_PROJECT_TEXT_CAPACITY`: Technical tóm tắt 520 và mỗi mục Challenge · Approach · Outcome 210, Editorial 440 và 160. Đo thật (`--section=capacity`, 0 vấn đề bố cục): Technical tóm tắt **~350** (400 ký tự đã có 2 / 19 trang lỗi, 450: 11 / 19), Technical mỗi mục **~150** (200: 6 / 57 lỗi), Editorial cả hai **≥ 600**. Bộ đếm không cảnh báo chỗ đáng cảnh báo (Technical) và cảnh báo thừa (Editorial). Dùng số đo thật, đặt ở một chỗ, có test đối chiếu.
- **Nên sửa:** không.
- **Ghi nhận:** (1) bộ đếm Admin chưa thấy được với dữ liệu hiện tại vì layout đang là Evidence; cần xem lại khi review lần 2 bằng cách đổi layout trong Admin (không lưu). (2) Ảnh của hai công cụ đang là ảnh "Project visuals coming soon" do người vận hành tải lên (không phải khung giữ chỗ của mã), nên vẫn in ra: nội dung, người vận hành thay ảnh thật. (3) "Test tool" còn ở Portfolio (nội dung). (4) Chưa kiểm `portfolio-edit-markers-check`, `portfolio-detail-check`, `shots --stress` trên nhánh này (chạy lại ở review 2). (5) Token Codex 42 % so với dự báo 15 %: ước tính cho Codex nên nhân khoảng 2,5 – 3.
- Kết luận: **PHẢI SỬA** (hai mục, cùng một tệp `textFit.ts` và hằng số của nó).

### Review 2 (2026-12-06, `1b102da`)

- **Token:** Codex dùng thêm **4 %** (còn 58 % → 54 %); tổng GD3-44 ~46 %.
- **Đã sửa đúng hai mục review 1:** `portfolio-text-fit-check --section=stress`: Technical và Editorial, summary và story, 1.100 ký tự: **0 vấn đề bố cục, đoạn được rút gọn ở cuối câu, không "…"** (Technical 19 / 19 và 57 / 57 đoạn). `--section=capacity`: Technical tóm tắt bắt đầu phải rút gọn ở ~400 ký tự (2 / 19), mỗi mục story ở ~200 (8 / 57), Editorial không phải rút gọn tới 600: khớp hằng số mới 350 / 150 và 600 / 600. Bộ đếm Admin dựng đúng chuỗi ("Summary VI: 401 / 350 · Will be shortened in layout …"). `verify:admin` 531 test, JS 94,1 / 115 kB, CSS 27,4 / 28 kB; `portfolio-edit-markers`, `portfolio-credentials`, `portfolio-video-link`, `portfolio-selection`, `dialog-backdrop`, `preview-language`, `admin-checkbox-size`, `public-document-fit / language`, `home-viewport --section=phone`: All PASS; `portfolio-text-fit-check` bản publish: clamp 0, frame 0, placeholder chỉ còn "Test tool".
- **Phải sửa (1) — hồi quy:** `node tools/portfolio-detail-check.mjs --section=n9` **PASS trên `main`, FAIL 4 trên nhánh này** (`project.technical` và `project.editorial`, EN và VI): "chỉ số bị xuống dòng hoặc tràn: ≈17.95 km, 25.8 T VND, ≈39.8 km, ≈143,1 m² …". Nguyên nhân gần nhất: ở bước 3, `.portfolio-fact__value` được thêm `min-width: 0` và `flex-wrap: nowrap` cho **mọi** chỉ số, nên ô co lại còn 106 px trong khi chữ (ví dụ "25.8 T VND") dài hơn: chữ tràn ra ngoài ô (nhìn bằng mắt chưa chồng chữ nhưng sát chỉ số bên cạnh). Chỉ **chỉ số `.is-wide`** được đổi cách xuống dòng; chỉ số thường phải về như trên `main` (không `min-width: 0`). Chạy lại phép `[N9] facts` ở mục 5 (cần đăng nhập Admin: nếu không có phiên, ghi chưa chạy; Claude chạy khi review lần 3); thêm test CSS dương cho đúng quy tắc.
- **Nên sửa (1):** bộ đếm Admin chỉ xuất hiện khi bảng "Projects & tools" được dựng với layout Technical / Editorial. Khi người vận hành đổi layout Projects ở tab Appearance (chưa lưu), nhãn layout của hàng đổi nhưng **bộ đếm không hiện** cho tới khi bảng dựng lại (đo: đổi sang Technical, 19 hàng có nhãn "Technical", 0 bộ đếm). Cho bộ đếm cập nhật theo layout đang chọn (cùng chỗ đã cập nhật `data-layout-label`), có test.
- **Ghi nhận:** dữ liệu thật đang dùng layout Evidence nên bộ đếm không hiện ở hàng thật (đúng thiết kế). Dữ liệu thử của người vận hành (công cụ, ảnh) là chủ ý.
- Kết luận: **PHẢI SỬA** (một mục) + một mục nên sửa.

### Review 3 (2026-12-06, `a9e38ec`)

- **Token:** Codex dùng thêm **4 %** (54 % → 50 %); tổng GD3-44 **50 %** (dự báo 15 %).
- **Đã sửa đúng cả hai mục review 2.** `portfolio-detail-check --section=n9` với dữ liệu bản nháp thật: `[N9] facts` **PASS cả 6 tổ hợp** (Technical, Editorial, Balanced × EN, VI); `portfolio-text-fit-check --section=stress` All PASS (0 vấn đề, rút gọn ở cuối câu); bộ đếm Admin **cập nhật ngay khi đổi layout**: chuyển Projects sang Technical thì 19 hàng có bộ đếm "Summary EN: 235 / 350", sang Editorial thì "… / 600", không lỗi console. `verify:admin` 532 test, JS 94,1 / 115 kB, CSS 27,4 / 28,0 kB. `portfolio-edit-markers`, `portfolio-credentials`, `portfolio-video-link` (phần chỉ số), `portfolio-selection`, `dialog-backdrop`, `preview-language`, `admin-checkbox-size`, `public-document-fit / language`: PASS.
- **Phải sửa:** không. **Nên sửa:** không. **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- **Ghi nhận (có sẵn, không do GD3-44):** phép `no-issue` của `portfolio-detail-check` và `portfolio-video-link-check` **báo cùng lỗi trên `main`**: với bản nháp hiện tại (3 công cụ được chọn) preview Admin ở layout Workflow báo "Page 24 – 26 (automation.workflow): content runs into the page header, footer or edge"; trang công khai không bị (layout đang dùng Input-geometry). Ghi lại để xử lý cùng đề bài Automation (GD3-49).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
