// Chữ của Portfolio công khai có bị cắt hay tràn khỏi khung không (review Portfolio 2026-12-03, W-19, W-22, W-86, W-87, W-88).
// Chỉ đọc, không đăng nhập: đo bản **đã publish** qua trình dựng thật. Dùng ảnh lưu sẵn (tools/lib/storage-cache.mjs).
//
//   npm run dev -- --port 5199 --strictPort    rồi    node tools/portfolio-text-fit-check.mjs [--list]
//   PF_ORIGIN=http://localhost:5198 node tools/portfolio-text-fit-check.mjs   (cổng khác)
//
// EN và VI, mọi trang. Mỗi dòng PASS / FAIL:
//   clamp        không đoạn chữ nào bị cắt giữa câu bằng -webkit-line-clamp (in "…" trong PDF)
//   frame        không chữ nào nhô ra khỏi khung gần nhất có nền hoặc viền (cột xanh, thẻ, khung ảnh)
//   placeholder  không chữ giữ chỗ in ra: "Step n", "None", "coming soon", "to be supplied", tên công cụ thử
// --list in từng trường hợp. Thoát mã 1 nếu có FAIL. Phép đo này không có trong findPortfolioLayoutIssues.
//
//   --section=capacity   (cần dev server; đọc dữ liệu đã publish nhưng ÉP TRONG BỘ NHỚ vào layout Technical và Editorial)
//        đo sức chứa thật: độ dài tóm tắt / mỗi mục Challenge · Approach · Outcome lớn nhất mà không trang nào bị
//        findPortfolioLayoutIssues báo; in độ dài → số vấn đề (đối chiếu hằng số của bộ đếm Admin)
//   --section=stress     như trên nhưng nhồi đoạn rất dài (~1100 ký tự): phải 0 vấn đề bố cục, mọi đoạn kết thúc ở cuối câu
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const list = process.argv.includes("--list");
const section = (process.argv.find((arg) => arg.startsWith("--section=")) ?? "--section=public").split("=")[1];
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const browser = cacheStorage(await chromium.launch());

if (section === "capacity" || section === "stress") {
  const words = "The team coordinated the infrastructure model across several disciplines and checked every release against the agreed standards";
  for (const layout of ["project.technical", "project.editorial"]) {
    for (const mode of ["summary", "story"]) {
      const context = await browser.newContext({ viewport: { width: 1500, height: 1000 }, reducedMotion: "reduce" });
      await context.route((url) => url.pathname.includes("/rest/v1/profile_document_releases"), async (route) => {
        const response = await route.fetch();
        const json = await response.json();
        const rows = Array.isArray(json) ? json : [json];
        rows.forEach((row) => {
          if (!row.payload) return;
          row.payload = JSON.parse(JSON.stringify(row.payload).replaceAll("project.evidence", layout));
          const walk = (node) => {
            if (!node || typeof node !== "object") return;
            if ("projectText" in node) node.projectText = mode;
            if (node.summary?.en && node.summary.en.length > 100) for (const key of ["challenge", "approach", "outcome"]) node[key] = { en: "x", vi: "x" };
            Object.values(node).forEach(walk);
          };
          walk(row.payload);
        });
        await route.fulfill({ response, body: JSON.stringify(Array.isArray(json) ? rows : rows[0]) });
      });
      const page = await context.newPage();
      await page.goto(`${origin}/portfolio/`, { waitUntil: "networkidle", timeout: 180_000 });
      await page.waitForSelector(".portfolio-page", { timeout: 90_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(4000);
      const lengths = section === "stress" ? [1100] : [150, 200, 250, 300, 350, 400, 450, 500, 600];
      const rows = await page.evaluate(async ({ lengths, text }) => {
        const { findPortfolioLayoutIssues } = await import("/src/portfolio/safeArea.ts");
        const { fitPortfolioText } = await import("/src/portfolio/textFit.ts");
        const make = (n) => { let t = ""; while (t.length < n) t += (t ? ". " : "") + text; return (t + ".").slice(0, Math.max(1, n)); };
        const result = [];
        for (const length of lengths) {
          const sheets = [...document.querySelectorAll(".portfolio-page--project")];
          sheets.forEach((sheet) => sheet.querySelectorAll("[data-portfolio-fit-text]").forEach((el) => { el.textContent = make(length); delete el.dataset.portfolioFitShortened; }));
          fitPortfolioText(document.querySelector("#app"));
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const issues = findPortfolioLayoutIssues(document);
          const texts = sheets.flatMap((sheet) => [...sheet.querySelectorAll("[data-portfolio-fit-text]")]);
          result.push({ length, issues: issues.length, texts: texts.length, shortened: texts.filter((el) => el.dataset.portfolioFitShortened === "true").length, badEnd: texts.filter((el) => !/[.!?]["')\]]*$/.test(el.textContent.trim())).length });
        }
        return result;
      }, { lengths, text: words });
      if (section === "capacity") {
        let safe = 0;
        for (const row of rows) { if (row.issues === 0) safe = row.length; else break; }
        report(true, `${layout.replace("project.", "")} ${mode}  capacity`, `(an toàn tới ~${safe} ký tự mỗi đoạn; vấn đề theo độ dài: ${rows.map((row) => `${row.length}:${row.issues}`).join("  ")}; đoạn được rút gọn: ${rows.map((row) => `${row.length}:${row.shortened}`).join("  ")})`);
      } else {
        const row = rows[0];
        report(row.issues === 0 && row.badEnd === 0, `${layout.replace("project.", "")} ${mode}  stress`, `(${row.texts} đoạn dài ${row.length} ký tự: ${row.issues} vấn đề bố cục, ${row.shortened} đã rút gọn, ${row.badEnd} không kết thúc ở cuối câu)`);
      }
      await context.close();
    }
  }
  await browser.close();
  console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
  process.exit(failures ? 1 : 0);
}

for (const lang of ["en", "vi"]) {
  const context = await browser.newContext({ viewport: { width: 1500, height: 1000 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${origin}/portfolio/${lang === "vi" ? "?lang=vi" : ""}`, { waitUntil: "networkidle", timeout: 180_000 });
  await page.waitForSelector(".portfolio-page", { timeout: 90_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => {
    const clamp = []; const frame = []; const placeholder = [];
    const framing = (el) => { const s = getComputedStyle(el); return !/^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor) || parseFloat(s.borderRightWidth) > 0 || s.overflowX !== "visible"; };
    const placeholders = /^(step \d+|none|bước \d+)$|coming soon|to be supplied|sẽ được bổ sung|\btest tool\b/i;
    [...document.querySelectorAll(".portfolio-page")].forEach((sheet, index) => {
      const at = `p${index + 1}`;
      const sheetBox = sheet.getBoundingClientRect();
      for (const el of sheet.querySelectorAll("*")) {
        const s = getComputedStyle(el);
        if (s.webkitLineClamp && s.webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 1) clamp.push(`${at} ${el.textContent.trim().length} ký tự "${el.textContent.trim().slice(0, 48)}…"`);
      }
      const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent.trim();
        const el = node.parentElement;
        if (!text || !el.checkVisibility() || el.closest("[aria-hidden='true']")) continue;
        if (placeholders.test(text)) placeholder.push(`${at} "${text.slice(0, 40)}"`);
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          let ancestor = el;
          while (ancestor && ancestor !== sheet && !framing(ancestor)) ancestor = ancestor.parentElement;
          const bound = ancestor && ancestor !== sheet ? ancestor.getBoundingClientRect() : sheetBox;
          if (rect.width > 0 && (rect.right > bound.right + 1.5 || rect.left < bound.left - 1.5)) { frame.push(`${at} "${text.slice(0, 36)}" nhô ${Math.round(Math.max(rect.right - bound.right, bound.left - rect.left))} px khỏi khung`); break; }
        }
      }
    });
    return { clamp, frame, placeholder };
  });
  for (const [name, found] of [["clamp", r.clamp], ["frame", r.frame], ["placeholder", r.placeholder]]) {
    const unique = [...new Set(found)];
    report(unique.length === 0, `${lang}  ${name}`, unique.length ? `(${unique.length}: ${unique.slice(0, list ? 99 : 3).join(" | ")}${!list && unique.length > 3 ? " …" : ""})` : "");
  }
  await context.close();
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
