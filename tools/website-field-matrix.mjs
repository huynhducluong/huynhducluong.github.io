// Ma trận trường của Homepage / Website (ADR-070, docs/97 §2.1): đọc mọi ô nhập của form Homepage trong Admin và tìm
// giá trị của từng ô trong chữ in ra của trang công khai (trang chủ, Projects, Tools; EN và VI). Chỉ đọc, không lưu gì.
//
//   1) npm run dev -- --port 5199 --strictPort        (một cửa sổ riêng)
//   2) node tools/website-field-matrix.mjs
//
// Cần phiên đăng nhập `.auth/admin.json`. Chỉ LIỆT KÊ: ô có giá trị mà không thấy ở đâu, và chữ trên trang không lần
// về ô nào là chỗ để HỎI người vận hành, không phải kết luận lỗi (E-012). So với bản NHÁP trong Admin; nếu nháp chưa
// publish thì khác biệt là bình thường. Chặn mọi ghi.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { cacheStorage } from "./lib/storage-cache.mjs";

const origin = process.env.PF_ORIGIN ?? "http://localhost:5199";
const authFile = fileURLToPath(new URL("../.auth/admin.json", import.meta.url));
if (!existsSync(authFile)) throw new Error("Missing .auth/admin.json — run `npm run shots:login` once.");

const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
const browser = cacheStorage(await chromium.launch());

// 1) Các ô nhập của form Homepage
const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: authFile, reducedMotion: "reduce" });
const admin = await adminCtx.newPage();
await admin.route("**/*", (r) => {
  const q = r.request();
  if (["GET", "HEAD", "OPTIONS"].includes(q.method()) || /rpc\/(is_portfolio_admin|admin_schema_health)/.test(q.url())) return r.continue();
  console.log("BLOCKED", q.method(), q.url().slice(0, 80));
  return r.abort();
});
await admin.goto(`${origin}/admin/?view=homepage`, { waitUntil: "domcontentloaded" });
await admin.locator(".admin-shell").waitFor({ timeout: 30_000 });
await admin.waitForTimeout(3000);
const fields = await admin.evaluate(() => {
  const form = document.querySelector("form[data-website-form], .admin-site-workspace form") ?? document;
  return [...form.querySelectorAll("input, textarea, select")]
    .filter((el) => el.name && el.type !== "hidden" && el.type !== "file")
    .map((el) => {
      const label = el.closest("label")?.innerText?.split("\n")[0]?.trim() || el.getAttribute("aria-label") || "";
      const value = el.type === "checkbox" || el.type === "radio" ? (el.checked ? "[bật]" : "[tắt]") : el.value;
      return { name: el.name, label, type: el.type, value };
    });
});
await adminCtx.close();

// 2) Chữ in ra của trang công khai
const pages = { home: "/", projects: "/projects/", tools: "/tools/" };
const printed = {};
for (const lang of ["en", "vi"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const [key, path] of Object.entries(pages)) {
    await page.goto(`${origin}${path}?lang=${lang}`, { waitUntil: "networkidle", timeout: 120_000 });
    await page.waitForTimeout(1500);
    printed[`${key}:${lang}`] = norm(await page.evaluate(() => {
      const meta = document.querySelector("meta[name=description]")?.getAttribute("content") ?? "";
      return `${document.title} ${meta} ${document.body.innerText}`;
    }));
  }
  await ctx.close();
}
await browser.close();

// 3) Đối chiếu
let missing = 0;
console.log(`Có ${fields.length} ô nhập trong form Homepage.\n`);
for (const f of fields) {
  const v = norm(f.value ?? "");
  const where = [];
  if (!v || v.length < 3 || v.startsWith("[")) { console.log(`—     ${f.name} (${f.label}) = ${f.value || "(trống)"}`); continue; }
  for (const [k, text] of Object.entries(printed)) if (text.includes(v)) where.push(k);
  if (!where.length) missing += 1;
  console.log(`${where.length ? "IN   " : "KHÔNG"} ${f.name} (${f.label}) → ${where.join(", ") || "không thấy ở trang chủ / Projects / Tools"}  «${v.slice(0, 60)}»`);
}
console.log(`\n${missing} ô có giá trị nhưng không thấy trong chữ in ra (có thể là ô chỉ để quản lý, hoặc nháp chưa publish — hỏi người vận hành).`);
