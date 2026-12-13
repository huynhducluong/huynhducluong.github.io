# Đề bài giao code (ADR-016)

> Quy trình và vai trò: [AGENTS.md §1.1](../../AGENTS.md). Mỗi đề bài một file `<GĐ>-<số>-<tên>.md`, ví dụ `GD3-01-credentials-dual-align.md`.
> Claude viết mục 1–4; người code điền mục 5; Claude ghi review vào mục 6. File là nguồn duy nhất của đề bài: đổi phạm vi thì sửa ở đây và ghi lý do.

## Trạng thái

| Trạng thái | Nghĩa |
|---|---|
| `NHÁP` | Claude đang soạn; chưa được code |
| `GIAO CODE` | Người vận hành đã duyệt; người code được làm |
| `CHỜ REVIEW` | Người code báo xong; Claude review |
| `PHẢI SỬA` | Review có mục "Phải sửa"; sửa trên cùng nhánh |
| `CHỜ DUYỆT` | Review đạt nhưng cần người vận hành duyệt gộp (ADR-018) hoặc chạy migration (ADR-019) |
| `ĐẠT` | Đã gộp vào `main` và push (= deploy) |

## Mẫu

```markdown
# <GĐ>-<số> — <tên ngắn>

> **Trạng thái:** NHÁP · **Nhánh:** `<gđ>/<số>-<tên>` (từ `main` tại `<hash>`) · **Ngày giao:** YYYY-MM-DD · **Cỡ:** Nhỏ / Vừa / Lớn · **Người đang code:** Codex / Claude — cửa sổ code
> **Gộp (ADR-018):** tự gộp được / cần người vận hành duyệt — lý do: <migration · đổi giao diện công khai / PDF · cuối giai đoạn>

## 1. Mục tiêu
<một đoạn: bước này làm gì, giải quyết dòng W-xx / UI-xx nào>

## 2. Căn cứ (chỉ làm đúng các chỗ này, đã trích đủ ở mục 3)
- ADR: … · Quy tắc: docs/…§… · Sổ: UI-xx, W-xx, E-xxx
- File liên quan: src/…

## 3. Phạm vi
**Làm:**
- …

**Không làm (để sau):**
- …

**Ràng buộc dùng chung không được đổi:** breakpoint, token, kích thước trang in, `admin-ui.css` chung, ngân sách bundle (nếu đề bài không cho); không sửa `docs/`, `decisions/`, `AGENTS.md`, `MASTER_PLAN.md`; không thêm dependency. Mọi thay đổi ở file dùng chung phải liệt kê ở mục 5.

**Phép tính chỗ** (khi có yêu cầu "không cắt", "một hàng", "thẳng hàng"): kích thước có sẵn ở màn hình / trang nhỏ nhất, tổng các phần, phần dư.

**Chữ in mới (khi đề bài đổi nội dung in của CV / Portfolio / Cover Letter / Homepage):** mỗi chữ hoặc số mới đến từ (a) ô nhập nào trong Admin, (b) nhãn cố định qua `copy`, hoặc (c) giá trị tính ra từ trường nào; chỗ nào chưa chắc thì **hỏi người vận hành** ([E-012](../91-error-bank.md#e-012)).

## 3b. Các bước (mỗi bước: test liên quan + commit `wip(<đề bài> bước k): …`, ghi vào mục 5)
1. …
2. …

## 3c. Bước thủ công của người vận hành (nếu có)
- Migration `supabase/migrations/…sql`: chạy trên production trước khi gộp (ADR-019); kiểm Admin Overview health.

## 4. Tiêu chí nghiệm thu
- [ ] Test Vitest: <tên test / ca bắt buộc và kết quả mong đợi>
- [ ] `npm run verify:admin` đạt **một lần ở cuối** (chạy từ `D:\`, E-006)
- [ ] Chuỗi mới có đủ EN / VI (UI chrome qua `copy`, nội dung qua `LocalizedText`)
- [ ] Giao diện: <màn hình / trang> đã chụp ở <màn hình mục tiêu / EN + VI>; checklist docs/92 §2
- [ ] …

## 5. Báo cáo của người code
- Đã xong bước: (ví dụ 1, 2, 3 — hash từng bước)
- Người code: · token trước / sau (nếu biết):
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`: số test đạt / tổng; bundle JS / CSS:
- Giao diện đã chụp / đo (nếu có):
- **Checklist giao diện (bắt buộc khi đổi giao diện, UI-16):** từng mục của guideline (Admin §14 / Website §9) và `docs/92` §2 là đạt / không áp dụng / không đạt, kèm số đo **so cạnh màn anh em** (ví dụ hàng Portfolio so với hàng CV) cho mọi trạng thái (bật / tắt, Draft, mở / đóng):
- Ghi chú vận hành cho docs (migration, ngân sách, quy tắc mới) — Claude chuyển vào docs:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi cần người vận hành / Claude trả lời:

## 6. Review của Claude
- Ngày, commit đã review:
- **Checklist giao diện (UI-16):** Claude chạy lại **từng mục** guideline §14 / §9 và `docs/92` §2, ghi đạt / không đạt, so cạnh màn anh em:
- **Phải sửa:** …
- **Nên sửa:** …
- **Cần người vận hành chốt:** …
- Kết luận: ĐẠT / PHẢI SỬA / CHỜ DUYỆT
```

## Prompt người vận hành dán cho Codex

```text
Đọc AGENTS.md (nhất là mục 1.1) và docs/tasks/<file>.md. Làm đúng đề bài trên nhánh ghi trong đề bài.
Mỗi bước commit wip. Xong thì điền mục 5, commit, và trả lời tôi vài dòng theo mục 5. Trả lời bằng tiếng Việt.
```

Prompt sửa sau review:

```text
Đọc mục 6 (Review của Claude) trong docs/tasks/<file>.md. Sửa mọi mục "Phải sửa" trên cùng nhánh,
cập nhật mục 5, commit, và trả lời tôi vài dòng theo mục 5 mới. Trả lời bằng tiếng Việt.
```

## Chọn người code và đổi giữa chừng

Mỗi lúc **một** bên code. Trước khi dán prompt, người vận hành xem token còn lại và chọn theo **Cỡ** (Nhỏ: 1–3 file, sửa hẹp · Vừa: 4–10 file · Lớn: > 10 file, nhiều màn hình, hoặc có migration). Bảng là mốc ban đầu; Claude chỉnh theo [docs/96](../96-token-log.md).

| Codex còn | Nhỏ | Vừa | Lớn |
|---|---|---|---|
| > 50 % | Codex | Codex | Codex |
| 20 – 50 % | Codex | Codex | Claude — cửa sổ code |
| < 20 % | Codex | Claude — cửa sổ code | Claude — cửa sổ code |

**Prompt cố định cho cửa sổ Claude code** (VS Code → Terminal → New Terminal → `claude` → dán):

```text
Bạn là cửa sổ code dự phòng (AGENTS §1.1). Đọc AGENTS.md và đề bài đang "GIAO CODE" trong docs/tasks/; commit phần dở còn trong thư mục (nếu có) thành wip, rồi làm tiếp từ bước chưa xong theo mục 5; mỗi bước test + commit; xong báo theo mẫu mục 5. Trả lời và ghi báo cáo bằng tiếng Việt.
```

**Tạo nhánh đề bài:** `git fetch; git switch -c <nhánh> origin/main`.

## Giảm token

**Claude khi viết đề bài:** trích đủ vào đề bài (giá trị, quy tắc, tên test và kết quả bắt buộc) để người code khỏi đọc tài liệu chung; không bắt người code chụp đủ mọi màn hình.

**Người code:** chỉ đọc `AGENTS.md`, đề bài và đúng các mục được dẫn. Mỗi bước chạy test liên quan (`npx vitest run src/…test.ts`); `verify:admin` một lần cuối. Có sửa giao diện: chỉ chụp màn hình mình sửa (`npm run shots -- --views=… --screens=laptop`). Báo cáo ghi mục 5; chat chỉ: đã xong, commit cuối, kết quả test, chỗ làm khác, câu hỏi.

**Theo dõi token, không thêm lượt nhắn:** người vận hành ghi `token: N%` khi giao và `token sau: N%` khi báo xong; Claude ghi vào [docs/96](../96-token-log.md).

## Danh sách đề bài

| Đề bài | Tên | Trạng thái |
|---|---|---|
| [GD2-01](GD2-01-dich-tai-lieu.md) | Dịch tài liệu sang tiếng Việt | `ĐẠT` |
| [GD3-01](GD3-01-admin-sua-nhanh.md) | Admin sửa nhanh (N1: UI-10, W-02, UI-12) | `ĐẠT` |
| [GD3-02](GD3-02-credentials-khung-giay.md) | Credentials: khung tờ giấy trên nền trắng, Dual thẳng hàng (N3a: UI-11, UI-08) | `ĐẠT` |
| [GD3-03](GD3-03-credentials-layout-chon-crop.md) | Credentials: layout chọn crop, bỏ "Print as" (N3b: W-05) | `ĐẠT` |
| [GD3-04](GD3-04-card-profile-thu-gon.md) | Card Profile thu gọn, chống chữ dài tràn, việc nhỏ (N2: W-03, W-04, UI-13, UI-14) | `ĐẠT` |
| [GD3-05](GD3-05-hop-thoai-quet-chu-dai.md) | Hộp thoại đóng khi bấm ra ngoài, quét chữ dài (N5: W-07, UI-15) | `ĐẠT` |
| [GD3-06](GD3-06-preview-cap-nhat-ngay.md) | Preview cập nhật ngay, không chờ ảnh tải lười (N7: W-09) | `ĐẠT` |
| [GD3-07](GD3-07-link-video-portfolio.md) | Link "▶ Video" trong Portfolio (N6: W-08) | `ĐẠT` (gộp 2026-11-15, người vận hành duyệt) |
| [GD3-08](GD3-08-nut-len-dau-xuong-cuoi.md) | Nút lên đầu / xuống cuối trong danh sách Projects / Tools (N8: W-11) | `ĐẠT` |
| [GD3-09](GD3-09-but-chi-sua-tu-preview.md) | Bút chì "sửa ở đâu" trên preview Portfolio (N4a: W-06) | `ĐẠT` |
| [GD3-10](GD3-10-chi-tiet-portfolio-n11.md) | Chi tiết trình bày Portfolio: nút Video, số đóng góp, khung ảnh Automation, meta index, thẻ công nghệ (N11: W-12, 14, 15, 16, 20, 21) | `ĐẠT` (gộp 2026-11-15, người vận hành duyệt) |
| [GD3-11](GD3-11-chi-so-du-an-n9.md) | Chỉ số dự án: số lớn + đơn vị nhỏ (N9: W-13, 14, 17, 18) | `ĐẠT` (gộp 2026-11-15, người vận hành duyệt) |
| [GD3-12](GD3-12-trang-chu-blueprint-nen-hero.md) | Trang chủ Blueprint: nền lưới liền, hero BP2 vừa màn hình đầu, tối ưu điện thoại (N12: W-23) | `ĐẠT` (gộp 2026-11-24 cùng GD3-13) |
| [GD3-13](GD3-13-trang-chu-the-du-an-chip.md) | Trang chủ: thẻ dự án SHEET có ảnh + chip lọc (N12) | `ĐẠT` (gộp 2026-11-24 cùng GD3-12) |
| [GD3-14](GD3-14-trang-chu-hero-tagline.md) | Ô Hero tagline EN / VI trong Admin, **có migration** (N12) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-15](GD3-15-trang-chu-subgrid-menu-luoi.md) | Trang chủ: thẻ dự án subgrid, menu 2 × 2, lưới nhạt và nút hero đều nhau trên điện thoại (N13: W-27, W-28) | `ĐẠT` (gộp 2026-11-24) |
| [GD3-16](GD3-16-admin-hang-du-an-portfolio-gon.md) | Admin Portfolio: hàng dự án / công cụ gọn, công tắc cùng hàng với tên (N14: W-26) | `ĐẠT` (gộp 2026-11-24, tự gộp theo ADR-018) |
| [GD3-17](GD3-17-admin-hang-portfolio-dung-quy-tac.md) | Admin Portfolio: hàng dự án / công cụ đúng quy tắc (Draft nét đứt, chevron vuông; N15: W-29, UI-16) | `ĐẠT` (gộp 2026-11-24, tự gộp theo ADR-018) |
| [GD3-18](GD3-18-admin-o-chon-dong-bo.md) | Admin Portfolio: ô chọn "In Portfolio" 16 px đồng bộ với cả Admin, vùng bấm 24 px bằng đệm (N16: W-31, UI-17) | `ĐẠT` (gộp 2026-11-24, tự gộp theo ADR-018) |
| [GD3-19](GD3-19-trang-chu-menu-dien-thoai-co-o.md) | Trang chủ: menu điện thoại 2 × 2 có ô viền như bảng tên bản vẽ (N17: W-30, ADR-038) | `ĐẠT` (gộp 2026-11-24) |
| [GD3-20](GD3-20-trang-chu-menu-mot-hang-phang.md) | Trang chủ: menu ≤ 900 px một hàng phẳng không lướt ngang, vừa EN và VI ở 320 – 430 px (N18: W-32, ADR-039) | `ĐẠT` (gộp 2026-11-24) |
| [GD3-21](GD3-21-admin-checkbox-16px-chung.md) | Admin: mọi checkbox 16 px bằng một quy tắc chung (gồm checkbox trách nhiệm 13 px), CSS không tăng (N19: W-31, UI-17) | `ĐẠT` (gộp 2026-11-24, tự gộp theo ADR-018) |
| [GD3-22](GD3-22-trang-chu-header-dinh-sheet.md) | Trang chủ: header dính ≤ 900 px, bỏ đường kẻ, ô SHEET cả VI (N21 + N22: W-34, W-35, ADR-040) | `ĐẠT` (gộp 2026-11-24) |
| [GD3-24](GD3-24-admin-meta-hang-cat-gon.md) | Admin Portfolio: dòng meta của hàng cắt "…" có tooltip ở mọi độ rộng (stress UI-14; N23: UI-18) | `ĐẠT` (gộp 2026-12-01, tự gộp theo ADR-018) |
| [GD3-26](GD3-26-portfolio-index-phan-trang.md) | Portfolio: Project index tự thêm trang khi nhiều dự án (N26: W-39, ADR-043) | `ĐẠT` (gộp 2026-11-28) |
| [GD3-25](GD3-25-trang-chu-sheet-hien-tren-dien-thoai.md) | Trang chủ: ô SHEET luôn hiện trên điện thoại + header kiểu kính mờ (N24, N25: W-36, W-38) | `ĐẠT` (gộp 2026-11-28) |
| [GD3-28](GD3-28-trang-chu-man-ngang-thap.md) | Trang chủ: khung ảnh hero không sụp ở màn ngang rất thấp (N29: W-43) | `ĐẠT` (gộp 2026-11-28) |
| [GD3-29](GD3-29-trang-chu-bang-ten-khong-che-chu.md) | Trang chủ: bảng tên hero không ngắt giữa từ (N30: W-44) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-30](GD3-30-anh-tai-lieu-va-co-the-index.md) | CV / Portfolio / Cover Letter chờ ảnh và chặn xuất khi hỏng; thẻ index cùng cỡ (N31: W-46, W-47) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-31](GD3-31-tuong-phan-moi-bo-mau.md) | Tương phản đạt với mọi bộ màu (N32: W-45) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-33](GD3-33-index-suc-chua-theo-noi-dung.md) | Portfolio index: sức chứa Classic / Editorial theo nội dung thật (N35: W-59, ADR-051) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-34](GD3-34-portfolio-khung-anh-du-an.md) | Portfolio: khung ảnh trang dự án đồng nhất như trang Automation (N36: W-60, ADR-052) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-32](GD3-32-trang-chu-tablet-laptop-header.md) | Trang chủ: nút 2 × 2 ở tablet, khung bản vẽ rộng hơn (5 : 4), header kính mờ mọi cỡ, 320 có thanh cuộn (N33: W-48 – W-51, ADR-050) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-35](GD3-35-cv-portfolio-cong-khai-tieng-viet.md) | CV và Portfolio công khai có tiếng Việt (N37: W-62, ADR-054) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-36](GD3-36-cv-portfolio-vua-dien-thoai.md) | CV và Portfolio công khai co vừa điện thoại, dọc và ngang (N38: W-67, ADR-055) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-38](GD3-38-preview-cao-va-nut-hero.md) | Preview Website không thừa khoảng trắng; nút hero không 3 + 1 (N41: W-69, W-70) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-39](GD3-39-thanh-cong-cu-cv-portfolio.md) | CV / Portfolio công khai: thanh công cụ quay lại, EN / VI, Tải PDF (N40: W-68, ADR-056) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-37](GD3-37-cv-escape-noi-dung.md) | CV: mọi nội dung chèn vào trang đi qua `escapeHtml` (N39: W-66) | `ĐẠT` (gộp 2026-12-01, tự gộp theo ADR-018) |
| [GD3-40](GD3-40-link-web-trong-cover-letter.md) | Cover Letter: dòng link web cuối trang (N42: W-72, ADR-057) | `ĐẠT` (gộp 2026-12-01) |
| [GD3-41](GD3-41-admin-dien-thoai-sua-duoc-cv-portfolio.md) | Admin trên điện thoại: sửa được CV và Portfolio (N43: W-74) | `ĐẠT` (gộp 2026-12-01, tự gộp theo ADR-018) |
| [GD3-42](GD3-42-anh-nhe-hon.md) | Ảnh nhẹ hơn: nén khi tải lên, nhớ lâu, nén lại ảnh cũ (N44: W-78, ADR-059) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-43](GD3-43-dong-tab-cv.md) | Đóng tab CV: năm dự án đồng nhất, báo đúng khi không tải được, PDF cho máy đọc (N45: W-80, W-81, W-83, W-71; ADR-060) | `ĐẠT` (gộp 2026-12-02) |
| [GD3-44](GD3-44-sua-portfolio-chu-khung-giu-cho.md) | Sửa Portfolio: chữ không bị cắt, không tràn, không chữ giữ chỗ; số điện thoại một dạng (N46: W-85, W-86, W-87, W-88, W-89; ADR-062) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-45](GD3-45-cover-letter-ban-in-so-tu-ten-cong-ty.md) | Cover Letter: bản in khớp preview, số từ đúng sức chứa, bắt tên công ty lạc, tên file rõ (N47: W-91 – W-94; ADR-063) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-46](GD3-46-admin-credentials-hang-lech-tick-san.md) | Admin Credentials: hàng upload hết lệch, "Show in Portfolio" đúng chỗ và tick sẵn lần đầu (N48: W-95, W-96; ADR-064) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-47](GD3-47-portfolio-credentials-dong-nhan-gia-tri.md) | Portfolio: thẻ Credential in thành dòng "nhãn: giá trị" (N49: W-99; ADR-065) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-48](GD3-48-history-hien-20-ban.md) | History publish chỉ hiện 20 bản gần nhất (N50: W-98; ADR-065) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-49](GD3-49-portfolio-automation-flow.md) | Portfolio: trang công cụ "Input to Geometry" dựng lại kiểu Flow (N51: W-100; ADR-066) | `ĐẠT` (gộp 2026-12-06) |
| [GD3-50](GD3-50-admin-overview-images-vao-needs-attention.md) | Admin Overview: thẻ Images gộp vào Needs attention (N52: W-102; ADR-067) | `ĐẠT` (gộp 2026-12-07) |
| [GD3-51](GD3-51-portfolio-automation-suc-chua-the-buoc.md) | Portfolio Automation: Classic chia trang ≤ 3 công cụ, thẻ bước Workflow 3 dòng (N53: W-103, W-104; ADR-068, UI-22) | `ĐẠT` (gộp 2026-12-07) |
| [GD3-52](GD3-52-cv-the-cong-cu-thang-hang.md) | CV: thẻ công cụ cao bằng nhau, thẻ công nghệ thẳng hàng (N54: W-105; ADR-069) | `ĐẠT` (gộp 2026-12-08) |
| [GD3-53](GD3-53-don-canh-bao-cover-letter-va-dong-trung-credential.md) | Dọn năm mục Nên sửa: ngưỡng "gần đầy" Cover Letter, cảnh báo tên công ty, câu gần trùng tiêu đề ở Credentials, trang công cụ Flow không ảnh còn thừa trắng, nhớ kết quả Check ảnh ở Overview (từ review GD3-45, 47, 49, 50) | `ĐẠT` (gộp 2026-12-08) |
| [GD3-54](GD3-54-flow-ten-dai-thu-anh.md) | Portfolio Input to Geometry: tên công cụ dài không đè footer, thu ảnh chứ không cắt chữ (từ review GD3-53) | `ĐẠT` (gộp 2026-12-08) |
| [GD3-55](GD3-55-credential-mot-kieu-va-khung-anh-workflow.md) | Portfolio: mọi thẻ Credential một kiểu nhãn / giá trị; trang Workflow khung ảnh rộng bằng lưới bước (W-107, W-108; ADR-071, ADR-072) | `ĐẠT` (gộp 2026-12-09) |
| [GD3-56](GD3-56-trang-profile-the-nang-luc-so-nam.md) | Portfolio trang Profile: thẻ năng lực không đánh số, chỉ số "Years of experience" thay "Capabilities" (W-109; ADR-073) | `ĐẠT` (gộp 2026-12-10) |
| [GD3-57](GD3-57-cover-letter-trash.md) | Cover Letter vào Trash 30 ngày (Draft, Final, Archived), **có migration** và redeploy tác vụ dọn (W-110; ADR-074) | `ĐẠT` (gộp 2026-12-10) |
| [GD3-58](GD3-58-cover-letter-the-thu-dong-phu.md) | Admin Cover letters: dòng phụ của thẻ thư hiện người nhận · ngày ứng tuyển (W-113; ADR-075) | `ĐẠT` (gộp 2026-12-10) |
| [GD3-59](GD3-59-khoa-pdf-cong-khai.md) | Khóa PDF công khai của CV và Portfolio, công tắc trong Admin, mặc định Tắt (W-114; ADR-076, thay ADR-058) | `ĐẠT` (gộp 2026-12-10) |
| [GD3-60](GD3-60-profile-the-nang-luc-chip.md) | Portfolio trang Profile: mục trong thẻ năng lực là danh sách dọc (W-115; ADR-077) | `ĐẠT` (gộp 2026-12-10) |
| [GD3-61](GD3-61-trash-hang-thu-dong-phu.md) | Admin Trash: hàng Cover Letter dùng dòng phụ người nhận · ngày ứng tuyển (W-116; ADR-075) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-62](GD3-62-trang-chu-blueprint-bon-khoi.md) | Trang chủ Blueprint: Expertise, Experience, Automation, Liên hệ (W-53 – W-56; ADR-078) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-63](GD3-63-trang-con-projects-automation-blueprint.md) | Trang con Projects và Automation theo Blueprint, hero giấy kẻ ô (W-57, W-58; ADR-079) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-64](GD3-64-trang-con-nut-admin-duong-dan-the-danh-sach.md) | Trang con: bỏ nút Admin, đường dẫn về trang chủ, thẻ danh sách Projects (P5) và Tools (T5) (W-119 – W-123; ADR-080, ADR-081) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-65](GD3-65-dau-trang-chan-trang-thong-nhat.md) | Đầu trang và chân trang thống nhất ở trang chủ và trang con, kiểu trang chủ (W-124; ADR-082) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-66](GD3-66-admin-nut-doc-event-sau-await.md) | Admin: nút Publish Website và Duplicate đọc `event.currentTarget` sau `await` (W-118) | `ĐẠT` (gộp 2026-12-12, tự gộp) |
| [GD3-67](GD3-67-go-o-professional-focus.md) | Gỡ ô "Professional focus" khỏi Admin › Homepage, giữ cột cơ sở dữ liệu (W-125; ADR-083) | `ĐẠT` (gộp 2026-12-12, tự gộp) |
| [GD3-68](GD3-68-hero-trang-danh-sach-can-chieu-cao.md) | Hero trang danh sách: vạch dọc cao bằng tiêu đề, mô tả căn giữa, đều nhịp khoảng cách (W-126; ADR-084) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-69](GD3-69-link-the-cong-cu-trang-chu-nut-quay-lai.md) | Link vào công cụ chi tiết ở thẻ trang chủ; nút quay lại ở CV và Portfolio PDF (W-128, W-129; ADR-085) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-70](GD3-70-cover-letter-ghi-chu-position-title.md) | Cover Letter: ghi chú vai trò dưới ô Position title (W-131) | `ĐẠT` (gộp 2026-12-12, tự gộp; đo bố cục Admin đã bù xong) |
| [GD3-71](GD3-71-trang-in-the-trang-thai-thang-hang.md) | Trang in CV / Cover Letter / Portfolio: thẻ trạng thái thẳng hàng với tờ giấy, hai khoảng cách bằng nhau (W-132) | `ĐẠT` (gộp 2026-12-12) |
| [GD3-72](GD3-72-ban-chup-du-lieu-va-anh.md) | Bản tĩnh bước 1: bản chụp dữ liệu và ảnh đã publish vào bản deploy (ADR-087) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-73](GD3-73-doc-ban-chup-truoc-lam-tuoi-sau.md) | Bản tĩnh bước 2: Website đọc bản chụp trước rồi làm tươi; CV và Portfolio dùng bản chụp khi Supabase không trả lời (ADR-087) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-74](GD3-74-hero-stack-ba-phan-mem-mot-cong-nghe.md) | Hero trang chủ: ô STACK = ba công nghệ của dự án nổi bật + một của công cụ nổi bật (W-133; ADR-089) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-75](GD3-75-dang-nhap-admin-email-trong.md) | Đăng nhập Admin: ô Email trống, bỏ `adminEmail` khỏi cấu hình, Magic Link báo trung tính (W-134; ADR-090) | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-76](GD3-76-mo-hinh-trang-thuan.md) | Bản tĩnh bước 3a: tách mô hình trang thuần của năm trang Website, không đổi hiển thị (ADR-087) | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-77](GD3-77-dung-truoc-html-seo.md) | Bản tĩnh bước 3b: dựng trước HTML, thẻ SEO, địa chỉ `/project/<slug>/`, tiếp quản không nháy (ADR-087) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-78](GD3-78-robots-sitemap-404.md) | Bản tĩnh bước 4: robots.txt, sitemap.xml, trang 404 riêng, thẻ cho CV và Portfolio, noindex khung rỗng (ADR-087) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-79](GD3-79-logo-bieu-tuong-anh-chia-se.md) | Bản tĩnh bước 5: logo V1 ở đầu trang, biểu tượng tab theo theme, ảnh chia sẻ 1200 × 630 (W-130; ADR-088) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-80](GD3-80-xac-minh-search-console.md) | Bản tĩnh bước 6: tệp xác minh Google Search Console trong `public/` | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-81](GD3-81-keepalive-pg-cron.md) | Keep-alive: `pg_cron` gọi vài yêu cầu đọc mỗi ngày để Supabase Free không tạm dừng (lớp 2, ADR-086; **có migration**) | `ĐẠT` (gộp 2026-12-13, migration đã chạy) |
| [GD3-82](GD3-82-bieu-tuong-tab-admin-xanh.md) | Biểu tượng tab Admin nền Personal Blue `#0772a4` (W-135, sổ #99) | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-83](GD3-83-xuat-sao-luu.md) | Xuất sao lưu: nút Download backup trên Dashboard, một file `.zip` (#16, ADR-092) | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-84](GD3-84-nhap-lai-sao-luu.md) | Nhập lại sao lưu: `npm run restore` vào dự án mới và trống; diễn tập khôi phục (#16, ADR-092) | `ĐẠT` (gộp 2026-12-13) |
| [GD3-85](GD3-85-don-duong-trien-khai.md) | Dọn trước đóng băng: CI Node 24, `npm audit`, `.gitattributes`, code CV cũ, chữ Pre-publish | `ĐẠT` (gộp 2026-12-13, tự gộp) |
| [GD3-86](GD3-86-don-trang-cong-khai.md) | Dọn trước đóng băng: mục tiêu bấm, ảnh hero cho điện thoại, thẻ chia sẻ, mô tả CV / Portfolio | `ĐÃ GIAO` (sau GD3-85) |
| [GD3-27](GD3-27-link-web-trong-cv-portfolio.md) | CV và Portfolio: dòng link web kèm icon (N28: W-41, ADR-045) | `ĐẠT` (gộp 2026-11-29) |
| [GD3-23](GD3-23-admin-mau-tu-logo.md) | Admin: "Lấy màu từ logo" trong Appearance (N20: W-33, ADR-040) | `ĐẠT` (gộp 2026-11-28, tự gộp theo ADR-018) |
