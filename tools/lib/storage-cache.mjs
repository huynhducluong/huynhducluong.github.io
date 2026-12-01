// Ảnh công khai trên Supabase Storage được tải một lần rồi dùng lại từ đĩa (W-78: hạn mức băng thông).
// Mọi công cụ mở trình duyệt phải bọc: const browser = cacheStorage(await chromium.launch());
//
// - Chỉ lưu GET /storage/v1/object/public/… (tên file là UUID, không ghi đè). File riêng tư và link ký tạm
//   **không bao giờ** ghi xuống đĩa; dữ liệu (REST) luôn đi mạng nên phép đo vẫn thấy bản mới nhất.
// - Thư mục lưu nằm trong thư mục tạm của máy, ngoài repo; hết hạn sau 30 ngày. Xóa thư mục là tải lại.
// - PF_CACHE_LOG=1 in số MB đã tải qua mạng và số MB lấy từ đĩa.
// - PF_CACHE=off tắt (khi cần đo đúng hành vi mạng thật).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const directory = join(tmpdir(), "pf-storage-cache");
const maxAge = 30 * 24 * 60 * 60 * 1000;
const total = { network: 0, disk: 0 };

const isPublicObject = (url) => url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/storage/v1/object/public/");

const read = (file) => {
  try {
    if (Date.now() - statSync(`${file}.json`).mtimeMs > maxAge) return null;
    return { headers: JSON.parse(readFileSync(`${file}.json`, "utf8")), body: readFileSync(file) };
  } catch {
    return null;
  }
};

const write = (file, headers, body) => {
  // Rename into place so two tools running at once never read half a file.
  const temporary = `${file}.${process.pid}.tmp`;
  writeFileSync(temporary, body);
  renameSync(temporary, file);
  writeFileSync(`${file}.json`, JSON.stringify(headers));
};

const serve = async (route) => {
  const request = route.request();
  if (request.method() !== "GET" || request.headers().range) return route.continue();
  const file = join(directory, createHash("sha1").update(request.url()).digest("hex"));
  const cached = read(file);
  if (cached) {
    total.disk += cached.body.length;
    return route.fulfill({ status: 200, headers: cached.headers, body: cached.body });
  }
  try {
    const response = await route.fetch();
    const body = await response.body();
    total.network += body.length;
    if (response.status() === 200) {
      // The stored body is already decoded.
      const headers = Object.fromEntries(Object.entries(response.headers()).filter(([name]) => !["content-encoding", "content-length", "transfer-encoding"].includes(name)));
      write(file, headers, body);
    }
    return route.fulfill({ response, body });
  } catch {
    // The page may be gone already; otherwise let the browser fetch it itself.
    return route.continue().catch(() => undefined);
  }
};

if (process.env.PF_CACHE_LOG) {
  process.on("exit", () => {
    const mb = (bytes) => (bytes / 1048576).toFixed(1);
    console.log(`INFO  storage cache  ${mb(total.network)} MB qua mạng, ${mb(total.disk)} MB từ đĩa`);
  });
}

/** Routes every context of this browser through the cache. Routes a tool adds itself still run first. */
export const cacheStorage = (browser) => {
  if (process.env.PF_CACHE === "off") return browser;
  mkdirSync(directory, { recursive: true });
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await newContext(options);
    await context.route(isPublicObject, serve);
    return context;
  };
  browser.newPage = async (options) => (await browser.newContext(options)).newPage();
  return browser;
};
