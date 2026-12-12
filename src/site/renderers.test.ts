import { beforeAll, describe, expect, it } from "vitest";
import contentCss from "../styles/content.css?raw";
import homeCss from "../styles/home.css?raw";
import type { PortfolioProject, PortfolioTool } from "../types/portfolio";
import { renderHomeToolCard, renderProjectCard, renderToolCard } from "./renderers";

beforeAll(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { origin: "https://example.com", href: "https://example.com/projects/" } },
  });
});

const project = (overrides: Partial<PortfolioProject> = {}): PortfolioProject => ({
  slug: "sample-project",
  name: { en: "Rail <Hub>", vi: "Ga & đường sắt" },
  location: { en: "Ho Chi Minh City", vi: "TP. Hồ Chí Minh" },
  summary: { en: "A complete & detailed summary.", vi: "Mô tả đầy đủ." },
  technologies: ["Revit", "Dynamo", "Python", "Navisworks", "ACC", "Civil 3D"],
  images: [],
  ...overrides,
} as PortfolioProject);

const tool = (overrides: Partial<PortfolioTool> = {}): PortfolioTool => ({
  slug: "sample-tool",
  name: "Bridge <Deck> & Generator",
  problem: { en: "Problem", vi: "Bài toán" },
  solution: { en: "Automates bridge deck geometry.", vi: "Tự động hóa hình học mặt cầu." },
  technologies: ["C#", "Revit API", "Civil 3D API", "WPF"],
  images: [],
  ...overrides,
} as PortfolioTool);

describe("renderProjectCard", () => {
  it("uses the visible order for its SHEET label and keeps all chips", () => {
    const html = renderProjectCard(project(), "en", 8);

    expect(html).toContain("SHEET 09 · Ho Chi Minh City");
    expect(html.match(/class="tag"/g)).toHaveLength(6);
    expect(html).toContain('class="listing-card__summary">A complete &amp; detailed summary.</p>');
    expect(html).toContain("Rail &lt;Hub&gt;");
    expect(html).not.toContain("&amp;amp;");
  });

  it("uses the Vietnamese location while keeping the fixed SHEET label", () => {
    const html = renderProjectCard(project(), "vi", 0);

    expect(html).toContain("SHEET 01 · TP. Hồ Chí Minh");
    expect(html).toContain("Ga &amp; đường sắt");
  });
});

describe("project listing card CSS", () => {
  it("uses a 16:10 ruled image, two measurement corners and a four-line phone summary", () => {
    expect(contentCss).toMatch(/\.listing-card__media \{[^}]*aspect-ratio: 16 \/ 10;[^}]*border-bottom: 2px solid var\(--color-primary\)/);
    expect(contentCss).toContain(".listing-card__media::before,");
    expect(contentCss).toContain(".listing-card__media::after");
    expect(contentCss).toMatch(/\.listing-card__summary \{[^}]*-webkit-line-clamp: 4/);
  });

  it("uses two equal grid columns above the existing 650 px breakpoint", () => {
    expect(contentCss).toMatch(/@media \(min-width: 651px\) \{[^]*\.listing-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
    expect(contentCss).toMatch(/\.listing-card \{[^}]*border: 2px solid var\(--color-primary\);[^}]*background: var\(--color-surface\)/);
  });
});

describe("renderToolCard", () => {
  it("renders the first image slot, visible-order label, full chips and bottom action", () => {
    const html = renderToolCard(tool(), "en", 1);

    expect(html).toContain('class="media-placeholder listing-card__image"');
    expect(html).toContain("TOOL 02 · BIM automation");
    expect(html.match(/class="tag"/g)).toHaveLength(4);
    expect(html).toContain('class="listing-card__action"');
    expect(html).toContain("View tool →");
    expect(html).toContain("Bridge &lt;Deck&gt; &amp; Generator");
  });

  it("localizes both parts of the Vietnamese tool label and action", () => {
    const html = renderToolCard(tool(), "vi", 0);

    expect(html).toContain("CÔNG CỤ 01 · Tự động hóa BIM");
    expect(html).toContain("Xem công cụ →");
    expect(html.match(/href="\/tool\/\?id=sample-tool&amp;lang=vi"/g)).toHaveLength(3);
  });
});

describe("tool listing card CSS", () => {
  it("insets a one-pixel image frame with three-pixel corners", () => {
    expect(contentCss).toMatch(/\.listing-card--tool \.listing-card__media \{[^}]*border: 1px solid var\(--color-primary\)/);
    expect(contentCss).toContain("border-width: 3px 0 0 3px");
    expect(contentCss).toContain("border-width: 0 3px 3px 0");
  });

  it("uses a full-width ruled action with a phone-sized target", () => {
    expect(contentCss).toMatch(/\.listing-card__action \{[^}]*min-height: calc\(var\(--space-12\) \+ var\(--space-3\)\);[^}]*border-top: 2px solid var\(--color-primary\)/);
    expect(contentCss).toMatch(/\.listing-card__action \{[^}]*font-family: var\(--font-mono\);[^}]*text-transform: uppercase/);
  });
});

describe("renderHomeToolCard", () => {
  const labels = { problem: "Problem", solution: "Solution", technologies: "Technologies" };

  it("links the escaped title and bottom action to the tool detail", () => {
    const html = renderHomeToolCard(tool(), "en", 1, labels);

    expect(html).toContain('class="tool-card__title"><a href="/tool/?id=sample-tool">Bridge &lt;Deck&gt; &amp; Generator</a>');
    expect(html).toContain('class="tool-card__action" href="/tool/?id=sample-tool">View tool →</a>');
    expect(html).not.toContain("&amp;lt;");
    expect(html.match(/href="\/tool\/\?id=sample-tool"/g)).toHaveLength(2);
  });

  it("keeps Vietnamese in both the visible label and URL", () => {
    const html = renderHomeToolCard(tool(), "vi", 0, {
      problem: "Vấn đề",
      solution: "Giải pháp",
      technologies: "Công nghệ",
    });

    expect(html).toContain("CÔNG CỤ 01");
    expect(html).toContain("Xem công cụ →");
    expect(html.match(/href="\/tool\/\?id=sample-tool&amp;lang=vi"/g)).toHaveLength(2);
  });

  it("uses a ruled bottom action with a phone-sized target and visible title link", () => {
    expect(homeCss).toMatch(/\.tool-card__title a \{[^}]*display: inline-block;[^}]*text-decoration: none/);
    expect(homeCss).toMatch(/\.tool-card__action \{[^}]*min-height: calc\(var\(--space-12\) \+ var\(--space-3\)\);[^}]*border-top: 2px solid var\(--color-primary\)/);
    expect(homeCss).toMatch(/\.tool-card__action \{[^}]*font-family: var\(--font-mono\);[^}]*text-transform: uppercase/);
  });
});
