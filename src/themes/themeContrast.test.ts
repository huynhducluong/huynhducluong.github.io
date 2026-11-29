import { describe, expect, it } from "vitest";
import contentCss from "../styles/content.css?raw";
import homeCss from "../styles/home.css?raw";
import tokensCss from "../styles/tokens.css?raw";
import {
  buildDocumentThemeTokens,
  DOCUMENT_TEXT_CONTRAST,
  documentThemes,
  getContrastRatio,
  readableOnDarkSurface,
  WEBSITE_DARK_SURFACE,
} from "./documentThemes";

// ADR-047: every theme pair, including colours taken from a logo, keeps text at 4.5 : 1 or better.
const STEPS = Array.from({ length: 18 }, (_, index) => (index * 15).toString(16).padStart(2, "0"));
const GRID = STEPS.flatMap((red) => STEPS.flatMap((green) => STEPS.map((blue) => `#${red}${green}${blue}`)));

describe("contrast of every colour (step 15 per channel)", () => {
  it("keeps each text pair at 4.5 : 1 for all 5832 colours, as primary and as accent", () => {
    const failures: Record<string, number> = {
      "text on primary": 0,
      "text on accent": 0,
      "primary on white": 0,
      "primary on muted surface": 0,
      "website primary on dark": 0,
      "website accent on dark": 0,
    };
    const check = (pair: string, foreground: string, background: string): void => {
      if (getContrastRatio(foreground, background) < DOCUMENT_TEXT_CONTRAST) failures[pair] += 1;
    };
    for (const color of GRID) {
      const tokens = buildDocumentThemeTokens(color, color);
      check("text on primary", tokens.onPrimary, tokens.primary);
      check("text on accent", tokens.onAccent, tokens.accent);
      check("primary on white", tokens.primary, tokens.surface);
      check("primary on muted surface", tokens.primary, tokens.surfaceMuted);
      check("website primary on dark", readableOnDarkSurface(tokens.primary), WEBSITE_DARK_SURFACE);
      check("website accent on dark", readableOnDarkSurface(tokens.accent), WEBSITE_DARK_SURFACE);
    }
    expect(GRID).toHaveLength(5832);
    expect(failures).toEqual(Object.fromEntries(Object.keys(failures).map((pair) => [pair, 0])));
  });

  it("uses pure black only where neither white nor the dark ink reads", () => {
    expect(buildDocumentThemeTokens("#173b57", "#b4690f").onAccent).toBe("#000000");
    expect(buildDocumentThemeTokens("#173b57", "#d69e2e").onAccent).toBe("#111820");
    expect(buildDocumentThemeTokens("#173b57", "#14a8d6").onPrimary).toBe("#ffffff");
  });

  it("leaves a primary that already reads on dark unchanged", () => {
    expect(readableOnDarkSurface("#14a8d6")).toBe("#14a8d6");
  });
});

describe("website theme colours on dark surfaces", () => {
  const token = (name: string): string => new RegExp(`${name}: (#[0-9a-f]{6});`).exec(tokensCss)?.[1] ?? "";

  it("matches the dark surface token and has readable defaults", () => {
    expect(token("--color-dark")).toBe(WEBSITE_DARK_SURFACE);
    for (const name of ["--color-primary", "--color-accent"]) {
      expect(token(`${name}-on-dark`), name).toBe(readableOnDarkSurface(token(name)));
      expect(getContrastRatio(token(`${name}-on-dark`), WEBSITE_DARK_SURFACE), name).toBeGreaterThanOrEqual(DOCUMENT_TEXT_CONTRAST);
    }
  });

  it("is used by every theme-coloured text on a dark surface", () => {
    expect(homeCss).toMatch(/\.contact \.section-kicker \{\s*color: var\(--color-primary-on-dark\);/);
    expect(contentCss).toMatch(/\.page-hero \.section-kicker,\s*\.detail-hero \.section-kicker \{\s*color: var\(--color-primary-on-dark\);/);
    expect(contentCss).toMatch(/\.detail-hero__role \{[^}]*color: var\(--color-accent-on-dark\);/);
  });

  it("reads on dark for every preset", () => {
    for (const { id, tokens } of documentThemes) {
      for (const color of [tokens.primary, tokens.accent]) {
        expect(getContrastRatio(readableOnDarkSurface(color), WEBSITE_DARK_SURFACE), id).toBeGreaterThanOrEqual(DOCUMENT_TEXT_CONTRAST);
      }
    }
  });
});
