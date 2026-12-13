import { describe, expect, it } from "vitest";
import { renderRobots, renderSitemap } from "./site-files.mjs";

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
