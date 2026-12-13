# GD3-85 — Dọn trước đóng băng (phần không đổi giao diện công khai): đường triển khai, gói, code thừa

> **Trạng thái:** ĐÃ GIAO · **Nhánh:** `gd3/85-don-duong-trien-khai` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** không migration, không đổi giao diện công khai hay PDF → Claude tự gộp nếu review sạch.

## 1. Mục tiêu

Dự án sắp tạm dừng 6–12 tháng (MASTER_PLAN #27). Trong lúc đó người vận hành vẫn đổi ảnh và bấm **Run workflow**, nên đường triển khai không được gãy. Làm, mỗi mục một commit `wip`:

1. **CI (`.github/workflows/`):** nâng mọi action còn chạy Node 20 (`checkout`, `setup-node`, `configure-pages`, `upload-pages-artifact` / `upload-artifact`, `deploy-pages`) lên bản chính mới nhất chạy Node 24 (**kiểm trang phát hành của từng action**, không đoán số; ghi phiên bản ở mục 5); `node-version` 22 → **24** (LTS). Thêm `engines.node` vào `package.json` cho khớp. Không đổi các bước dựng.
2. **Gói:** `npm audit` về **0 lỗ hổng** (hiện 1 high, 1 moderate); chỉ nâng bản vá / phụ trong cùng bản chính (`vite`, `vitest`, gói bị cảnh báo). Không `npm audit fix --force`, không nâng bản chính.
3. **`.gitattributes`:** chuẩn hóa xuống dòng (LF trong repo) để snapshot test và `tools/ui-feedback-seen.txt` không đổi kiểu sau khi chạy. Không tạo commit đổi hàng loạt file ngoài mức cần.
4. **Test hay quá giờ:** `scripts/brand-assets.test.mjs` và `scripts/site-files.test.mjs` nâng thời hạn riêng của test đó (ví dụ 60 s); không nâng thời hạn chung.
5. **`supabase/bootstrap-admin.sql`:** thay email thật bằng chỗ giữ chỗ (`'YOUR_ADMIN_EMAIL'`) kèm một dòng chú thích phải thay trước khi chạy (MASTER_PLAN #18; repo công khai).
6. **Code CV cũ (W-75):** xóa `src/cv/renderCv.ts`, `src/cv/main.ts` và chỗ nhắc trong `documentTypography.test.ts`, **sau khi** xác nhận không trang / script / test nào nạp (nếu có nơi dùng: dừng, báo). Xóa kèm CSS chỉ hai file đó dùng nếu chứng minh được.
7. **Chữ Pre-publish check (W-61):** ảnh hỏng / lỗi bố cục đang nằm dưới "Required fixes" với câu "Required fixes block publishing" trong khi **không chặn Publish**. Sửa câu chữ cho đúng hành vi (không đổi hành vi). Chuỗi Admin tiếng Anh cố định, ví dụ tiêu đề "Fix before sharing" kèm "These do not block publishing." cho nhóm không chặn; nhóm thật sự chặn giữ câu cũ. Ghi chữ đã chọn ở mục 5.

**Không làm:** đổi schema / migration, đổi trang công khai, nâng `@supabase/supabase-js` hay `playwright` nếu không bị `audit` nêu, refactor.

## 2. Căn cứ

MASTER_PLAN #18, #24, #27; `docs/93-workflow-friction.md` W-61, W-75; [AGENTS §5, §6](../../AGENTS.md).

## 3. Nghiệm thu

- [ ] `npm audit`: 0; `npm run verify:admin` đạt; `npm run build` rồi `snapshot` → `prerender` → `site-files` → `brand-assets` chạy được dưới Node 24.
- [ ] Workflow không còn action Node 20 (kiểm sau khi gộp bằng log CI, Claude làm).
- [ ] Không còn email thật trong `supabase/bootstrap-admin.sql`.

## 5. Báo cáo của người code

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- Phiên bản action và gói (trước → sau):
- File đã xóa:
- Chữ Pre-publish đã đổi:
- `verify:admin`, `npm audit`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
