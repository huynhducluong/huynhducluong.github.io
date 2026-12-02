import { describe, expect, it } from "vitest";
import { portfolioContentSeed, portfolioProjectSeed } from "../data/portfolioSeed";
import css from "../styles/portfolio-screen.css?raw";
import type { PortfolioRuntimeData } from "../types/portfolio";
import { renderPortfolio } from "./renderPortfolioV2";

type Layout = PortfolioRuntimeData["content"]["layouts"]["projectDefault"];

const build = (layout: Layout, keyFacts = true): PortfolioRuntimeData => {
  const content = structuredClone(portfolioContentSeed);
  content.layouts.projectDefault = layout;
  content.layouts.projectOverrides = {};
  return {
    content,
    projects: [{
      ...structuredClone(portfolioProjectSeed[0]),
      includeInPortfolio: true,
      year: keyFacts ? 2025 : undefined,
      // No dates either: the Year fact is read from them (ADR-060).
      ...(keyFacts ? {} : { startDate: undefined, endDate: undefined, isCurrent: false }),
      technologies: keyFacts ? ["Revit"] : [],
      keyFacts: keyFacts ? [{ id: "lanes", value: { en: "4 lanes", vi: "4 làn" }, label: { en: "Traffic lanes", vi: "Số làn" } }] : [],
    }],
    tools: [],
    credentials: [],
  };
};

const projectPage = (layout: Layout, language: "en" | "vi" = "en", keyFacts = true): string =>
  renderPortfolio(build(layout, keyFacts), language).split('<section class="portfolio-page ').find((page) => page.includes(`data-portfolio-layout="${layout}"`)) ?? "";

const railOf = (page: string): string => page.slice(page.indexOf("<section>"), page.indexOf("</section>"));

describe("one frame for project images (ADR-052)", () => {
  it("frames project and Automation figures with the same rule, once", () => {
    expect(css).toMatch(/\.portfolio-page \.portfolio-project figure,\s*\.portfolio-page \.portfolio-automation figure \{ padding: 4mm; border: \.25mm solid var\(--document-border\); background: var\(--document-surface\); \}/);
    expect(css.match(/\.portfolio-automation figure \{ padding/g)).toHaveLength(1);
    expect(css).not.toMatch(/portfolio-project--(portrait|editorial > section) ?>? ?figure \{[^}]*(padding|background)/);
  });

  it("shrinks a slot at the crop's own ratio and keeps the image whole inside it", () => {
    expect(css).toMatch(/\.portfolio-page \.portfolio-fit \{[^}]*aspect-ratio: var\(--pf-fit-ratio\); container-type: size;/);
    expect(css).toMatch(/data-crop-profile="wide"\]\) \{ --pf-fit-ratio: 21 \/ 9;/);
    expect(css).toMatch(/data-crop-profile="landscape"\]\) \{ --pf-fit-ratio: 4 \/ 3;/);
    expect(css).toMatch(/\.portfolio-fit > \* \{[^}]*width: min\(100%, calc\(100cqh \* var\(--pf-fit-ratio-n\)\)\);/);
    expect(css).not.toMatch(/\.portfolio-fit[^{]*\{[^}]*object-fit: contain/);
  });

  it.each([["project.balanced", 1], ["project.editorial", 2], ["project.technical", 1], ["project.portrait", 0], ["project.evidence", 0]] as const)(
    "%s has %i images that may give way, each with its caption inside the figure", (layout, count) => {
      const page = projectPage(layout);
      const slots = [...page.matchAll(/<figure><span class="portfolio-fit">[\s\S]*?<\/span><figcaption>[^<]+<\/figcaption><\/figure>/g)];
      expect(slots).toHaveLength(count);
    });
});

describe("Editorial key facts on the rail (ADR-053)", () => {
  it.each(["en", "vi"] as const)("sits right under the main image in %s, and only there", (language) => {
    const page = projectPage("project.editorial", language);
    expect(railOf(page)).toMatch(/<\/figcaption><\/figure><div class="portfolio-project-facts">/);
    expect(page.split('class="portfolio-project-facts"')).toHaveLength(2);
  });

  it("leaves no empty block without facts", () => {
    expect(projectPage("project.editorial", "en", false)).not.toContain("portfolio-project-facts");
  });

  it("parts them with one on-primary rule on a transparent ground", () => {
    expect(css).toMatch(/\.portfolio-project--editorial > section > \.portfolio-project-facts \{[^}]*border-top: \.25mm solid var\(--document-on-primary\); background: transparent;/);
    expect(css).toMatch(/\.portfolio-project--editorial > section > \.portfolio-project-facts p \{ color: inherit; \}/);
    expect(css).not.toContain(".portfolio-project--editorial > aside figure { width");
  });
});
