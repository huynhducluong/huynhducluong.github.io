import { describe, expect, it } from "vitest";
import homeCss from "../styles/home.css?raw";
import previewSource from "./embeddedPreview.ts?raw";
import { contentHeight } from "./embeddedPreview";

interface Block { bottom: number; height: number; position?: string; marginBottom?: string }

/** A previewed document whose viewport (and so body and html) is taller than what it shows. */
const previewDocument = (blocks: Block[], bodyPadding = "0px"): Document => {
  const children = blocks.map((block) => ({ block, getBoundingClientRect: () => ({ bottom: block.bottom, height: block.height }) }));
  const body = { children, scrollHeight: 8000, offsetHeight: 8000 };
  const view = {
    scrollY: 0,
    getComputedStyle: (element: unknown) => element === body
      ? { paddingBottom: bodyPadding, marginBottom: "0px" }
      : { position: (element as { block: Block }).block.position ?? "static", marginBottom: (element as { block: Block }).block.marginBottom ?? "0px" },
  };
  return { body, defaultView: view, documentElement: { scrollHeight: 8000, offsetHeight: 8000 } } as unknown as Document;
};

describe("embedded preview height (W-69)", () => {
  it("follows the content, not the height the iframe already has", () => {
    expect(contentHeight(previewDocument([{ bottom: 1270.5, height: 1270.5 }, { bottom: 0, height: 0 }]))).toBe(1270.5);
    expect(contentHeight(previewDocument([{ bottom: 900, height: 900, marginBottom: "8px" }], "12px"))).toBe(920);
  });

  it("ignores floating blocks and reports nothing for an empty page", () => {
    expect(contentHeight(previewDocument([{ bottom: 600, height: 600 }, { bottom: 5000, height: 40, position: "fixed" }]))).toBe(600);
    expect(contentHeight(previewDocument([{ bottom: 0, height: 0 }]))).toBe(0);
  });

  it("watches the content blocks, because body does not shrink below the viewport", () => {
    expect(previewSource).toContain("for (const child of doc.body.children) resizeObserver.observe(child);");
  });
});

describe("hero buttons never three and one (Sổ #62)", () => {
  it("is two by two above 900px unless the text column holds one row", () => {
    expect(homeCss).toContain("container: hero-copy / inline-size;");
    const desktop = homeCss.slice(homeCss.indexOf("@media (min-width: 901px)"), homeCss.indexOf("@media (max-width: 650px)"));
    expect(desktop).toMatch(/\.hero__actions \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    expect(desktop).toMatch(/@container hero-copy \(min-width: 35rem\) \{\s*\.hero__actions \{\s*display: flex;\s*flex-wrap: nowrap;/);
  });
});
