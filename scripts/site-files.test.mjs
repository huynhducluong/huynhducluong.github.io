import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { renderHtml } from "./prerender.mjs";
import { renderNotFoundDocument, renderRobots, renderSitemap } from "./site-files.mjs";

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
