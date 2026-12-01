// Chiều cao preview Website trong Admin › Homepage (Sổ #61, W-69, GD3-38). Chỉ mở và đọc, không lưu gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/website-preview-height-check.mjs
//
// Cần phiên đăng nhập `.auth/admin.json` (npm run shots:login). Chọn lần lượt mọi trang trong "Website preview page"
// (đi xuôi rồi đi ngược, để có cả lượt trang mới ngắn hơn trang trước) ở desktop và mobile. Mỗi lượt PASS khi chiều
// cao iframe không vượt đáy nội dung (đáy chân trang) quá 2 px và không cắt nội dung quá 2 px. Thoát mã 1 nếu có FAIL.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const authFile = fileURLToPath(new URL("../.auth/admin.json", import.meta.url));
if (!existsSync(authFile)) throw new Error("Missing .auth/admin.json — run `npm run shots:login` once.");

let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const browser = cacheStorage(await chromium.launch());
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: authFile, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto(`${origin}/admin/?view=homepage`, { waitUntil: "domcontentloaded" });
await page.locator(".admin-shell").waitFor({ timeout: 60_000 });
await page.locator("[data-embedded-preview-stage][data-preview-state='ready']").waitFor({ timeout: 60_000 });

const select = page.locator("[data-website-preview-page]");
const options = await select.locator("option").evaluateAll((all) => all.map((option) => ({ value: option.value, label: option.textContent.trim() })));

const measure = async () => {
  // Wait until the height has stopped changing (images and fonts settle after the page is revealed).
  let last = "";
  for (let i = 0; i < 40; i += 1) {
    await page.waitForTimeout(500);
    const now = await page.evaluate(() => {
      const iframe = document.querySelector("[data-website-iframe]");
      const doc = iframe.contentDocument;
      const stage = document.querySelector("[data-embedded-preview-stage]");
      if (!doc?.querySelector("#app main") || doc.readyState !== "complete" || stage.dataset.previewState !== "ready") return "";
      const bottom = Math.max(...[...doc.body.children].map((el) => el.getBoundingClientRect().bottom + doc.defaultView.scrollY));
      return JSON.stringify({ path: doc.location.pathname + doc.location.search, iframe: parseFloat(iframe.style.height), content: Math.ceil(bottom) });
    });
    if (now && now === last) return JSON.parse(now);
    last = now;
  }
  return last ? JSON.parse(last) : null;
};

for (const device of ["desktop", "mobile"]) {
  await page.locator("[data-website-viewport]").selectOption(device);
  let current = await select.inputValue();
  const walk = [...options, ...[...options].reverse().slice(1)];
  let previous = 0;
  for (const option of walk) {
    if (option.value !== current) {
      await select.selectOption(option.value);
      current = option.value;
      await page.waitForTimeout(300);
    }
    const r = await measure();
    const tag = `${device}  ${option.label.slice(0, 48)}`;
    if (!r) { report(false, tag, "(preview không sẵn sàng)"); continue; }
    const gap = r.iframe - r.content;
    report(Math.abs(gap) <= 2, tag, `(iframe ${r.iframe} px, nội dung ${r.content} px, thừa ${gap} px${previous > r.content ? ", ngắn hơn trang trước" : ""})`);
    previous = r.content;
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
