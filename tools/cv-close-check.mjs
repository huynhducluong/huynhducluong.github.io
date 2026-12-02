// Đóng tab CV (ADR-060, GD3-43): năm dự án, báo đúng khi không tải được, PDF CV cho máy đọc. Chỉ đọc, không ghi gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/cv-close-check.mjs [--section=years|load|pdf|all] [thư-mục-ảnh-ngoài-repo]
//
// Không cần đăng nhập: đo bản **đã publish** (công khai). `pdf` cần `pdftotext` (poppler). Ảnh chụp ra thư mục ngoài repo.
//   years    CV: mọi dự án trong Selected Projects bắt đầu bằng năm suy từ ngày ("2025", "2022 – 2025", "2026 – Present");
//            CV vẫn 2 trang. Portfolio: chỉ số Year của mọi dự án (không có key facts) đúng chuỗi, một dòng, không tràn
//   load     cv/, portfolio/, trang chủ khi (a) chặn mạng tới Supabase, (b) Supabase trả HTTP 402, (c) truy vấn thành công
//            nhưng rỗng: thấy trạng thái đang tải ngay; lỗi báo "không tải được" (không phải "chưa publish") trong ≤ 10 s,
//            có nút Thử lại và đường về trang chủ, EN / VI; Thử lại hoạt động; (c) mới báo "chưa publish"
//   pdf      PDF CV: không có chữ "HDL"; tên file khi in đúng mẫu và tên tab không đổi sau khi in
// Thoát mã 1 nếu có FAIL.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const args = process.argv.slice(2);
const section = (args.find((arg) => arg.startsWith("--section=")) ?? "--section=all").split("=")[1];
const out = args.find((arg) => !arg.startsWith("--"));
if (out) mkdirSync(out, { recursive: true });
const wants = (name) => section === "all" || section === name;
const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";

const pdftotext = [process.env.PDFTOTEXT, "pdftotext", "C:/Program Files/Git/mingw64/bin/pdftotext.exe"].filter(Boolean).find((candidate) => { try { execFileSync(candidate, ["-v"], { stdio: "ignore" }); return true; } catch (error) { return typeof error.status === "number"; } }) ?? "pdftotext";
let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };
const browser = cacheStorage(await chromium.launch());

// ---- years -----------------------------------------------------------------------------------------------------
if (wants("years")) {
  const context = await browser.newContext({ viewport: { width: 1500, height: 1100 }, reducedMotion: "reduce" });
  const page = await context.newPage();

  await page.goto(`${origin}/cv/`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForSelector(".cv-page", { timeout: 60_000 });
  for (const language of ["en", "vi"]) {
    const r = await page.evaluate(async (language) => {
      const { loadCvData } = await import("/src/services/cvRepository.ts");
      const { renderDynamicCv } = await import("/src/cv/renderDynamicCv.ts");
      const data = structuredClone(await loadCvData({ adminPreview: false, preferRelease: true }));
      const app = document.querySelector("#app");
      app.innerHTML = renderDynamicCv(data, false, language);
      app.querySelector(".cv-toolbar")?.remove();
      document.documentElement.lang = language;
      await document.fonts.ready;
      const pages = [...app.querySelectorAll(".cv-page")];
      const items = [...app.querySelectorAll(".cv-selected-projects li")].map((li) => (li.querySelector("small")?.textContent ?? "").trim());
      return { items, pages: pages.length, overflow: pages.filter((p) => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1).length };
    }, language);
    const withYear = r.items.filter((text) => /^\d{4}( – (\d{4}|Present|Hiện tại))?(\s·\s|$)/.test(text));
    report(r.items.length > 0 && withYear.length === r.items.length, `cv ${language}  years`, `(${withYear.length} / ${r.items.length} dự án gọn có năm trước địa điểm; ví dụ "${r.items[0] ?? ""}")`);
    report(r.pages === 2 && r.overflow === 0, `cv ${language}  fits`, `(${r.pages} trang, ${r.overflow} trang tràn)`);
  }

  await page.goto(`${origin}/portfolio/`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForSelector(".portfolio-page", { timeout: 60_000 });
  for (const language of ["en", "vi"]) {
    // Only these layouts print the Year / Tools facts.
    for (const layout of ["project.technical", "project.balanced", "project.editorial"]) {
      const r = await page.evaluate(async ({ language, layout }) => {
        const { loadPublishedPortfolioRelease } = await import("/src/services/documentRepository.ts");
        const { renderPortfolio } = await import("/src/portfolio/renderPortfolioV2.ts");
        const { findPortfolioLayoutIssues } = await import("/src/portfolio/safeArea.ts");
        const { applyDocumentTheme, resolveDocumentTheme } = await import("/src/themes/documentThemes.ts");
        const data = structuredClone(await loadPublishedPortfolioRelease());
        data.content.layouts.projectDefault = layout;
        data.content.layouts.projectOverrides = {};
        data.content.layouts.includeCredentials = false;
        // Key facts replace the Year / Tools facts; drop them in memory so every project shows the Year fact.
        data.projects.forEach((project) => { project.keyFacts = []; });
        const selected = data.projects.filter((project) => project.includeInPortfolio);
        // Expected text per project, computed here from the dates (an independent copy of the rule).
        const year = (value) => (value ?? "").slice(0, 4);
        const expected = (project) => {
          const start = year(project.startDate);
          const end = project.endDate === null || project.isCurrent ? "now" : year(project.endDate);
          if (start) return end === "now" ? `${start} – ${language === "vi" ? "Hiện tại" : "Present"}` : !end || end === start ? start : `${start} – ${end}`;
          return year(project.endDate) || (project.year ? String(project.year) : "");
        };
        const root = document.querySelector("#portfolio-document");
        applyDocumentTheme(root, resolveDocumentTheme(data.content.theme));
        document.documentElement.lang = language;
        root.innerHTML = renderPortfolio(data, language);
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const pages = [...root.querySelectorAll(".portfolio-page--project")];
        const yearLabel = language === "vi" ? "Năm" : "Year";
        let wanted = 0;
        let ranged = 0;
        let found = 0;
        let wrapped = 0;
        let spilled = 0;
        selected.forEach((project, index) => {
          const page = pages[index];
          if (!page || (project.keyFacts ?? []).some((fact) => fact.value.en && fact.label.en)) return;
          const text = expected(project);
          if (!text) return;
          wanted += 1;
          if (text.includes("–")) ranged += 1;
          const fact = [...page.querySelectorAll(".portfolio-project-facts > div")].find((div) => div.querySelector("span")?.textContent.trim() === yearLabel);
          if (!fact || fact.querySelector("strong")?.textContent.trim() !== text) return;
          found += 1;
          const strong = fact.querySelector("strong");
          const line = parseFloat(getComputedStyle(strong).lineHeight) || strong.getBoundingClientRect().height;
          if (strong.getBoundingClientRect().height > line * 1.5) wrapped += 1;
          const box = fact.getBoundingClientRect();
          const parent = fact.closest(".portfolio-project-facts").getBoundingClientRect();
          if (strong.scrollWidth > fact.clientWidth + 1 || box.right > parent.right + 1) spilled += 1;
        });
        return { wanted, ranged, found, wrapped, spilled, issues: findPortfolioLayoutIssues(root).length };
      }, { language, layout });
      report(r.wanted > 0 && r.found === r.wanted && r.wrapped === 0 && r.spilled === 0 && r.issues === 0, `portfolio ${language} ${layout.slice(8)}  year`, `(${r.found} / ${r.wanted} chỉ số Year đúng chuỗi, ${r.ranged} dạng khoảng; ${r.wrapped} xuống dòng, ${r.spilled} tràn; ${r.issues} lỗi layout)`);
    }
  }
  await context.close();
}

// ---- load ------------------------------------------------------------------------------------------------------
if (wants("load")) {
  const pages = [["cv", "/cv/", "cv"], ["portfolio", "/portfolio/", "portfolio"], ["website", "/", "website"]];
  const supabase = /^https:\/\/[^/]+\.supabase\.co\/(rest|auth)\//;
  const blocks = {
    network: (route) => route.abort("failed"),
    "402": (route) => route.fulfill({ status: 402, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "Exceeded quota", code: "402" }) }),
    empty: (route) => route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } }) : route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "[]" }),
  };
  for (const [mode, handler] of Object.entries(blocks)) {
    for (const [name, path, kind] of pages) {
      for (const language of ["en", "vi"]) {
        if (language === "vi" && mode !== "network") continue;
        const tag = `${name} ${mode}${language === "vi" ? " vi" : ""}`;
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
        // Every load state that appears, in order (a quick failure can replace the loading state within a blink).
        await context.addInitScript(() => {
          window.__loadStates = [];
          new MutationObserver(() => { const state = document.querySelector("[data-load-state]")?.getAttribute("data-load-state"); if (state && window.__loadStates.at(-1) !== state) window.__loadStates.push(state); }).observe(document, { childList: true, subtree: true, attributes: true });
        });
        await context.route(supabase, handler);
        const page = await context.newPage();
        const start = Date.now();
        await page.goto(`${origin}${path}${language === "vi" ? "?lang=vi" : ""}`, { waitUntil: "commit" });
        await page.waitForTimeout(600);
        const early = await page.evaluate(() => ({ text: (document.querySelector("#app")?.innerText ?? "").trim().slice(0, 80), state: document.querySelector("[data-load-state]")?.getAttribute("data-load-state") ?? "", busy: Boolean(document.querySelector("[role='status'][aria-busy='true'], [data-load-state='loading']")) }));
        // Wait for the settled message (anything that is not the loading state), at most 12 s.
        const settled = await page.waitForFunction(() => {
          const state = document.querySelector("[data-load-state]")?.getAttribute("data-load-state");
          return state && state !== "loading" ? state : (document.querySelector("#app h1, #app main p") && !document.querySelector("[data-load-state]") ? "legacy" : false);
        }, undefined, { timeout: 12_000 }).then((handle) => handle.jsonValue(), () => "timeout");
        const seconds = (Date.now() - start) / 1000;
        const seen = await page.evaluate(() => window.__loadStates ?? []);
        const state = await page.evaluate(() => {
          const host = document.querySelector("[data-load-state]") ?? document.querySelector("#app");
          const home = [...host.querySelectorAll("a")].find((a) => /^\/(\?lang=vi)?$/.test(a.getAttribute("href") ?? ""));
          const retry = host.querySelector("button[data-load-retry], button");
          return { text: host.innerText.replace(/\s+/g, " ").trim().slice(0, 160), retry: Boolean(retry), home: Boolean(home), aria: host.getAttribute("role") ?? host.querySelector("[role]")?.getAttribute("role") ?? "", lang: document.documentElement.lang };
        });
        if (mode === "empty") {
          report(settled === "none" && !state.retry && /(publish)/i.test(state.text), `${tag}  none`, `(${settled}, ${seconds.toFixed(1)} s, "${state.text}")`);
        } else {
          // Never blank: the loading state appears first, and stays while the answer is awaited.
          report(seen[0] === "loading" && early.text !== "", `${tag}  loading`, `(các trạng thái đã hiện: ${seen.join(" → ") || "không có"}; sau 0,6 s ${early.text ? "có chữ" : "trắng"})`);
          const vi = language === "vi";
          const words = vi ? /không tải được/i : /could(n't| not) be loaded|couldn't load|not load/i;
          report(settled === "failed" && seconds <= 10.5 && words.test(state.text) && !/(chưa publish|not published)/i.test(state.text), `${tag}  failed`, `(${settled}, ${seconds.toFixed(1)} s, "${state.text}")`);
          // The home page has nowhere else to go home to.
          report(state.retry && (name === "website" || state.home) && ["status", "alert"].includes(state.aria), `${tag}  actions`, `(thử lại ${state.retry ? "có" : "không"}, về trang chủ ${state.home ? "có" : "không"}, role "${state.aria || "-"}")`);
        }
        if (mode === "network" && language === "en" && out) await page.screenshot({ path: `${out}/load-${name}-network.png` });
        if (mode === "network" && language === "en") {
          // Retry: the network comes back and the button loads the page.
          await context.unroute(supabase, handler);
          const retry = page.locator("button[data-load-retry], [data-load-state] button").first();
          if (await retry.count()) {
            await retry.click();
            const content = await page.waitForSelector(kind === "cv" ? ".cv-page" : kind === "portfolio" ? ".portfolio-page" : ".site-header", { timeout: 60_000 }).then(() => true, () => false);
            report(content, `${tag}  retry`, content ? "(Thử lại tải được trang)" : "(Thử lại không tải được trang)");
          } else report(false, `${tag}  retry`, "(không có nút Thử lại)");
        }
        await context.close();
      }
    }
  }
}

// ---- pdf -------------------------------------------------------------------------------------------------------
if (wants("pdf")) {
  const dir = mkdtempSync(join(tmpdir(), "cv-close-"));
  for (const [language, query] of [["en", ""], ["vi", "?lang=vi"]]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${origin}/cv/${query}`, { waitUntil: "networkidle", timeout: 120_000 });
    await page.waitForSelector(".cv-page", { timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    const before = await page.title();
    const printing = await page.evaluate(() => { window.dispatchEvent(new Event("beforeprint")); return document.title; });
    const file = join(dir, `cv-${language}.pdf`);
    writeFileSync(file, await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    const after = await page.evaluate(() => { window.dispatchEvent(new Event("afterprint")); return document.title; });
    const text = execFileSync(pdftotext, ["-layout", file, "-"], { encoding: "utf8" });
    report(!/\bHDL\b/.test(text), `cv ${language}  pdf text`, `(${/\bHDL\b/.test(text) ? 'còn chữ "HDL" trong PDF' : 'không có "HDL"'}; ${text.split(/\s+/).filter(Boolean).length} từ)`);
    const want = language === "vi" ? "Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV-VI" : "Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV";
    report(printing === want, `cv ${language}  pdf name`, `(khi in: "${printing}"; phải "${want}")`);
    report(after === before, `cv ${language}  title restored`, `(trước "${before}", sau in "${after}")`);
    await context.close();
  }
}

await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exitCode = failures ? 1 : 0;
