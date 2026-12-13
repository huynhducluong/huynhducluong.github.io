# GD3-85 — Dọn trước đóng băng (phần không đổi giao diện công khai): đường triển khai, gói, code thừa

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/85-don-duong-trien-khai` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong 7 bước.
  1. `961e304` chuyển workflow Pages và `engines.node` sang Node 24. Thứ tự các lệnh dựng giữ nguyên.
  2. `335b9e9` nâng Vite, Vitest và fflate trong cùng bản chính. Test ZIP đạt 43/43.
  3. `1f65969` đặt `* text=auto eol=lf`. `tools/ui-feedback-seen.txt` hiện `i/lf` và `w/lf`. Hash của blob đối chiếu với working tree trùng nhau. Commit bước này chỉ thêm `.gitattributes`.
  4. `b90710d` đặt timeout 60 giây riêng cho test tích hợp trong `brand-assets.test.mjs` và `site-files.test.mjs`. Chạy chung hai file đạt 13/13.
  5. `02c6de4` thay email thật trong `bootstrap-admin.sql` bằng `YOUR_ADMIN_EMAIL` và ghi chú phải thay trước khi chạy. Kiểm tệp SQL cục bộ.
  6. `8046007` xóa `src/cv/main.ts` và `src/cv/renderCv.ts`. Entry từ `cv/index.html` là `src/cv/dynamicMain.ts`. Test typography bỏ đúng tham chiếu entry cũ. Glob của `uploadCache.test.ts` đọc source thô và tìm được 0 lời gọi upload trong hai file đó. Năm file test liên quan đạt 39/39. Các stylesheet của entry cũ đều được entry CV hiện tại nạp.
  7. `811d69c` sửa Pre-publish check trong CV và Portfolio. Nhóm **Fix before sharing** có câu **These do not block publishing.** cho ảnh hỏng và lỗi bố cục preview. Nhóm **Required fixes** và câu **Required fixes block publishing; recommendations do not.** tiếp tục mô tả validation nội dung. Test ảnh, validation và dialog đạt 51/51.
- Người code là Codex. Số token trước và sau chưa được cung cấp.
- Nhánh `gd3/85-don-duong-trien-khai`. Commit wip cuối `811d69c`, tiếp theo là commit báo cáo mục 5.

| Action hoặc gói | Trước → sau | Release đối chiếu |
|---|---|---|
| `actions/checkout` | `v4` → `v7` | [v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1) |
| `actions/setup-node` | `v4` → `v7` | [v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0) |
| `actions/configure-pages` | `v5` → `v6` | [v6.0.0](https://github.com/actions/configure-pages/releases/tag/v6.0.0) |
| `actions/upload-pages-artifact` | `v3` → `v5` | [v5.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0) |
| `actions/upload-artifact` bên trong action Pages | `v4` → `v7.0.0` | [v7.0.0](https://github.com/actions/upload-artifact/releases/tag/v7.0.0), [v7.0.2 mới nhất của cùng bản chính](https://github.com/actions/upload-artifact/releases/tag/v7.0.2) |
| `actions/deploy-pages` | `v4` → `v5` | [v5.0.1](https://github.com/actions/deploy-pages/releases/tag/v5.0.1) |
| Node trong workflow | 22 → 24 | [Node 24 LTS](https://nodejs.org/en/about/previous-releases) |
| `vite` | 8.3.1 → 8.4.2 | [v8.4.2](https://github.com/vitejs/vite/releases/tag/v8.4.2) |
| `vitest` | 5.0.3 → 5.1.2 | [v5.1.2](https://github.com/vitest-dev/vitest/releases/tag/v5.1.2) |
| `fflate` | 0.8.2 → 0.8.4 | [v0.8.4](https://github.com/101arrowz/fflate/releases/tag/v0.8.4) |

- Đã kiểm metadata các action trực tiếp dùng `node24`. Action Pages là composite, gọi `upload-artifact` v7.0.0 theo SHA của bản phát hành. Artifact `dist` của lượt dựng không có tệp ẩn. [Metadata của upload-pages-artifact v5](https://github.com/actions/upload-pages-artifact/blob/v5.0.0/action.yml)
- `verify:admin` đạt với Node `v24.18.0`, Vitest mặc định và 903/903 test trong 104 file. Admin JS 96,6 / 115,0 kB gzip, CSS 27,9 / 28,0 kB gzip. `npm audit` từ 2 xuống 0 lỗ hổng.
- Chuỗi dựng dưới Node 24 đạt sau build. `snapshot` lấy 83 ảnh (15,14 MB), `prerender` dựng 26 trang Website, `site-files` sinh tệp khám phá và metadata, `brand-assets` sinh 4 tài nguyên và cập nhật 31 file HTML. Artifact ở `dist/` cục bộ. Log workflow GitHub thuộc lượt kiểm sau gộp.
- Chromium dùng phiên Admin và chặn đường ghi. Giả lập ảnh hỏng ở CV và Portfolio xác nhận ảnh nằm trong **Fix before sharing**. Portfolio vẫn mở được hộp xác nhận Publish. Đã đóng hộp xác nhận bằng Escape và bộ kiểm ghi nhận 0 yêu cầu ghi. Ảnh kiểm Portfolio đã mở xem ở `tmp/screenshots/gd3-85/`.

**Checklist Admin §14**

1. Đạt cổng `verify:admin`.
2. CV và Portfolio dùng cùng renderer và cùng copy. Homepage chỉ có các nhóm hiện hữu vì không dùng nhóm kiểm preview của tài liệu.
3. Đã đo dialog Portfolio ở hai mật độ comfortable và compact.
4. Đã đo tại 1440, 1180 và 768 px. Dialog rộng 544 px và các tiêu đề nằm trong khung.
5. Đã mở dialog bằng Enter, đóng bằng Escape và thấy vòng focus trên nút Close. Các điều khiển hiện hữu giữ tên truy cập.
6. Dropdown ngoài phạm vi.
7. So với Pre-publish của Homepage, dialog cùng rộng 544 px và bo góc 20 px. Header, nút Close và thứ tự footer của dialog tài liệu giữ nguyên.
8. Tạo và lưu preview ngoài phạm vi thay đổi.
9. Đã kiểm thông báo giả lập có từ dài 140 ký tự ở 768 px. Nội dung xuống dòng trong hàng, không tràn ngang. Ảnh lỗi và khuyến nghị thực đều đọc được.
10. Field, card và quy tắc disabled ngoài phạm vi thay đổi.
11. Đã thử đường focus hiện hữu qua Enter và Escape. Thay đổi chỉ ở nội dung trong dialog.
12. Hàng form ngoài phạm vi.
13. Danh sách upload và pending ngoài phạm vi.
14. Danh sách chọn và số đếm ngoài phạm vi.
15. Segmented control ngoài phạm vi.
16. Disclosure group ngoài phạm vi.

**Checklist `docs/92` §2**

1. Đã đối chiếu đủ 16 mục Admin ở trên.
2. Đã áp dụng UI-01, UI-02, UI-14, UI-16 và UI-19 khi đo dialog trong Admin thật, so cạnh Homepage và mở ảnh.
3. Đã kiểm dialog khi ảnh lỗi, lúc mở bằng bàn phím và lúc đóng hộp xác nhận Publish.
4. Dùng thông báo giả lập dài 140 ký tự để kiểm danh sách lỗi preview.
5. Độ rộng dialog ở ba cỡ là 544 px. `scrollWidth` của nội dung và tiêu đề không vượt `clientWidth`.
6. Renderer thay đổi là `src/admin/profileDocumentWorkspace.ts`. Không có bản sửa stylesheet, token hoặc Vite config.
7. Thay đổi xử lý đúng lỗi câu chữ đã ghi ở W-61. Chưa phát hiện lỗi giao diện mới trong dialog được đo.

- Phạm vi theo đề bài. Copy và cách nhóm lỗi của dialog là phần thay đổi trên Admin. Điều kiện Publish vẫn dùng validation nội dung hiện hữu.
- Câu hỏi. —

## 6. Review của Claude

**Review 2026-12-13 (commit `1e83b5a`): ĐẠT.** Diff đúng bảy mục; `npm audit` 0; không còn CRLF trong index; chuỗi `build → snapshot → prerender → site-files → brand-assets` chạy đạt dưới Node 24.18.0; không còn nơi nào nạp code CV cũ. `verify:admin`: một test có từ GD3-83 (`backupRepository`, trang hơn 1.000 dòng và tệp) thỉnh thoảng quá giờ 5 giây khi máy tải, chạy lại 903/903 đạt; chuyển sang GD3-86 để nâng thời hạn. Log CI sau gộp xem ở changelog MASTER_PLAN.
