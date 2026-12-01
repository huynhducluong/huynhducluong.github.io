// Đo việc tài liệu chờ ảnh và chặn xuất khi ảnh hỏng, và cỡ thẻ Project index (docs/ui-guidelines.md §6, §8.4; ADR-048, ADR-049, W-46, W-47).
// **Chỉ đọc** dữ liệu Supabase (mở bản nháp CV / Portfolio đang có); ảnh lỗi và ảnh chậm được giả lập bằng cách chặn request
// trong trình duyệt. Không ghi, không lưu gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/document-images-check.mjs [thư-mục-ảnh-ngoài-repo]
//
// Cần phiên đăng nhập `.auth/admin.json` (npm run shots:login). Ảnh chụp có dữ liệu riêng: không đưa vào Git.
// Kiểm:
//   print     CV / Portfolio ?mode=print: đủ ảnh → không báo lỗi ảnh; ảnh chậm → "Loading images…", nút in bị chặn, xong mới hết;
//             ảnh lỗi → "PDF export needs attention" nêu trang, nút in bị chặn; "Reload images" tải lại được
//   letter    Cover Letter không có ảnh: vẫn sẵn sàng; chèn thử một ảnh lỗi (sửa module trong trình duyệt) thì bị chặn
//   public    cv/ và portfolio/: đủ ảnh hoặc ảnh chậm → không có thông báo; ảnh lỗi → câu thân thiện EN / VI (không trang,
//             không mục, không chữ PDF) và nút tải lại
//   admin     preview CV / Portfolio trong Admin: chip "Loading images…" / "issues", Print / PDF bị chặn
//   index     19 dự án giả, index.visual: thẻ trang 1 và trang 2 cùng chiều cao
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
const browser = cacheStorage(await chromium.launch());
const open = () => browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: authFile, reducedMotion: "reduce" });
const SLOW_MS = 6000;

// ---- Which documents and images exist (read-only).
const probeContext = await open();
const probePage = await probeContext.newPage();
await probePage.goto(`${origin}/portfolio/?preview=1`, { waitUntil: "load", timeout: 90_000 });
const library = await probePage.evaluate(async () => {
  const documents = await import("/src/services/profileDocumentRepository.ts");
  const letters = await import("/src/services/coverLetterRepository.ts");
  const pick = (list) => (list.find((item) => item.isActive) ?? list.find((item) => item.draftPayload) ?? list[0])?.id ?? null;
  return {
    cv: pick(await documents.listProfileDocuments("cv")),
    portfolio: pick(await documents.listProfileDocuments("portfolio")),
    letter: (await letters.listCoverLetters())[0]?.id ?? null,
  };
});
await probeContext.close();

const status = (page) => page.evaluate(() => {
  const panel = document.querySelector(".document-print-status");
  const button = document.querySelector(".document-print-toolbar__action");
  const retry = document.querySelector("[data-print-retry]");
  return {
    kind: panel?.dataset.kind ?? null,
    title: panel?.querySelector("[data-print-status-title]")?.textContent ?? null,
    detail: panel?.querySelector("[data-print-status-detail]")?.textContent ?? "",
    disabled: button?.disabled ?? null,
    retry: Boolean(retry && !retry.hidden && retry.getBoundingClientRect().height > 0),
  };
});
const describe = (s) => `(${s.kind ?? "không có bảng trạng thái"}: ${s.title ?? "-"}; ${s.detail.slice(0, 140)}${s.disabled === null ? "" : `; nút in ${s.disabled ? "chặn" : "mở"}`})`;
const settled = (page) => page.waitForFunction(() => {
  const panel = document.querySelector(".document-print-status");
  return panel && panel.dataset.kind !== "checking";
}, undefined, { timeout: 60_000 }).catch(() => undefined);

const loadedAll = (page) => page.waitForFunction(() => [...document.images].every((image) => image.complete), undefined, { timeout: 90_000 }).catch(() => undefined);

/** Images of the document with their page numbers, and one source that is neither the first page's nor the profile photo. */
const imageMap = (page) => page.evaluate(() => {
  const pages = [...document.querySelectorAll(".cv-page, .portfolio-page, .cover-letter-page")];
  return [...document.querySelectorAll(".cv-page img, .portfolio-page img, .cover-letter-page img")].map((image) => ({
    src: image.src,
    page: pages.indexOf(image.closest(".cv-page, .portfolio-page, .cover-letter-page")) + 1,
    profile: image.matches("[data-profile-photo], [data-portfolio-profile-photo]"),
    ok: image.complete && image.naturalWidth > 0,
  }));
});

for (const kind of ["cv", "portfolio"]) {
  const id = library[kind];
  if (!id) { report(false, `print ${kind}`, "(không có tài liệu để đo)"); continue; }
  const url = `${origin}/${kind}/?mode=print&document=${encodeURIComponent(id)}`;

  // Everything loads.
  let context = await open();
  let page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 90_000 });
  await settled(page);
  await page.waitForTimeout(1500);
  const images = await imageMap(page);
  const normal = await status(page);
  report(images.length > 0 && images.every((image) => image.ok) && !/image/i.test(normal.detail.replace(/images? /i, "")) && normal.kind !== "checking", `print ${kind}  all images`, `${images.length} ảnh ${describe(normal)}`);
  const target = images.find((image) => !image.profile) ?? images[0];
  const targetPages = [...new Set(images.filter((image) => image.src === target.src).map((image) => image.page))];
  await context.close();

  // One slow image.
  context = await open();
  await context.route((u) => u.href === target.src, async (route) => { await new Promise((resolve) => setTimeout(resolve, SLOW_MS)); await route.continue(); });
  page = await context.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForSelector(".document-print-status", { timeout: 60_000 });
  await page.waitForTimeout(1500);
  const slow = await status(page);
  report(/Loading images/i.test(slow.title ?? "") && slow.disabled === true, `print ${kind}  slow image waits`, describe(slow));
  if (out) await page.screenshot({ path: `${out}/${kind}-loading.png` });
  await settled(page);
  const after = await status(page);
  const loaded = (await imageMap(page)).every((image) => image.ok);
  report(loaded && after.kind === normal.kind && after.title === normal.title, `print ${kind}  slow image then ready`, describe(after));
  await context.close();

  // One broken image, then reload.
  context = await open();
  let broken = true;
  await context.route((u) => u.href === target.src, (route) => (broken ? route.abort() : route.continue()));
  page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 90_000 });
  await settled(page);
  await page.waitForTimeout(1500);
  const failed = await status(page);
  const named = targetPages.every((number) => new RegExp(`Page ${number}\\b`).test(failed.detail));
  report(failed.kind === "error" && failed.title === "PDF export needs attention" && named && failed.disabled === true && failed.retry, `print ${kind}  broken image blocks`, `trang ${targetPages.join(", ")} ${describe(failed)}`);
  if (out) await page.screenshot({ path: `${out}/${kind}-broken.png` });
  broken = false;
  if (failed.retry) {
    await page.click("[data-print-retry]");
    await page.waitForTimeout(500);
    await settled(page);
    await page.waitForTimeout(1000);
  }
  const retried = await status(page);
  report(failed.retry && retried.kind === normal.kind && retried.title === normal.title && !retried.retry, `print ${kind}  reload images`, describe(retried));
  await context.close();

  // Public page and Admin preview.
  context = await open();
  page = await context.newPage();
  await page.goto(`${origin}/${kind}/`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector(".cv-page, .portfolio-page", { timeout: 60_000 });
  await loadedAll(page);
  await page.waitForTimeout(1000);
  const publicImages = await imageMap(page);
  report(!await page.$(".document-print-status"), `public ${kind}  no notice when images load`, `${publicImages.length} ảnh`);
  const publicTarget = publicImages.find((image) => !image.profile) ?? publicImages[0];
  await context.close();
  context = await open();
  await context.route((u) => u.href === publicTarget.src, async (route) => { await new Promise((resolve) => setTimeout(resolve, SLOW_MS)); await route.continue(); });
  page = await context.newPage();
  await page.goto(`${origin}/${kind}/`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForSelector(".cv-page, .portfolio-page", { timeout: 60_000 });
  await page.waitForTimeout(2000);
  const publicSlow = await status(page);
  await loadedAll(page);
  await page.waitForTimeout(1000);
  report(publicSlow.kind === null && !await page.$(".document-print-status"), `public ${kind}  slow image, no notice`, describe(publicSlow));
  await context.close();
  context = await open();
  let publicBroken = true;
  await context.route((u) => u.href === publicTarget.src, (route) => (publicBroken ? route.abort() : route.continue()));
  page = await context.newPage();
  await page.goto(`${origin}/${kind}/`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector(".cv-page, .portfolio-page", { timeout: 60_000 });
  await settled(page);
  const notice = await status(page);
  const label = () => page.evaluate(() => document.querySelector("[data-print-retry]")?.textContent ?? "");
  report(notice.kind === "error" && notice.retry && notice.title === "Some images didn't load." && notice.detail === "" && await label() === "Reload images", `public ${kind}  broken image notice en`, describe(notice));
  // The public pages are rendered in English only; the Vietnamese words are checked with a Vietnamese document.
  await page.evaluate(async () => {
    const { showDocumentImageNotice } = await import("/src/shared/documentPrintPreview.ts");
    document.documentElement.lang = "vi";
    showDocumentImageNotice(document.querySelector("#app"));
  });
  await settled(page);
  const vietnamese = await status(page);
  report(vietnamese.title === "Một số ảnh chưa tải được." && vietnamese.detail === "" && await label() === "Tải lại ảnh", `public ${kind}  broken image notice vi`, describe(vietnamese));
  if (out) await page.screenshot({ path: `${out}/${kind}-public-broken-vi.png` });
  await page.evaluate(async () => {
    const { showDocumentImageNotice } = await import("/src/shared/documentPrintPreview.ts");
    document.documentElement.lang = "en";
    showDocumentImageNotice(document.querySelector("#app"));
  });
  await settled(page);
  // Reloading a file that still fails keeps the notice, with a usable button.
  await page.click("[data-print-retry]");
  await page.waitForTimeout(1500);
  const again = await status(page);
  report(again.retry && await page.evaluate(() => !document.querySelector("[data-print-retry]").disabled), `public ${kind}  failed reload keeps the notice`, describe(again));
  if (out) await page.screenshot({ path: `${out}/${kind}-public-broken.png` });
  await page.emulateMedia({ media: "print" });
  report(await page.evaluate(() => getComputedStyle(document.querySelector("[data-print-status]")).display === "none"), `public ${kind}  notice not printed`);
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600); // the on-screen fit (ADR-055) re-scales on the next frames after a resize
  const narrow = await page.evaluate(() => {
    const panel = document.querySelector(".document-print-status").getBoundingClientRect();
    const button = document.querySelector("[data-print-retry]").getBoundingClientRect();
    return { left: Math.round(panel.left), right: Math.round(panel.right), button: Math.round(button.height), inside: button.right <= panel.right + 1 };
  });
  report(narrow.left >= 0 && narrow.right <= 390 && narrow.button >= 44 && narrow.inside, `public ${kind}  notice fits 390 px`, `(${narrow.left}–${narrow.right} px, nút cao ${narrow.button} px)`);
  if (out) await page.screenshot({ path: `${out}/${kind}-public-broken-390.png` });
  publicBroken = false;
  await page.focus("[data-print-retry]");
  await page.keyboard.press("Enter");
  const cleared = await page.waitForFunction(() => !document.querySelector(".document-print-status"), undefined, { timeout: 60_000 }).then(() => true, () => false);
  report(cleared, `public ${kind}  reload images by keyboard`);
  await context.close();

  // Admin preview: slow, then broken.
  for (const mode of ["slow", "broken"]) {
    context = await open();
    let adminTarget = null;
    let adminBroken = mode === "broken";
    await context.route((u) => u.href === adminTarget, async (route) => {
      if (mode === "broken") return adminBroken ? route.abort() : route.continue();
      await new Promise((resolve) => setTimeout(resolve, SLOW_MS + 4000));
      return route.continue();
    });
    adminTarget = target.src;
    page = await context.newPage();
    await page.goto(`${origin}/admin/?view=${kind}&item=${encodeURIComponent(id)}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForSelector("[data-document-iframe]", { timeout: 60_000 });
    const read = () => page.evaluate(() => ({
      chip: document.querySelector("[data-document-validation-open]")?.textContent ?? "",
      disabled: document.querySelector(".admin-document-more [data-document-print]")?.disabled ?? null,
      list: document.querySelector("[data-document-validation-content]")?.textContent ?? "",
      retry: Boolean(document.querySelector("[data-document-images-retry]:not([hidden])")),
    }));
    if (mode === "slow") {
      await page.waitForTimeout(7000);
      const waiting = await read();
      report(/Loading images/i.test(waiting.chip) && waiting.disabled === true, `admin ${kind}  slow image`, `(chip "${waiting.chip}", Print ${waiting.disabled ? "chặn" : "mở"})`);
      await page.waitForFunction(() => !/Loading/i.test(document.querySelector("[data-document-validation-open]")?.textContent ?? "Loading"), undefined, { timeout: 40_000 }).catch(() => undefined);
      const done = await read();
      report(!/Loading/i.test(done.chip) && !/failed to load/i.test(done.list) && done.disabled === false, `admin ${kind}  slow image then ready`, `(chip "${done.chip}", Print ${done.disabled ? "chặn" : "mở"})`);
    } else {
      await page.waitForTimeout(9000);
      const bad = await read();
      report(/issue/i.test(bad.chip) && /failed to load/i.test(bad.list) && /Page \d+/.test(bad.list) && bad.disabled === true && bad.retry, `admin ${kind}  broken image`, `(chip "${bad.chip}", Print ${bad.disabled ? "chặn" : "mở"}, tải lại ${bad.retry ? "có" : "không"})`);
      if (out) {
        await page.click(".admin-document-more summary");
        await page.screenshot({ path: `${out}/${kind}-admin-more.png` });
        await page.click(".admin-document-more summary");
      }
      adminBroken = false;
      await page.click("[data-document-validation-open]");
      if (out) await page.screenshot({ path: `${out}/${kind}-admin-broken.png` });
      if (bad.retry) await page.click("[data-document-images-retry]");
      await page.waitForTimeout(500);
      await page.waitForFunction(() => !/Loading|issue/i.test(document.querySelector("[data-document-validation-open]")?.textContent ?? "Loading"), undefined, { timeout: 40_000 }).catch(() => undefined);
      const fixed = await read();
      report(bad.retry && !fixed.retry && fixed.disabled === false && !/failed to load/i.test(fixed.list), `admin ${kind}  reload images`, `(chip "${fixed.chip}", Print ${fixed.disabled ? "chặn" : "mở"})`);
    }
    await context.close();
  }
}

// ---- Cover Letter print page.
if (!library.letter) report(false, "letter", "(không có Cover Letter để đo)");
else {
  const url = `${origin}/cover-letter/?id=${encodeURIComponent(library.letter)}&mode=print`;
  let context = await open();
  let page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 90_000 });
  await settled(page);
  const normal = await status(page);
  report(normal.kind !== "checking" && !/failed to load/i.test(normal.detail), "letter  no images", describe(normal));
  await context.close();
  context = await open();
  await context.route(/\/__missing-probe\.png/, (route) => route.abort());
  await context.route(/\/src\/cover-letter\/renderCoverLetter\.ts/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(["'])<\/article>\1/, '$1<img src=/__missing-probe.png alt=probe></article>$1');
    await route.fulfill({ response, body });
  });
  page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 90_000 });
  await settled(page);
  await page.waitForTimeout(1500);
  const probe = await status(page);
  report(probe.kind === "error" && /Page 1\b/.test(probe.detail) && /probe/.test(probe.detail) && probe.disabled === true && probe.retry, "letter  injected broken image blocks", describe(probe));
  await context.close();
}

// ---- Index cards, 19 made-up projects.
{
  const context = await open();
  const page = await context.newPage();
  await page.goto(`${origin}/portfolio/?preview=1`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector(".portfolio-page", { timeout: 60_000 });
  for (const language of ["en", "vi"]) {
    const cards = await page.evaluate(async (language) => {
      const { renderPortfolio } = await import("/src/portfolio/renderPortfolioV2.ts");
      const { portfolioContentSeed, portfolioProjectSeed } = await import("/src/data/portfolioSeed.ts");
      const content = structuredClone(portfolioContentSeed);
      content.layouts.index = "index.visual";
      // Every card has the same text shape, so a height difference can only come from the card size.
      const projects = Array.from({ length: 19 }, (_, index) => ({
        ...structuredClone(portfolioProjectSeed[0]),
        id: `cards-${index}`,
        name: { en: `Bridge model ${index + 10}`, vi: `Mô hình cầu ${index + 10}` },
        includeInPortfolio: true,
        portfolioOrder: index,
      }));
      const root = document.querySelector("#portfolio-document");
      root.innerHTML = renderPortfolio({ content, projects, tools: [], credentials: [] }, language);
      await Promise.all([...root.querySelectorAll("img")].map((image) => (image.complete ? null : new Promise((resolve) => { image.onload = image.onerror = resolve; }))));
      await document.fonts.ready;
      return [...root.querySelectorAll(".portfolio-index-visual")].map((grid) => [...grid.querySelectorAll("article")].map((card) => Math.round(card.getBoundingClientRect().height * 10) / 10));
    }, language);
    const heights = cards.map((list) => [...new Set(list)]);
    report(cards.length === 2 && heights.every((list) => list.length === 1) && Math.abs(heights[0][0] - heights[1][0]) <= 1, `index ${language}  same card size`, `(trang 1: ${heights[0]?.join(", ")} px × ${cards[0]?.length}; trang 2: ${heights[1]?.join(", ")} px × ${cards[1]?.length})`);
    if (out && language === "en") {
      const handles = await page.$$('.portfolio-page[data-portfolio-layout="index.visual"]');
      for (const [index, handle] of handles.entries()) await handle.screenshot({ path: `${out}/index-19-${index + 1}.png` });
    }
  }
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exit(failures ? 1 : 0);
