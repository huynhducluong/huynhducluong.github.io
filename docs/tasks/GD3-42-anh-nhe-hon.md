# GD3-42 — Ảnh nhẹ hơn: nén khi tải lên, nhớ lâu, nén lại ảnh cũ (nhóm N44)

> **Trạng thái:** GIAO CODE (làm **sau** GD3-43) · **Nhánh:** `gd3/42-anh-nhe-hon` từ `main` · **Ngày giao:** 2026-12-01 · **Cỡ:** Vừa (~8 file) · **Người đang code:** Claude — cửa sổ code (hoặc Codex)
> **Gộp (ADR-018):** đổi chất lượng ảnh trên web và PDF → **cần người vận hành duyệt**. Dự kiến **không có migration**; nếu cần thì **dừng, báo**.
> **Hạn:** nên xong trước **2026-12-27** (kỳ tính mới). Biểu đồ Usage cho thấy nguồn tốn chính là công cụ đo (đã sửa), nên không gấp; mục tiêu chính còn lại là người xem không phải tải 25 MB.

## 1. Mục tiêu

[ADR-059](../../decisions/ADR-REGISTER.md) (W-78). Đo trên web thật 2026-12-01, một lượt xem không có cache: `/portfolio/` **25,4 MB** (41 ảnh, nhiều PNG 1,48 MB), trang chủ **6,2 MB**, `/cv/` 0,25 MB; `cache-control: max-age=3600`.

Đích: `/portfolio/` **≤ 8 MB**, trang chủ **≤ 2,5 MB**, ảnh trong PDF không xấu đi nhìn thấy được.

## 2. Căn cứ

- `docs/architecture.md` (media, publish), `docs/coding-conventions.md`; [AGENTS §5](../../AGENTS.md) và phần **Supabase**.
- Tải lên: `src/admin/main.ts` (`uploadImages`, ảnh dự án / công cụ lên **nguyên file**, tối đa 5 MB), `src/services/profilePhotoRepository.ts`, các crop (`projectCoverCropRepository.ts`, `portfolioMediaCropRepository.ts`, đã là WebP), `credentialRepository.ts` (preview công khai).
- Bản đã publish (`*_releases.payload`) giữ đường dẫn ảnh cũ; `removeUnreferencedStoragePaths` + RPC `release_references_storage_path` (`src/services/adminSystemRepository.ts`) chặn xóa file còn được dùng.

## 3. Phạm vi

**Làm:**

1. **Nén khi tải lên** (ảnh dự án, công cụ, ảnh hồ sơ): cạnh dài ≤ 2400 px (đủ ~200 dpi trên A4 ngang), không phóng to ảnh nhỏ; ảnh đã nhỏ và nhẹ thì giữ nguyên; xoay đúng theo EXIF; ảnh trong suốt không bị nền đen; `file_size` / `mime_type` ghi theo file đã nén. Một hàm thuần dùng chung, có test.
2. **Chọn định dạng bằng số đo:** thử JPEG và WebP trên ≥ 3 ảnh thật (render cầu, ảnh chụp màn hình có chữ nhỏ), ghi dung lượng và **dung lượng PDF Portfolio** (Chrome nhúng thẳng JPEG nhưng có thể mã hóa lại WebP làm PDF to ra). PDF không được nặng hơn hiện tại.
3. **Nhớ lâu:** mọi file tải lên bucket **công khai** đặt `cacheControl: "31536000"` (đường dẫn là UUID, `upsert: false`). Bucket riêng tư không đổi.
4. **Nén lại ảnh cũ** từ Admin (mục hệ thống / Dashboard): liệt kê số ảnh nặng và tổng MB, một hành động "Optimize images" có xác nhận và tiến trình; **tạo file mới rồi cập nhật đường dẫn của dòng**, **không xóa file cũ**, không đổi thứ tự, alt, caption, crop; chạy lại được (bỏ qua ảnh đã tối ưu); một ảnh lỗi không dừng cả lượt; sau cùng nhắc Publish lại Website / CV / Portfolio.
5. `scripts/admin-screenshots.mjs`: bọc trình duyệt bằng `cacheStorage` (`tools/lib/storage-cache.mjs`).
6. Kiểm: bộ dọn file rác (Trash / cleanup) **không xóa** file cũ mà bản đã publish còn dùng.

**Không làm:** đổi bố cục; lazy-load hay đổi cách trang tải ảnh (ghi đề xuất nếu thấy đáng); migration; dependency mới.

**Quy tắc đo:** đo bằng công cụ có sẵn (đã dùng cache); phép đo dung lượng thật chạy **ít lần** và ghi số MB đã tải (`PF_CACHE_LOG=1`). Người code **không** bấm "Optimize images" trên dữ liệu thật: thử bằng dữ liệu giả / test; người vận hành chạy sau khi duyệt gộp.

## 4. Tiêu chí nghiệm thu

- [ ] Ảnh mới tải lên: cạnh dài ≤ 2400 px, `max-age=31536000`; bảng dung lượng trước / sau của ảnh thử trong mục 5.
- [ ] "Optimize images" không xóa file, chạy lại không làm gì thêm; test cho lỗi giữa chừng.
- [ ] `npm run verify:admin` đạt (từ `D:\…`), trong ngân sách bundle.
- [ ] Mục 5 ghi **các bước người vận hành** (chạy Optimize, Publish lại, kiểm).

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- `verify:admin`:
- Số đo dung lượng (ảnh thử, PDF; định dạng chọn và lý do):
- **Checklist giao diện từng mục:**
- Bước cho người vận hành:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
