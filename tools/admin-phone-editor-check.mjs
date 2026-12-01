// Admin trên điện thoại: editor và preview đều dùng được (docs/admin-ui-guidelines.md §11, W-74, GD3-41).
// **Chỉ đọc**: chỉ cuộn và bấm tab, không sửa, không lưu.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/admin-phone-editor-check.mjs [thư-mục-ảnh-ngoài-repo]
//
// Cần phiên đăng nhập `.auth/admin.json` (npm run shots:login). CV, Portfolio, Homepage, Profile, Cover letters ở
// 360×800, 390×844, 430×932, 720×900 và 768×1024 (đối chứng). "Cuộn tới" chỉ cuộn khung người dùng cuộn được
// (overflow auto / scroll), không dùng scrollIntoView; "thấy" là elementFromPoint rơi đúng phần tử (UI-19).
//   editor    phần editor nhìn thấy thật ≥ 320 px
//   tabs      mọi tab thấy được và bấm được
//   fields    trường cuối cùng của mỗi tab cuộn tới được
//   preview   preview cuộn tới được, thấy ≥ 200 px
//   header    nút lưu / hành động chính ở header tới được
//   hscroll   trang không cuộn ngang
// Thoát mã 1 nếu có FAIL.
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const authFile = fileURLToPath(new URL("../.auth/admin.json", import.meta.url));
if (!existsSync(authFile)) throw new Error("Missing .auth/admin.json — run `npm run shots:login` once.");

let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const views = ["cv", "portfolio", "homepage", "profile", "cover-letters"];
const sizes = [[360, 800], [390, 844], [430, 932], [720, 900], [768, 1024]];

/** Installed in the page: scroll like a person (only real scroll containers) and measure what is really visible. */
const helpers = () => {
  const scrollers = (element) => {
    const list = [];
    for (let node = element.parentElement; node; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowY;
      if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight + 1) list.push(node);
    }
    return list;
  };
  window.__reach = (element) => {
    for (let pass = 0; pass < 3; pass += 1) {
      for (const scroller of scrollers(element)) {
        scroller.scrollTop += element.getBoundingClientRect().top - scroller.getBoundingClientRect().top - Math.min(60, scroller.clientHeight / 4);
      }
    }
  };
  /** Pixels of height, down the middle of the element, where the element is what the user would touch. */
  window.__seen = (element) => {
    const box = element.getBoundingClientRect();
    let best = 0;
    for (const fraction of [0.25, 0.5, 0.75]) {
      const x = Math.min(innerWidth - 1, Math.max(0, box.left + box.width * fraction));
      let count = 0;
      for (let y = Math.max(0, box.top) + 2; y < Math.min(innerHeight, box.bottom); y += 4) {
        const hit = document.elementFromPoint(x, y);
        if (hit && element.contains(hit)) count += 4;
      }
      best = Math.max(best, count);
    }
    return Math.round(best);
  };
  window.__hit = (element) => {
    const box = element.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + Math.min(box.width / 2, 40), box.top + box.height / 2);
    return Boolean(box.width && box.height && hit && (element === hit || element.contains(hit) || hit.contains(element)));
  };
};

const browser = cacheStorage(await chromium.launch());
for (const [width, height] of sizes) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 768, storageState: authFile, reducedMotion: "reduce" });
  await context.addInitScript(helpers);
  const page = await context.newPage();
  for (const view of views) {
    const tag = `${width}×${height}  ${view}`;
    await page.goto(`${origin}/admin/?view=${view}`, { waitUntil: "networkidle", timeout: 120_000 });
    try {
      await page.waitForSelector(".admin-document-editor", { state: "attached", timeout: 60_000 });
    } catch {
      report(false, `${tag}  editor`, "(không có editor)");
      continue;
    }
    await page.waitForTimeout(1500);
    const editor = await page.evaluate(() => {
      const element = document.querySelector(".admin-document-editor");
      window.__reach(element);
      return { seen: window.__seen(element), height: Math.round(element.getBoundingClientRect().height) };
    });
    report(editor.seen >= 320, `${tag}  editor`, `(thấy ${editor.seen} px, phần tử cao ${editor.height} px; phải ≥ 320)`);
    if (out && width === 390) await page.screenshot({ path: `${out}/${view}-${width}-editor.png` });

    // Every tab can be tapped, and the last control of its panel can be reached.
    const tabs = await page.locator(".admin-document-editor [role='tab']").count();
    let tapped = 0;
    const unreachable = [];
    for (let index = 0; index < tabs; index += 1) {
      const tab = page.locator(".admin-document-editor [role='tab']").nth(index);
      const handle = await tab.elementHandle();
      const hit = await handle.evaluate((element) => {
        window.__reach(element);
        element.parentElement.scrollLeft = element.offsetLeft - element.parentElement.offsetLeft;
        return window.__hit(element);
      });
      if (!hit) { unreachable.push(`tab ${index + 1}`); continue; }
      await tab.click({ timeout: 5000 }).catch(() => unreachable.push(`bấm tab ${index + 1}`));
      await page.waitForTimeout(150);
      if ((await tab.getAttribute("aria-selected")) === "true") tapped += 1;
      const lastSeen = await page.evaluate(() => {
        const fields = [...document.querySelectorAll(".admin-document-editor :is(input, select, textarea, button)")]
          .filter((element) => !element.closest("[role='tablist']") && element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().height > 2 && element.getBoundingClientRect().width > 2);
        const last = fields.at(-1);
        if (!last) return true;
        window.__reach(last);
        return window.__hit(last) || window.__seen(last) > 0;
      });
      if (!lastSeen) unreachable.push(`trường cuối tab ${index + 1}`);
    }
    report(tabs > 0 && tapped === tabs, `${tag}  tabs`, `(${tapped} / ${tabs} tab bấm được)`);
    report(tabs > 0 && unreachable.length === 0, `${tag}  fields`, unreachable.length ? `(không tới được: ${unreachable.slice(0, 5).join(", ")})` : "");

    const preview = await page.evaluate(() => {
      const element = document.querySelector(".admin-document-preview, .admin-site-preview, .admin-profile-usage, .admin-cl-preview");
      if (!element) return null;
      window.__reach(element);
      return window.__seen(element);
    });
    if (preview !== null) report(preview >= 200, `${tag}  preview`, `(thấy ${preview} px; phải ≥ 200)`);
    if (out && width === 390) await page.screenshot({ path: `${out}/${view}-${width}-preview.png` });

    const header = await page.evaluate(() => {
      const button = document.querySelector(".admin-document-header :is(.admin-action-publish, .admin-action-save)");
      if (!button) return null;
      window.__reach(button);
      return window.__hit(button);
    });
    if (header !== null) report(header, `${tag}  header`, "");
    const hscroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    report(hscroll <= 1, `${tag}  hscroll`, hscroll > 1 ? `(tràn ${hscroll} px)` : "");
  }
  await context.close();
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exitCode = failures ? 1 : 0;
