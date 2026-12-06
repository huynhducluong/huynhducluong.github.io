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

(chưa review)
