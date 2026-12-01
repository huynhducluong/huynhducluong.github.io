import { afterEach, describe, expect, it, vi } from "vitest";
import coverLetterWorkspace from "../admin/coverLetterWorkspace.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import { openPreviewLinksInNewTab } from "./previewLinks";

/** A click on `href` (or outside any link) inside a root that has the handler. */
const click = (href: string | null) => {
  let handler: (event: unknown) => void = () => undefined;
  openPreviewLinksInNewTab({ addEventListener: (_type: string, listener: typeof handler) => { handler = listener; } } as unknown as HTMLElement);
  const link = href === null ? null : { getAttribute: () => href };
  const preventDefault = vi.fn();
  // Stands in for closest('a[href^="http"]'): only web addresses match.
  handler({ target: { closest: (selector: string) => (selector === 'a[href^="http"]' && href?.startsWith("http") ? link : null) }, preventDefault });
  return preventDefault;
};

describe("links in the Admin previews", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("opens a web link in a new tab and keeps the preview where it is", () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    expect(click("https://huynhducluong.github.io/cv/")).toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith("https://huynhducluong.github.io/cv/", "_blank", "noopener,noreferrer");
  });

  it("leaves mail, phone and other clicks alone", () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    for (const href of ["mailto:someone@example.test", "tel:0123", null]) expect(click(href)).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });

  it("is bound once to the Cover Letter preview, which is part of the Admin page", () => {
    expect(coverLetterWorkspace.split("openPreviewLinksInNewTab(")).toHaveLength(2);
    expect(coverLetterWorkspace).toMatch(/const clPreview = root\.querySelector<HTMLElement>\("\[data-cl-preview\]"\);\s*if \(clPreview\) openPreviewLinksInNewTab\(clPreview\);/);
  });

  it("is bound once in the Portfolio, in the embedded preview only", () => {
    expect(portfolioMain.split("openPreviewLinksInNewTab(app)")).toHaveLength(2);
    const embedded = portfolioMain.search(/if \(embeddedPreview\) \{\s*openPreviewLinksInNewTab\(app\);/);
    const bound = portfolioMain.indexOf("openPreviewLinksInNewTab(app)");
    expect(embedded).toBeGreaterThan(-1);
    expect(bound).toBeGreaterThan(embedded);
    expect(bound).toBeLessThan(portfolioMain.indexOf("loadPortfolioDraftData()", embedded));
  });
});
