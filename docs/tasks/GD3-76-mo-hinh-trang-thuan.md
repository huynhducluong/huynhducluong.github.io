# GD3-76 — Bản tĩnh, bước 3a: tách "mô hình trang" thuần của năm trang Website (không đổi hiển thị)

> **Trạng thái:** ĐẠT (gộp 2026-12-13, Claude tự gộp theo ADR-018) · **Nhánh:** `gd3/76-mo-hinh-trang-thuan` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (~12 file: năm trang, `shell.ts`, test; **không migration**, **không đổi giao diện**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
> **Gộp (ADR-018):** không đổi giao diện công khai nếu đúng đề bài, nhưng **đụng cả năm trang công khai** → Claude chạy bản so sánh HTML trước / sau trên bản dựng thật; đủ điều kiện Claude tự gộp nếu review sạch và so sánh **giống hệt**. Không migration.

## 1. Mục tiêu

[docs/static-build.md](../static-build.md) bước 3, [ADR-087](../../decisions/ADR-REGISTER.md) (D2 A). Để dựng trước HTML lúc build (GD3-77) bằng **Node, không cần trình duyệt**, phần tạo HTML của năm trang (`src/main.ts` trang chủ, `src/pages/{projects,project,tools,tool}.ts`) phải là **hàm thuần**: nhận dữ liệu và ngữ cảnh, trả chuỗi; không đọc `window`, `document`, `location`. Hiện mỗi trang trộn dựng HTML với `document.title`, `document.documentElement.lang`, `window.location`, `applyWebsiteTheme` (đặt biến CSS lên `document`), nên không chạy được ngoài trình duyệt và không thể xuất `<title>`, `description` cho từng trang.

**Yêu cầu cứng: hiển thị trên trình duyệt không đổi một ký tự** (so sánh HTML trước / sau, mục 3 bước 1 và 6).

## 2. Căn cứ

`docs/coding-conventions.md` (§6 test), [AGENTS §5](../../AGENTS.md) mục 2, 3 (dùng lại renderer chung, escape đúng một lần). Mã: `src/main.ts` (`renderPage`, dòng ~114–340, các `bind*` sau khi gán `innerHTML`), `src/pages/projects.ts` (`render`, dòng ~31), `src/pages/project.ts` (~31), `src/pages/tools.ts` (~31), `src/pages/tool.ts` (~31), `src/site/shell.ts` (`siteHeader` dùng `window.location.href` cho nút ngôn ngữ; `applyWebsiteTheme`; hàm đọc `?id=`, `?lang=` từ `window.location`; `rootUrl` dùng `import.meta.env.BASE_URL`), `src/site/renderers.ts` (đã thuần), `src/site/homeHero.ts`, `src/site/homeProjects.ts`, `src/shared/format.ts` (`assetUrl` dùng `import.meta.env.BASE_URL`: chạy được dưới Vite `ssrLoadModule`).

## 3. Phạm vi và bước

1. **Chụp bản đối chứng trước khi sửa** (không đưa vào Git): dựng `npm run build` + `npm run snapshot` + `vite preview`; bằng Playwright, với mỗi trang `/`, `/projects/`, `/project/?id=<một slug thật>`, `/tools/`, `/tool/?id=<một slug thật>` × `?lang=en` và `?lang=vi`: lưu `#app.innerHTML`, `document.title`, `<html lang>`, `meta[name=description]`, `document.documentElement.style.cssText`. Dùng bản chụp để so sánh ở bước 6.
2. **Hàm tạo trang thuần**, mỗi trang một hàm trả `PageModel`: `{ html: string; title: string; description: string; lang: Language; themeVars: Record<string, string>; status: "ok" | "not-found" }` (đặt trong `src/site/pages/` hoặc cạnh hàm dựng hiện có; tên ví dụ `buildHomePage`, `buildProjectsPage`, `buildProjectPage`, `buildToolsPage`, `buildToolPage`). Tham số: `(data: WebsiteRuntimeData, language: Language, context: PageContext, slug?: string)` với `PageContext = { currentUrl: string; baseUrl: string }` (**không** đọc `window`): `currentUrl` thay `window.location.href` ở nút ngôn ngữ; địa chỉ có `?lang=` do hàm thuần tính từ `currentUrl`.
3. **`shell.ts`:** `siteHeader`, `withWebsiteLanguage`, v.v. nhận `currentUrl` làm tham số (mặc định lấy từ `window` ở trình duyệt để không vỡ nơi gọi cũ); hàm `websiteThemeVars(content): Record<string, string>` thuần (cùng giá trị như `applyWebsiteTheme` đang đặt); `applyWebsiteTheme` chỉ còn **áp** các biến đó lên `document`. Không đổi tên chữ, không đổi thứ tự thuộc tính HTML.
4. **Trang chi tiết:** `slug` là tham số hàm, **không** đọc `?id=` bên trong; nơi gọi trong trình duyệt vẫn đọc `?id=` như cũ rồi truyền vào. Không tìm thấy → `status: "not-found"` kèm HTML trang 404 hiện có.
5. **Trang chủ:** tách phần dựng chuỗi của `renderPage` (hero, bốn khối, chân trang, chip lọc) khỏi phần gắn sự kiện (`bindProjectFilter`, cuộn đầu trang, nút ngôn ngữ); hàm thuần trả HTML; `main.ts` gán `innerHTML` rồi gắn sự kiện như cũ. Meta `description` hiện được tạo bằng `document.createElement("meta")` (dòng ~148): chuyển thành giá trị trả về trong `PageModel`, phần DOM chỉ áp giá trị.
6. **Bản so sánh sau khi sửa:** chạy lại bước 1 trên mã mới; **mọi trường phải giống hệt** (ghi các khác biệt, nếu có, vào mục 5 và giải thích; mặc định là không được có). Thêm test đơn vị cho từng hàm thuần với dữ liệu mẫu nhỏ (EN và VI, tìm thấy và không tìm thấy, chuỗi cần escape) và một test xác nhận các file hàm thuần **không chứa** `window.`, `document.`, `location` (đọc nội dung file làm kiểm tra).
7. `verify:admin`; ngân sách bundle công khai không tăng đáng kể (ghi số trước / sau ở mục 5).

**Không làm:** dựng HTML lúc build (GD3-77), đổi địa chỉ trang chi tiết, thêm thẻ SEO, đổi bất kỳ chữ hay kiểu nào, chạm trang CV / Portfolio / Cover Letter / Admin, đổi dữ liệu hay bản chụp.

## 4. Tiêu chí nghiệm thu

- [ ] So sánh trước / sau: `#app.innerHTML`, tiêu đề, `lang`, `description`, biến theme của năm trang × EN / VI **giống hệt**.
- [ ] Năm hàm tạo trang và `shell.ts` phần thuần không đọc `window` / `document` / `location` (có test).
- [ ] Lọc dự án ở trang chủ, nút ngôn ngữ, xem trước trong Admin (`?preview=1&embedded=1`), làm tươi từ GD3-73 vẫn chạy (Claude thử).
- [ ] `npm run verify:admin` đạt, trong ngân sách bundle.

## 5. Báo cáo của người code

- Đã xong bước 1–7. Bản đối chứng (`254671a`), năm mô hình (`e6c71ff`), phần thuần của shell (`551a503`), bốn trang con (`902cfb1`), trang chủ (`f3c0f1f`), đối chiếu và test (`30e5239`), cổng kiểm cuối (`0f6943c`).
- Người code · đã dùng trước / sau: Codex · phiên làm việc không có số liệu token trước/sau.
- Nhánh `gd3/76-mo-hinh-trang-thuan` từ `e7aeee9`. WIP cuối `0f6943c`, ngay trước commit báo cáo này.
- File đã đổi. Dùng chung: `src/site/{pageModel,applyPageModel,shell,renderers,homeProjects}.ts`. Năm hàm dựng: `src/site/pages/{homePage,projectsPage,projectPage,toolsPage,toolPage}.ts`. Điểm vào trình duyệt: `src/main.ts`, `src/pages/{projects,project,tools,tool}.ts`. Test: `src/site/shell.test.ts`, `src/site/pages/pages.test.ts`.
- So sánh trước/sau bằng Playwright trên Vite preview sau `build` + `snapshot`, cùng bản phát hành Website `2026.12.12-145827`, chặn Supabase để dùng bản chụp. Cả 10 URL (5 trang × EN/VI, chi tiết dùng `duong-giao-thong-ra-dao-hon-khoai` và `bridge-deck-generator`) khớp chính xác 50/50 trường: `#app.innerHTML`, tiêu đề, `<html lang>`, `description`, CSS biến theme. Hai file test mô hình và shell đạt 18/18, gồm điều hướng từ ngữ cảnh tường minh, trạng thái 404, escape và hợp đồng không đọc biến toàn cục trình duyệt.
- `npm run verify:admin` đạt trong một lần chạy, 183 file và 1.599 test. Admin JS tải ban đầu 95,7 / 115,0 kB gzip, CSS 27,8 / 28,0 kB gzip.
- Chỗ làm khác đề bài và lý do: không có.
- Câu hỏi: không có.

**Bundle công khai trước → sau.** Tổng byte JS tải ban đầu gồm entry và các chunk `modulepreload` (9 chunk mỗi trang ở cả hai bản). Cột gzip cộng kích thước gzip từng file, tăng tối đa 356 byte, khoảng 0,50%.

| Trang | JS, byte | JS gzip, byte |
|---|---:|---:|
| Trang chủ | 266.768 → 267.265 | 74.496 → 74.750 |
| Projects | 253.150 → 253.737 | 70.297 → 70.630 |
| Project | 255.654 → 256.365 | 71.170 → 71.526 |
| Tools | 253.171 → 253.741 | 70.323 → 70.642 |
| Tool | 254.694 → 255.409 | 70.864 → 71.212 |

**Checklist Website §9**

1. Đạt `verify:admin`.
2. Kiểm nhanh 40 tổ hợp (5 trang × EN/VI × 1.440/900/650/360 px), phím Tab vào skip link. Thử Enter đổi ngôn ngữ và bật chip lọc ở trang chủ.
3. Ở 360 px không cuộn ngang, ảnh có thuộc tính `alt`, link giữa các trang giữ ngôn ngữ.
4. Overflow và số trang in: ngoài phạm vi.
5. Preset theme tài liệu: ngoài phạm vi. Sáu biến theme Website đã đối chiếu chính xác trên bản chụp.
6. Preview nhúng có đăng nhập, zoom Fit và làm tươi từ Supabase: dành cho Claude thử trong review theo mục 4.
7. Layout Portfolio song ngữ và báo tràn: ngoài phạm vi.
8. Canh hàng, chrome và rail Portfolio: ngoài phạm vi.
9. Overlay Portfolio: ngoài phạm vi.
10. Kiểu chữ và số trang tài liệu: ngoài phạm vi.

**Checklist `docs/92` §2**

1. Đã đối chiếu Website §9 ở trên.
2. Đã đọc §1. HTML, thuộc tính, chữ và biến theme của cả năm trang khớp bản đối chứng.
3. Kiểm trong Vite preview với markup thật. Đã thử chip lọc và nút ngôn ngữ bằng bàn phím ở trang chủ.
4. Dùng dữ liệu công khai thật cho đối chiếu, dữ liệu thử có ký tự cần escape cho test đơn vị. Ca dữ liệu dài cực trị dành cho review nếu cần.
5. Kiểm kích thước cuộn theo bốn chiều rộng, không phát sinh cuộn ngang. So cạnh hai bản dựng bằng HTML và biến theme, không có yêu cầu đo vị trí mới.
6. Đã liệt kê các file dùng chung. Không sửa CSS, token, preset theme hay Vite config.
7. Không ghi nhận lỗi giao diện mới trong các phép kiểm trên.

## 6. Review của Claude

(chưa review)
**Review 2026-12-13 (commit `feb13d9`): ĐẠT sạch.** Claude tự dựng hai bản (`main` và nhánh) với cùng dữ liệu thật rồi so sánh bằng Playwright 12 trang (trang chủ, Projects, dự án, Tools, công cụ, "không tìm thấy" × EN / VI) × 6 trường (`#app.innerHTML`, `title`, `lang`, `description`, `style` của `<html>`, đường dẫn): 72 phép, **0 khác biệt**. Các hàm tạo trang không chứa `window.` / `document.` (grep). `verify:admin`: 92 file / 804 test đạt, Admin JS 95,7 / 115,0 kB, CSS 27,8 / 28,0 kB. Xem trước Website trong Admin (chỉ đọc, đăng nhập thật): năm trang × Desktop / Tablet / Mobile đều dựng đủ, không màn lỗi, không cuộn ngang; công tắc VI đổi đúng; Fit bấm được.