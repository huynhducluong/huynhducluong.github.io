import { describe, expect, it } from "vitest";
import workspaceSource from "../admin/coverLetterWorkspace.ts?raw";
import cvCss from "../styles/cv-screen.css?raw";
import letterCss from "../styles/cover-letter-screen.css?raw";
import typographyCss from "../styles/document-typography.css?raw";
import { coverLetterSenderDefaults, createCoverLetterDraft } from "./defaults";
import letterMain from "./main.ts?raw";
import { renderCoverLetterMarkup } from "./renderCoverLetter";

const site = "https://huynhducluong.github.io";
const hrefs = (html: string): string[] => [...html.matchAll(/href="(https?:[^"]*)"/g)].map((match) => match[1]);

describe("Cover Letter web links (ADR-057)", () => {
  it("prints one line at the foot of the page: website, CV, Portfolio, in English", () => {
    const html = renderCoverLetterMarkup(createCoverLetterDraft(), coverLetterSenderDefaults);
    expect(coverLetterSenderDefaults.portfolioUrl).toBe(`${site}/portfolio/`);
    expect(html.split('class="document-web-links"')).toHaveLength(2);
    expect(hrefs(html)).toEqual([`${site}/`, `${site}/cv/`, `${site}/portfolio/`]);
    expect(html).toContain("<span>huynhducluong.github.io</span>");
    expect(html).toMatch(/<\/footer><nav class="document-web-links"[\s\S]*<\/nav><\/article>$/);
  });

  it("leaves nothing in the header", () => {
    const header = renderCoverLetterMarkup(createCoverLetterDraft(), coverLetterSenderDefaults).split("</header>")[0];
    expect(hrefs(header)).toEqual([]);
  });

  it("keeps an older Final letter as it was: its snapshot has no portfolio URL", () => {
    const html = renderCoverLetterMarkup(createCoverLetterDraft(), { ...coverLetterSenderDefaults, portfolioUrl: null });
    expect(html).not.toContain("document-web-links");
    expect(hrefs(html)).toEqual([]);
    // Both the print page and the Admin preview read the snapshot first.
    expect(letterMain).toContain("record.senderSnapshot ?? coverLetterSenderDefaults");
    expect(workspaceSource).toContain("record?.senderSnapshot ?? sharedSender");
  });

  it("snapshots the shared URL when a letter is finalized", () => {
    expect(workspaceSource).toContain("portfolioUrl: coverLetterSenderDefaults.portfolioUrl,");
    expect(workspaceSource).not.toContain("portfolioUrl: null");
    expect(workspaceSource).toContain("finalizeCoverLetter(saved.id, letter, sharedSender)");
  });

  it("draws a hairline above the line, in the letter's border color, for the letter only", () => {
    expect(letterCss).toMatch(/\.cover-letter-page > \.document-web-links \{[^}]*padding-top: 3mm; border-top: \.25mm solid var\(--document-border/);
    // The shared line has no rule of its own, so the CV and the Portfolio are unchanged; no line, no rule.
    expect(typographyCss.slice(typographyCss.indexOf(".document-web-links {"))).not.toContain("border");
    expect(cvCss).not.toMatch(/document-web-links[^}]*border/);
  });

  it("sits in the bottom margin, with the line's look kept in one shared place", () => {
    expect(letterCss).toMatch(/\.cover-letter-page \{ position: relative;[^}]*padding: 20mm 19mm 18mm;/);
    expect(letterCss).toMatch(/\.cover-letter-page > \.document-web-links \{ position: absolute; right: 19mm; bottom: 7mm; left: 19mm;[^}]*color: var\(--document-text-muted/);
    expect(typographyCss).toMatch(/\.document-web-links \{\s*display: flex;/);
    expect(cvCss).not.toMatch(/^\.document-web-links/m);
  });
});
