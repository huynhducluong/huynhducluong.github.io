import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import previewCss from "../styles/document-print-preview.css?raw";
import { bindDocumentHistoryBack, cameFromSitePage, documentLoadErrors, readDocumentLanguage, renderDocumentLanguageSwitch, renderPublicDocumentToolbar } from "./documentLanguage";

describe("public document back-navigation decision", () => {
  const currentUrl = "https://example.test/portfolio/cv/?lang=vi";
  const baseUrl = "/portfolio/";

  it("accepts a different page from the same site root with browser history", () => {
    expect(cameFromSitePage({
      currentUrl,
      referrer: "https://example.test/portfolio/projects/?lang=vi",
      baseUrl,
      historyLength: 2,
    })).toBe(true);
  });

  it.each([
    ["empty referrer", "", 2],
    ["different origin", "https://outside.test/portfolio/projects/", 2],
    ["outside the project root", "https://example.test/projects/", 2],
    ["the current page", "https://example.test/portfolio/cv/?lang=en", 2],
    ["a new tab without usable history", "https://example.test/portfolio/projects/", 1],
  ] as const)("rejects %s", (_case, referrer, historyLength) => {
    expect(cameFromSitePage({ currentUrl, referrer, baseUrl, historyLength })).toBe(false);
  });
});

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
      expect(source.split("mountPublicDocumentToolbar(")).toHaveLength(2);
      expect(source.indexOf("mountPublicDocumentToolbar(app")).toBeGreaterThan(source.indexOf("if (embeddedPreview)"));
      expect(source).toContain("readDocumentLanguage()");
    }
  });

  it("renders the public toolbar: home in the same language, name, switch and a download that waits (ADR-056)", () => {
    const english = renderPublicDocumentToolbar("cv", "en", "https://example.test/cv/", true);
    expect(english).toContain('href="/" aria-label="Home"');
    expect(english).toContain('<strong title="CV">CV</strong>');
    expect(english).toContain('href="/cv/?lang=vi"');
    expect(english).toContain("data-document-print disabled>Download PDF</button>");
    expect(english).toContain("document-print-toolbar--public");
    expect(english).not.toContain("data-document-history-back");
    expect(english).not.toContain("document-print-toolbar__state");
    expect(english).not.toContain("<small>");
    const vietnamese = renderPublicDocumentToolbar("portfolio", "vi", "https://example.test/portfolio/?lang=vi", true);
    expect(vietnamese).toContain('href="/?lang=vi" aria-label="Trang chủ"');
    expect(vietnamese).toContain('href="/portfolio/"');
    expect(vietnamese).toContain(">Tải PDF</button>");
    expect(previewCss).toContain("[data-print-toolbar],");
  });

  it.each([
    ["en", "Back", "/"],
    ["vi", "Quay lại", "/?lang=vi"],
  ] as const)("renders a history-backed %s label with a localized Home fallback", (language, label, homeHref) => {
    const toolbar = renderPublicDocumentToolbar("cv", language, `https://example.test/cv/${language === "vi" ? "?lang=vi" : ""}`, true, true);

    expect(toolbar).toContain(`href="${homeHref}" aria-label="${label}" data-document-history-back`);
    expect(toolbar).toContain(`<span>${label}</span>`);
  });

  it("prevents fallback navigation and goes back when the history link is clicked", () => {
    const link = new EventTarget();
    const root = { querySelector: () => link } as unknown as ParentNode;
    const back = vi.fn();
    bindDocumentHistoryBack(root, { back });

    const click = new Event("click", { cancelable: true });
    link.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(back).toHaveBeenCalledOnce();
  });

  it.each([
    ["en", "Printing is disabled for this page.", "Download PDF"],
    ["vi", "Trang này đã tắt tính năng in.", "Tải PDF"],
  ] as const)("renders a disabled download with a reason in %s", (language, reason, label) => {
    const toolbar = renderPublicDocumentToolbar("cv", language, "https://example.test/cv/", false);
    expect(toolbar).toContain(`data-document-print disabled aria-disabled="true" title="${reason}">${label}</button>`);
    expect(toolbar).toContain("data-document-language");
  });

  it("hides the notice on screen and prints only the notice on a locked page", () => {
    expect(previewCss).toMatch(/\.document-print-locked-notice \{\s*display: none;\s*\}/);
    expect(previewCss).toMatch(/@media print \{[^]*?html\.print-locked body \{\s*min-height: 0;/);
    expect(previewCss).toMatch(/@media print \{[^]*?html\.print-locked body > :not\(\.document-print-locked-notice\) \{\s*display: none !important;/);
    expect(previewCss).toMatch(/@media print \{[^]*?html\.print-locked body > \.document-print-locked-notice \{\s*display: block;/);
  });

  it("has Vietnamese load errors for every English one", () => {
    expect(Object.keys(documentLoadErrors.vi)).toEqual(Object.keys(documentLoadErrors.en));
    expect(Object.values(documentLoadErrors.vi).every((value, index) => value !== Object.values(documentLoadErrors.en)[index])).toBe(true);
  });
});
