# GD3-31 — Tương phản đạt với mọi bộ màu (nhóm N32)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-30) · **Nhánh:** `gd3/31-tuong-phan-moi-bo-mau` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~4 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Test quét (mốc → sau) và số đo trang thật:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
