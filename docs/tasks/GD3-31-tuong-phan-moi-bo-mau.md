# GD3-31 — Tương phản đạt với mọi bộ màu (nhóm N32)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/31-tuong-phan-moi-bo-mau` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi màu trên trang công khai / PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-047](../../decisions/ADR-REGISTER.md) (Sổ #43, W-45): chữ trên nền màu đạt **≥ 4,5 : 1 với mọi bộ màu**.

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Tương phản"), §7; [AGENTS §5.8](../../AGENTS.md).
- Code: `src/themes/documentThemes.ts` (`readableTextColor` chọn trắng hoặc `#111820`; `readablePrimary`; `buildDocumentThemeTokens`), `src/main.ts` ~dòng 155 (Website đặt `--color-primary` …), CSS có chữ Primary trên nền tối (mục liên hệ `LET'S WORK TOGETHER`, hero nền tối của `/projects/`, `/tools/` và trang chi tiết).
- **Số đo của Claude** (quét 5832 màu, bước 15): chữ trên Accent < 4,5 ở **5,9 %** màu (thấp nhất 4,23, `#b4690f`); Primary trên tài liệu luôn đạt; Website: `#0673a4` trên `#102d3b` = **2,74 : 1**.

## 3. Phạm vi

**Làm:**

1. `readableTextColor`: nếu mực tối `#111820` và trắng đều < 4,5 thì dùng `#000000` (luôn ≥ 4,58); giữ `#111820` khi đã đạt.
2. Website: thêm token màu Primary **cho nền tối** (làm sáng dần Primary tới khi ≥ 4,5 : 1 trên màu nền tối của Website), đặt cùng chỗ `--color-primary`; mọi chữ màu Primary trên nền tối dùng token này (không giá trị cứng; giá trị mặc định trong `tokens.css` cũng đạt).
3. **Test quét** (thuần): lưới màu bước ≤ 15 mỗi kênh: mọi cặp (chữ trên Primary, chữ trên Accent, Primary trên trắng / nền nhạt, Primary-nền-tối trên nền tối) ≥ 4,5. **Chạy trên code cũ trước, ghi số FAIL.**
4. Kiểm trên trang thật: đo tương phản chữ trên nền tối ở trang chủ, `/projects/`, `/tools/` và trang chi tiết (theme mặc định và một theme màu tối, một màu sáng).

**Không làm:** đổi bảng preset; đổi bố cục; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] Test quét All PASS (mốc FAIL → 0).
- [ ] Chữ trên nền tối của Website ≥ 4,5 : 1 (đo trên trang thật).
- [ ] `npm run verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/31-tuong-phan-moi-bo-mau`, code `f9dda27` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - **Dùng chung:** `src/themes/documentThemes.ts` (mực đen khi cần; `WEBSITE_DARK_SURFACE`, `readableOnDarkSurface`), `src/styles/tokens.css` (hai token mới), `src/site/shell.ts` (`applyWebsiteTheme` đặt hai token).
  - `src/main.ts`: bỏ đoạn đặt biến màu trùng, gọi `applyWebsiteTheme` chung.
  - `src/styles/home.css` (`.contact .section-kicker`), `src/styles/content.css` (kicker đầu trang tối, `.detail-hero__role`).
  - Test mới `src/themes/themeContrast.test.ts`. Không đổi preset, bố cục; không migration, không dependency.
- `verify:admin`: đạt từ `D:\…`, 50 file / **408 test**; Admin JS 92,8 / 115,0 kB, CSS **27,1** / 28,0 kB (gzip; trước 27,0).
- Test quét (5832 màu, bước 15; mỗi màu làm cả Primary và Accent), mốc → sau:

| Cặp | Mốc FAIL | Sau |
|---|---|---|
| chữ trên Primary | 0 | 0 |
| chữ trên Accent | **347** (5,9 %) | 0 |
| Primary trên trắng / nền nhạt | 0 | 0 |
| Primary trên nền tối của Website | **5832** | 0 |
| Accent trên nền tối của Website | (không đo mốc) | 0 |

- Số đo trang thật (1440 × 900; trang chủ, `/projects/`, `/tools/`, một trang chi tiết dự án, một trang chi tiết công cụ; mọi chữ trong khối nền tối kể cả footer, nút, thẻ). Theme tối `#1a0a3c` / `#3c0a14`, sáng `#ffe680` / `#d0f0ff`, chỉ đặt trong trình duyệt:

| Theme | Trước (thấp nhất) | Sau (thấp nhất) |
|---|---|---|
| đang publish | 2,71 (kicker) | 4,52 |
| tối | **1,17** (vai trò), kicker 1,27 | 4,59 |
| sáng | 2,82 (kicker) | 4,55 |

- Ảnh đã mở xem: khối liên hệ trước / sau (theme đang publish), chi tiết dự án (tối), đầu trang `/projects/` (sáng).
- Checklist `ui-guidelines` §9 / `docs/92` §2: chỉ đổi màu chữ, không đổi bố cục. 1 đạt. 2: CSS dùng chung cho EN / VI, chỉ đo EN ở 1440; ~900 và ≤ 650 không đo riêng (quy tắc màu không phụ thuộc độ rộng); bàn phím không đổi. 3, 4, 6 – 10: không đổi. 5: preset tài liệu giữ nguyên token (test preset đạt), nên PDF của các preset không đổi. File dùng chung: liệt kê trên.
- Thay đổi người dùng thấy: kicker trên nền tối sáng hơn (theme đang publish: `#4c99bd`). Với màu tự chọn mà trắng và mực tối đều không đạt, chữ trên Accent trong CV / Portfolio / Cover Letter thành đen thuần.
- Chỗ làm khác đề bài và lý do:
  - **Thêm `--color-accent-on-dark`** cho `.detail-hero__role` (chữ màu Accent trên nền tối). §3.2 chỉ nói Primary, nhưng §4 đòi mọi chữ trên nền tối ≥ 4,5 và theme tối đo được 1,17. Dùng cùng hàm; mọi preset đã đạt sẵn nên không đổi màu của preset nào. Muốn bỏ: gỡ token này và một dòng CSS.
- Ghi nhận ngoài phạm vi: với theme rất tối, **nền nút** Primary trên nền tối (ví dụ "Watch project video") gần chìm vào nền; chữ trên nút vẫn đạt. Đây là tương phản của khối nút (mức 3 : 1), ADR-047 không nói tới.
- Cần Claude ghi vào docs khi review: `ui-guidelines` §7 (quy tắc mực đen; hai token `*-on-dark`).
- Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `e744bf5` (dev server cổng 5199).
- **Token:** dự báo ~4 % (3 – 6 %); người vận hành báo **40 % → 43 % = ~3 %**.
- **Checklist (UI-16; ui-guidelines §9, docs/92 §2):** `verify:admin` **408** test, Admin CSS 27,1 / 28,0 kB; test quét 5832 màu 0 lỗi; **đo mọi chữ** trên trang chủ (EN và `?lang=vi`), `/projects/`, `/tools/`, trang chi tiết dự án và công cụ với theme đang dùng: thấp nhất **4,52 : 1**, 0 phần tử dưới 4,5; `home-viewport-check --section=phone` All PASS.
- **Làm thêm ngoài đề bài** (token Accent cho nền tối ở dòng vai trò trang chi tiết): đúng mục tiêu ADR-047 (không sửa thì 1,17 : 1 ở theme tối); chấp nhận.
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** theme rất tối thì nền nút "Watch project video" gần chìm vào nền (chữ vẫn đọc được); độ nổi khối nút ngoài ADR-047.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi màu trang công khai).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
