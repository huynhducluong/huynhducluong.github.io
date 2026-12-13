# GD3-75 — Đăng nhập Admin: ô Email trống, không khóa cứng email của chủ web

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/75-dang-nhap-email-trong` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Nhỏ (~4 file + test, không migration, không đổi giao diện công khai) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đủ điều kiện Claude tự gộp nếu review sạch: không migration, không đổi giao diện công khai hay PDF (chỉ màn đăng nhập Admin). Vì liên quan đăng nhập, Claude thử bằng trình duyệt thật trước khi gộp.

## 1. Mục tiêu

W-134 (sổ #98), [ADR-090](../../decisions/ADR-REGISTER.md). Màn đăng nhập Admin hiện **điền sẵn và khóa cứng** (`readonly`) email của chủ web (`supabaseConfig.adminEmail`), nên bất kỳ ai mở `/admin/` đều thấy email đó và hai nút đăng nhập luôn dùng đúng email đó. Người vận hành chốt (2026-12-13): **làm như trang đăng nhập bình thường, ô Email để trống, tự nhập**; việc Chrome tự điền tài khoản đã lưu là của trình duyệt, vẫn phải hoạt động.

Làm:

1. **Ô Email trống, sửa được, bắt buộc** (`type="email"`, `name="email"`, `autocomplete="username"`, `required`, không `readonly`, không giá trị sẵn), dùng chung cho cả hai cách đăng nhập (Password, Magic Link). Đọc giá trị này (cắt khoảng trắng) khi gửi; email rỗng hoặc sai dạng → báo lỗi ngay tại ô, không gọi Supabase.
2. **Bỏ `adminEmail` khỏi cấu hình phía trình duyệt** (`src/config/supabase.ts`) và mọi chỗ dùng nó trong `src/`. `scripts/set-admin-password.mjs` (đang đọc email từ cấu hình chung) chuyển sang **hỏi email** khi chạy (ô nhập thường, không ẩn) hoặc nhận biến môi trường, không đọc từ `src/config/supabase.ts`; cập nhật chú thích đầu file.
3. **Không lộ việc email có hay không là tài khoản:** hiện thông báo lỗi Password giữ nguyên chung chung ("Email or password is incorrect…"). Với Magic Link: mọi lỗi **trừ** giới hạn tốc độ (429) và lỗi mạng đều hiện **cùng một thông báo trung tính** ("If this email can sign in, a Magic Link has been sent.") thay vì `error.message` nguyên văn của Supabase (đang có thể nói "Signups not allowed…"); giữ `shouldCreateUser: false`. Chữ mới này là **chuỗi Admin cố định bằng tiếng Anh**, không in ra tài liệu.
4. **Bàn phím và trình quản lý mật khẩu:** thứ tự Tab: Email → Password; `autofocus` đặt vào ô Email khi trống; Chrome vẫn tự điền được cặp email / mật khẩu đã lưu (giữ `autocomplete="username"` và `autocomplete="current-password"`; nếu cần, đặt ô Email trong cùng `<form>` với mật khẩu hoặc dùng thuộc tính `form`; **chọn cách đơn giản nhất mà vẫn tự điền được** và ghi lựa chọn ở mục 5). Người vận hành kiểm bằng Chrome thật khi review.
5. **Giao diện:** ô Email dùng kiểu ô nhập chuẩn của Admin (`admin-ui`), không còn kiểu "khóa" xám; chuyển Password ↔ Magic Link giữ nguyên email đã gõ; không đổi chữ khác; không thêm CSS nếu tránh được (CSS Admin nay 27,8 / 28,0 kB).
6. **Test:** màn đăng nhập dựng ra không chứa email nào và ô Email không `readonly`; gửi với email rỗng / sai dạng không gọi Supabase; email hợp lệ được truyền cho `signInWithPassword` và `signInWithOtp`; lỗi Magic Link không phải 429 hiện thông báo trung tính; `grep` không còn `adminEmail` trong `src/` và `scripts/`. `verify:admin`.

**Không làm:** đổi cơ chế xác thực, đổi quyền (`portfolio_admins`, RLS), thêm MFA, sửa `supabase/bootstrap-admin.sql` (Claude sửa tài liệu), migration, đổi trang công khai.

## 2. Căn cứ

`docs/admin-password-login.md`, `docs/admin-ui-guidelines.md` (§6 form, nhãn trường), [AGENTS §5](../../AGENTS.md) mục 1, 2, 3, 6; MASTER_PLAN #18 (bảo mật tài khoản Admin). Mã: `src/admin/main.ts` (dòng ~531 ô Email `readonly`, ~607 `signInWithPassword`, ~632 `signInWithOtp`), `src/config/supabase.ts`, `scripts/set-admin-password.mjs`.

**Ghi chú bảo mật (để người code không hiểu sai mục tiêu):** email này cũng là email liên hệ đang in công khai trên CV và chân trang, nên ẩn nó ở màn đăng nhập **không phải** biện pháp bảo mật chính; việc bảo vệ nằm ở danh sách cho phép `portfolio_admins` và mật khẩu. Đề bài chỉ để màn đăng nhập hoạt động như trang bình thường và bớt lộ thông tin.

## 3. Phạm vi và bước

Xem mục 1: sáu bước đánh số 1 – 6 và phần "Không làm".

## 4. Tiêu chí nghiệm thu

- [ ] `/admin/` mở ra ô Email **trống**, sửa được; không còn email nào trong HTML dựng ra và trong `src/config`.
- [ ] Đăng nhập Password và Magic Link vẫn chạy với email tự gõ; Chrome vẫn tự điền được.
- [ ] Magic Link: mọi lỗi (trừ 429 và lỗi mạng) hiện cùng thông báo trung tính.
- [ ] `set-admin-password.mjs` hỏi email thay vì đọc cấu hình; không còn `adminEmail` trong `src/` và `scripts/`.
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước: 1, 2, 3, 4, 5, 6.
- Người code · đã dùng trước / sau: Codex · phiên không hiển thị bộ đếm token trước / sau.
- Nhánh, commit cuối: `gd3/75-dang-nhap-email-trong` · `63edb99` (`wip(GD3-75 bước 6)`, trước commit điền báo cáo này).
- File đã đổi: `src/admin/main.ts`; file logic dùng chung cho màn đăng nhập `src/admin/login.ts` và `src/admin/login.test.ts`; `src/config/supabase.ts`; `scripts/set-admin-password.mjs`; file đề bài này chỉ điền báo cáo. Không đổi CSS.
- Cách đặt ô Email (cùng form / thuộc tính `form`) và lý do: dùng `form="password-panel"` trên một ô Email duy nhất. Cách này cho Chrome / trình quản lý mật khẩu ghép `autocomplete="username"` với `current-password` mà không phải bọc lại hai phương thức trong một form hay đổi CSS; Magic Link đọc cùng ô bằng JavaScript nên đổi Password ↔ Magic Link giữ nguyên giá trị. Cụm chọn phương thức đứng trước Email trong DOM để khi autofocus vào Email, Tab kế tiếp đi thẳng tới Password.
- Kiểm thật: Chromium tại 1440 × 900, 1180 × 800 và 768 × 1024 đều có card nằm trọn màn hình, không cuộn ngang; Email nền trắng `rgb(255, 255, 255)`, rộng 432 px, không `readonly`; Password rộng 354 px; Tab từ Email tới Password; email giả giữ nguyên qua hai lần đổi phương thức. Đã mở xem đủ ba ảnh rồi xóa ảnh tạm. Chrome tự điền tài khoản đã lưu để người vận hành kiểm khi review như đề bài.
- `verify:admin`: đạt đúng một lượt — typecheck đạt, 91 file test / 795 test đạt, build 222 module đạt; Admin JS 95,7 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip. Test login liên quan 17 / 17; `grep` xác nhận không còn `adminEmail` trong `src/` và `scripts/`.
- Checklist Admin §14: (1) đạt; (2) chỉ đổi màn đăng nhập, không tác động năm workspace; (3) không có header density ở màn đăng nhập; (4) đạt tại 1440 / 1180 / 768 px với số đo trên; (5) Email, Password, hai tab và nút đều có tên truy cập, Tab Email → Password đạt; (6–8) không thêm dropdown, dialog hay preview; (9) ô nhập chuẩn giữ dữ liệu email trong khung, không có chữ dữ liệu bị cắt; (10) dấu bắt buộc dùng `renderAdminFieldLabel`, không thêm card / form grid mới; (11) validation focus ngay ô Email, không di chuyển workspace; (12) đã kiểm container thật ở cả Password và Magic Link; (13–16) không thêm upload, danh sách chọn, segmented lặp hay disclosure.
- Checklist `docs/92` §2: (1) đã chạy Admin §14 từng mục; (2) đã đọc §1, áp UI-01 bằng kiểm container thật và UI-16 bằng báo cáo từng mục; (3) đã kiểm cả hai trạng thái phương thức; (4) dữ liệu người dùng nằm trong input chuẩn, không tạo vùng chữ dài mới; (5) card không tràn ở ba cỡ, Email 432 px / Password 354 px; (6) không đổi CSS, token, theme hay `vite.config.ts`, file dùng chung mới chỉ là logic `login.ts`; (7) không thấy lỗi giao diện mới.
- Chỗ làm khác đề bài và lý do: không.
- Câu hỏi: không.

## 6. Review của Claude

(chưa review)
**Review 2026-12-13 (commit `ff795d9`): ĐẠT sạch.** Claude chạy lại `verify:admin`: 91 file / 795 test đạt, Admin JS 95,7 / 115,0 kB, CSS 27,8 / 28,0 kB; `grep adminEmail` trong `src/` và `scripts/`: 0. Thử trên trình duyệt thật (chưa đăng nhập): `/admin/` hiện ô Email **trống**, không `readonly`, `required`, `autocomplete=username`, đang có focus; không còn email của chủ web trong HTML; Tab từ Email tới Password; email rỗng không gọi Supabase; email gõ tay được gửi đúng trong yêu cầu đăng nhập; đổi sang Magic Link giữ nguyên email; Magic Link lỗi 422 hiện thông báo trung tính "If this email can sign in, a Magic Link has been sent.". **Chưa tự kiểm:** Chrome tự điền thật (người vận hành kiểm bằng trình duyệt của mình) và nhánh 429 bằng trình duyệt (có test đơn vị).