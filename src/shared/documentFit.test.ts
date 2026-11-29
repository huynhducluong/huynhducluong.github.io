import { describe, expect, it } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import cvPage from "../../cv/index.html?raw";
import portfolioPage from "../../portfolio/index.html?raw";
import previewCss from "../styles/document-print-preview.css?raw";
import { documentFitScale } from "./documentFit";

const A4_PORTRAIT = 794;
const A4_LANDSCAPE = 1123;

describe("public CV and Portfolio on narrow screens (ADR-055)", () => {
  it("scales the paper to the screen width, upright and rotated", () => {
    for (const width of [320, 360, 390, 430]) {
      expect(documentFitScale(width, A4_PORTRAIT)! * A4_PORTRAIT).toBeCloseTo(width - 16);
      expect(documentFitScale(width, A4_LANDSCAPE)! * A4_LANDSCAPE).toBeCloseTo(width - 16);
    }
    expect(documentFitScale(844, A4_LANDSCAPE)! * A4_LANDSCAPE).toBeCloseTo(828);
  });

  it("never enlarges, and leaves screens wider than the paper alone", () => {
    expect(documentFitScale(844, A4_PORTRAIT)).toBe(1);
    expect(documentFitScale(A4_PORTRAIT + 64, A4_PORTRAIT)).toBeNull();
    expect(documentFitScale(1440, A4_LANDSCAPE)).toBeNull();
    expect(documentFitScale(360, 0)).toBeNull();
  });

  it("applies on screen only, so print keeps the paper size", () => {
    const start = previewCss.indexOf("@media screen {");
    expect(start).toBeGreaterThan(-1);
    expect(previewCss.slice(0, start)).not.toContain("document-fit");
    expect(previewCss.slice(start)).toMatch(/\[data-document-fit-target\] \{[^}]*transform: scale\(var\(--document-fit-scale\)\)/);
  });

  it("is wired to the public pages only: not to print preview or the Admin's embedded preview", () => {
    for (const source of [cvMain, portfolioMain]) {
      expect(source.split("createDocumentFit(")).toHaveLength(2);
      expect(source.indexOf("createDocumentFit(app")).toBeGreaterThan(source.indexOf("if (embeddedPreview)"));
    }
  });

  it("keeps pinch zoom available", () => {
    for (const page of [cvPage, portfolioPage]) expect(page).not.toMatch(/user-scalable|maximum-scale/);
  });
});
