// Dòng link web trong CV và Portfolio (ADR-045, Sổ #42, GD3-27), dựng bằng trình dựng thật trên bản nháp của người vận hành.
// **Chỉ đọc**: dữ liệu dài được thay trong bộ nhớ, không ghi gì lên Supabase.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/document-web-links-check.mjs [thư-mục-ảnh-ngoài-repo]
//
// Cần phiên đăng nhập `.auth/admin.json` (npm run shots:login). Ảnh chụp có dữ liệu riêng: lưu ngoài repo.
// CV (EN / VI) và Portfolio (3 cover × 3 closing, EN / VI), mỗi loại với dữ liệu thật và dữ liệu dài:
//   links      đúng hai link, đúng href đầy đủ (VI có ?lang=vi), đúng chữ, icon SVG aria-hidden
//   placed     dòng link nằm trọn trong khối chứa, một dòng, không đè chữ / ảnh / rail / số trang
//   fits       không thêm trang tràn so với khi bỏ dòng link; CV vẫn 2 trang; Portfolio findPortfolioLayoutIssues rỗng
//   contrast   chữ trên nền đạt 4,5 : 1
//   pdf        mỗi link thành hành động /URI trong PDF in bằng Chrome
//   preview    Admin › Portfolio: bấm link bìa và "▶ Video" trong khung preview mở tab mới, khung giữ nguyên địa chỉ
// Thoát mã 1 nếu có FAIL.
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const site = "https://huynhducluong.github.io";
const authFile = fileURLToPath(new URL("../.auth/admin.json", import.meta.url));
if (!existsSync(authFile)) throw new Error("Missing .auth/admin.json — run `npm run shots:login` once.");

let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };

const expected = (kind, language) => {
  const q = language === "vi" ? "?lang=vi" : "";
  const home = { href: `${site}/${q}`, text: "huynhducluong.github.io" };
  return kind === "cv" ? [home, { href: `${site}/portfolio/${q}`, text: "Portfolio" }] : [{ href: `${site}/cv/${q}`, text: "CV" }, home];
};

const browser = await chromium.launch();

/** Renders the draft with the real renderer into the public page, then measures the web link lines. */
const render = (page, options) => page.evaluate(async ({ kind, language, long, layouts }) => {
  const repo = await import("/src/services/profileDocumentRepository.ts");
  const { applyDocumentTheme, resolveDocumentTheme } = await import("/src/themes/documentThemes.ts");
  window.__drafts ??= {};
  if (!window.__drafts[kind]) {
    const list = await repo.listProfileDocuments(kind);
    window.__drafts[kind] = structuredClone((list.find((item) => item.isActive) ?? list.find((item) => item.draftPayload)).draftPayload);
  }
  let data = structuredClone(window.__drafts[kind]);
  if (kind === "portfolio") data = (await import("/src/services/documentRepository.ts")).normalizePortfolioRuntimeData(data);
  const content = data.content;
  if (long) {
    content.profile.name = { en: "Huynh Duc Luong Alexander Nguyen Tran", vi: "Huỳnh Đức Lương Nguyễn Trần Phương Anh" };
    content.profile.professionalTitle = { en: "Senior BIM Coordinator, Infrastructure and Automation", vi: "Điều phối viên BIM cấp cao, Hạ tầng và Tự động hóa" };
  }
  const app = document.querySelector("#app");
  if (kind === "cv") {
    const { renderDynamicCv } = await import("/src/cv/renderDynamicCv.ts");
    app.innerHTML = renderDynamicCv(data, false, language);
    app.querySelector(".cv-toolbar")?.remove();
    app.querySelector(".cv-skip-link")?.remove();
    applyDocumentTheme(app.querySelector("#cv-document"), resolveDocumentTheme(content.theme, content.themeId));
  } else {
    const { renderPortfolio } = await import("/src/portfolio/renderPortfolioV2.ts");
    content.layouts.cover = layouts.cover;
    content.layouts.closing = layouts.closing;
    app.innerHTML = `<main class="portfolio-preview-shell portfolio-preview-shell--public"><div class="portfolio-document" id="portfolio-document">${renderPortfolio(data, language)}</div></main>`;
    const root = app.querySelector("#portfolio-document");
    applyDocumentTheme(root, resolveDocumentTheme(content.theme));
    root.dataset.imageOverlay = content.imageOverlay?.enabled === false ? "off" : "on";
  }
  document.documentElement.lang = language;
  document.documentElement.classList.remove("document-fit");
  const images = [...app.querySelectorAll("img")];
  images.forEach((image) => { image.loading = "eager"; });
  await Promise.all(images.map((image) => (image.complete ? null : new Promise((resolve) => { image.onload = image.onerror = resolve; }))));
  const photo = app.querySelector("[data-profile-photo]");
  photo?.closest(".cv-photo")?.classList.toggle("cv-photo--loaded", Boolean(photo.naturalWidth));
  await document.fonts.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const pages = [...app.querySelectorAll(kind === "cv" ? ".cv-page" : ".portfolio-page")];
  const targets = kind === "cv" ? [pages[0]] : [pages[0], pages.at(-1)];
  const { findPortfolioLayoutIssues } = await import("/src/portfolio/safeArea.ts");
  const problems = () => kind === "cv"
    ? pages.filter((item) => item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1).map((item) => `page ${pages.indexOf(item) + 1}`)
    : findPortfolioLayoutIssues(app);

  const parse = (value) => { const m = /rgba?\(([^)]+)\)/.exec(value); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
  const channel = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const luminance = ({ r, g, b }) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  const backdrop = (element) => { for (let node = element; node; node = node.parentElement) { const c = parse(getComputedStyle(node).backgroundColor); if (c && c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const contrast = (element) => { const [hi, lo] = [luminance(parse(getComputedStyle(element).color)), luminance(backdrop(element))].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const hit = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;

  const lines = targets.map((pageElement) => {
    const line = pageElement.querySelector(".document-web-links");
    if (!line) return null;
    const box = line.getBoundingClientRect();
    const range = document.createRange();
    // Every other thing that prints on the page: text runs, images, rails.
    const others = [];
    const walker = document.createTreeWalker(pageElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim() || line.contains(node)) continue;
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) others.push({ rect, name: node.textContent.trim().slice(0, 30) });
    }
    for (const element of pageElement.querySelectorAll("img, figure, .portfolio-media, .portfolio-image-placeholder, .portfolio-cover__rail, .cv-sidebar, .cv-page-accent")) {
      if (!element.contains(line)) others.push({ rect: element.getBoundingClientRect(), name: element.className || element.tagName });
    }
    const holder = line.parentElement.getBoundingClientRect();
    const bounds = pageElement.getBoundingClientRect();
    const links = [...line.querySelectorAll("a")];
    const tops = new Set(links.map((a) => Math.round(a.getBoundingClientRect().top)));
    return {
      links: links.map((a) => ({ href: a.getAttribute("href"), text: a.textContent.trim(), icon: a.querySelector("svg")?.getAttribute("aria-hidden") === "true" })),
      inside: box.left >= holder.left - 0.5 && box.right <= holder.right + 0.5 && box.top >= holder.top - 0.5 && box.bottom <= holder.bottom + 0.5
        && box.bottom <= bounds.bottom && line.scrollWidth <= line.clientWidth + 1 && tops.size === 1,
      overlaps: others.filter((other) => hit(box, other.rect)).map((other) => other.name),
      contrast: Math.min(...links.map(contrast)),
    };
  });
  const withLines = problems();
  const removed = targets.map((pageElement) => { const line = pageElement.querySelector(".document-web-links"); if (!line) return null; const mark = document.createComment("web-links"); line.replaceWith(mark); return { mark, line }; });
  const withoutLines = problems();
  removed.forEach((item) => item?.mark.replaceWith(item.line));
  return { pages: pages.length, lines, withLines, withoutLines };
}, options);

const check = (tag, kind, language, r) => {
  const names = kind === "cv" ? ["page 1"] : ["cover", "closing"];
  r.lines.forEach((line, index) => {
    const label = `${tag}  ${names[index]}`;
    if (!line) { report(false, `${label}  links`, "(không có dòng link)"); return; }
    const want = expected(kind, language);
    const ok = line.links.length === want.length && want.every((item, i) => line.links[i].href === item.href && line.links[i].text === item.text && line.links[i].icon);
    report(ok, `${label}  links`, ok ? "" : JSON.stringify(line.links));
    report(line.inside && line.overlaps.length === 0, `${label}  placed`, line.inside && !line.overlaps.length ? "" : `(trong khối: ${line.inside}, đè: ${line.overlaps.join(" | ")})`);
    report(line.contrast >= 4.5, `${label}  contrast`, `(${line.contrast.toFixed(2)})`);
  });
  const fits = r.withLines.length <= r.withoutLines.length && (kind !== "cv" || r.pages === 2) && (kind === "cv" || r.withLines.length === 0);
  report(fits, `${tag}  fits`, `(${r.pages} trang; vấn đề: có link ${r.withLines.length}, bỏ link ${r.withoutLines.length}${r.withLines.length ? ` — ${r.withLines.join(" ; ").slice(0, 200)}` : ""})`);
};

const checkPdf = async (page, tag, kind, language, links) => {
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1");
  const found = (pdf.match(/\/URI\s*\(([^)]*)\)/g) ?? []).map((item) => item.replace(/^\/URI\s*\(|\)$/g, ""));
  const count = expected(kind, language).reduce((sum, item) => sum + found.filter((uri) => uri === item.href).length, 0);
  report(count === links, `${tag}  pdf`, `(${count} / ${links} hành động /URI)`);
};

for (const kind of ["cv", "portfolio"]) {
  const context = await browser.newContext({ viewport: { width: 1500, height: 1100 }, storageState: authFile, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${origin}/${kind}/?preview=1`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForSelector(kind === "cv" ? ".cv-page" : ".portfolio-page", { timeout: 60_000 });
  const variants = kind === "cv" ? [{}] : ["cover.classic", "cover.split-image", "cover.horizontal"].flatMap((cover) => ["closing.classic", "closing.blue", "closing.white"].map((closing) => ({ cover, closing })));
  for (const [number, layouts] of variants.entries()) {
    for (const language of ["en", "vi"]) {
      for (const long of [false, true]) {
        const tag = `${kind}${kind === "cv" ? "" : ` ${layouts.cover.slice(6)}/${layouts.closing.slice(8)}`} ${language}${long ? " dài" : ""}`;
        const r = await render(page, { kind, language, long, layouts });
        check(tag, kind, language, r);
        // Three diagonal Portfolio variants cover every cover and closing layout once.
        const diagonal = kind === "cv" || number % 4 === 0;
        if (!long && diagonal) await checkPdf(page, tag, kind, language, kind === "cv" ? 2 : 4);
        if (out && diagonal) {
          const handles = await page.$$(kind === "cv" ? ".cv-page" : ".portfolio-page");
          const name = `${out}/${tag.replace(/[ /]+/g, "-")}`;
          await handles[0].screenshot({ path: `${name}-first.png` });
          if (kind === "portfolio") await handles.at(-1).screenshot({ path: `${name}-last.png` });
        }
      }
    }
  }
  await context.close();
}
// ---- Admin preview: a link must never replace the draft being previewed. External sites are stubbed.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: authFile, reducedMotion: "reduce" });
  const external = (url) => url.hostname === "huynhducluong.github.io" || url.hostname === "www.youtube.com";
  await context.route(external, (route) => route.fulfill({ contentType: "text/html", body: "<p>stub</p>" }));
  const page = await context.newPage();
  await page.goto(`${origin}/portfolio/?preview=1`, { waitUntil: "load", timeout: 90_000 });
  const id = await page.evaluate(async () => {
    const list = await (await import("/src/services/profileDocumentRepository.ts")).listProfileDocuments("portfolio");
    return (list.find((item) => item.isActive) ?? list[0]).id;
  });
  await page.goto(`${origin}/admin/?view=portfolio&item=${id}`, { waitUntil: "domcontentloaded" });
  await page.locator("[data-embedded-preview-stage][data-preview-state='ready']").first().waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2000);
  const frameAddress = () => page.evaluate(() => { try { return document.querySelector("[data-document-iframe]").contentWindow.location.href; } catch { return "(trang khác origin)"; } });
  for (const [name, selector] of [["link web ở bìa", ".portfolio-page--cover .document-web-links a"], ["▶ Video", ".portfolio-video-link"]]) {
    const link = page.frameLocator("[data-document-iframe]").locator(selector).first();
    if (!(await link.count())) {
      // The draft has no video: a stand-in link on the cover exercises the same handler.
      console.log(`INFO  preview  ${name}  (bản nháp không có link này: chèn link giả vào bìa)`);
      await page.frameLocator("[data-document-iframe]").locator(".portfolio-cover__copy").first().evaluate((holder) => {
        holder.insertAdjacentHTML("beforeend", '<a class="portfolio-video-link" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" target="_blank" rel="noopener noreferrer">Video</a>');
      });
    }
    const before = await frameAddress();
    const popup = context.waitForEvent("page", { timeout: 5000 }).catch(() => null);
    await link.click();
    const opened = await popup;
    await page.waitForTimeout(1500);
    const after = await frameAddress();
    const pages = after === before ? await page.frameLocator("[data-document-iframe]").locator(".portfolio-page").count() : 0;
    report(after === before && Boolean(opened) && pages > 0, `preview  ${name}`, `(khung ${after === before ? "giữ nguyên" : `đổi sang ${after}`}, ${opened ? "mở tab mới" : "không mở tab mới"}, ${pages} trang)`);
    await opened?.close();
  }
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
