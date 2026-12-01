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
// Thanh công cụ (ADR-056), mọi cỡ trên và 1440×900, EN và VI:
//   bar        thanh thấy trên cùng, đủ quay lại / tên / EN-VI / Tải PDF, một hàng, trong màn hình
//   targets    mọi mục bấm được ≥ 44 × 44
//   content    không che trang đầu; cuộn xuống thanh vẫn dính trên cùng
//   links      "Home" về trang chủ cùng ngôn ngữ; công tắc trỏ sang ngôn ngữ kia
//   bar print  bản in không có thanh
// Thoát mã 1 nếu có FAIL.
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const sizes = [[320, 568], [360, 800], [390, 844], [430, 932], [844, 390], [932, 430]];
const documents = [["cv", ".cv-page", 210, 297], ["portfolio", ".portfolio-page", 297, 210]];
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const browser = cacheStorage(await chromium.launch());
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
// ---- Toolbar (ADR-056).
for (const [name, selector] of documents) {
  for (const [width, height] of [...sizes, [1440, 900]]) {
    for (const lang of ["en", "vi"]) {
      const mobile = width < 1000;
      const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(`${origin}/${name}/${lang === "vi" ? "?lang=vi" : ""}`, { waitUntil: "networkidle", timeout: 120_000 });
      await page.waitForSelector(selector, { timeout: 60_000 });
      await page.waitForTimeout(800);
      const tag = `${name} ${lang} ${width}×${height}`;
      const r = await page.evaluate((selector) => {
        const bar = document.querySelector("header[data-print-toolbar]");
        if (!bar) return null;
        const box = (el) => el.getBoundingClientRect();
        const items = [bar.querySelector(".document-print-toolbar__back"), bar.querySelector(".document-print-toolbar__identity strong"), bar.querySelector("[data-document-language]"), bar.querySelector("[data-document-print]")];
        const present = items.filter((el) => el && box(el).width > 0 && box(el).height > 0);
        const boxes = present.map(box);
        const title = items[1];
        return {
          top: Math.round(box(bar).top), height: Math.round(box(bar).height), count: present.length,
          oneRow: boxes.length > 0 && Math.max(...boxes.map((b) => b.top)) < Math.min(...boxes.map((b) => b.bottom)),
          inside: boxes.every((b) => b.left >= 0 && b.right <= document.documentElement.clientWidth),
          overlap: boxes.slice(1).some((b, i) => b.left < boxes[i].right - 0.5),
          title: title ? `${title.textContent.trim()}${title.scrollWidth > title.clientWidth ? " (bị cắt)" : ""}` : "",
          cut: title ? title.scrollWidth > title.clientWidth : true,
          targets: [...bar.querySelectorAll("a, button")].map((el) => `${Math.round(box(el).width)}×${Math.round(box(el).height)}`),
          small: [...bar.querySelectorAll("a, button")].filter((el) => box(el).width < 43.5 || box(el).height < 43.5).length,
          gap: Math.round(box(document.querySelector(selector)).top - box(bar).bottom),
          home: bar.querySelector(".document-print-toolbar__back")?.getAttribute("href"),
          name: bar.querySelector(".document-print-toolbar__back")?.getAttribute("aria-label"),
          other: bar.querySelector("[data-document-language]")?.getAttribute("href"),
        };
      }, selector);
      if (!r) { report(false, `${tag}  bar`, "(không có thanh)"); await context.close(); continue; }
      report(r.top === 0 && r.count === 4 && r.oneRow && r.inside && !r.overlap && !r.cut && r.height <= 76, `${tag}  bar`, `(cao ${r.height} px, ${r.count}/4 mục, "${r.title}"${r.overlap ? ", chồng nhau" : ""})`);
      report(r.small === 0 && r.targets.length === 3, `${tag}  targets`, `(${r.targets.join(", ")})`);
      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.waitForTimeout(200);
      const stuck = await page.evaluate(() => Math.round(document.querySelector("header[data-print-toolbar]").getBoundingClientRect().top));
      report(r.gap >= 0 && stuck === 0, `${tag}  content`, `(trang đầu cách thanh ${r.gap} px, sau cuộn thanh ở y = ${stuck})`);
      const home = lang === "vi" ? "/?lang=vi" : "/";
      const other = lang === "vi" ? `/${name}/` : `/${name}/?lang=vi`;
      report(r.home === home && r.other === other && r.name === (lang === "vi" ? "Trang chủ" : "Home"), `${tag}  links`, `(${r.name}: ${r.home}, đổi ngôn ngữ: ${r.other})`);
      await page.emulateMedia({ media: "print" });
      report(await page.evaluate(() => getComputedStyle(document.querySelector("header[data-print-toolbar]")).display === "none"), `${tag}  bar print`);
      await context.close();
    }
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
