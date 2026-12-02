// Dung lượng ảnh của trang công khai và ảnh sau khi nén (ADR-059, W-78, GD3-42). Chỉ đọc, không đăng nhập, không ghi gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/image-weight-check.mjs [--section=pages|formats|pdf|all]
//
// Ảnh công khai lưu trên máy (`cacheStorage`, W-78): chạy lại không tốn băng thông. PF_CACHE_LOG=1 in số MB tải qua mạng.
//   pages    /portfolio/ và / : số ảnh và tổng MB mỗi lượt xem (ảnh Supabase), và tổng **dự báo** nếu mọi ảnh đi qua
//            `optimizeImage` (cạnh dài ≤ 2400 px). Đích: /portfolio/ ≤ 8 MB, trang chủ ≤ 2,5 MB.
//   formats  ≥ 3 ảnh thật (lớn nhất, có chữ nhỏ, nhẹ nhất): dung lượng gốc, JPEG, WebP (chất lượng 0,85)
//   pdf      PDF Portfolio: ảnh gốc, ảnh nén JPEG, ảnh nén WebP. Không được nặng hơn bản gốc.
//   quality  ảnh PNG trong suốt 3600×2400 qua `optimizeImage` (như khi tải lên): cạnh dài đúng 2400 px, JPEG, góc ảnh
//            trong suốt thành màu trắng (không đen), ảnh nhỏ nhẹ giữ nguyên byte
// Thoát mã 1 nếu một đích không đạt (chỉ phần dự báo của `pages` và `pdf`).
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const section = (process.argv.find((arg) => arg.startsWith("--section=")) ?? "--section=all").split("=")[1];
const wants = (name) => section === "all" || section === name;
const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const mb = (bytes) => (bytes / 1_048_576).toFixed(2);

let failures = 0;
const report = (ok, label, detail = "") => { if (!ok) failures += 1; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${detail}` : ""}`); };
const browser = cacheStorage(await chromium.launch());

/** Opens a public page and records every Supabase storage image it fetches. */
const open = async (path, viewport = { width: 1440, height: 900 }) => {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  const images = new Map();
  page.on("response", async (response) => {
    const url = response.url();
    if (!/\/storage\/v1\/object\/public\//.test(url) || response.status() !== 200) return;
    try { images.set(url, { url, bytes: (await response.body()).length, type: response.headers()["content-type"] ?? "", cache: response.headers()["cache-control"] ?? "" }); } catch { /* page closed */ }
  });
  await page.goto(`${origin}${path}`, { waitUntil: "networkidle", timeout: 180_000 });
  await page.waitForSelector(path === "/" ? ".site-header" : ".portfolio-page", { timeout: 90_000 });
  // The Portfolio loads every image; the home page lazy-loads, so scroll through it once.
  for (let y = 0; y < 30_000; y += 700) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(80); }
  await page.waitForLoadState("networkidle");
  return { context, page, images: [...images.values()] };
};

/** Re-encodes a fetched file in the page with the same code the Admin uses; returns the new size. */
const encodeInPage = (page, url, format) => page.evaluate(async ({ url, format }) => {
  const { optimizeImage } = await import("/src/shared/imageOptimize.ts");
  const blob = await (await fetch(url)).blob();
  const result = await optimizeImage(blob, undefined, format ?? undefined);
  return { before: blob.size, after: result.blob.size, kept: result.kept, width: result.width, height: result.height };
}, { url, format });

if (wants("pages")) {
  for (const [path, limit] of [["/portfolio/", 8], ["/", 2.5]]) {
    const { context, page, images } = await open(path);
    const total = images.reduce((sum, item) => sum + item.bytes, 0);
    let predicted = 0;
    let heavy = 0;
    for (const image of images) {
      // The format the Admin really uses (OUTPUT_MIME).
      const result = await encodeInPage(page, image.url, undefined);
      predicted += result.kept ? image.bytes : Math.min(image.bytes, result.after);
      if (image.bytes > 500_000) heavy += 1;
    }
    const caches = [...new Set(images.map((item) => item.cache))].join(" | ") || "-";
    console.log(`INFO  ${path}  ${images.length} ảnh, ${mb(total)} MB hiện tại (${heavy} ảnh > 500 KB); cache-control: ${caches}`);
    report(predicted / 1_048_576 <= limit, `${path}  dự báo sau khi nén`, `(${mb(predicted)} MB; đích ≤ ${limit} MB; hiện ${mb(total)} MB)`);
    await context.close();
  }
}

if (wants("quality")) {
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const page = await context.newPage();
  await page.goto(`${origin}/portfolio/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const { optimizeImage, OUTPUT_MIME } = await import("/src/shared/imageOptimize.ts");
    const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    // A transparent PNG with a blue block in the middle.
    const big = document.createElement("canvas");
    big.width = 3600; big.height = 2400;
    const context = big.getContext("2d");
    context.fillStyle = "#0a64a0"; context.fillRect(1200, 800, 1200, 800);
    const result = await optimizeImage(await toBlob(big));
    const bitmap = await createImageBitmap(result.blob);
    const probe = document.createElement("canvas");
    probe.width = bitmap.width; probe.height = bitmap.height;
    const probeContext = probe.getContext("2d");
    probeContext.drawImage(bitmap, 0, 0);
    const corner = [...probeContext.getImageData(2, 2, 1, 1).data].slice(0, 3);
    const middle = [...probeContext.getImageData(Math.floor(bitmap.width / 2), Math.floor(bitmap.height / 2), 1, 1).data].slice(0, 3);
    // A small, light image is stored exactly as it came.
    const small = document.createElement("canvas");
    small.width = 600; small.height = 400;
    const smallBlob = await toBlob(small);
    const smallResult = await optimizeImage(smallBlob);
    return { output: OUTPUT_MIME, type: result.blob.type, width: bitmap.width, height: bitmap.height, kept: result.kept, corner, middle, smallKept: smallResult.kept && smallResult.blob === smallBlob };
  });
  report(r.type === "image/jpeg" && Math.max(r.width, r.height) === 2400 && !r.kept, "quality  cạnh dài và định dạng", `(${r.type}, ${r.width}×${r.height})`);
  report(r.corner.every((value) => value >= 250), "quality  ảnh trong suốt thành nền trắng", `(góc ảnh rgb(${r.corner.join(", ")}))`);
  report(r.middle[2] > r.middle[0] + 60, "quality  nội dung ảnh còn nguyên", `(giữa ảnh rgb(${r.middle.join(", ")}))`);
  report(r.smallKept, "quality  ảnh nhỏ nhẹ giữ nguyên byte");
  await context.close();
}

let sample = [];
if (wants("formats") || wants("pdf")) {
  const { context, page, images } = await open("/portfolio/");
  const sorted = [...images].sort((a, b) => b.bytes - a.bytes);
  // Distinct files only: the three largest, a mid-size one, and the lightest (a screenshot or a crop).
  const distinct = sorted.filter((item, index) => sorted.findIndex((other) => other.bytes === item.bytes) === index);
  sample = [...new Set([...distinct.slice(0, 3), distinct[Math.floor(distinct.length / 2)], distinct.at(-1)])].filter(Boolean);
  if (wants("formats")) {
    for (const image of sample) {
      const jpeg = await encodeInPage(page, image.url, "image/jpeg");
      const webp = await encodeInPage(page, image.url, "image/webp");
      const name = image.url.split("/").slice(-1)[0].slice(0, 20);
      console.log(`INFO  ${name}  ${image.type}  gốc ${(image.bytes / 1024).toFixed(0)} KB → JPEG ${(jpeg.after / 1024).toFixed(0)} KB, WebP ${(webp.after / 1024).toFixed(0)} KB (${jpeg.width}×${jpeg.height}${jpeg.kept ? ", giữ nguyên" : ""})`);
    }
  }
  if (wants("pdf")) {
    const pdfSize = () => page.pdf({ preferCSSPageSize: true, printBackground: true }).then((buffer) => buffer.length);
    const original = await pdfSize();
    console.log(`INFO  PDF Portfolio: gốc ${mb(original)} MB`);
    const variants = {};
    for (const format of ["image/jpeg", "image/webp"]) {
      // Swap every Supabase image on the pages for its optimized copy, wait for them, then print.
      await page.evaluate(async (format) => {
        const { optimizeImage } = await import("/src/shared/imageOptimize.ts");
        window.__originals ??= new Map();
        const isStored = (img) => window.__originals.has(img) || /\/storage\/v1\/object\/public\//.test(img.currentSrc || img.src);
        const images = [...document.querySelectorAll(".portfolio-page img")].filter(isStored);
        for (const img of images) {
          const source = window.__originals.get(img) ?? img.currentSrc;
          window.__originals.set(img, source);
          const result = await optimizeImage(await (await fetch(source)).blob(), undefined, format);
          img.removeAttribute("loading");
          img.src = URL.createObjectURL(result.blob);
          await img.decode().catch(() => undefined);
        }
      }, format);
      await page.waitForTimeout(500);
      variants[format] = await pdfSize();
      console.log(`INFO  PDF Portfolio: ${format === "image/jpeg" ? "JPEG" : "WebP"} ${mb(variants[format])} MB`);
    }
    // Only the format the Admin uses must not make the PDF heavier; the other is shown for comparison.
    const chosen = await page.evaluate(async () => (await import("/src/shared/imageOptimize.ts")).OUTPUT_MIME);
    for (const [format, size] of Object.entries(variants)) {
      const name = format === "image/jpeg" ? "JPEG" : "WebP";
      if (format === chosen) report(size <= original * 1.02, `PDF ${name} (định dạng đang dùng)  không nặng hơn gốc`, `(${mb(size)} MB so với ${mb(original)} MB gốc)`);
      else console.log(`INFO  PDF ${name} (chỉ so sánh, không dùng): ${mb(size)} MB, ${size > original ? "nặng hơn" : "nhẹ hơn"} gốc ${mb(original)} MB`);
    }
  }
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAIL` : "\nAll PASS");
process.exitCode = failures ? 1 : 0;
