# GD3-45 — Cover Letter: bản in khớp preview, số từ đúng sức chứa, bắt tên công ty lạc, tên file rõ (nhóm N47)

> **Trạng thái:** GIAO CODE (làm **sau** khi GD3-44 được gộp; tạo nhánh từ `main` mới nhất) · **Nhánh:** `gd3/45-cover-letter-ban-in` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Vừa (~8 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code nếu Codex dừng)
> **Gộp (ADR-018):** đổi PDF Cover Letter (khối người gửi, tên file) → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-063](../../decisions/ADR-REGISTER.md); kết quả [review Cover Letter 2026-12-06](../reviews/2026-12-06-cover-letter.md): sửa W-91, W-92, W-93, W-94.

## 2. Căn cứ

- `docs/cover-letter.md` (đoạn "Bản in, kiểm tra và tên file"), `docs/admin-ui-guidelines.md` §14, [AGENTS §5, §6](../../AGENTS.md) (**riêng tư: test dùng tên giả như "Example Company", "Jane Doe"; không bao giờ tên thật, không ghi thư thật**).
- Mã: `src/cover-letter/main.ts` (trang in: đang dùng `record.senderSnapshot ?? coverLetterSenderDefaults`), `src/admin/coverLetterWorkspace.ts` (`updateCoverLetterSharedProfile`, `sharedSender` lấy từ `loadProfessionalProfile()`), `src/cover-letter/defaults.ts`, `src/cover-letter/validation.ts`, `src/cover-letter/renderCoverLetter.ts`, `src/shared/documentFileName.ts` (`bindPrintFileName`, mẫu của CV / Portfolio, GD3-43), `src/shared/format.ts` (`formatPhone` đã dùng chung từ GD3-44).
- **Số đo của Claude (review):** bản in Draft và preview Admin khác nhau ở địa chỉ người gửi; trang chứa **278** từ nội dung chính (thêm 40 từ là tràn) trong khi cảnh báo "dài" chỉ hiện trên 450 và lời khuyên ghi "250 – 400 từ"; thư vẫn báo Ready khi còn một tên công ty có "Ltd." khác công ty nhận.

## 3. Phạm vi

### Bước 1 — Bản in Draft khớp preview (W-91)

Một hàm dùng chung (ví dụ `resolveCoverLetterSender`) dựng người gửi từ hồ sơ chuyên môn (đúng như `updateCoverLetterSharedProfile`: tên, chức danh EN, email, điện thoại, địa chỉ EN, `portfolioUrl`). Admin preview **và** trang in `/cover-letter/?id=` dùng hàm đó cho thư chưa có `senderSnapshot` (Draft); thư Final vẫn dùng bản chụp. Nếu không tải được hồ sơ (lỗi mạng) thì mới dùng `coverLetterSenderDefaults` và hiện dòng báo nhỏ ở trang in (không in ra giấy). Test: với cùng một Draft và cùng hồ sơ, hai đường dựng ra **cùng** khối người gửi; Final không đổi; không còn nguồn thứ hai của chuỗi địa chỉ.

### Bước 2 — Số từ đúng sức chứa (W-92, phương án A)

1. Bỏ lời khuyên "250 – 400 từ" và ngưỡng 450 trong `validation.ts`. Hằng số **sức chứa** (khoảng 280 từ thân thư) ghi một chỗ, kèm chú thích cách đo.
2. Admin hiện **"còn khoảng n từ"** ở tiêu đề preview (cạnh "Fits one page"), tính từ chiều cao còn trống **đo thật** trong preview (chiều cao còn lại tới lề dưới 18 mm chia cho chiều cao dòng, nhân số từ trung bình mỗi dòng), cập nhật khi gõ; hết chỗ thì "page is full", tràn thì thông báo tràn như hiện nay (vẫn chặn Finalize).
3. Cảnh báo mới: thân thư dưới ~200 từ → "concise"; từ ~90 % sức chứa → "close to the page limit". Test các ngưỡng; công thức ước tính tách thành hàm thuần có test.

### Bước 3 — Bắt tên công ty lạc (W-93, phương án A)

Hai **cảnh báo** (`warnings`, **không** chặn Finalize, tiếng Anh như các cảnh báo hiện có):

- thân thư hoặc lời chào chứa tên có hậu tố công ty (`Ltd`, `Ltd.`, `Co.`, `Co., Ltd`, `JSC`, `Inc`, `LLC`, `Corporation`, `Limited`, `Joint Stock Company`) **khác** ô Company (so không phân biệt hoa thường, bỏ dấu câu và hậu tố; chứa nhau thì coi là cùng) → "The letter mentions "<tên>", which is not the company in this letter's Company field.";
- tên Company (bỏ hậu tố) không xuất hiện trong thân thư (so từng từ ≥ 4 ký tự) → "The company name is not mentioned in the letter."

Tránh báo nhầm tên phần mềm (Autodesk, Revit, Navisworks…): chỉ báo khi có **hậu tố công ty**. Test bằng dữ liệu giả ("Example Infrastructure Ltd.", "Sample Company Co., Ltd") và ca không báo.

### Bước 4 — Tên file PDF (W-94)

`bindPrintFileName` cho trang in Cover Letter: `Huynh-Duc-Luong-Cover-Letter-<Công-ty>` (tên người từ hồ sơ như CV; công ty không dấu, nối bằng "-", tối đa ~40 ký tự; không có tên công ty thì bỏ phần cuối). Tên tab trả lại sau khi in. Mở rộng `documentFileName` (thêm loại `cover-letter` kèm công ty) có test.

### Bước 5 — Kiểm và báo cáo

Test thuần cho từng hàm; `verify:admin`; checklist `ui-guidelines` §9 (PDF) và admin-ui §14 (Admin) từng mục; `docs/92` §2. **Công cụ cần đăng nhập Admin không bắt buộc** nếu bạn không có phiên: ghi chưa chạy, Claude chạy khi review (so khối người gửi Admin và trang in, sức chứa, tên file, cảnh báo). Mọi chuỗi ví dụ trong test, báo cáo và ảnh dùng tên giả.

**Không làm:** đổi nội dung thư; thu nhỏ chữ hay lề (phương án B bị bỏ); chặn Finalize vì tên công ty; migration; dependency mới.

## 3b. Các bước (commit `wip` mỗi bước)

1. Người gửi dùng chung. 2. Số từ. 3. Tên công ty lạc. 4. Tên file. 5. `verify:admin`, báo cáo.

## 4. Tiêu chí nghiệm thu

- [ ] Với cùng một Draft, khối người gửi ở preview Admin và trang in giống nhau; Final giữ bản chụp.
- [ ] Không còn "250 – 400 từ" / 450; Admin hiện "còn khoảng n từ"; sức chứa có test.
- [ ] Hai cảnh báo tên công ty có test (báo và không báo); Finalize không bị chặn bởi chúng.
- [ ] Tên file đúng mẫu; tên tab không đổi sau khi in.
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước 1–5, mỗi bước có một commit `wip`. Draft dùng người gửi từ hồ sơ hiện tại, Final giữ snapshot. Admin đo số từ còn vừa trang, phát hiện tên công ty lạc và tên công ty vắng trong thân thư. Trang in đặt tên PDF theo người gửi và công ty, rồi trả lại tiêu đề tab.
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đo token trước/sau.
- Nhánh và commit cuối trước báo cáo: `gd3/45-cover-letter-ban-in` · `6c1bc19`.
- File đổi: `src/admin/coverLetterWorkspace.ts`; `src/cover-letter/{defaults,main,validation,validation.test,renderCoverLetter.test}.ts`; `src/styles/cover-letter-{view,print}.css`. File dùng chung: `src/shared/documentFileName.ts` và test. Không đổi token, theme hay cấu hình Vite.
- `verify:admin` PASS, chạy một lần từ ổ `D:`. TypeScript, 68 file / 551 test và build đạt. Bundle Admin JS 93,8 / 115,0 kB, CSS 27,4 / 28,0 kB gzip. Không có dependency mới hay migration.
- **Công cụ đo (mốc → sau):** Chromium chạy mã trang in và Admin với dữ liệu giả nạp trong phiên trình duyệt. Draft và preview có HTML khối người gửi giống nhau. Final dùng snapshot, không gọi tải hồ sơ. Khi giả lập lỗi hồ sơ, dòng báo hiện trên màn hình và ẩn trong chế độ in. PDF Draft và Final đều đúng một trang A4, đã render và mở xem từng trang. Tên khi in có dạng `Jane-Doe-Cover-Letter-Example-Infrastructure-Ltd`, tiêu đề tab được khôi phục.
- **Sức chứa và Finalize:** mẫu 180 từ còn 104 px tới lề dưới, với dòng 19,33 px, Admin báo còn khoảng 50 từ. Mẫu 242 từ còn 8 px và báo `Page is full`. Mẫu 257 từ vượt 12 px và bị chặn Finalize. Cảnh báo tên công ty lạc vẫn cho mở xác nhận Finalize. Ngưỡng tĩnh 450 từ được thay bằng cảnh báo từ 252 từ (90% của mốc tham chiếu 280), dưới 200 từ báo `concise`. Số đo trực tiếp phản ánh độ dài từ và khối địa chỉ của từng thư.
- **Checklist `ui-guidelines` §9:** (1) PASS `verify:admin`. (2)–(3) không áp dụng, phạm vi là Cover Letter riêng tư. (4) PDF hai mẫu đều một trang, không có trang trắng, ca ép dài báo tràn. (5) đã mở PDF với Personal Blue và Professional Navy. (6) preview Admin dùng cùng renderer, Fit giữ nguyên số đo khi thử bằng fixture. (7)–(9) không áp dụng cho layout Portfolio. (10) Cover Letter một trang, giữ kiểu chữ theo token hiện có.
- **Checklist `admin-ui-guidelines` §14:** (1) PASS. (2) dùng cùng toolbar với CV/Portfolio, phần ước tính chỉ dành cho Cover Letter. (3) chưa kiểm hai mật độ header bằng phiên Admin. (4) PASS tại 1.440, 1.180 và 390 px, toolbar đo rộng 784, 638 và 350 px, không tràn ngang. (5) không thêm điều khiển. (6) không thêm dropdown. (7) dùng dialog hiện có, đã mở xác nhận bằng fixture. (8) preview/print dùng cùng renderer, khối người gửi Draft khớp. (9) đã ép nội dung dài tới tràn, chưa chạy `shots --stress`. (10) không thêm trường/card. (11) không đổi điều hướng/focus. (12) không đổi hàng form, đã đo trạng thái preview vừa/đầy/tràn. (13) không đổi upload/pending. (14) không đổi danh sách lựa chọn. (15) không thêm lựa chọn lặp trên hàng. (16) không đổi disclosure hay nhãn bắt buộc.
- **Checklist `docs/92` §2:** (1) đã đối chiếu hai checklist trên. (2) đã áp UI-16, UI-19 và UI-20 khi đo và mở ảnh toolbar ở desktop/điện thoại. (3) đã chạy renderer và sự kiện form thật trong trình duyệt với fixture, gồm Fit và các trạng thái cuối trang. (4) ca dài dùng dữ liệu giả. (5) có số đo 794 × 1123 px cho trang HTML A4, khoảng trống và tràn ghi trên. (6) file dùng chung ghi trên. (7) không phát hiện lỗi UI mới trong phép đo.
- Chỗ làm khác đề bài và lý do: không có thay đổi thiết kế. Chưa kiểm phiên Admin đăng nhập với bản ghi thật hay hộp thoại lưu PDF của hệ điều hành. Chromium đã kiểm sự kiện in, tên đề xuất, tiêu đề tab và render PDF với dữ liệu giả, không ghi lên Supabase. Ảnh và PDF kiểm tra đã được dọn khỏi thư mục tạm.
- Câu hỏi: không.

## 6. Review của Claude

### Review 1 (2026-12-06, `d1c5d65`)

- **Token:** Codex dùng **7 %** (50 % → 43 % còn); dự báo 15 %.
- **Đã đo (bản nháp thật, chỉ đọc; không in nội dung thư, không lưu / Finalize / nhân đôi):**
  - `verify:admin` đạt: 551 test, JS 93,8 / 115,0 kB, CSS 27,4 / 28,0 kB.
  - **W-91:** khối người gửi của preview Admin và trang in Draft **giống hệt nhau** (124 ký tự = 124 ký tự); thư Final vẫn in khối người gửi từ bản chụp, không hiện dòng báo lỗi hồ sơ.
  - **W-92:** hết "250 – 400 từ" và ngưỡng 450. Admin hiện "Fits one page · About 25 words left" ở 1440, 1180 và 390 px (chữ không bị cắt, thanh công cụ không tràn ngang, ở 390 px xuống hai dòng gọn); đầu preview ghi "A4 · 238 words · Fits one page · About 25 words left · 2 warnings".
  - **W-93:** trên bản nháp thật hai cảnh báo hiện **đúng** (tên công ty khác trong thư; tên công ty chưa nhắc trong thân thư). Probe dữ liệu giả: tên phần mềm (Autodesk, Revit, Navisworks) không bị báo; nhắc công ty khác có hậu tố ở thân thư hoặc lời chào thì báo; Finalize không bị chặn.
  - **W-94:** tên file khi in đúng mẫu `Huynh-Duc-Luong-Cover-Letter-<công-ty>` (chỉ `A–Z a–z 0–9 -`), tiêu đề tab được trả lại sau khi in. Hộp lưu PDF của hệ điều hành người vận hành tự xem.
  - Không có lỗi console.
- **Checklist UI-16 / UI-19 / UI-20 (từng mục):** hàng tiêu đề preview đều nhau, thông tin phụ (số từ, "About 25 words left", số cảnh báo) cùng một dòng ở 1440 và 1180, xuống dòng gọn ở 390; không điều khiển mới nên không có hàng lệch; không chữ nhô khỏi khung (đo `scrollWidth`); ảnh Admin 1440 và 390 đã mở xem.
- **Phải sửa:** không.
- **Nên sửa (2):**
  1. Cảnh báo "close to the page limit" dùng ngưỡng **cố định 252 từ** (90 % của 280), nhưng sức chứa thật phụ thuộc số đoạn và khối địa chỉ: fixture của Codex đã *đầy trang ở 242 từ* (không cảnh báo), còn thư thật ở trên còn chỗ cho ~25 từ ở 238 từ. Gây hai thông tin mâu thuẫn cạnh nhau. Nên dựa vào số đo thật: báo "close to the page limit" khi số từ còn lại ≤ ~10 % sức chứa đo được (hoặc ≤ ~30 từ).
  2. Cảnh báo "company name is not mentioned" báo khi **thiếu bất kỳ** từ đặc trưng nào (`some`): thư chỉ viết "Example" cho "Example Infrastructure Ltd." vẫn bị báo. Nên báo khi **không có từ đặc trưng nào** xuất hiện (`every` thiếu), để không báo thừa khi gọi tắt tên công ty.
- **Ghi nhận:** thư nhắc công ty cũ của người viết có hậu tố ("Past Employer Inc") cũng bị coi là "tên lạc": đúng thiết kế A (chỉ cảnh báo, không chặn); chấp nhận nhiễu nhỏ.
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF Cover Letter: khối người gửi Draft, tên file).
- Kết luận: **ĐẠT, hai mục Nên sửa**. Nếu bạn muốn gộp ngay thì ghi nhận hai mục Nên sửa thành việc sau; nếu không thì Codex sửa trên cùng nhánh rồi review lại.
