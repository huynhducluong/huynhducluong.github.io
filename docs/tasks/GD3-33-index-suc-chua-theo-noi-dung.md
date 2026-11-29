# GD3-33 — Portfolio index: sức chứa Classic / Editorial theo nội dung thật (nhóm N35)

> **Trạng thái:** ĐẠT (gộp 2026-11-29, người vận hành duyệt) · **Nhánh:** `gd3/33-index-suc-chua-theo-noi-dung` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi đầu ra PDF → **cần người vận hành duyệt**. Không có migration.

## 1. Mục tiêu

[ADR-051](../../decisions/ADR-REGISTER.md) (Sổ #57, W-59): Classic (10) và Editorial (8) còn trống nhiều vì sức chứa đo theo tên dài nhất; tên thật ngắn.

## 2. Căn cứ

- `docs/ui-guidelines.md` §8.4; GD3-26 (`PORTFOLIO_INDEX_CAPACITY`, `portfolioIndexPages` trong `layouts.ts`; `renderIndex`), `tools/portfolio-index-check.mjs` (có `--probe`).
- Số đo cũ: Classic đáy mục thấp nhất ở sức chứa 174,3 mm (vượt một mục 198), tức trường hợp xấu nhất mới chạm đáy; dữ liệu thật 19 dự án chỉ dùng ~55 % (Classic), ~70 % (Editorial) chiều cao.

## 3. Phạm vi

**Làm:**

1. Chia trang theo **chiều cao ước tính của từng mục** (số dòng tiêu đề và dòng meta suy từ độ dài ký tự và độ rộng cột đã đo; có khoảng an toàn), tối thiểu 10 (Classic) / 8 (Editorial) mỗi trang như hiện nay, tối đa đo trên trang thật; **tất định** (cùng dữ liệu → cùng kết quả, không phụ thuộc trình duyệt). Classic giữ thứ tự trái → phải từng hàng.
2. Visual Grid giữ 12. Một trang vẫn không có "(k/n)".
3. Mở rộng `portfolio-index-check`: dữ liệu tên ngắn (như thật), tên dài, hỗn hợp, EN / VI; không trang nào tràn; ghi số mục mỗi trang. **Mốc trước khi sửa ghi vào mục 5.**
4. Test thuần (ước dòng, chia trang, giới hạn tối thiểu / tối đa), snapshot cập nhật có chủ ý; checklist §9 và `docs/92` §2 (mở ảnh).

**Không làm:** đổi cỡ chữ / khoảng cách; Visual Grid; migration; dependency mới.

## 4. Tiêu chí nghiệm thu

- [ ] Dữ liệu thật: Classic / Editorial chứa nhiều hơn hiện nay (ghi số), không tràn; tên dài ~105 ký tự vẫn không tràn.
- [ ] `portfolio-index-check` All PASS; `verify:admin` đạt (từ `D:\…`).

## 5. Báo cáo của người code

- Đã xong bước: 1 (một bước, đủ phạm vi §3).
- Người code · đã dùng trước / sau: Claude — cửa sổ code (Sonnet 5.5) · không xem được bảng token từ trong phiên.
- Nhánh, commit cuối: `gd3/33-index-suc-chua-theo-noi-dung`, code `0274416` (sau đó chỉ commit báo cáo này).
- File đã đổi:
  - `src/portfolio/indexFit.ts` (mới): ước số dòng và chiều cao từ chuỗi in ra + số đo trang A4; chia trang.
  - `src/portfolio/layouts.ts`: `PORTFOLIO_INDEX_CAPACITY` giờ là mức tối thiểu; `PORTFOLIO_INDEX_MAXIMUM` 16 / 12 / 10; `portfolioIndexPages` và `portfolioPageCount` nhận ngôn ngữ.
  - `src/portfolio/renderPortfolioV2.ts` (dùng chung dòng meta với bộ ước lượng; truyền ngôn ngữ), `src/admin/profileDocumentWorkspace.ts` (một dòng: số trang ban đầu theo ngôn ngữ preview).
  - Test `indexPages.test.ts` + snapshot (2 snapshot Classic / Editorial đổi có chủ ý: dữ liệu mẫu cần 17 / 11 mục mới sang trang hai). `tools/portfolio-index-check.mjs`.
  - Không đổi CSS, cỡ chữ, khoảng cách, token, `vite.config.ts`; không migration, không dependency.
- `verify:admin`: đạt từ `D:\…`, 50 file / **414 test**; Admin JS 92,8 / 115,0 kB, CSS 27,1 / 28,0 kB (gzip).
- Công cụ đo (số mục mỗi trang trước → sau; EN và VI như nhau):

| Dữ liệu | Classic trước → sau | Editorial trước → sau |
|---|---|---|
| **Thật, 19 dự án** | 10 + 9 → **16 + 3** (đáy 183 mm) | 8 + 8 + 3 → **10 + 9** (đáy 178 mm) |
| Tên ngắn như thật, 40 | 10 × 4 → 16 + 16 + 8 | 8 × 5 → 10 × 4 |
| Tên ~105 ký tự, 40 | 10 × 4 → 12 + 12 + 12 + 4 | 8 × 5 → 8 × 5 |
| Xấu nhất (dài + video), 40 | 10 × 4 → 10 × 4 | 8 × 5 → 8 × 5 |

  - `portfolio-index-check`: **All PASS** (99): mốc trước khi sửa cũng All PASS với bộ cũ (đáy ở mức 10 / 8: 151,8 – 174,3 mm Classic, 159,3 – 183,3 mm Editorial). Thêm bộ "short", "long", 6 bộ ngẫu nhiên cố định; phép `estimate`: chiều cao ước tính chưa lần nào thấp hơn thật (dư nhỏ nhất +0,1 mm). Không trang nào chạm dải dưới; PDF đúng số trang.
  - `--probe`: 10 / 8 mục xấu nhất vẫn vừa. `portfolio-video-link-check`: All PASS.
  - Tối đa 16 / 10 là giới hạn vật lý đo được với mục một dòng (hàng thứ 9 Classic / mục thứ 11 Editorial vượt trang).
- Checklist `ui-guidelines` §9: 1 đạt. 4: Print preview đúng số trang (công cụ in PDF; dữ liệu thật `portfolioPageCount` = số trang dựng, không lỗi layout). 5: không đổi màu. 6: preview Admin dùng cùng renderer; **không mở Admin để xem**. 7: Classic / Editorial EN và VI, dữ liệu thật và dài: không lỗi layout, không chạm header / footer. 8: kicker và tiêu đề không đổi vị trí. 9, 10: không đổi. 2, 3: Website không đổi.
- `docs/92` §2: UI-19 đã mở xem ảnh: Classic EN trang 1 và VI trang 2 (thật), Editorial VI trang 1 (thật), Classic VI tên dài trang 1. Dữ liệu dài: có (trên). Số đo: trên. File dùng chung: `layouts.ts`. Lỗi mới: xem ghi nhận.
- Chỗ làm khác đề bài và lý do:
  - **Số trang index phụ thuộc ngôn ngữ:** chuỗi VI dài hơn thì bản VI có thể nhiều trang hơn bản EN. Dữ liệu thật hiện hai bản giống nhau. Vẫn tất định theo dữ liệu + ngôn ngữ.
  - Bộ dữ liệu ngẫu nhiên chỉ chạy cho Classic / Editorial (xem ghi nhận).
- Ghi nhận ngoài phạm vi (nên vào sổ vướng mắc): **Visual Grid** (không đổi) tràn dải dưới (đáy 199,5 – 203,1 mm) khi địa điểm và vai trò đều dài với nhiều chữ rộng (bộ ngẫu nhiên 2, 4, 5, 6; thẻ 12 mục). Admin có báo qua `findPortfolioLayoutIssues`. Dữ liệu thật không bị.
- Lưu ý bảo trì: bộ ước lượng bám số đo CSS hiện tại (cột 114 / 94,5 mm Classic, 169 / 153,5 mm Editorial, cỡ 9 / 7 pt). Đổi CSS hoặc phông của index thì phải chạy lại `portfolio-index-check`; phép `estimate` sẽ báo nếu lệch.
- Cần Claude ghi vào docs khi review: `ui-guidelines` §8.4 (tối đa 16 / 10, số trang theo ngôn ngữ).
- Câu hỏi: không.

## 6. Review của Claude

- Ngày, commit đã review: 2026-11-29, `344ca03` (dev server cổng 5199).
- **Token:** dự báo ~6 % (4 – 9 %); người vận hành báo **47 % → 51 % = ~4 %**.
- **Checklist (UI-16, UI-19; ui-guidelines §9, docs/92 §2):** `verify:admin` **414** test, Admin CSS 27,1 / 28,0 kB; `portfolio-index-check` và `portfolio-edit-markers-check` All PASS. **Dữ liệu thật, đo trên trình dựng:** Classic **16 + 3** (số 01 – 16, 17 – 19), Editorial **10 + 9** (01 – 10, 11 – 19), EN và VI như nhau, tổng 26 trang, 0 vấn đề bố cục ở trang index. **Ảnh đã mở:** Classic trang 1 và 2, Editorial trang 1: trang đầu đầy, không chạm chân trang, tiêu đề "(1/2)".
- **Phải sửa:** không. **Nên sửa:** không.
- **Ghi nhận:** (1) Classic trang 2 chỉ 3 mục (lấp đầy trang đầu trước, đúng ADR-051). (2) Bản VI và EN có thể khác số trang khi chuỗi VI dài. (3) Visual Grid có thể tràn chân trang khi địa điểm và vai trò rất dài: có sẵn, ghi W-64.
- **Cần người vận hành chốt:** **duyệt gộp** (đổi đầu ra PDF).
- Kết luận: **ĐẠT, CHỜ DUYỆT**.
