import { describe, expect, it } from "vitest";
import previewCss from "../styles/document-print-preview.css?raw";
import coverLetterViewCss from "../styles/cover-letter-view.css?raw";
import cvScreenCss from "../styles/cv-screen.css?raw";
import portfolioScreenCss from "../styles/portfolio-screen.css?raw";
import { renderDocumentPrintStatus, renderDocumentPrintToolbar } from "./documentPrintPreview";

describe("document print preview chrome", () => {
  it("renders one focused back action and a disabled print action while readiness is checked", () => {
    const markup = renderDocumentPrintToolbar({
      backHref: "/admin/?view=cv&item=cv-1",
      backLabel: "CVs",
      state: "draft",
      title: "General CV",
      meta: "A4 portrait · 2 pages",
    });

    expect(markup).toContain("CVs");
    expect(markup).toContain("Print / Save PDF");
    expect(markup).toContain("data-document-print disabled");
    expect(markup).not.toContain("data-document-history-back");
    expect(markup).not.toContain("Edit draft");
  });

  it("places PDF readiness in a live status region", () => {
    const markup = renderDocumentPrintStatus({
      kind: "success",
      title: "Ready for one-page A4 PDF",
      detail: "Selectable text · saved theme",
    });

    expect(markup).toContain('data-print-status');
    expect(markup).toContain('role="status"');
    expect(markup).toContain("Ready for one-page A4 PDF");
  });

  it("aligns portrait status cards and fixed paper from the same scrollbar-safe frame", () => {
    expect(previewCss).toMatch(/body\.document-print-preview \{[^}]*--document-print-status-width: var\(--document-print-content-width\);/);
    expect(previewCss).toMatch(/body\.document-print-preview--landscape \{[^}]*--document-print-status-width: 50rem;/);
    expect(previewCss).toMatch(/\.document-print-status-wrap:not\(\.document-print-status-wrap--floating\) \{[^}]*width: min\(calc\(100% - 2rem\), var\(--document-print-status-width, 210mm\)\);[^}]*margin-inline: auto;/);
    expect(previewCss).toMatch(/body\.document-print-preview:not\(\.document-embedded\) :is\(\.cv-preview-shell, \.portfolio-preview-shell\) \{[^}]*padding-inline: max\(1rem, min\(2rem, calc\(\(100% - var\(--document-print-content-width, 210mm\)\) \/ 2\)\)\);/);
    expect(coverLetterViewCss).toContain("padding: 0 max(var(--space-4), calc((100% - 210mm) / 2))");
    expect(coverLetterViewCss).not.toContain("100vw");
  });

  it("uses matching vertical gaps around the status card", () => {
    expect(previewCss).toMatch(/\.document-print-status-wrap \{\s*padding-top: 1\.5rem;/);
    expect(previewCss).toMatch(/\.document-print-status-wrap:not\(\.document-print-status-wrap--floating\)\s*~ :is\(\.cv-preview-shell, \.portfolio-preview-shell, \.cover-letter-screen\) \{\s*padding-top: 1\.5rem;/);
    expect(previewCss).toMatch(/@media \(max-width: 720px\)[\s\S]*\.document-print-status-wrap \{ padding-top: 1rem; \}[\s\S]*~ :is\(\.cv-preview-shell, \.portfolio-preview-shell, \.cover-letter-screen\) \{ padding-top: 1rem; \}/);
  });

  it("keeps the narrow viewport on the page while fixed paper scrolls inside its canvas", () => {
    expect(previewCss).toMatch(/body\.document-print-preview \{[^}]*min-width: 0;/);
    expect(previewCss).not.toMatch(/\.document-print-status-wrap \{[^}]*100vw/);
    expect(cvScreenCss).toMatch(/\.cv-preview-shell \{[^}]*overflow-x: auto;/);
    expect(portfolioScreenCss).toMatch(/\.portfolio-preview-shell \{[^}]*overflow-x: auto;/);
    expect(coverLetterViewCss).toMatch(/\.cover-letter-screen__canvas \{[^}]*overflow-x: auto;/);
    expect(previewCss).toMatch(/@media print \{[\s\S]*\[data-print-status\] \{\s*display: none !important;/);
  });
});
