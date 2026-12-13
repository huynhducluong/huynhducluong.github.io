import { describe, expect, it, vi } from "vitest";
import { renderBrandIcons, rewriteBrandIcons } from "./brand-assets.mjs";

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
