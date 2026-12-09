// Ma trận trường của Portfolio (docs/97 §2.1, ADR-070): chữ trong bản in có lần về được một ô nhập trong Admin không,
// và ô nhập nào của Admin không in ở layout đang dùng. Chỉ đọc, không đăng nhập: dựng lại bản đã publish trong bộ nhớ.
//
//   npm run dev -- --port 5199 --strictPort    rồi    node tools/portfolio-field-matrix.mjs
//   PF_ORIGIN=http://localhost:5198 node tools/portfolio-field-matrix.mjs     (cổng khác)
//
// In ba phần:
//   1. Chữ in ra mà không có trong dữ liệu publish (nhãn cố định, số tính ra, số trang…): người đọc xếp từng dòng vào
//      "nhãn cố định qua copy", "giá trị tính từ trường X" hoặc "lỗi: chữ không có nguồn".
//   2. Trường Content của Portfolio: in ở những layout bìa / trang giới thiệu / lời kết nào.
//   3. Trường của một Project đã chọn: in ở những layout dự án nào.
// Thoát mã 1 nếu một trường Content có chữ mà KHÔNG in ở layout nào (nhãn "NOT PRINTED").
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const browser = cacheStorage(await chromium.launch());
const context = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
let payload;
await context.route((url) => url.pathname.includes("/rest/v1/profile_document_releases"), async (route) => {
  const response = await route.fetch();
  const json = await response.json();
  payload = (Array.isArray(json) ? json[0] : json)?.payload ?? payload;
  await route.fulfill({ response, body: JSON.stringify(json) });
});
await context.route((url) => url.pathname.startsWith("/storage/"), (route) => route.abort());
const page = await context.newPage();
await page.goto(`${origin}/portfolio/`, { waitUntil: "networkidle", timeout: 180_000 });
await page.waitForSelector(".portfolio-page", { timeout: 90_000 });
await page.waitForTimeout(1500);
if (!payload) { console.error("Không đọc được bản publish."); process.exit(2); }

const result = await page.evaluate(async (data) => {
  const { renderPortfolio } = await import("/src/portfolio/renderPortfolioV2.ts");
  const norm = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
  const textOf = (html) => norm(new DOMParser().parseFromString(`<div>${html}</div>`, "text/html").body.textContent);
  const render = (mutate, language = "en") => { const copy = JSON.parse(JSON.stringify(data)); mutate(copy); return renderPortfolio(copy, language); };

  // 1. Text that no payload string explains.
  const known = [];
  const walk = (node) => { if (typeof node === "string") { const text = norm(node); if (text) known.push(text); } else if (Array.isArray(node)) node.forEach(walk); else if (node && typeof node === "object") Object.values(node).forEach(walk); };
  walk(data);
  const unexplained = {};
  for (const language of ["en", "vi"]) {
    const doc = new DOMParser().parseFromString(`<div>${renderPortfolio(data, language)}</div>`, "text/html");
    const seen = new Set();
    doc.querySelectorAll(".portfolio-page").forEach((sheet) => {
      const walker = doc.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = norm(walker.currentNode.textContent);
        if (!text || /^[\d\s/·.+-]+$/.test(text)) continue; // page numbers, counters
        if (known.some((item) => text === item || (item.length > 3 && text.includes(item)))) continue;
        seen.add(text);
      }
    });
    unexplained[language] = [...seen];
  }

  // 2. Content fields per layout.
  const content = data.content;
  const fields = {
    "version": content.version, "year": String(content.year), "title": content.title,
    "kicker EN": content.kicker?.en, "cover tagline EN": content.coverStatement?.en, "highlight kicker EN": content.coverHighlight?.kicker?.en,
    "highlight line 1 EN": content.coverHighlight?.lines?.[0]?.en, "about kicker EN": content.aboutKicker?.en, "about heading EN": content.aboutHeading?.en,
    "profile title EN": content.profile?.professionalTitle?.en, "summary EN": content.profile?.summary?.en, "closing kicker EN": content.closingKicker?.en,
    "closing heading EN": content.closingHeading?.en, "closing text EN": content.closingText?.en, "footer EN": content.footerText?.en, "automation statement EN": content.automationStatement?.en,
  };
  const groups = { cover: ["cover.classic", "cover.split-image", "cover.horizontal"], profile: ["profile.classic", "profile.portrait", "profile.capability"], closing: ["closing.classic", "closing.split", "closing.minimal"] };
  const printedIn = Object.fromEntries(Object.keys(fields).map((key) => [key, []]));
  const pageKind = { cover: ".portfolio-page--cover", profile: ".portfolio-page--profile", closing: ".portfolio-page--closing" };
  for (const [kind, ids] of Object.entries(groups)) for (const id of ids) {
    let html; try { html = render((copy) => { copy.content.layouts[kind] = id; }); } catch { continue; }
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    const sheet = doc.querySelector(pageKind[kind]) ?? doc.querySelector(".portfolio-page");
    const text = norm(sheet?.textContent);
    for (const [key, value] of Object.entries(fields)) if (value && text.includes(norm(value))) printedIn[key].push(id);
  }

  // Fields printed on pages the three groups above do not cover (for example the Automation statement on the tool pages).
  const wholeText = textOf(renderPortfolio(data, "en"));
  const elsewhere = Object.entries(fields).filter(([key, value]) => value && !printedIn[key].length && wholeText.includes(norm(value))).map(([key]) => key);

  // 3. One selected Project's fields per project layout.
  const project = data.projects.filter((item) => item.includeInPortfolio).find((item) => item.summary?.en && item.responsibilities?.length) ?? data.projects.find((item) => item.includeInPortfolio);
  const projectRows = {};
  if (project) {
    const strings = (value) => typeof value === "string" ? [norm(value)] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
    const projectFields = {};
    for (const [key, value] of Object.entries(project)) {
      if (/^(id|slug|status|youtubeUrl|images|createdAt|updatedAt|cvDisplay|cvOrder|portfolioLayout|portfolioOrder|displayOrder|featured|isCurrent|includeIn\w+|cvShowSummary|cvResponsibilityIds|startDate|endDate)$/.test(key)) continue;
      const list = strings(value).filter((text) => text.length > 2 && !/^(true|false)$/.test(text));
      if (list.length) projectFields[key] = list.slice(0, 2);
    }
    for (const id of ["project.evidence", "project.technical", "project.balanced", "project.editorial", "project.classic"]) for (const mode of ["summary", "story"]) {
      let html; try { html = render((copy) => { copy.content.layouts.projectDefault = id; copy.content.layouts.projectOverrides = {}; copy.content.projectText = mode; }); } catch { continue; }
      const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
      const sheet = [...doc.querySelectorAll(".portfolio-page--project")].find((item) => norm(item.textContent).includes(norm(project.name?.en)));
      const text = norm(sheet?.textContent);
      for (const [key, list] of Object.entries(projectFields)) {
        projectRows[key] ??= {};
        if (list.some((item) => text.includes(item))) (projectRows[key][id] ??= []).push(mode);
      }
    }
  }
  return { unexplained, elsewhere, printedIn, fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, norm(value).slice(0, 38)])), projectName: project?.name?.en ?? null, projectRows };
}, payload);

console.log("== 1. Chữ in ra không có trong dữ liệu publish (xếp tay: nhãn cố định / giá trị tính / lỗi) ==");
for (const language of ["en", "vi"]) console.log(`${language.toUpperCase()}: ${result.unexplained[language].map((text) => JSON.stringify(text.slice(0, 60))).join("  ")}`);

console.log("\n== 2. Trường Content: layout nào có in ==");
let missing = 0;
for (const [key, layouts] of Object.entries(result.printedIn)) {
  const value = result.fields[key];
  if (!value) { console.log(`${key.padEnd(26)} (trống)`); continue; }
  const other = !layouts.length && result.elsewhere.includes(key);
  const metadata = key === "version"; // nhãn quản lý phiên bản, không in là đúng thiết kế (người vận hành xác nhận 2026-12-10)
  if (!layouts.length && !other && !metadata) missing += 1;
  console.log(`${key.padEnd(26)} ${value.padEnd(40)} ${layouts.length ? layouts.join(", ") : other ? "trang khác (không thuộc bìa / giới thiệu / lời kết)" : metadata ? "không in (nhãn phiên bản, đúng thiết kế)" : "NOT PRINTED"}`);
}

console.log(`\n== 3. Trường của dự án "${result.projectName}": layout nào có in (summary / story = chế độ chữ) ==`);
for (const [key, byLayout] of Object.entries(result.projectRows)) {
  console.log(`${key.padEnd(18)} ${Object.keys(byLayout).length ? Object.entries(byLayout).map(([layout, modes]) => `${layout.replace("project.", "")}[${modes.join("+")}]`).join("  ") : "không in ở layout nào"}`);
}
await browser.close();
console.log(missing ? `\n${missing} trường Content không in ở layout nào (NOT PRINTED).` : "\nMọi trường Content có chữ đều in ở ít nhất một layout.");
process.exit(missing ? 1 : 0);
