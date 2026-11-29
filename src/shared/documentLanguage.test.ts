import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import previewCss from "../styles/document-print-preview.css?raw";
import { documentLoadErrors, readDocumentLanguage, renderDocumentLanguageSwitch } from "./documentLanguage";

describe("public CV and Portfolio language (ADR-054)", () => {
  const setLocation = (search: string): void => {
    vi.stubGlobal("window", { location: { search, origin: "https://example.test" } });
  };
  beforeEach(() => setLocation(""));
  afterEach(() => vi.unstubAllGlobals());

  it("reads ?lang=vi and falls back to English", () => {
    expect(readDocumentLanguage()).toBe("en");
    setLocation("?lang=vi");
    expect(readDocumentLanguage()).toBe("vi");
    setLocation("?lang=fr");
    expect(readDocumentLanguage()).toBe("en");
  });

  it("links to the other language and keeps the other parameters", () => {
    const english = renderDocumentLanguageSwitch("en", "https://example.test/cv/?ref=mail&x=1");
    expect(english).toContain('href="/cv/?ref=mail&amp;x=1&amp;lang=vi"');
    expect(english).toContain('aria-label="Chuyển sang tiếng Việt">VI</a>');
    const vietnamese = renderDocumentLanguageSwitch("vi", "https://example.test/portfolio/?lang=vi&ref=mail");
    expect(vietnamese).toContain('href="/portfolio/?ref=mail"');
    expect(vietnamese).toContain('hreflang="en" aria-label="Switch to English">EN</a>');
    expect(vietnamese).toContain("data-document-language-bar");
  });

  it("is never printed, has a 44 px target and a visible focus", () => {
    expect(previewCss).toMatch(/@media print \{\s*\[data-document-language-bar\],/);
    expect(previewCss).toMatch(/\.document-language-switch \{[^}]*min-width: 44px;\s*min-height: 44px;/);
    expect(previewCss).toMatch(/\.document-language-switch:focus-visible \{\s*outline: 3px solid/);
  });

  it("is added to the public pages only: not to print preview or the Admin's embedded preview", () => {
    for (const source of [cvMain, portfolioMain]) {
      expect(source.split("renderDocumentLanguageSwitch(")).toHaveLength(2);
      expect(source.indexOf("renderDocumentLanguageSwitch(language")).toBeGreaterThan(source.indexOf("if (embeddedPreview)"));
      expect(source).toContain("readDocumentLanguage()");
    }
  });

  it("has Vietnamese load errors for every English one", () => {
    expect(Object.keys(documentLoadErrors.vi)).toEqual(Object.keys(documentLoadErrors.en));
    expect(Object.values(documentLoadErrors.vi).every((value, index) => value !== Object.values(documentLoadErrors.en)[index])).toBe(true);
  });
});
