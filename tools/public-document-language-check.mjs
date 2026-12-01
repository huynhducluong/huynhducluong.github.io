// Đo tiếng Việt của CV và Portfolio công khai (ADR-054, W-62). Chỉ đọc bản đã publish, không cần đăng nhập, không ghi gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/public-document-language-check.mjs [thư-mục-ảnh-ngoài-repo]
//
//   lang      cv/?lang=vi, portfolio/?lang=vi: <html lang="vi">; không tham số: "en"
//   title     tiêu đề trang theo ngôn ngữ
//   chrome    không còn nhãn tiếng Anh cố định trên trang VI (chỉ xét các nhãn giao diện, không xét nội dung dữ liệu)
//   pages     CV 2 trang; PDF in đúng số trang; không trang nào tràn
//   switch    công tắc EN / VI: tên truy cập, ≥ 44 × 44, giữ tham số khác, dùng được bằng bàn phím, không in ra,
//             nằm trong màn hình ở 390 px
//   links     trang chủ ?lang=vi và header các trang con ?lang=vi giữ ngôn ngữ khi sang cv/, portfolio/
// Thoát mã 1 nếu có FAIL.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

// Interface labels of the two renderers; each must be gone from the Vietnamese page.
const englishChrome = {
  cv: ["Contact", "Phone", "Address", "Education", "Credentials", "Language", "Experience", "Professional Summary", "Professional Experience", "Selected Projects", "Selected BIM Automation Tools", "Experience · Projects · Automation", "Selected professional record", "Present"],
  portfolio: ["Professional profile", "Selected work", "Project index", "Selected projects", "Selected automation", "Selected BIM automation", "Education & credentials", "My contribution", "Selected contribution", "Contribution", "Capabilities", "Email", "Phone", "Location", "Year", "Tools"],
};

const browser = cacheStorage(await chromium.launch());
const openPage = async (path, viewport = { width: 1440, height: 900 }) => {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${origin}${path}`, { waitUntil: "networkidle", timeout: 90_000 });
  return { context, page };
};

for (const kind of ["cv", "portfolio"]) {
  const pageSelector = kind === "cv" ? ".cv-page" : ".portfolio-page";
  const titles = {};
  for (const language of ["en", "vi"]) {
    const { context, page } = await openPage(language === "vi" ? `/${kind}/?lang=vi` : `/${kind}/`);
    await page.waitForSelector(pageSelector, { timeout: 60_000 });
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.waitForTimeout(1500);
    const state = await page.evaluate(async ({ kind, pageSelector, words }) => {
      const pages = [...document.querySelectorAll(pageSelector)];
      // A label is an element whose own text is exactly the English word (data sentences are longer).
      const texts = new Set();
      for (const element of document.querySelectorAll(`${pageSelector} *`)) {
        for (const node of element.childNodes) if (node.nodeType === 3 && node.textContent.trim()) texts.add(node.textContent.trim().toLowerCase().replace(/\s*[/·].*$/, ""));
        texts.add((element.textContent ?? "").trim().toLowerCase());
      }
      let issues = 0;
      if (kind === "cv") issues = pages.filter((item) => item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1).length;
      else issues = (await import("/src/portfolio/safeArea.ts")).findPortfolioLayoutIssues(document).length;
      return { lang: document.documentElement.lang, title: document.title, pages: pages.length, issues, english: words.filter((word) => texts.has(word.toLowerCase())) };
    }, { kind, pageSelector, words: englishChrome[kind] });
    titles[language] = state.title;
    report(state.lang === language, `${kind} ${language}  lang`, `(lang="${state.lang}")`);
    if (language === "vi") report(state.english.length === 0, `${kind} vi  chrome`, state.english.length ? `(còn: ${state.english.join(", ")})` : "");
    else report(state.english.length >= 3, `${kind} en  chrome (đối chứng)`, `(${state.english.length} nhãn tiếng Anh thấy được)`);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const printed = (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
    report((kind !== "cv" || state.pages === 2) && printed === state.pages && state.issues === 0, `${kind} ${language}  pages`, `(${state.pages} trang dựng, ${printed} trang in, ${state.issues} trang tràn)`);
    if (out) await page.screenshot({ path: `${out}/${kind}-${language}.png` });
    await context.close();
  }
  report(titles.vi !== titles.en || kind === "portfolio", `${kind}  title`, `(EN "${titles.en}", VI "${titles.vi}")`);

  // The switch.
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const { context, page } = await openPage(`/${kind}/?lang=vi&ref=mail`, { width, height });
    await page.waitForSelector(pageSelector, { timeout: 60_000 });
    const found = await page.$("[data-document-language]");
    if (!found) { report(false, `${kind} ${width}  switch`, "(không có công tắc ngôn ngữ)"); await context.close(); continue; }
    const info = await found.evaluate((link) => {
      const box = link.getBoundingClientRect();
      return { text: link.textContent.trim(), label: link.getAttribute("aria-label"), href: link.getAttribute("href"), w: Math.round(box.width), h: Math.round(box.height), inside: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight };
    });
    report(info.text === "EN" && info.label === "Switch to English" && info.w >= 44 && info.h >= 44 && info.inside && info.href.includes("ref=mail") && !info.href.includes("lang="), `${kind} ${width}  switch`, `("${info.text}", "${info.label}", ${info.w} × ${info.h}, ${info.inside ? "trong màn hình" : "ngoài màn hình"}, href ${info.href})`);
    if (out) await page.screenshot({ path: `${out}/${kind}-switch-${width}.png` });
    await page.emulateMedia({ media: "print" });
    report(await found.evaluate((link) => link.closest("[data-document-language-bar]") !== null && getComputedStyle(link.closest("[data-document-language-bar]")).display === "none"), `${kind} ${width}  switch not printed`);
    await page.emulateMedia({ media: "screen" });
    await page.focus("[data-document-language]");
    await page.keyboard.press("Enter");
    const switched = await page.waitForFunction(() => document.documentElement.lang === "en" && document.querySelector("[data-document-language]")?.textContent.trim() === "VI", undefined, { timeout: 60_000 }).then(() => true, () => false);
    report(switched, `${kind} ${width}  switch by keyboard`, `(→ ${page.url().replace(origin, "")})`);
    await context.close();
  }
}

// Links keep the language.
for (const path of ["/?lang=vi", "/projects/?lang=vi", "/tools/?lang=vi"]) {
  const { context, page } = await openPage(path);
  await page.waitForTimeout(2000);
  const links = await page.$$eval("a[href]", (list) => list.map((a) => a.getAttribute("href")).filter((href) => /\/(cv|portfolio)\/(\?|$)/.test(href)));
  report(links.length >= 2 && links.every((href) => href.includes("lang=vi")), `links ${path}`, `(${links.join(", ") || "không có link"})`);
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
