// CV và Portfolio công khai co vừa màn hình điện thoại (ADR-055, W-67). Chỉ đọc, không đăng nhập.
//
//   npm run dev -- --port 5199 --strictPort    rồi    node tools/public-document-fit-check.mjs
//   PF_ORIGIN=https://huynhducluong.github.io node tools/public-document-fit-check.mjs   (đo web thật)
//
// Điện thoại dọc 320×568, 360×800, 390×844, 430×932; xoay ngang 844×390, 932×430. Mỗi dòng PASS / FAIL:
//   fit        mọi trang tài liệu nằm trọn trong bề ngang màn hình, không cuộn ngang
//   ratio      tỉ lệ trang giữ đúng khổ giấy (A4 dọc cho CV, A4 ngang cho Portfolio), sai lệch ≤ 1 %
//   zoom       người xem vẫn phóng to được (viewport không chặn user-scalable)
//   print      khi in, trang trở lại đúng khổ giấy (CV 210 mm, Portfolio 297 mm), không bị co
// Thoát mã 1 nếu có FAIL.
import { chromium } from "playwright";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const sizes = [[320, 568], [360, 800], [390, 844], [430, 932], [844, 390], [932, 430]];
const documents = [["cv", ".cv-page", 210, 297], ["portfolio", ".portfolio-page", 297, 210]];
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const browser = await chromium.launch();
for (const [name, selector, widthMm, heightMm] of documents) {
  for (const [width, height] of sizes) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${origin}/${name}/`, { waitUntil: "networkidle", timeout: 120_000 });
    await page.waitForSelector(selector, { timeout: 60_000 });
    await page.waitForTimeout(1200);
    const tag = `${name} ${width}×${height}`;
    const r = await page.evaluate((selector) => {
      const pages = [...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect());
      const visual = window.visualViewport?.width ?? innerWidth;
      const meta = document.querySelector('meta[name="viewport"]')?.content ?? "";
      return { layout: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, visual: Math.round(visual), outside: pages.filter((b) => b.left < -1 || b.right > document.documentElement.clientWidth + 1).length, widest: Math.round(Math.max(...pages.map((b) => b.width))), ratio: pages[0] ? pages[0].width / pages[0].height : 0, n: pages.length, meta };
    }, selector);
    // With isMobile an oversized page widens the layout viewport instead of scrolling, so compare with the device width.
    report(r.outside === 0 && r.scroll <= width + 1 && r.widest <= width, `${tag}  fit`, `(trang rộng nhất ${r.widest} px, nội dung ${r.scroll} px / màn ${width} px)`);
    report(Math.abs(r.ratio - widthMm / heightMm) / (widthMm / heightMm) <= 0.01, `${tag}  ratio`, `(tỉ lệ ${r.ratio.toFixed(3)}, phải ${(widthMm / heightMm).toFixed(3)})`);
    report(!/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?(\D|$)/.test(r.meta), `${tag}  zoom`, `(${r.meta})`);
    if (width === 360) {
      await page.emulateMedia({ media: "print" });
      await page.waitForTimeout(300);
      const px = await page.evaluate((selector) => document.querySelector(selector).getBoundingClientRect().width, selector);
      const expected = (widthMm / 25.4) * 96;
      report(Math.abs(px - expected) <= 2, `${tag}  print`, `(khi in rộng ${Math.round(px)} px, phải ${Math.round(expected)} px = ${widthMm} mm)`);
    }
    await context.close();
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
