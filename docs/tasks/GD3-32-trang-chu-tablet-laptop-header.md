# GD3-32 — Trang chủ: tablet, khung bản vẽ laptop, header mọi cỡ, 320 có thanh cuộn (nhóm N33)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/32-trang-chu-tablet-laptop-header` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Vừa (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi giao diện công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-050](../../decisions/ADR-REGISTER.md) (Sổ #47 – #49, #46): (1) bốn nút hero **lưới 2 × 2 ở tablet** (≤ 900 px); (2) khung bản vẽ ở hero hai cột **rộng hơn** (ảnh 5 : 4) để bảng tên ít dòng; (3) header **dính, kính mờ ở mọi cỡ** (cả máy tính); (4) 320 px có thanh cuộn không cuộn ngang.

## 2. Căn cứ

- `docs/ui-guidelines.md` §2.1, §2.2; ADR-035, ADR-040, ADR-042, ADR-044, ADR-050; [UI-19](../92-ui-rules.md#ui-19) (mở xem ảnh đã chụp).
- Code: `src/styles/home.css` (`.hero__actions` 2 × 2 trong ≤ 650; `.site-header` sticky / frosted trong ≤ 900; `--hero-photo-size`, `.hero__viewport` `aspect-ratio`), `src/site/stickyHeader.ts`, `src/styles/reset.css` ~dòng 54 (`min-width: 320px`).
- **Công cụ đo:** `node tools/home-viewport-check.mjs`. **Mốc trước khi làm: 38 FAIL** (`header-sticky` 9 và `header-frosted` 9 ở các cỡ > 900; `buttons-equal` 10 ở 651 – 900; `block-lines` 9 ô bảng tên quá 2 dòng ở hai cột; `scrollbar` 320 tràn 1). Mục tiêu: **All PASS**; mọi phép khác không xấu đi.

## 3. Phạm vi

**Làm:**

1. Nút hero: lưới 2 × 2 cùng rộng ở **≤ 900 px** (dùng lại quy tắc ≤ 650, không breakpoint mới).
2. Hero hai cột: ảnh hồ sơ **tỉ lệ 5 : 4** (`aspect-ratio: 5 / 4`, `object-fit: cover`, `object-position` giữ đầu không bị cắt: kiểm bằng ảnh chụp), khung rộng theo ảnh, **chiều cao khung không tăng** (`first-screen`, `peek`, `sheet-clip` giữ PASS); ô bảng tên ≤ 2 dòng (`block-lines`); ở cỡ không thể (khung quá hẹp) báo vào mục 5, không tự đổi cỡ chữ.
3. Header: sticky + kính mờ (ADR-042: trong suốt khi chưa cuộn, mờ khi cuộn) ở **mọi cỡ**; `scroll-margin-top` phù hợp từng cỡ (`anchor-clear` PASS). Preview Website trong Admin vẫn đúng.
4. 320 px: bỏ nguyên nhân tràn khi có thanh cuộn (`min-width: 320px` của `reset.css` chỉ áp dụng nếu không gây tràn; kiểm Admin không bị ảnh hưởng).
5. Test CSS dương, không `!important`; checklist `ui-guidelines` §9 và `docs/92` §2; ảnh 1440 × 731, 1920 × 940, 768 × 1024, 360 × 800, 320 × 568 (EN và VI) **mở xem**.

**Không làm:** nội dung bảng tên; menu; phần dưới hero; Blueprint cho các section (N34); migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] `node tools/home-viewport-check.mjs` **All PASS** (mốc 38 → 0).
- [ ] Ảnh hồ sơ không cắt đầu ở mọi cỡ hai cột (đã mở xem ảnh).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/32-trang-chu-tablet-laptop-header`, code `91406c0` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - `src/styles/home.css`; **dùng chung:** `src/styles/reset.css` (`body { min-width: min(320px, 100%) }`; từ 320 px trở lên giống hệt trước, nên Admin và các trang khác không đổi).
  - Test `src/site/homeHero.test.ts`, `src/site/homeProjects.test.ts`. Không migration, không dependency, không breakpoint mới, không `!important`.
- `verify:admin`: đạt từ `D:\…`, 51 file / **427 test**; Admin JS 92,8 / 115,0 kB, CSS 27,1 / 28,0 kB (gzip).
- `tools/home-viewport-check.mjs` (mốc → sau): **38 FAIL → All PASS** (563 phép).
- Cách làm:
  - Nút hero 2 × 2 tới 900 px (chuyển quy tắc từ khối ≤ 650 sang ≤ 900).
  - Khung hai cột tối thiểu `min(22.5rem, 48vw)`: đo được bảng tên cần ≥ 312 px (EN) và ≥ 360 px (VI) mới gọn 2 dòng.
  - Ảnh: ≥ 901 vuông khi đủ cao, chuyển dần tới 5 : 4 khi thiếu; 651 – 900 luôn 5 : 4. `object-position: center top`.
  - Header `sticky` + kính mờ ở mọi cỡ.
- Số đo khung (rộng × cao, px, EN; trước → sau):

| Cỡ | Khung | Ảnh sau | Ô quá 2 dòng sau |
|---|---|---|---|
| 1440 × 731 | 267 × 506 → 360 × **491** | 356 × 285 | không |
| 1920 × 940, 2560 × 1300 | 409 × 611 → không đổi | 405 × 405 | không |
| 1280 × 800 | 336 × 538 → 409 × 542 | 405 × 336 | không |
| 1280 × 600, 844 × 390 | 240 × 497 → 360 × 491 | 356 × 285 | không |
| 901 × 800 | 293 × 513 → 360 × **542** | 356 × 336 | không |
| 900 × 800 | 276 × 497 → 360 × 491 | 356 × 285 | không |
| 768 × 1024 | 246 × 485 → 360 × 491 | 356 × 285 | không |
| 693 × 800 | 220 × 551 → 333 × 469 | 329 × 263 | VI: 1 ô 3 dòng |
| 651 × 700 | 205 × 536 → 312 × 453 | 308 × 247 | VI: 1 ô 3 dòng |

  - Điện thoại (≤ 650) và một cột: không đổi.
- Checklist `ui-guidelines` §9: 1 đạt. 2: EN và VI ở 18 cỡ; bàn phím: xem dưới. 3: không cuộn ngang 360 và 320 có thanh cuộn (công cụ); `alt` và link giữ `?lang` không đổi. 4, 5, 7 – 10: không áp dụng. 6: preview Website trong Admin (1920): khung iframe cao bằng nội dung, header ở đỉnh, không cuộn ngang, ảnh 405 × 405.
- `docs/92` §2: UI-19 đã mở xem ảnh: 1440 EN, 1920 VI, 768 × 1024 VI, 693 VI, 651 × 900 EN, 844 × 390 EN, 360 EN, 320 VI, header đã cuộn 1440: đầu không bị cắt ở các ảnh đã xem. Số đo: trên. File dùng chung: `reset.css`.
  - Bàn phím: tab ngược từ cuối trang (1440 và 360) phát hiện mục focus nằm khuất dưới header dính. Đã thêm `scroll-margin-top` cho link / nút trong `main` và footer. Đo lại: chỉ còn link "Skip to content" nằm trong vùng header, mà link này nổi **trên** header nên không bị che.
- Chỗ làm khác đề bài và lý do:
  - **VI ở 651 – 731 px:** ô "ĐỊA ĐIỂM" còn 3 dòng (khung 312 – 351 px, cần 360). Đúng trường hợp "khung quá hẹp" ở §3.2; không đổi cỡ chữ. Nới thêm thì cột chữ bên trái còn khoảng 230 px, nút bị chật. EN đạt ở mọi cỡ.
  - **901 × 800 khung cao thêm 29 px** (513 → 542) vì khung rộng hơn mà màn đủ cao nên ảnh gần vuông; `first-screen`, `peek`, `sheet-clip` vẫn đạt. 768 × 1024 ban đầu cao thêm 77 px, đã cho 651 – 900 dùng hẳn 5 : 4.
  - Thêm `scroll-margin-top` cho focus (đề bài chỉ nêu link nhảy mục).
  - Ở 651 – 900 cột chữ hẹp hơn: tên xuống hai dòng.
- Cần Claude ghi vào docs khi review: `ui-guidelines` §2.1 (khung tối thiểu 22,5 rem; ảnh vuông → 5 : 4; header dính mọi cỡ; câu "không ép ảnh vào khung rộng" của ADR-035 giờ chỉ còn đúng cho một cột).
- Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `7fe5c13` (dev server cổng 5199).
- **Token:** dự báo ~8 % (6 – 14 %); người vận hành chưa ghi.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` **427** test, Admin CSS 27,1 / 28,0 kB; `home-viewport-check` **All PASS, 563 dòng** (mốc 38 FAIL: header mọi cỡ, nút 2 × 2 tới 900, `block-lines`, 320 có thanh cuộn). **Đo trên trình duyệt:** 1440, 1920 VI, 768, 360 VI, 320: cuộn 500 px thì header đỉnh 0, nền trắng 0,88, `blur(10px)`; khung bản vẽ 360 × 491 (1440), 409 × 611 (1920). **Bàn phím** (Shift+Tab 30 lần từ chân trang, 1440): 27 phần tử kiểm, **0 bị header che**. **Ảnh đã mở:** 1440 × 731 (ảnh 5 : 4, đầu không cắt, bốn ô bảng tên 2 dòng, tiêu đề section kế lộ ra), 768 × 1024 (nút 2 × 2, khung rộng), header máy tính khi cuộn (kính mờ).
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) VI ở 651 – 731 px ô "Địa điểm" vẫn 3 dòng (khung 312 – 351 px, cần 360): nới thêm thì cột chữ quá hẹp; chấp nhận. (2) 901 × 800 khung cao thêm 29 px, nút chính và section kế vẫn trong màn đầu. (3) Coder sửa thêm đúng đắn: mục focus khi Shift+Tab không bị header che.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi giao diện công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
