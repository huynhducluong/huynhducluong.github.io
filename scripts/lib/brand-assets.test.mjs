import { describe, expect, it, vi } from "vitest";
import { renderBrandIcons, renderShareSvg, rewriteBrandIcons, rewriteBrandImages } from "./brand-assets.mjs";

describe("brand icon artifacts", () => {
  it("uses one drawing for the SVG, 32 px and 180 px icons", () => {
    const logoSvg = vi.fn(({ size = 64 }) => String(size));
    expect(renderBrandIcons("#173b57", logoSvg, (svg) => `PNG:${svg}`)).toEqual({
      "favicon.svg": "64", "favicon-32.png": "PNG:32", "apple-touch-icon.png": "PNG:180",
    });
    expect(logoSvg.mock.calls.map(([options]) => options.background)).toEqual(Array(3).fill("#173b57"));
  });

  it("replaces old links, adds missing links and is repeatable", () => {
    const input = '<html><head><link rel="icon" href="/old.svg"><link rel="stylesheet" href="/site.css"></head></html>';
    const output = rewriteBrandIcons(input);
    for (const path of ["/favicon.svg", "/favicon-32.png", "/apple-touch-icon.png", "/site.css"]) expect(output).toContain(path);
    expect(output).not.toContain("old.svg");
    expect(rewriteBrandIcons(output)).toBe(output);
    expect(rewriteBrandIcons("<html><head></head></html>")).toContain("apple-touch-icon");
  });
});

describe("Website share artwork", () => {
  it("uses the approved canvas, escapes published text and scales down long names", () => {
    const svg = renderShareSvg({
      primary: "#087ea4", dark: "#102d3b", muted: "#4c5d67",
      name: "Đặng & <Tên rất dài>", title: "Kỹ sư & BIM", host: "example.test",
    }, {
      logoSvg: () => "<svg/>",
      measure: (_value, _font, size) => size === 104 ? 1240 : 600,
      escapeHtml: (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"),
    });
    expect(svg).toContain('width="1200" height="630"');
    expect(svg).toContain('transform="translate(100,135) scale(5.5)"');
    expect(svg).toContain('font-size="52"');
    expect(svg).toContain("ĐẶNG &amp; &lt;TÊN RẤT DÀI&gt;");
    expect(svg).toContain("KỸ SƯ &amp; BIM");
    expect(svg).toContain(">example.test</text>");
  });

  it("replaces the old default image but preserves detail media and adds only the requested missing tags", () => {
    const origin = "https://example.test";
    const markup = (url) => `<head><meta property="og:image" content="${url}"><meta name="twitter:image" content="${url}"></head>`;
    const before = markup(origin + "/assets/profile/profile.jpg").replace('<meta name=', '<meta property="og:image:alt" content=""><meta name=');
    const options = { escapedAlt: "Example &amp; BIM" };
    const after = rewriteBrandImages(before, origin, options);
    expect(after).toContain('property="og:image" content="https://example.test/assets/share/og-default.png"');
    expect(after).toContain('name="twitter:image" content="https://example.test/assets/share/og-default.png"');
    expect(after).toContain('property="og:image:alt" content="Example &amp; BIM"');
    expect(after).toContain('property="og:image:width" content="1200"');
    expect(after).toContain('property="og:image:height" content="630"');
    expect(after.match(/property="og:image:alt"/g)).toHaveLength(1);
    expect(rewriteBrandImages(after, origin, options)).toBe(after);
    const detail = markup(origin + "/assets/media/project.jpg");
    expect(rewriteBrandImages(detail, origin)).toBe(detail);
    expect(rewriteBrandImages("<head></head>", origin)).toBe("<head></head>");
    expect(rewriteBrandImages("<head></head>", origin, { addMissing: true })).toContain('property="og:image" content="https://example.test/assets/share/og-default.png"');
  });
});
