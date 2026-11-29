# GD3-29 — Trang chủ: bảng tên của khung bản vẽ không ngắt giữa từ (nhóm N30)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/29-trang-chu-bang-ten-khong-che-chu` từ `main` · **Ngày giao:** 2026-11-28 · **Cỡ:** Nhỏ (~2 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

W-44 (người vận hành chốt phương án A): ở cột hẹp chữ trong bảng tên bị chẻ ("Coordinat / or"). Sửa để **mỗi từ nằm trên một dòng**.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1 (đã sửa: ảnh không co dưới **15 rem**; khung hẹp hơn **13,5 rem** thì bảng tên **một cột**, container query, không breakpoint viewport), [UI-19](../92-ui-rules.md#ui-19).
- Code: `src/styles/home.css` (`--hero-photo-size: max(12rem, …)` ở khối ≥ 651; `.hero__sheet`, `.hero__titleblock`, `.hero__cell*`).
- **Công cụ đo:** `node tools/home-viewport-check.mjs`, phép `block-words` và `sheet-clip`, bộ cỡ `short` và `landscape`. **Mốc trước khi làm: 8 FAIL `block-words`**; mọi phép khác PASS. Mục tiêu: **All PASS**.
- Claude đã thử trên trình duyệt (chèn CSS): sàn 15 rem + `container-type: inline-size` trên `.hero__sheet` + `@container (max-width: 13.5rem)` đặt `.hero__titleblock` một cột (ô không viền phải): hết ngắt ở cả 8 cỡ; 1440 × 731 không đổi (ảnh 263, khung 506 px).

## 3. Phạm vi

**Làm:**

1. Sàn cỡ ảnh hero hai cột **12 rem → 15 rem**.
2. Khung hẹp hơn 13,5 rem: bảng tên **một cột**, đường kẻ giữa các ô vẫn liền, không viền đôi, ô SHEET không đổi; dùng container query trên khung, không breakpoint viewport mới; không `!important`.
3. Không đổi ở các cỡ đang đạt: 1440 × 731, 1920 × 940, 2560 × 1300, điện thoại một cột (khung rộng hơn 13,5 rem).
4. Test CSS dương (E-002).
5. Checklist `ui-guidelines` §9 và `docs/92` §2 (gồm UI-19: **mở xem ảnh đã chụp** ở 651 × 700, 651 × 900, 1280 × 600, 844 × 390, EN và VI).

**Không làm:** header; nút; nội dung bảng tên; cỡ chữ; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS** (gồm `block-words`, `sheet-clip`, `first-screen`, `peek`).
- [ ] VI cũng không chẻ chữ (chụp và xem 651 × 900 `?lang=vi`).
- [ ] 1440 × 731 không đổi.
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước duy nhất, đủ phạm vi §3). Còn một câu hỏi bên dưới.
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên; người vận hành đọc ở giao diện.
- Nhánh, commit cuối: `gd3/29-trang-chu-bang-ten-khong-che-chu`, code `a67353b` (sau đó chỉ commit báo cáo này).
- File đã đổi: `src/styles/home.css`, `src/site/homeHero.test.ts`. Không đổi file token, theme, `vite.config.ts`.
  - `home.css`: `.hero__sheet` thêm `container-type: inline-size`; `@container (max-width: 13.5rem)` → `.hero__titleblock` một cột, `.hero__cell` không viền phải; sàn `--hero-photo-size` 12 → 15 rem.
- `verify:admin`: đạt từ `D:\…`, 48 file / **394 test**; Admin JS 92,8 / 115,0 kB, CSS 27,0 / 28,0 kB (gzip). Chạy từ Git Bash `/d/…` thì lỗi E-006.
- `tools/home-viewport-check.mjs` (mốc → sau): **8 FAIL `block-words` → All PASS**.
- Số đo (rộng ảnh · khung bản vẽ, px; EN):

| Cỡ | Trước | Sau | Bảng tên sau |
|---|---|---|---|
| 1440 × 731 | 263 · 267 × 506 | 263 · 267 × 506 | hai cột |
| 1920 × 940, 2560 × 1300 | 405 · 409 × 611 | không đổi | hai cột |
| 320 / 360 / 390 | 284 / 324 / 354 | không đổi | hai cột |
| 900 × 800 | 272 · 276 × 497 | không đổi | hai cột |
| 651 × 700 | 188 · 192 × 485 | 201 · 205 × 536 | một cột |
| 651 × 900 | 201 · 205 × 499 | 201 · 205 × 536 | một cột |
| 1280 × 600, 1366 × 650, 844 × 390 | 188 · 192 × 485 | 236 · 240 × 497 | hai cột |

  - 1440 × 731, 1920 × 940, 2560 × 1300, 390 × 844: ảnh màn hình trước / sau **trùng từng điểm ảnh** (che vùng ảnh hồ sơ, vì thời điểm vẽ ảnh khác nhau giữa các lần chụp).
- **Checklist giao diện từng mục:**
  - `ui-guidelines` §9:
    1. `verify:admin`: đạt.
    2. EN và `?lang=vi`: đạt ở các cỡ chụp; desktop, 900, ≤ 650 đã đo. **Bàn phím: không chạy lại** (không đổi phần tử tương tác nào).
    3. Không cuộn ngang ở 360: đạt (`no-hscroll`). `alt` ảnh và link giữ `?lang`: không đổi, không kiểm lại.
    4, 5, 7, 8, 9, 10. Tài liệu in / Portfolio: không áp dụng.
    6. Preview nhúng trong Admin: **không mở Admin để kiểm**; công cụ đã đo trang công khai ở các độ rộng preview (1440, 1280, 768, 390).
  - `docs/92` §2:
    1. Guideline: như trên.
    2. UI-19: đã **mở xem** ảnh 651 × 700 (EN toàn màn hình, VI khung), 651 × 900 (EN khung, VI toàn màn hình), 1280 × 600 (EN toàn màn hình, VI khung), 844 × 390 (EN toàn màn hình, VI khung). Một cột: đường kẻ giữa các ô liền, không viền đôi, ô SHEET đủ và không đổi. Hai cột (240 px): không chẻ chữ. 844 × 390: màn đầu chỉ thấy ảnh và đầu bảng tên, phần còn lại cuộn tới (đúng §2.1). UI-08: không đổi thẻ dự án.
    3. Trạng thái toggle: EN / VI.
    4. Dữ liệu dài (120 ký tự ở cả bốn ô, chèn trên trình duyệt) ở 360, 651, 720, 1280, 1440: không ô nào tràn, không cuộn ngang, ô SHEET không bị cắt.
    5. Số đo: bảng trên.
    6. File dùng chung đã đổi: không (`home.css` chỉ của trang chủ).
    7. Lỗi giao diện mới: xem câu hỏi (ngưỡng 13,5 rem).
- Chỗ làm khác đề bài và lý do: không. Có sửa thêm con số trong một comment CSS và tên một test (12 → 15 rem).
- Câu hỏi: **ngưỡng 13,5 rem chưa đủ, mục tiêu "mỗi từ một dòng" còn hở một dải.**
  - Ví dụ: EN ở viewport **693 – 731 px** (khung rộng 220 – 233 px, vẫn hai cột) chữ "Infrastructure" ở ô ROLE bị chẻ. VI không bị. 651 – 692 và 732 – 1440 không bị. Bộ cỡ của công cụ không có độ rộng nào trong dải này nên vẫn All PASS. Lỗi có từ trước, đề bài này chưa che hết.
  - Phương án A: đổi ngưỡng thành **14,5 rem**. Đã chèn thử trên trình duyệt: không còn từ nào bị chẻ từ 651 đến 1440 px, EN và VI. Khung ở sàn 15 rem (nội dung 14,75 rem) vẫn hai cột, 1440 × 731 không đổi.
  - Phương án B: giữ 13,5 rem, chấp nhận dải 693 – 731 px.
  - **Khuyến nghị A:** đổi một số, đóng hết lỗi W-44. Cái giá: ở 693 – 731 px khung cao hơn vì một cột; khoảng dư so với chỗ bắt đầu chẻ chỉ vài px, phông hệ khác (macOS) cần xem lại. B để lại đúng lỗi người vận hành đã báo. Nếu chọn A: Claude sửa số ở `ui-guidelines` §2.1, người code sửa `home.css` và test; nên thêm cỡ 720 × 900 vào bộ `short` của công cụ.
  - Mẫu trả lời: "A" hoặc "B".

### 5.1 Sửa sau review 1 (người vận hành chốt A)

- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Commit code: `f52a68c`. `home.css`: `@container (max-width: 13.5rem)` → **14,5 rem**; test CSS đổi theo. Không đổi gì khác.
- `verify:admin`: đạt từ `D:\…`, 394 test; Admin JS 92,8 kB, CSS 27,0 kB (gzip).
- `tools/home-viewport-check.mjs`: **All PASS**, gồm `block-words` ở 693, 700, 720, 731 × 800.
- Quét thêm mọi độ rộng 651 – 1440 px (EN, VI): không từ nào bị chẻ.
- 1440 × 731, 1920 × 940, 2560 × 1300, 390 × 844: trùng từng điểm ảnh với `main` (che ảnh hồ sơ).
- Checklist: số đo ở bảng mục 5 không đổi (chỉ khung 220 – 236 px chuyển từ hai cột sang một cột; 720 × 800: khung 230 px). UI-19: đã mở xem 720 × 800 EN và VI: một cột, đường kẻ liền, không viền đôi, ô SHEET đủ. Dữ liệu 120 ký tự ở 360, 651, 720, 1280, 1440: không tràn, không cuộn ngang, SHEET không bị cắt. Bàn phím, preview Admin: như mục 5, không kiểm lại.
- Chỗ làm khác đề bài: không. Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `650d800`.
- **Token:** dự báo ~3 % (2 – 5 %); người vận hành báo **0 % → 14 % = ~14 %** (dự báo sai nhiều).
- **Câu hỏi của người code:** người vận hành chốt **A** (2026-11-29): đổi ngưỡng container **13,5 → 14,5 rem** (`ui-guidelines` §2.1 đã sửa trên `main`).
- **Phải sửa:**
  1. Đổi `@container (max-width: 13.5rem)` thành **14,5 rem** và test CSS tương ứng. Công cụ đã thêm bốn cỡ **693, 700, 720, 731 × 800** vào bộ `short` (dải coder phát hiện); sau sửa `node tools/home-viewport-check.mjs` phải **All PASS** (gồm `block-words`), 1440 × 731 / 1920 / 2560 không đổi.
- **Nên sửa:** không.
- Kết luận: **CẦN SỬA** (một chỗ). Dự báo token lượt sửa ~2 % (1 – 4 %).

### Review 2 (2026-11-29, `4e97aa4`)

- **Token lượt sửa:** dự báo ~2 % (1 – 4 %); người vận hành báo **16 % → 17 % = ~1 %**.
- **Checklist (UI-16, UI-19):** `verify:admin` **394** test, Admin CSS 27,0 / 28,0 kB; `home-viewport-check` **All PASS, 488 dòng** (gồm `block-words`, `sheet-clip` ở 693 – 731). Ảnh đã mở xem: khung ở 720 × 800 (bảng tên một cột, đường kẻ liền, ô SHEET đủ, không chữ chẻ), 1280 × 600 VI (hai cột, mọi từ nguyên).
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** ở 720 px nút "Contact me" rớt một mình thành hàng (3 + 1): chính là W-49 / ADR-050 (1), đã chốt lưới 2 × 2 ≤ 900, làm ở GD3-32; không mở dòng mới.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi giao diện công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
