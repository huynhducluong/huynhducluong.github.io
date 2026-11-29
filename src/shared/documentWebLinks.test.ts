import { describe, expect, it } from "vitest";
import { cvRuntimeSeed } from "../data/cvSeed";
import { portfolioContentSeed, portfolioProjectSeed, portfolioToolSeed } from "../data/portfolioSeed";
import { renderDynamicCv } from "../cv/renderDynamicCv";
import { closingLayoutOptions, coverLayoutOptions } from "../portfolio/layouts";
import { renderPortfolio } from "../portfolio/renderPortfolioV2";
import type { PortfolioRuntimeData } from "../types/portfolio";
import { documentWebUrl, renderDocumentWebLinks } from "./documentWebLinks";

const hrefs = (html: string): string[] =>
  [...html.matchAll(/<nav class="document-web-links"[\s\S]*?<\/nav>/g)].flatMap(([line]) => [...line.matchAll(/href="([^"]*)"/g)].map((match) => match[1]));
const site = "https://huynhducluong.github.io";

describe("web links in the documents (ADR-045)", () => {
  it("points to the website and the other document, keeping Vietnamese", () => {
    expect(documentWebUrl("home", "en")).toBe(`${site}/`);
    expect(documentWebUrl("portfolio", "vi")).toBe(`${site}/portfolio/?lang=vi`);
    expect(hrefs(renderDocumentWebLinks("cv", "en"))).toEqual([`${site}/`, `${site}/portfolio/`]);
    expect(hrefs(renderDocumentWebLinks("portfolio", "vi"))).toEqual([`${site}/cv/?lang=vi`, `${site}/?lang=vi`]);
  });

  it("shows the address as text, with decorative icons", () => {
    const html = renderDocumentWebLinks("cv", "vi");
    expect(html).toContain("<span>huynhducluong.github.io</span>");
    expect(html).toContain("<span>Portfolio</span>");
    expect(html).toContain('aria-label="Liên kết web"');
    expect(html.match(/<svg [^>]*aria-hidden="true"/g)).toHaveLength(2);
  });

  it("prints one line under the CV name block", () => {
    const html = renderDynamicCv(structuredClone(cvRuntimeSeed), false, "vi");
    expect(hrefs(html)).toEqual([`${site}/?lang=vi`, `${site}/portfolio/?lang=vi`]);
    expect(html).toMatch(/<header class="cv-identity">[\s\S]*?<\/h1><nav class="document-web-links"/);
  });

  it("prints one line on the cover and one on the closing page, in every layout", () => {
    const data: PortfolioRuntimeData = {
      content: structuredClone(portfolioContentSeed),
      projects: structuredClone(portfolioProjectSeed.slice(0, 1)),
      tools: structuredClone(portfolioToolSeed.slice(0, 1)),
      credentials: [],
    };
    for (const cover of coverLayoutOptions) {
      for (const closing of closingLayoutOptions) {
        data.content.layouts.cover = cover.id;
        data.content.layouts.closing = closing.id;
        const pages = renderPortfolio(data, "en").split('<section class="portfolio-page ').slice(1);
        const withLinks = pages.map((page, index) => (page.includes("document-web-links") ? index : -1)).filter((index) => index >= 0);
        expect(withLinks, `${cover.id} / ${closing.id}`).toEqual([0, pages.length - 1]);
        expect(hrefs(pages[0])).toEqual([`${site}/cv/`, `${site}/`]);
      }
    }
  });
});
