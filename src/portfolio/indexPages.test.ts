import { describe, expect, it } from "vitest";
import { portfolioContentSeed, portfolioProjectSeed } from "../data/portfolioSeed";
import type { PortfolioRuntimeData, ProjectIndexLayout } from "../types/portfolio";
import { estimateIndexEntryHeight, estimateIndexListHeight, estimateLines, INDEX_GEOMETRY, type FittedIndexLayout } from "./indexFit";
import { PORTFOLIO_INDEX_CAPACITY, PORTFOLIO_INDEX_MAXIMUM, indexLayoutOptions, portfolioIndexPages, portfolioPageCount } from "./layouts";
import { renderPortfolio } from "./renderPortfolioV2";

const layoutIds = indexLayoutOptions.map((option) => option.id);

const build = (layout: ProjectIndexLayout, count: number): PortfolioRuntimeData => {
  const content = structuredClone(portfolioContentSeed);
  content.layouts.index = layout;
  return {
    content,
    projects: Array.from({ length: count }, (_, index) => ({
      ...structuredClone(portfolioProjectSeed[index % portfolioProjectSeed.length]),
      id: `p${index + 1}`,
      name: { en: `Project #${index + 1}#`, vi: `Dự án #${index + 1}#` },
      includeInPortfolio: true,
      // Reversed storage order: the index must follow portfolioOrder.
      portfolioOrder: index,
    })).reverse(),
    tools: [],
    credentials: [],
  };
};

const allPages = (html: string): string[] => html.split('<section class="portfolio-page ').slice(1);
const indexPages = (html: string): string[] => allPages(html).filter((page) => page.includes('data-portfolio-layout="index.'));
const names = (page: string): number[] => [...page.matchAll(/<(?:strong|h3)>(?:Project|Dự án) #(\d+)#<\/(?:strong|h3)>/g)].map((match) => Number(match[1]));
const numbers = (page: string): string[] => [...page.matchAll(/(?:<li(?: class="has-video")?><span>|<\/span><\/span><span>|<\/figure><span>|portfolio-index__image[\s\S]*?<span>|<article><div><span>)(\d{2})<\/span>/g)].map((match) => match[1]);
const range = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1);

const listLayouts: FittedIndexLayout[] = ["index.classic", "index.editorial"];
const ids = (pages: ReadonlyArray<ReadonlyArray<{ id: string }>>): string[] => pages.flat().map((project) => project.id);
const longName = "Interchange and elevated viaduct BIM coordination for the northern ring road expansion, package 03B";
/** Every row at its tallest: long name, location and role, with a video link. */
const worst = (layout: ProjectIndexLayout, count: number) => build(layout, count).projects.reverse().map((project) => ({
  ...project,
  name: { en: longName, vi: longName },
  location: { en: "Thu Duc City, Ho Chi Minh City, Vietnam", vi: "" },
  role: { en: "BIM Coordinator and Model Quality Lead", vi: "" },
  youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
}));
const short = (layout: ProjectIndexLayout, count: number) => build(layout, count).projects.reverse().map((project) => ({
  ...project,
  location: { en: "Ca Mau", vi: "Cà Mau" },
  role: { en: "BIM Coordinator", vi: "Điều phối viên BIM" },
  youtubeUrl: undefined,
}));

describe("estimateLines", () => {
  it("takes no line for empty text and wraps at spaces and hyphens", () => {
    expect(estimateLines("", 100, 9)).toBe(0);
    expect(estimateLines("Ring Road 4", 113, 9)).toBe(1);
    expect(estimateLines(longName, 113, 9)).toBe(2);
    expect(estimateLines("alpha-beta", 16, 9)).toBe(2);
  });

  it("breaks one word wider than the column and ignores Vietnamese marks", () => {
    expect(estimateLines("a".repeat(200), 100, 9)).toBe(5);
    const vi = "Đường giao thông ra đảo Hòn Khoai và cầu cạn trên cao";
    expect(estimateLines(vi, 60, 9)).toBe(estimateLines("Duong giao thong ra dao Hon Khoai va cau can tren cao", 60, 9));
  });
});

describe("portfolioIndexPages (ADR-051)", () => {
  it("keeps the minimum and the maximum of each layout", () => {
    expect(PORTFOLIO_INDEX_CAPACITY).toEqual({ "index.classic": 10, "index.visual": 12, "index.editorial": 8 });
    expect(PORTFOLIO_INDEX_MAXIMUM).toEqual({ "index.classic": 16, "index.visual": 12, "index.editorial": 10 });
  });

  it.each(listLayouts)("fills %s to the maximum with short text and to the minimum with the tallest", (layout) => {
    const maximum = PORTFOLIO_INDEX_MAXIMUM[layout];
    const minimum = PORTFOLIO_INDEX_CAPACITY[layout];
    expect(portfolioIndexPages(short(layout, maximum), layout)).toHaveLength(1);
    expect(portfolioIndexPages(short(layout, maximum + 1), layout).map((page) => page.length)).toEqual([maximum, 1]);
    expect(portfolioIndexPages(worst(layout, 2 * minimum), layout).map((page) => page.length)).toEqual([minimum, minimum]);
  });

  it.each(listLayouts)("splits mixed text of %s in order, within the limits and the page height, the same every time", (layout) => {
    const projects = short(layout, 40).map((project, index) => (index % 3 ? project : worst(layout, 40)[index]));
    for (const language of ["en", "vi"] as const) {
      const pages = portfolioIndexPages(projects, layout, language);
      expect(ids(pages)).toEqual(projects.map((project) => project.id));
      expect(portfolioIndexPages(structuredClone(projects), layout, language).map((page) => page.length)).toEqual(pages.map((page) => page.length));
      pages.forEach((page, index) => {
        expect(page.length).toBeLessThanOrEqual(PORTFOLIO_INDEX_MAXIMUM[layout]);
        if (index < pages.length - 1) expect(page.length).toBeGreaterThanOrEqual(PORTFOLIO_INDEX_CAPACITY[layout]);
        if (page.length > PORTFOLIO_INDEX_CAPACITY[layout]) {
          const heights = page.map((project) => estimateIndexEntryHeight(project, language, layout));
          expect(estimateIndexListHeight(heights, layout)).toBeLessThanOrEqual(INDEX_GEOMETRY[layout].availableMm);
        }
      });
    }
  });

  it("measures a Classic row by its taller entry, left to right", () => {
    expect(estimateIndexListHeight([10, 20, 10], "index.classic")).toBe(20 + 10 + INDEX_GEOMETRY["index.classic"].gapMm);
  });

  it("gives a Vietnamese page its own split when its strings are longer", () => {
    const projects = short("index.classic", 32).map((project) => ({ ...project, name: { en: "Bridge", vi: longName } }));
    expect(portfolioIndexPages(projects, "index.classic", "en")).toHaveLength(2);
    expect(portfolioIndexPages(projects, "index.classic", "vi").length).toBeGreaterThan(2);
    const data = { ...build("index.classic", 0), projects };
    expect(portfolioPageCount(data, "vi")).toBeGreaterThan(portfolioPageCount(data, "en"));
    expect(allPages(renderPortfolio(data, "vi"))).toHaveLength(portfolioPageCount(data, "vi"));
  });

  it("keeps twelve cards on Visual Grid and one page for an empty selection", () => {
    expect(portfolioIndexPages(worst("index.visual", 25), "index.visual").map((page) => page.length)).toEqual([12, 12, 1]);
    for (const layout of layoutIds) expect(portfolioIndexPages([], layout)).toEqual([[]]);
  });
});

describe.each(layoutIds)("rendered %s", (layout) => {
  // The fixture's text is short, so a page holds the layout's maximum.
  const size = PORTFOLIO_INDEX_MAXIMUM[layout];

  it.each([0, 1, size, size + 1, 40])("keeps every one of %i projects once, with running numbers and page totals", (count) => {
    for (const language of ["en", "vi"] as const) {
      const data = build(layout, count);
      const html = renderPortfolio(data, language);
      const pages = indexPages(html);
      const total = portfolioIndexPages(data.projects.slice().reverse(), layout, language).length;
      expect(pages).toHaveLength(total);
      expect(pages.flatMap(names)).toEqual(range(count));
      expect(pages.flatMap(numbers)).toEqual(range(count).map((value) => String(value).padStart(2, "0")));
      const sections = allPages(html);
      expect(sections).toHaveLength(portfolioPageCount(data));
      sections.slice(1, -1).forEach((section, index) => {
        expect(section).toContain(`${String(index + 2).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`);
      });
    }
  });

  it("numbers the titles only when there is more than one page, in the document language", () => {
    for (const [language, title] of [["en", "Project index"], ["vi", "Danh mục dự án"]] as const) {
      // The numbered Vietnamese title keeps "dự án" on one line (the editorial rail is narrow).
      const numbered = language === "vi" ? "Danh mục dự\u00a0án" : title;
      expect(indexPages(renderPortfolio(build(layout, size), language))[0]).toContain(`>${title}</h2>`);
      const pages = indexPages(renderPortfolio(build(layout, size + 1), language));
      expect(pages[0]).toContain(`>${numbered} (1/2)</h2>`);
      expect(pages[1]).toContain(`>${numbered} (2/2)</h2>`);
      // The kicker (or the editorial rail) keeps the size of the whole selection on every page.
      for (const page of pages) expect(page).toContain(layout === "index.editorial" ? `<strong>${String(size + 1).padStart(2, "0")}</strong>` : ` / ${String(size + 1).padStart(2, "0")} `);
    }
  });

  it("prints no escape code as text", () => {
    for (const language of ["en", "vi"] as const) expect(renderPortfolio(build(layout, size + 1), language)).not.toContain("00a0");
  });

  it("escapes a name on a later page exactly once", () => {
    const data = build(layout, size + 1);
    data.projects.find((project) => project.id === `p${size + 1}`)!.name = { en: "A & <B>", vi: "A & <B>" };
    const last = indexPages(renderPortfolio(data))[1];
    expect(last).toContain("A &amp; &lt;B&gt;");
    expect(last).not.toContain("&amp;amp;");
  });

  it("renders two pages as recorded", () => {
    expect(indexPages(renderPortfolio(build(layout, size + 1), "en"))).toMatchSnapshot();
  });
});

describe("grid index density", () => {
  const dense = (count: number): boolean[] => indexPages(renderPortfolio(build("index.visual", count)))
    .map((page) => page.includes("portfolio-index-visual is-dense"));

  it("uses the card size of the fullest page on every page (ADR-049)", () => {
    expect(dense(13)).toEqual([true, true]);
    expect(dense(19)).toEqual([true, true]);
    expect(dense(40)).toEqual([true, true, true, true]);
  });

  it("keeps a single page as before", () => {
    expect(dense(8)).toEqual([false]);
    expect(dense(9)).toEqual([true]);
  });
});
