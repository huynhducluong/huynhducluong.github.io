# GD3-86 — Dọn trước đóng băng (trang công khai): mục tiêu bấm, ảnh hero cho điện thoại, thẻ chia sẻ, mô tả

> **Trạng thái:** ĐẠT (gộp 2026-12-13, người vận hành duyệt) · **Nhánh:** `gd3/86-don-trang-cong-khai` từ `main` (**sau khi GD3-85 gộp**) · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (không migration) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp:** có đổi giao diện công khai → **người vận hành duyệt**.

## 1. Mục tiêu

1. **Mục tiêu bấm ≥ 24 px (MASTER_PLAN #20, WCAG 2.5.8):** link menu trang công khai (đo cũ: 19 px ở 1024, 23 px ở 390) và mọi link / nút khác của Website dưới 24 px (đo lại bằng trình duyệt, liệt kê ở mục 5). Tăng vùng bấm bằng đệm, **không** đổi cỡ chữ, chiều cao header không đổi quá 2 px. Không tính link trong CV / Portfolio in.
2. **Ảnh chân dung hero cho điện thoại (#24):** trang chủ tải bản nhỏ hơn trên màn hẹp (`srcset` / `sizes`), tạo trong bước chụp bản tĩnh từ ảnh đã publish; ảnh gốc giữ cho màn lớn; `?lang=vi`, preview Admin và trường hợp không có bản tĩnh vẫn hiện ảnh. Mục tiêu LCP mobile < 2,5 s (Lighthouse đo 2,9 s, tiết kiệm ước 145 KiB). Nếu cần phụ thuộc mới ngoài những gì đã có (`@resvg/resvg-js`, `playwright`): **dừng, hỏi**. Không đổi ảnh trong Storage.
3. **Thẻ chia sẻ:** thêm `og:image:alt` (trang chủ đang rỗng), `og:image:width`, `og:image:height` cho ảnh chia sẻ mặc định.
4. **Mô tả CV / Portfolio:** `meta description` và `og:description` **≥ 100 ký tự** (LinkedIn cảnh báo khi ngắn hơn), ghép từ tóm tắt Professional Profile đã publish (nguồn hiện trong Admin), cắt ở ranh giới từ, ≤ 160; **không** đưa email, số điện thoại, địa chỉ (ADR-091). Không có tóm tắt thì giữ câu hiện tại. Ghi chuỗi ra thật ở mục 5.
5. **Logo trang chủ:** tên truy cập / `aria-label` của logo nhất quán giữa trang chủ và trang con.

6. **Test hay quá giờ:** `src/services/backupRepository.test.ts`, test "pages through over 1,000 rows and files" thỉnh thoảng quá 5 giây khi máy tải (review GD3-85). Nâng thời hạn riêng của test đó (60 s), vì CI quá giờ là triển khai trượt.

**Không làm:** đổi bố cục, màu, chữ hiển thị; dọn màu viết cứng; migration.

## 2. Căn cứ

`docs/ui-guidelines.md` §1–§5 và checklist §9; `docs/static-build.md`; ADR-087, ADR-088, ADR-091; [AGENTS §5](../../AGENTS.md) mục 1, 3, 6, 7.

## 3. Nghiệm thu

- [ ] Đo ở 390 / 768 / 1024 / 1440: không còn mục tiêu bấm < 24 px trên Website; header không nhảy.
- [ ] 390 px tải ảnh hero bản nhỏ; 1440 px tải bản lớn; không lỗi khi thiếu bản tĩnh.
- [ ] Thẻ và mô tả đúng trong HTML dựng sẵn.
- [ ] `verify:admin`; checklist §9 và `docs/92` §2; chụp trang chủ 390 và 1440 (không commit ảnh).

## 5. Báo cáo của người code

- Đã xong sáu bước: vùng bấm (`361d11e`), ảnh hero điện thoại (`38c307f`), thẻ chia sẻ (`bc1abab`), mô tả CV / Portfolio (`c96dfed`), tên truy cập logo (`cc0d7e6`), timeout 60 s riêng cho test ZIP lớn (`019d8cc`).
- Người code: Codex. Số token trước / sau chưa được cung cấp.
- Nhánh `gd3/86-don-trang-cong-khai`. Commit code trước review `019d8cc`.
- Mục tiêu bấm trước → sau: ở 390 px, bốn link tiêu đề thẻ Automation trên Home (tám lượt EN/VI) cao 23,52 → 27,52 px, trước sửa rộng tối thiểu 75,20 px. Quét Chromium 26 trang dựng sẵn và trang 404, 708 mục tiêu hiển thị mỗi độ rộng ở cả hai ngôn ngữ. Số mục tiêu dưới 24 px ở 390 / 768 / 1024 / 1440 lần lượt 8 / 0 / 0 / 0 → 0 / 0 / 0 / 0. Link menu đã cao 44 px ở cả bốn độ rộng. Header trước và sau đều 108 / 108 / 60 / 60 px.
- Dung lượng ảnh hero ở 390 px: 242.544 → 77.770 byte (1024 → 512 px, giảm 160,9 KiB). 1440 px tải ảnh gốc. Cả EN và VI dùng đúng bản theo độ rộng. Khung ảnh giữ 354 × 354 px ở 390 và 356 × 284,80 px ở 1440. Preview Admin và phép thử thiếu snapshot đều hiển thị ảnh gốc.
- LCP mobile trung vị 3,296 → 1,892 s, phần tử LCP là ảnh hero. Ba lần đo Chromium cho mỗi bản, cache lạnh, 390 × 844, DPR 2, trễ 150 ms, tải xuống 200.000 byte/s, CPU chậm 4×, phục vụ artifact cục bộ với request Supabase bị chặn. Đây là số đo trong môi trường thử nghiệm theo ngưỡng [LCP](https://web.dev/articles/lcp).
- Thẻ ảnh chia sẻ mặc định: alt `HUYNH DUC LUONG · BIM Coordinator - Infrastructure`, kích thước 1200 × 630. Đã kiểm HTML Home và xác nhận trang chi tiết dự án vẫn dùng ảnh riêng.
- Chuỗi thực tế trong cả `meta description` và `og:description` từ release Website `2026.12.13-175158`:
  - CV, 154 ký tự — “English CV of HUYNH DUC LUONG (BIM Coordinator - Infrastructure). BIM Coordinator with over 5 years of BIM experience, including 3 years in coordination.…”
  - Portfolio, 153 ký tự — “Portfolio of HUYNH DUC LUONG (BIM Coordinator - Infrastructure). BIM Coordinator with over 5 years of BIM experience, including 3 years in coordination.…”
- `npm run verify:admin` đạt. Đã chạy `snapshot`, `prerender`, `site-files`, `brand-assets` và kiểm artifact. Ngân sách tải đầu Admin đạt, JS 96,6 / 115,0 kB gzip và CSS 27,9 / 28,0 kB gzip.
- Chỗ cần lưu ý: snapshot dùng Chromium của Playwright có sẵn để đọc WebP và tạo bản nhỏ. Có thể dùng Chrome đã cài nếu thiếu Chromium. Nếu không thể tạo bản nhỏ, snapshot giữ ảnh gốc và ghi cảnh báo. Ảnh kiểm Home nằm ở `tmp/screenshots/gd3-86/home-390.png` và `tmp/screenshots/gd3-86/home-1440.png`.
- Câu hỏi: không.

### Checklist Website §9

| Mục | Kết quả |
|---|---|
| 1 | Đạt `verify:admin`. |
| 2 | Đạt kiểm EN/VI ở 390, 900 và 1440 px. Tab qua Home, Enter vào Automation, focus có viền 3 px. Logo Home và Automation có cùng tên truy cập trong từng ngôn ngữ. |
| 3 | Đạt. 360 px không cuộn ngang trên các trang đã quét. Ảnh Home có thuộc tính alt và link Home → Automation giữ `?lang=vi`. |
| 4 | Ngoài phạm vi. CV / Portfolio chỉ sửa metadata HTML. |
| 5 | Ngoài phạm vi theme tài liệu. |
| 6 | Đạt. Preview Homepage trong Admin hiển thị ảnh gốc và Fit ở Desktop, Laptop, Tablet, Mobile. Công tắc ngôn ngữ đồng bộ EN → VI. |
| 7 | Ngoài phạm vi layout Portfolio. |
| 8 | Ngoài phạm vi vị trí tiêu đề, header và footer Portfolio. |
| 9 | Ngoài phạm vi overlay Portfolio. |
| 10 | Ngoài phạm vi kiểu chữ và phân trang tài liệu. |

### Checklist docs/92 §2

| Mục | Kết quả |
|---|---|
| 1 | Đã đối chiếu từng mục Website §9 ở trên. |
| 2 | Đã đọc §1 và đối chiếu UI-01, UI-16 cùng các quy tắc về vùng bấm và nội dung dài. |
| 3 | Kiểm Home / Automation trong container thật, EN/VI và các cỡ preview Admin. |
| 4 | Thử tiêu đề Automation 120 ký tự trong thẻ thật, EN/VI ở 390, 900 và 1440 px. Tiêu đề xuống dòng trong thẻ và không làm trang cuộn ngang. |
| 5 | Đo vùng bấm, chiều cao header, kích thước khung hero và so tên truy cập Home với Automation như trên. |
| 6 | Mã dùng chung đã đổi: `src/site/shell.ts`, `src/site/pageModel.ts`, `src/shared/snapshot.ts`, `src/site/seoMeta.ts`, `src/styles/home.css` (dùng `--space-6` và nửa `--space-1`). Helper build dùng chung đổi ở `scripts/lib/snapshot.mjs` và `scripts/lib/brand-assets.mjs`. |
| 7 | Phát hiện vùng bấm tiêu đề Automation khi đo lại và đã xử lý trong bước 1 theo ngưỡng hiện có. |

### Bổ sung sau review vòng 1

- Đã xong hai mục sửa trong commit WIP `86ee416` trên nhánh `gd3/86-don-trang-cong-khai`.
- Ảnh hero mobile tăng từ 512 lên 768 px, dung lượng 132.398 byte (129,3 KiB), nhẹ hơn ảnh gốc 107,6 KiB. Chromium chọn bản 768 px ở 390 px, DPR 3, trong cả EN và VI. 1440 px vẫn dùng ảnh gốc. Đã kiểm bằng fixture rằng bản tạo ra không nhỏ hơn sẽ bị bỏ qua. Ảnh kiểm nằm ở `tmp/screenshots/gd3-86/home-review-390-dpr3.png`.
- LCP mobile trung vị 2,388 s, dưới mục tiêu 2,5 s. Ba lượt Chromium cục bộ với cấu hình vòng trước (DPR 2) đạt 2,392 / 2,372 / 2,388 s. Phần tử LCP vẫn là ảnh hero.
- Khi cắt mô tả ở dấu `.`, `!` hoặc `?`, giữ dấu kết câu. Chuỗi thực tế trong cả `meta description` và `og:description` từ release Website `2026.12.13-180953`:
  - CV, 153 ký tự — “English CV of HUYNH DUC LUONG (BIM Coordinator - Infrastructure). BIM Coordinator with over 5 years of BIM experience, including 3 years in coordination.”
  - Portfolio, 152 ký tự — “Portfolio of HUYNH DUC LUONG (BIM Coordinator - Infrastructure). BIM Coordinator with over 5 years of BIM experience, including 3 years in coordination.”
- 48 test liên quan đạt. `npm run verify:admin` đạt 104 file / 910 test và ngân sách Admin (JS 96,6 / 115,0 kB gzip, CSS 27,9 / 28,0 kB gzip). Đã chạy `snapshot`, `prerender`, `site-files`, `brand-assets` và kiểm HTML dựng sẵn.

## 6. Review của Claude

**Review 2026-12-13 (commit `976d2c7`): 1 vòng sửa (người vận hành chọn A).** `verify:admin` 104 file / 907 test; chuỗi dựng đạt. So ảnh ở 390 px, DPR 3: bản 512 px mềm thấy rõ ở mặt và gọng kính. Làm trên cùng nhánh, commit `wip(GD3-86 sửa): …`, bổ sung mục 5.

1. **Ảnh hero điện thoại rộng 768 px** (`MOBILE_HERO_WIDTH`), khoảng 129 KB; giữ quy tắc "không nhỏ hơn ảnh gốc thì dùng ảnh gốc". Cập nhật test; đo lại LCP mobile (mục tiêu < 2,5 s) và dung lượng, ghi mục 5.
2. **Mô tả bị `.…`:** khi `seoDescription` cắt ngắn và phần giữ lại đã kết thúc bằng dấu câu kết (`.` `!` `?`) thì không thêm `…`. Thêm test. Kiểm chuỗi CV và Portfolio thật vẫn ≥ 100 ký tự.

Theme Website xanh `#0772a4` ở lần triển khai tới là người vận hành cố ý đổi (2026-12-13), không cần làm gì.

**Review vòng 2 (2026-12-13, commit `789a739`): ĐẠT.** Diff đúng hai mục; `verify:admin` 104 file / 910 test; chuỗi dựng đạt; ảnh hero 768 px, 129,3 KB; mô tả CV / Portfolio kết thúc bằng một dấu chấm. Người vận hành duyệt gộp.
