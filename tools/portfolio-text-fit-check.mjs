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
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const list = process.argv.includes("--list");
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const browser = cacheStorage(await chromium.launch());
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
