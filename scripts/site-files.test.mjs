import { describe, expect, it } from "vitest";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { renderHtml } from "./prerender.mjs";
import { renderNotFoundDocument, renderRobots, renderSitemap, runSiteFiles } from "./site-files.mjs";

const origin = "https://example.test";

describe("static discoverability files", () => {
  it("allows crawling and advertises only the sitemap in robots.txt", () => {
    expect(renderRobots(origin)).toBe("User-agent: *\nAllow: /\nSitemap: https://example.test/sitemap.xml\n");
  });

  it("uses the prescribed order, one URL per page and dates from the corresponding releases", () => {
    const xml = renderSitemap([
      { type: "tool", path: "/tool/one/" },
      { type: "project", path: "/project/second/" },
      { type: "project", path: "/project/first/" },
      { type: "project", path: "/project/first/" },
      { type: "home", path: "/" },
    ], {
      website: { publishedAt: "2026-12-13T07:00:00Z" },
      cv: { publishedAt: "2026-12-12" },
      portfolio: {},
    }, origin);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')).toBe(true);
    expect(xml.endsWith("</urlset>\n")).toBe(true);
    const urls = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)];
    expect(urls.map((match) => [match[1], match[2]])).toEqual([
      [origin + "/", "2026-12-13"],
      [origin + "/projects/", "2026-12-13"],
      [origin + "/tools/", "2026-12-13"],
      [origin + "/cv/", "2026-12-12"],
      [origin + "/portfolio/", undefined],
      [origin + "/project/second/", "2026-12-13"],
      [origin + "/project/first/", "2026-12-13"],
      [origin + "/tool/one/", "2026-12-13"],
    ]);
    expect(xml).not.toMatch(/changefreq|priority|hreflang|\?id=|\/admin\/|\/cover-letter\//);
  });

  it("rejects noncanonical details rather than listing legacy or foreign URLs", () => {
    for (const route of ["/project/?id=one", "https://other.test/project/one/", "/project/../", "/tool/one/"]) {
      expect(() => renderSitemap([{ type: "project", path: route }], {}, origin)).toThrow("Invalid prerendered project path");
    }
  });
});

describe("404 HTML", () => {
  const document = renderNotFoundDocument({
    html: '<main id="main-content">Page not found</main>',
    lang: "en",
    title: "Page not found",
    themeVars: { "--color-primary": "#123456" },
  }, '<link rel="modulepreload" href="/assets/chunk.js"><link rel="stylesheet" href="/assets/content.css"><script type="module" src="/assets/page.js"></script>', (value) => value);
  const scripts = [...document.matchAll(/<script>([\s\S]*?)<\/script>/g)];

  it("uses built styles, noindex and exactly one inline script", () => {
    expect(document).toContain('<meta name="robots" content="noindex">');
    expect(document).toContain('<link rel="stylesheet" href="/assets/content.css">');
    expect(document).not.toContain(".js");
    expect(scripts).toHaveLength(1);
    expect(document.match(/<script\b/g)).toHaveLength(1);
  });

  it("redirects only valid project/tool paths, carrying only lang", () => {
    const redirect = (pathname, search) => {
      const targets = [];
      runInNewContext(scripts[0][1], { location: { pathname, search, replace: (target) => targets.push(target) }, URLSearchParams });
      return targets;
    };
    expect(redirect("/project/new-project/", "?lang=vi&preview=1")).toEqual(["/project/?id=new-project&lang=vi"]);
    expect(redirect("/tool/new_tool", "?lang=en&id=ignored")).toEqual(["/tool/?id=new_tool&lang=en"]);
    expect(redirect("/project/slug", "")).toEqual(["/project/?id=slug"]);
    for (const pathname of ["/404.html", "/unmapped/", "/project/", "/tool/a/b/", "/project/%2e%2e/", "/nested/project/a/", "/project/A/"]) {
      expect(redirect(pathname, "?lang=vi")).toEqual([]);
    }
  });
});

describe("robots directives in the page templates", () => {
  const readHtml = (directory) => readFile(new URL(`../${directory}/index.html`, import.meta.url), "utf8");

  it.each(["project", "tool"])("keeps the %s query shell noindex and makes every generated detail indexable", async (kind) => {
    const shell = await readHtml(kind);
    expect(shell).toContain('<meta name="robots" content="noindex,follow">');
    expect(shell).toContain('<div id="app"></div>');
    for (const slug of ["first", "second_slug"]) {
      const model = { html: `<h1>${slug}</h1>`, title: slug, themeVars: {} };
      const result = renderHtml(shell, model, kind, "test", (value) => value, "", "hide");
      expect(result).toContain(`<h1>${slug}</h1>`);
      expect(result).not.toContain("noindex");
    }
  });

  it.each(["admin", "admin/cover-letter", "admin/cover-letters", "cover-letter"])(
    "preserves noindex,nofollow in %s",
    async (directory) => expect(await readHtml(directory)).toContain('<meta name="robots" content="noindex,nofollow">'),
  );
});

describe("site-files on a temporary artifact", () => {
  it("writes discovery files and metadata, with repeatable output and unchanged document shells", async () => {
    const dist = await mkdtemp(path.join(tmpdir(), "gd3-78-site-files-"));
    try {
      const write = async (file, content) => {
        const target = path.join(dist, file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, typeof content === "string" ? content : JSON.stringify(content), "utf8");
      };
      const read = (file) => readFile(path.join(dist, file), "utf8");
      const profile = {
        name: { en: "Sample & Owner", vi: "Sample & Owner" },
        professionalTitle: { en: "BIM Coordinator", vi: "Điều phối BIM" },
        email: "sample@example.test", phone: "0123456789", location: { en: "Example Street", vi: "Đường mẫu" },
      };
      const documentShell = '<html><head><meta name="description" content="Original"><title>Document</title></head><body><div id="app"></div><script type="module" src="/assets/runtime.js"></script></body></html>';
      const listing = '<head><link rel="stylesheet" href="/assets/content.css"><script type="module" src="/assets/projects.js"></script></head>';
      await Promise.all([
        write("projects/index.html", listing),
        write("cv/index.html", documentShell),
        write("portfolio/index.html", documentShell),
        write("data/prerendered.json", [
          { type: "home", path: "/" },
          { type: "project", path: "/project/example/" },
          { type: "tool", path: "/tool/example/" },
        ]),
        write("data/manifest.json", {
          releases: { website: { publishedAt: "2026-12-13T08:00:00Z" }, cv: { publishedAt: "2026-12-12" }, portfolio: {} },
        }),
        write("data/website.json", {
          content: { footerText: { en: "Sample footer", vi: "Chân trang mẫu" } },
          professional: { profile: { ...profile, summary: { en: "Coordinates engineering delivery and builds tools for infrastructure teams.", vi: "" } } },
        }),
        write("data/cv.json", { content: { profile } }),
        write("data/portfolio.json", { content: { profile } }),
      ]);

      await runSiteFiles(dist);
      const files = ["robots.txt", "sitemap.xml", "404.html", "cv/index.html", "portfolio/index.html"];
      const [robots, sitemap, missing, cv, portfolio] = await Promise.all(files.map(read));
      expect(robots).toBe("User-agent: *\nAllow: /\nSitemap: https://huynhducluong.github.io/sitemap.xml\n");
      expect(sitemap.match(/<url>/g)).toHaveLength(7);
      expect(sitemap).toContain("<lastmod>2026-12-12</lastmod>");
      expect(missing).toContain('lang="vi"><strong>Không tìm thấy trang');
      expect(missing).toContain('<link rel="stylesheet" href="/assets/content.css">');
      expect(missing).not.toContain("projects.js");
      for (const [kind, html] of [["cv", cv], ["portfolio", portfolio]]) {
        expect(html).toContain(`rel="canonical" href="https://huynhducluong.github.io/${kind}/"`);
        expect(html).toContain("Sample &amp; Owner (BIM Coordinator).");
        expect(html).toContain("Coordinates engineering delivery and builds tools for infrastructure teams.");
        expect(html).toContain('<div id="app"></div><script type="module" src="/assets/runtime.js">');
        expect(html).not.toMatch(/Original|sample@example\.test|0123456789|Example Street|noindex/);
        expect(html.match(/<meta name="description"/g)).toHaveLength(1);
      }

      await runSiteFiles(dist);
      expect(await Promise.all(files.map(read))).toEqual([robots, sitemap, missing, cv, portfolio]);
      expect(await read("projects/index.html")).toBe(listing);
    } finally {
      await rm(dist, { recursive: true, force: true });
    }
  }, 60_000);
});
