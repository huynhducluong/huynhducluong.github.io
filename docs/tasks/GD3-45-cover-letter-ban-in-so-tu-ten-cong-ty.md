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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Công cụ đo (mốc → sau):
- **Checklist giao diện từng mục:**
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
