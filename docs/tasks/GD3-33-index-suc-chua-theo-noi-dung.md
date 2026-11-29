# GD3-33 — Portfolio index: sức chứa Classic / Editorial theo nội dung thật (nhóm N35)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-31) · **Nhánh:** `gd3/33-index-suc-chua-theo-noi-dung` từ `main` · **Ngày giao:** 2026-11-29 · **Cỡ:** Nhỏ (~3 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi:
- `verify:admin`:
- Công cụ đo (số mục mỗi trang trước → sau):
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
