import { describe, expect, it, vi } from "vitest";
import { isPublicDocumentHref, restoreDocumentReturnScroll, saveDocumentReturnScroll } from "./documentNavigation";

describe("public document return scroll", () => {
  it.each([
    ["/portfolio/cv/?lang=vi", true],
    ["https://example.test/portfolio/portfolio/", true],
    ["/portfolio/projects/", false],
    ["https://outside.test/portfolio/cv/", false],
    ["/cv/", false],
  ] as const)("classifies %s inside the project base", (href, expected) => {
    expect(isPublicDocumentHref("https://example.test/portfolio/projects/", href, "/portfolio/")).toBe(expected);
  });

  it("stores the source position in history.state and restores it once after render", () => {
    let state: unknown = { preserved: "value" };
    const replaceState = vi.fn((next: unknown) => { state = next; });
    const scrollTo = vi.fn();
    const view = {
      history: {
        get state() { return state; },
        replaceState,
      },
      location: { href: "https://example.test/portfolio/projects/" },
      scrollX: 12,
      scrollY: 480,
      scrollTo,
    } as unknown as Window;

    saveDocumentReturnScroll(view);
    expect(state).toEqual({ preserved: "value", portfolioDocumentReturnScroll: { x: 12, y: 480 } });
    expect(restoreDocumentReturnScroll(view)).toBe(true);
    expect(scrollTo).toHaveBeenCalledWith(12, 480);
    expect(state).toEqual({ preserved: "value" });
    expect(restoreDocumentReturnScroll(view)).toBe(false);
  });
});
