# GD3-76 — Bản tĩnh, bước 3a: tách "mô hình trang" thuần của năm trang Website (không đổi hiển thị)

> **Trạng thái:** GIAO CODE · **Nhánh:** `gd3/76-mo-hinh-trang-thuan` từ `main` · **Ngày giao:** 2026-12-13 · **Cỡ:** Vừa (~12 file: năm trang, `shell.ts`, test; **không migration**, **không đổi giao diện**) · **Người đang code:** Codex (hoặc Claude — cửa sổ code)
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

- Đã xong bước:
- Người code · đã dùng trước / sau:
- Nhánh, commit cuối:
- File đã đổi (ghi rõ file dùng chung):
- Kết quả so sánh trước / sau (số trang × ngôn ngữ, mọi trường giống hệt?):
- Kích thước bundle công khai trước / sau:
- `verify:admin`:
- Chỗ làm khác đề bài và lý do:
- Câu hỏi:

## 6. Review của Claude

(chưa review)
