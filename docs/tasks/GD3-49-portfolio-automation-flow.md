# GD3-49 — Portfolio: trang công cụ "Input to Geometry" dựng lại kiểu Flow (nhóm N51)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-48) · **Nhánh:** `gd3/49-portfolio-automation-flow` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** đổi PDF và trang công khai → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

Sổ #74 (W-100), [ADR-066](../../decisions/ADR-REGISTER.md) phương án A. Layout `automation.input-geometry` hiện in hai ảnh nhỏ (~78 × 68 mm) cạnh nhau và để trống gần một phần ba trang.

**Demo đã chốt** (ảnh trong thư mục `D:\wt\demo-automation\`, ngoài repo; người vận hành có thể gửi lại): trang A4 ngang, vùng nội dung ~275 × 129 mm bên dưới khối tiêu đề (kicker, tên công cụ, tagline):

```text
┌──────────────────────┐   ┌──────────────────────┐
│  khung ảnh 4 : 3      │ ► │  khung ảnh 4 : 3      │     hai khung ~120 × 90 mm,
│  01 / Tool input …    │   │  02 / Generated …     │     chip mũi tên giữa (~25 mm)
└──────────────────────┘   └──────────────────────┘
──────────────────────────────────────────────────────
 THE CHALLENGE        THE APPROACH         BUILT WITH
 chữ …                chữ …                [C#] [Revit API] …
```

## 2. Căn cứ

- `docs/ui-guidelines.md` §6 (đoạn "Trang công cụ Input to Geometry"), §8.1 – §8.4, ADR-062 (không chữ giữ chỗ, chữ rút gọn ở cuối câu), `docs/92-ui-rules.md`, [AGENTS §5](../../AGENTS.md) mục 1, 3, 4, 8.
- Mã: trình dựng `automation.input-geometry` trong `src/portfolio/renderPortfolioV2.ts` (`portfolio-automation--geometry`, `portfolio-automation__geometry-grid`, `portfolio-automation__media-pair`, `portfolio-automation__brief`, `portfolio-tags`), `src/styles/portfolio-screen.css`, `src/portfolio/textFit.ts` (`data-portfolio-fit-container` / `data-portfolio-fit-text`, GD3-44), `src/portfolio/layouts.ts` (mô tả và hình thu nhỏ của layout trong bộ chọn Admin).
- **Khổ crop:** dùng khổ `landscape` 4 : 3 **có sẵn** của ảnh công cụ; **không** thêm khổ mới (bảng crop có ràng buộc, cần migration).

## 3. Phạm vi

1. **Bố cục Flow** như trên cho mọi công cụ dùng layout này: hai khung 4 : 3 bằng nhau, khoảng cách ~35 mm, chip tròn mũi tên và nhãn "Input → Geometry" ở giữa (nhãn qua `copy` EN / VI: "Input → Geometry" / "Đầu vào → Hình học"), dải ba cột bên dưới cách khung ảnh ~6 mm, có đường kẻ mảnh `--document-border` phía trên dải. Dùng token `--document-*`, tái dùng kiểu khung ảnh, kicker, thẻ công nghệ đã có (không màu hay cỡ chữ cứng).
2. **Thiếu dữ liệu (ADR-062):** chỉ một ảnh → khung đó đứng giữa vùng ảnh, **không** chip mũi tên; không ảnh → ẩn cả hàng ảnh, dải ba cột chiếm trang và căn lại cho cân; thiếu Challenge hoặc Approach hoặc Built with → dải co còn hai / một cột (không ô trống). Không in khung "coming soon" ở bản xuất; Admin preview vẫn nhắc như hiện nay.
3. **Chữ trong dải ba cột** dài thì tự rút gọn ở cuối câu bằng cơ chế `fitPortfolioText` đã có (đặt `data-portfolio-fit-container` / `data-portfolio-fit-text`); khai báo sức chứa ở một chỗ, có test; không "…" giữa câu.
4. **Admin:** mô tả và hình thu nhỏ của layout trong bộ chọn đúng kiểu mới.
5. Test thuần (đủ / thiếu ảnh, thiếu cột, chữ dài); snapshot cập nhật có chủ ý (khác biệt chỉ ở layout này); `verify:admin`; checklist `ui-guidelines` §9 và `docs/92` §2; ảnh trang (EN và VI, đủ ảnh, một ảnh, không ảnh) — mở xem. `portfolio-detail-check` và `portfolio-video-link-check` cần đăng nhập Admin: **không bắt buộc**, ghi chưa chạy; Claude chạy khi review. `findPortfolioLayoutIssues` phải rỗng ở mọi trường hợp trên.

**Không làm:** đổi layout Classic / Workflow; khổ crop mới; migration; đổi dữ liệu của người vận hành (ảnh thử "coming soon" và "Test tool" là chủ ý).

## 3b. Các bước (commit `wip` mỗi bước)

1. Trình dựng + CSS bố cục đủ dữ liệu. 2. Thiếu dữ liệu (một ảnh, không ảnh, thiếu cột). 3. Chữ dài tự rút gọn. 4. Bộ chọn Admin, test, `verify:admin`, báo cáo.

## 4. Tiêu chí nghiệm thu

- [ ] Đủ ảnh: hai khung 4 : 3 + mũi tên + dải ba cột, không còn khoảng trắng lớn; `findPortfolioLayoutIssues` rỗng, EN và VI.
- [ ] Một ảnh, không ảnh, thiếu cột: bố cục cân, không ô trống, không khung giữ chỗ trong bản xuất.
- [ ] Chữ dài trong dải ba cột không tràn, kết thúc ở cuối câu.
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

### Review 1 (2026-12-06, `ca5b1e8`)

- **Token:** Codex không ghi số trước / sau; dự báo 12 – 30 %.
- **`verify:admin` đạt:** 71 file / 581 test, JS 94,0 / 115,0 kB, **CSS 27,8 / 28,0 kB** (chỉ còn 0,2 kB; xem "Ghi nhận").
- **Đã đo (dữ liệu publish thật, ép layout `automation.input-geometry` trong bộ nhớ, không đăng nhập, không ghi gì):** EN và VI, ba công cụ: hai khung ảnh rộng **120 mm** cạnh nhau, chip mũi tên "Input → Geometry" / "Đầu vào → Hình học" ở giữa, dải ba cột (Challenge · Approach · Built with) bên dưới; chữ trong dải **không bị rút gọn** (dưới 240 ký tự) và đều kết thúc ở cuối câu; **`findPortfolioLayoutIssues` rỗng** (ba trang Workflow 24 – 26 báo lỗi trước đây **biến mất** vì layout đổi); không chữ giữ chỗ. Ảnh trang đủ ảnh (EN) và không ảnh (VI) đã mở xem: trang đủ ảnh lấp đầy, hết khoảng trắng lớn của W-100.
- **Phải sửa:** không.
- **Nên sửa (1):** trang **không có ảnh** (ca VI, công cụ "BIM Classification Engine"): dải ba cột cỡ chữ nhỏ nằm giữa trang, **trên và dưới đều trống khoảng 60 mm**: vẫn thừa trắng, đúng thứ W-100 phàn nàn. Gợi ý: với ca không ảnh tăng cỡ chữ ba cột (một bậc `--document-type-*`) và dồn lên sát tiêu đề, hoặc xếp ba cột thành hàng lớn hơn; không đổi ca đủ ảnh.
- **Ghi nhận:** (1) khung ảnh thứ hai trong ca đủ ảnh là ảnh thử "coming soon" của người vận hành (chủ ý, không phải lỗi). (2) **Ngân sách CSS Admin chỉ còn 0,2 kB** (27,8 / 28,0): GD3-50 (Overview) và các đề bài Admin sau không được thêm CSS đáng kể; nếu cần, nén CSS cũ hoặc tăng trần có ADR. (3) Dải ba cột cố định trần 240 ký tự mỗi cột (UI-22 đã khai báo một chỗ).
- **Cần người vận hành chốt:** duyệt gộp (đổi PDF và trang công khai).
- Kết luận: **ĐẠT, một mục Nên sửa, chờ duyệt.**
