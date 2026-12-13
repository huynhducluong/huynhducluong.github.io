import { describe, expect, it } from "vitest";
import sourceLogo from "../../docs/brand/logo-hdl.svg?raw";
import { logoSvg } from "./logo";

describe("V1 brand logo", () => {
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
