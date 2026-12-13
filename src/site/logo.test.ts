import { describe, expect, it, vi } from "vitest";
import sourceLogo from "../../docs/brand/logo-hdl.svg?raw";
import adminIcon from "../../public/favicon-admin.svg?raw";
import { buildDocumentThemeTokens, documentThemes, getContrastRatio, resolveDocumentTheme } from "../themes/documentThemes";
import { updateWebsiteFavicon } from "./favicon";
import { DEFAULT_BRAND_PRIMARY, logoSvg } from "./logo";

describe("V1 brand logo", () => {
  it("keeps the fixed Admin icon identical to V1 on Personal Blue", () => {
    const background = "#0772a4";
    expect(adminIcon.trim()).toBe(logoSvg({ background }));
    expect(getContrastRatio("#ffffff", background)).toBeGreaterThanOrEqual(4.5);
  });

  it("uses the exact paths from the approved drawing and no text nodes", () => {
    const paths = (svg: string) => svg.match(/<path\b[^>]*\/>/g);
    expect(paths(sourceLogo)).toHaveLength(4);
    expect(paths(logoSvg())).toEqual(paths(sourceLogo));
    expect(logoSvg()).not.toContain("<text");
  });

  it("keeps the V1 radius unless disabled and supports SVG sizes and CSS colors", () => {
    expect(logoSvg()).toContain('width="64" height="64" viewBox="0 0 64 64"');
    expect(logoSvg()).toContain('rx="5" fill="#087ea4"');
    const header = logoSvg({ background: "var(--color-primary)", size: 36, rounded: false });
    expect(header).toContain('width="36" height="36" viewBox="0 0 64 64"');
    expect(header).toContain('fill="var(--color-primary)"');
    expect(header).not.toContain(" rx=");
    expect(logoSvg({ background: 'blue" onload="example' })).toContain("blue&quot; onload=&quot;example");
  });
});

describe("white logo on the Website primary", () => {
  it.each(documentThemes)("reads on $name", ({ id }) => {
    expect(getContrastRatio("#ffffff", resolveDocumentTheme({ presetId: id }).tokens.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it("reads on the committed default and a sweep of 4,096 supported custom primaries", () => {
    expect(getContrastRatio("#ffffff", DEFAULT_BRAND_PRIMARY)).toBeGreaterThanOrEqual(4.5);
    const channels = Array.from({ length: 16 }, (_, index) => (index * 17).toString(16).padStart(2, "0"));
    const ratios = channels.flatMap((red) => channels.flatMap((green) => channels.map((blue) => {
      const { primary } = buildDocumentThemeTokens(`#${red}${green}${blue}`, "#14a8d6");
      return getContrastRatio("#ffffff", primary);
    })));
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("public favicon when applying a theme", () => {
  const fakeWindow = (search = "", embedded = false) => {
    const setAttribute = vi.fn();
    const querySelector = vi.fn(() => ({ getAttribute: () => "/favicon.svg", setAttribute }));
    const top = {};
    const view = { top, self: embedded ? {} : top, document: { querySelector }, location: { href: "https://example.test/" + search } };
    return { view: view as unknown as Window, querySelector, setAttribute };
  };

  it("writes a data SVG with the current primary", () => {
    const { view, setAttribute } = fakeWindow();
    updateWebsiteFavicon("#173b57", view);
    const [name, href] = setAttribute.mock.calls[0];
    expect(name).toBe("href");
    expect(href).toMatch(/^data:image\/svg\+xml,/);
    expect(decodeURIComponent(href)).toContain('fill="#173b57"');
  });

  it("leaves previews, embedded pages and invalid colors alone", () => {
    for (const [search, embedded, color] of [
      ["?preview=1", false, "#173b57"], ["?embedded=1", false, "#173b57"],
      ["", true, "#173b57"], ["", false, "red"],
    ] as const) {
      const { view, querySelector } = fakeWindow(search, embedded);
      updateWebsiteFavicon(color, view);
      expect(querySelector).not.toHaveBeenCalled();
    }
  });
});
