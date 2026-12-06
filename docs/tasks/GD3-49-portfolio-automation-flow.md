# GD3-49 — Portfolio: trang công cụ "Input to Geometry" dựng lại kiểu Flow (nhóm N51)

> **Trạng thái:** ĐẠT (gộp 2026-12-06, người vận hành duyệt; một mục Nên sửa chuyển sang GD3-53) · **Nhánh:** `gd3/49-portfolio-automation-flow` từ `main` · **Ngày giao:** 2026-12-06 · **Cỡ:** Vừa (~5 file) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước 1–4, mỗi bước có commit `wip`: (1) dựng Flow đủ dữ liệu; (2) cân bố cục khi thiếu ảnh/cột; (3) rút gọn narrative ở cuối câu bằng sức chứa dùng chung; (4) cập nhật bộ chọn Admin, snapshot, đo giao diện và kiểm cuối.
- Người code · đã dùng trước / sau: Codex. Phiên này không có số đo token trước/sau.
- Nhánh, commit cuối trước báo cáo: `gd3/49-portfolio-automation-flow` · `eed2c7a`.
- File đã đổi: `src/portfolio/{renderPortfolioV2,textFit,textFit.test,layouts,layouts.test}.ts`, `src/portfolio/__snapshots__/{detailN11.test,editMarkers.test}.ts.snap`, `src/styles/{portfolio-screen,admin-documents}.css`, `src/admin/adminStyles.test.ts`. File dùng chung: `renderPortfolioV2.ts`, `textFit.ts`, `layouts.ts`, `portfolio-screen.css`, `admin-documents.css`. Không đổi token, theme, Vite, dependency, dữ liệu người vận hành hay migration.
- `verify:admin`: PASS đúng một lần từ `D:\…`; typecheck, 71 file / 581 test và build đạt. Admin initial JS 94,0 / 115,0 kB gzip; CSS 27,8 / 28,0 kB gzip. Bộ test đích trước cổng cuối: 5 file / 129 test đạt. Snapshot chỉ đổi hai bản EN/VI của `automation.input-geometry` trong mỗi bộ snapshot; Classic và Workflow không đổi.
- **Công cụ đo (mốc → sau):** mốc cũ hai ảnh khoảng 78 × 68 mm và khoảng trắng lớn; sau sửa, Chromium fixture dùng `cacheStorage` đo 8 ca EN/VI × đủ/một/không ảnh/chữ dài. Ca đủ: hai khung rộng 120 mm, tỉ lệ crop 1,333, khoảng Flow 35 mm, ba cột nội dung; ca một ảnh: một khung, không Flow, sai lệch tâm 0 mm; ca không ảnh: không figure/Flow, dải nội dung tự cân; ca chữ dài kết thúc bằng dấu câu, không dấu ba chấm giữa câu. Cả 8 ca không overflow và `findPortfolioLayoutIssues = []`. Đã mở xem 6 ảnh EN/VI của ca đủ, một và không ảnh; bố cục cân, không khung/chữ giữ chỗ; ảnh tạm đã xóa. Thumbnail Admin đo ở 1.440/1.180/820 px × comfortable/compact: không scroll ngang, option nằm trọn; ba track khoảng 29,8 / 10,4 / 29,8 px, chip 10,4 × 10,4 px, dải dưới 76,4 × 14,3 px; đã mở ảnh kiểm. `portfolio-text-fit-check` toàn bộ còn báo lỗi đã có từ trước ở layout Workflow (EN 9 clamp, VI 6 clamp, trang 24–26), trùng kết quả GD3-47 và ngoài phạm vi vì đề bài cấm đổi Workflow; các ca Flow riêng đều đạt như số đo trên. `portfolio-detail-check` và `portfolio-video-link-check` chưa chạy theo quyền tùy chọn của đề bài; Claude chạy khi review.
- **Checklist `ui-guidelines` §9:** (1) PASS `verify:admin`. (2) Không đổi Website; kiểm tài liệu EN/VI trong Chromium. (3) Không đổi Website/link/alt. (4) Các trang Flow A4 ngang có overflow = false và issue rỗng; chưa mở hộp thoại Chrome Print hay xuất PDF riêng, Claude kiểm khi review. (5) Không đổi theme; renderer dùng token tài liệu, fixture kiểm trên theme hiện tại; Claude kiểm thêm preset sáng/tối khi review. (6) Admin preview dùng cùng renderer; thumbnail và option đã đo, không đổi zoom Fit. (7) PASS EN/VI với đủ, thiếu ảnh và chữ dài; không chạm header/footer, issue rỗng. (8) Kicker/tiêu đề giữ khung Automation hiện có; không rail. (9) Ảnh vẫn qua renderer/overlay chung; vị trí Flow không phụ thuộc overlay. (10) Chỉ dùng token kiểu chữ tài liệu; không đổi CV/Cover Letter, không phát sinh lỗi layout Flow.
- **Checklist `admin-ui-guidelines` §14:** (1) PASS. (2) Chỉ thay option Portfolio, giữ cùng cấu trúc option anh em; khác biệt thumbnail là chủ ý để mô tả Flow. (3) PASS comfortable/compact. (4) PASS 1.440/1.180/820 px. (5) Không thêm điều khiển; radio và tên truy cập hiện có giữ nguyên. (6) Không thêm dropdown. (7) Không đổi dialog. (8) Preview/output tiếp tục dùng cùng renderer; không đổi trạng thái lưu. (9) Copy option cố định nằm trọn ở cả sáu ca đo; narrative dài được kiểm riêng. (10) Không thêm trường/card. (11) Không đổi điều hướng/reveal. (12) Không chạm hàng form/toggle. (13) Không chạm upload/pending. (14) Không chạm selection heading. (15) Giữ ba option layout hiện có, không thêm lựa chọn. (16) Không chạm disclosure/nhãn bắt buộc.
- **Checklist `docs/92` §2:** (1) hai checklist guideline ghi trên. (2) Áp UI-16 (ghi từng mục), UI-19 (mở ảnh và đo phần nhìn thấy), UI-21 (không clamp/chữ giữ chỗ) và UI-22 (sức chứa 240 ký tự khai báo một chỗ, test ca đầy nhất). (3) Đo renderer thật trong trang A4 và bộ chọn Admin ở hai density; các trạng thái dữ liệu đủ/một/không ảnh đều có fixture. (4) Thử narrative dài ở cả EN/VI và dải ba cột đầy đủ. (5) Số đo vị trí/tỉ lệ/issue ghi trên. (6) File dùng chung ghi trên. (7) Không phát hiện lỗi UI mới; lỗi Workflow là tồn tại trước và không do thay đổi này.
- Chỗ làm khác đề bài và lý do: không. Không sửa Classic/Workflow, không thêm crop, không migration. Hai kiểm tra cần đăng nhập được để Claude review theo đúng phần tùy chọn của đề bài.
- Câu hỏi: không.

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
