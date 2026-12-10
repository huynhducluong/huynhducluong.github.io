import { describe, expect, it } from "vitest";
import { DEFAULT_IMAGE_OVERLAY_OPACITY, portfolioContentSeed, portfolioProjectSeed, portfolioToolSeed } from "../data/portfolioSeed";
import { normalizePortfolioRuntimeData } from "../services/documentRepository";
import type { PortfolioCredential, PortfolioMedia, PortfolioRuntimeData } from "../types/portfolio";
import {
  automationLayoutOptions,
  closingLayoutOptions,
  coverLayoutOptions,
  credentialsLayoutOptions,
  credentialsLayoutDocumentProfile,
  indexLayoutOptions,
  modernPortfolioLayouts,
  normalizePortfolioLayouts,
  portfolioCredentialPages,
  portfolioClassicAutomationPages,
  PORTFOLIO_WORKFLOW_STEP_LINES,
  portfolioPageCount,
  profileLayoutOptions,
  projectLayoutOptions,
  resolveProjectLayout,
} from "./layouts";
import { automationMediaRequirement, projectMediaRequirement } from "./mediaSlots";
import { renderPortfolio } from "./renderPortfolioV2";

const runtime = (): PortfolioRuntimeData => ({
  content: structuredClone(portfolioContentSeed),
  projects: structuredClone(portfolioProjectSeed.slice(0, 2)).map((project, index) => ({
    ...project,
    includeInPortfolio: index === 0,
  })),
  tools: structuredClone(portfolioToolSeed.slice(0, 1)).map((tool) => ({ ...tool, includeInPortfolio: true })),
  credentials: [],
});

describe("Portfolio layout system", () => {
  it.each([
    [0, []],
    [1, [1]],
    [3, [3]],
    [4, [3, 1]],
    [6, [3, 3]],
    [7, [3, 3, 1]],
  ] as const)("splits %i Classic tools into pages of at most three", (count, sizes) => {
    const tools = Array.from({ length: count }, (_, index) => index + 1);
    const pages = portfolioClassicAutomationPages(tools);
    expect(pages.map((page) => page.length)).toEqual(sizes);
    expect(pages.flat()).toEqual(tools);
  });

  it("uses the document default when no item override exists", () => {
    const data = runtime();
    const project = data.projects[0];
    expect(resolveProjectLayout(data, project.id, project.portfolioLayout)).toBe("project.balanced");
  });

  it("migrates legacy project layouts into document-scoped overrides", () => {
    const data = runtime();
    delete (data.content as Partial<typeof data.content>).layouts;
    data.projects[0].portfolioLayout = "feature";
    const normalized = normalizePortfolioRuntimeData(data);
    expect(normalized.content.layouts.projectOverrides[data.projects[0].id]).toBe("feature");
    expect(resolveProjectLayout(normalized, data.projects[0].id)).toBe("feature");
  });

  it("counts per-tool automation pages and the optional credentials page", () => {
    const data = runtime();
    expect(portfolioPageCount(data)).toBe(6);
    data.content.layouts.includeCredentials = true;
    expect(portfolioPageCount(data)).toBe(7);
  });

  it.each([4, 5])("renders %i Classic tools across two pages and keeps the per-tool override", (count) => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.classic";
    const tool = data.tools[0];
    data.tools = Array.from({ length: count + 1 }, (_, index) => ({
      ...tool, id: `tool-${index}`, portfolioOrder: index, name: `Tool number ${index + 1}`,
    })).reverse();
    data.content.layouts.automationOverrides["tool-1"] = "automation.workflow";
    for (const language of ["en", "vi"] as const) {
      const pages = renderPortfolio(data, language).split('<section class="portfolio-page ').slice(1);
      const classicPages = pages.filter((page) => page.includes('data-portfolio-layout="automation.classic"'));
      expect(classicPages.map((page) => page.match(/<article>/g)?.length)).toEqual([3, count - 3]);
      expect(classicPages[0]).toContain("Tool number 1");
      expect(classicPages[1]).toContain("Tool number 5");
      expect(classicPages[1]).toContain(language === "en" ? " · continued" : " · tiếp");
      expect(classicPages[1]).toContain("04</span>");
      expect(pages.find((page) => page.includes('data-portfolio-layout="automation.workflow"'))).toContain("Tool number 2");
      expect(pages).toHaveLength(portfolioPageCount(data, language));
      pages.forEach((page, index) => {
        expect(page).toContain(`${String(index + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}`);
      });
    }
  });

  it("renders every new project preset through the shared A4 renderer", () => {
    const data = runtime();
    const project = data.projects[0];
    projectLayoutOptions.forEach((option) => {
      data.content.layouts.projectOverrides[project.id] = option.id;
      expect(renderPortfolio(data)).toContain(`portfolio-page--${option.id.replace(".", "-")}`);
    });
  });

  it("renders every page-family preset without leaving the A4 renderer", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    coverLayoutOptions.forEach((option) => {
      data.content.layouts.cover = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
    profileLayoutOptions.forEach((option) => {
      data.content.layouts.profile = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
    indexLayoutOptions.forEach((option) => {
      data.content.layouts.index = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
    automationLayoutOptions.forEach((option) => {
      data.content.layouts.automationDefault = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
    credentialsLayoutOptions.forEach((option) => {
      data.content.layouts.credentials = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
    closingLayoutOptions.forEach((option) => {
      data.content.layouts.closing = option.id;
      expect(renderPortfolio(data)).toContain(`data-portfolio-layout="${option.id}"`);
    });
  });

  it("describes the Input to Geometry Admin option as the approved Flow", () => {
    const option = automationLayoutOptions.find((item) => item.id === "automation.input-geometry");
    expect(option).toMatchObject({ preview: "geometry" });
    expect(option?.description).toContain("Two Landscape visuals linked as a Flow");
  });
});

describe("Portfolio image overlay (docs/ui-guidelines.md §8.4)", () => {
  const screenCss = Object.values(import.meta.glob<string>("../styles/portfolio-screen.css", { query: "?raw", import: "default", eager: true }))[0];
  const unframedImages = (markup: string): string[] => (markup.match(/(?:<[^<]*)?<img [^>]*>/g) ?? [])
    .filter((tag) => !tag.includes("data-portfolio-profile-photo") && !tag.includes("data-portfolio-credential-preview") && !/<span class="portfolio-media [^"]*"[^>]*><img /.test(tag));

  // Layouts designed without an image slot; every other layout must render its images through the frame.
  const textOnlyLayouts = ["cover.classic", "index.classic", "index.editorial", "automation.classic", "closing.classic", "closing.blue"];
  const media = (id: string, kind: PortfolioMedia["kind"], displayOrder: number): PortfolioMedia => ({
    id, kind, displayOrder, storagePath: `https://example.com/${id}.jpg`, alt: { en: id, vi: id },
  });

  it("frames every project, tool, cover and closing image, in every layout, but never the profile photo", () => {
    const data = runtime();
    const project = data.projects[0];
    project.images = [media("project-cover", "cover", 1), media("project-gallery", "gallery", 2)];
    data.tools[0].images = [media("tool-cover", "cover", 1), media("tool-gallery", "gallery", 2)];
    const families: Array<[readonly { id: string }[], (id: string) => void]> = [
      [coverLayoutOptions, (id) => { data.content.layouts.cover = id as typeof data.content.layouts.cover; }],
      [indexLayoutOptions, (id) => { data.content.layouts.index = id as typeof data.content.layouts.index; }],
      [projectLayoutOptions, (id) => { data.content.layouts.projectOverrides[project.id] = id as typeof data.content.layouts.projectOverrides[string]; }],
      [automationLayoutOptions, (id) => { data.content.layouts.automationDefault = id as typeof data.content.layouts.automationDefault; }],
      [closingLayoutOptions, (id) => { data.content.layouts.closing = id as typeof data.content.layouts.closing; }],
    ];
    families.forEach(([options, apply]) => options.forEach((option) => {
      apply(option.id);
      const markup = renderPortfolio(data);
      const page = markup.slice(markup.indexOf(`data-portfolio-layout="${option.id}"`)).split('<section class="portfolio-page ')[0];
      if (!textOnlyLayouts.includes(option.id)) expect(page, option.id).toContain('<span class="portfolio-media ');
      expect(unframedImages(markup), option.id).toEqual([]);
      expect(markup).not.toMatch(/<span class="portfolio-media[^"]*"[^>]*>(?!<img )/);
    }));
    expect(renderPortfolio(data)).toContain("data-portfolio-profile-photo");
  });

  it("tints the frame only, with the theme Primary at the document opacity", () => {
    expect(screenCss).toMatch(/\.portfolio-document\[data-image-overlay="on"\] \.portfolio-media::after \{[^}]*background: var\(--document-primary\);[^}]*opacity: var\(--portfolio-image-overlay-opacity\);/);
    expect(screenCss).not.toMatch(/figure::after|figcaption::after|portfolio-image-placeholder::after|portfolio-about__photo::after/);
    expect(screenCss).toContain(`--portfolio-image-overlay-opacity: ${String(DEFAULT_IMAGE_OVERLAY_OPACITY).replace(/^0/, "")};`);
  });
});

describe("Portfolio crop ratio contract (docs/ui-guidelines.md §8.4)", () => {
  const screenCss = Object.values(import.meta.glob<string>("../styles/portfolio-screen.css", { query: "?raw", import: "default", eager: true }))[0];
  const media = (id: string, kind: PortfolioMedia["kind"], displayOrder: number): PortfolioMedia => ({
    id, kind, displayOrder, storagePath: `https://example.com/${id}.jpg`, alt: { en: id, vi: id },
  });
  const pageOf = (markup: string, layout: string): string => markup.slice(markup.indexOf(`data-portfolio-layout="${layout}"`)).split('<section class="portfolio-page ')[0];
  const profiles = (page: string): string[] => [...page.matchAll(/data-crop-profile="([a-z]+)"/g)].map((match) => match[1]);

  it("prints every project and tool layout in the crop profiles the Admin asks the editor to adjust (mediaSlots)", () => {
    const data = runtime();
    data.projects[0].images = [media("cover", "cover", 1), media("gallery", "gallery", 2)];
    data.tools[0].images = [media("tool-cover", "cover", 1), media("tool-gallery", "gallery", 2)];
    projectLayoutOptions.forEach((option) => {
      data.content.layouts.projectOverrides[data.projects[0].id] = option.id;
      const requirement = projectMediaRequirement(option.id);
      expect(profiles(pageOf(renderPortfolio(data), option.id)), option.id).toEqual([requirement.primary, requirement.supporting].filter(Boolean));
    });
    automationLayoutOptions.forEach((option) => {
      data.content.layouts.automationDefault = option.id;
      const requirement = automationMediaRequirement(option.id);
      const page = pageOf(renderPortfolio(data), option.id);
      expect(profiles(page), option.id).toEqual(page ? [requirement.primary, requirement.supporting].filter(Boolean) : []);
    });
  });

  it("omits missing image reminders from public output and keeps their crop profile in Admin preview", () => {
    const data = runtime();
    data.projects[0].images = [];
    data.content.layouts.projectOverrides[data.projects[0].id] = "project.evidence";
    expect(pageOf(renderPortfolio(data), "project.evidence")).not.toContain("portfolio-image-placeholder");
    expect(pageOf(renderPortfolio(data, "en", { showPlaceholders: true }), "project.evidence")).toMatch(/<div class="portfolio-image-placeholder [^"]*" data-crop-profile="wide">/);
  });

  it("omits profile initials publicly but keeps them as an Admin reminder when the photo is missing", () => {
    const data = runtime();
    data.content.profile.photoPath = "";
    const publicPage = pageOf(renderPortfolio(data), data.content.layouts.profile);
    const adminPage = pageOf(renderPortfolio(data, "en", { showPlaceholders: true }), data.content.layouts.profile);
    expect(publicPage).toContain('class="portfolio-about__photo" data-portfolio-profile-photo-frame></div>');
    expect(publicPage).not.toContain('aria-hidden="true">HDL');
    expect(adminPage).toContain('aria-hidden="true">HDL');
  });

  it("sizes frames by ratio only: one rule per profile, and no layout fixes a frame height", () => {
    expect(screenCss).toContain('.portfolio-page [data-crop-profile="wide"] { --pf-crop-ratio: 21 / 9;');
    expect(screenCss).toContain('.portfolio-page [data-crop-profile="landscape"] { --pf-crop-ratio: 4 / 3;');
    expect(screenCss).toContain('.portfolio-page [data-crop-profile="portrait"] { --pf-crop-ratio: 3 / 4;');
    expect(screenCss).toMatch(/\.portfolio-page \[data-crop-profile\] \{ height: auto; aspect-ratio: var\(--pf-crop-ratio\); \}/);
    // Credentials document slots are Landscape-shaped, so a Landscape evidence crop fills its slot exactly.
    expect(screenCss).toContain(".portfolio-document-frame { aspect-ratio: 4 / 3; }");
    credentialsLayoutOptions.forEach((option) => expect(credentialsLayoutDocumentProfile[option.id], option.id).toBe("landscape"));
    expect(screenCss).toMatch(/\.portfolio-document-slot \{[^}]*padding: 3mm;/);
    expect(screenCss).toMatch(/\.portfolio-credentials--dual article \{[^}]*grid-template-rows: subgrid;/);
    expect(screenCss).not.toMatch(/\.portfolio-credentials--dual article header \{[^}]*min-height: 15mm;/);
    const frameRules = screenCss.split("}").filter((rule) => /portfolio-media|portfolio-image-placeholder|__image\b|portfolio-document-(preview|frame)/.test(rule.split("{")[0] ?? ""));
    // A frame may fill its slot (100%), never take a fixed length that ignores its crop ratio.
    expect(frameRules.filter((rule) => /[^-]height:\s*[\d.]+(mm|px|cm|rem|em)/.test(rule)).map((rule) => rule.split("{")[0].trim())).toEqual([]);
  });
});

const credential = (order: number, includeInPortfolio = true): PortfolioCredential => ({
  id: `credential-${order}`,
  kind: "language_exam",
  relatedType: null,
  relatedId: null,
  title: { en: `Credential ${order}`, vi: `Chứng chỉ ${order}` },
  issuer: { en: "ETS", vi: "ETS" },
  description: { en: "", vi: "" },
  issuedOn: "2026-01-01",
  expiresOn: null,
  doesNotExpire: true,
  credentialNumber: "",
  verificationUrl: "",
  status: "published",
  displayOrder: order,
  includeInPortfolio,
  portfolioOrder: order,
});

const credentialPageCount = (markup: string): number => markup.split('class="portfolio-page portfolio-page--credentials').length - 1;

describe("Portfolio credential pages", () => {
  it("adds one page for every two selected credentials", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    const counts = [0, 1, 2, 3, 5].map((selected) => {
      data.credentials = Array.from({ length: selected }, (_, index) => credential(index + 1));
      return portfolioPageCount(data);
    });
    expect(counts).toEqual([7, 7, 7, 8, 9]);
  });

  it("ignores credentials that are not selected for the Portfolio", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.credentials = [credential(1), credential(2), credential(3, false)];
    expect(portfolioCredentialPages(data)).toHaveLength(1);
    expect(renderPortfolio(data)).not.toContain("Credential 3");
  });

  it("splits three credentials over two numbered pages in every credentials layout", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.credentials = [credential(3), credential(1), credential(2)];
    credentialsLayoutOptions.forEach((option) => {
      data.content.layouts.credentials = option.id;
      const markup = renderPortfolio(data);
      expect(credentialPageCount(markup)).toBe(2);
      expect(markup.indexOf("Credential 1")).toBeLessThan(markup.indexOf("Credential 3"));
      expect(markup).toContain("Selected supporting documents · 2 / 2");
      expect(markup).toMatch(/>03(<| \/)/);
      expect(markup).not.toContain("Content to be supplied");
    });
  });

  it("prints a legacy single preview, picks the crop matching the frame, and falls back to the other orientation", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    const crop = (profile: "landscape" | "portrait") => ({ profile, storagePath: `${profile}.webp`, publicUrl: `https://example.com/${profile}.webp`, width: 100, height: 100 });
    data.credentials = [{ ...credential(1), preview: crop("landscape") }, { ...credential(2), previews: { landscape: crop("landscape"), portrait: crop("portrait") } }];
    (["en", "vi"] as const).forEach((language) => {
      const markup = renderPortfolio(data, language);
      expect(markup.match(/data-crop-profile="landscape" data-portfolio-credential-preview/g), language).toHaveLength(2);
      expect(markup).not.toContain('data-crop-profile="portrait" data-portfolio-credential-preview');
    });
  });

  it("prints a shown evidence crop untinted, hiding a missing crop publicly but reminding in Admin", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.credentials = [
      { ...credential(1), previews: { portrait: { profile: "portrait", storagePath: "portfolio-media-crops/credentials/c1/a1/portrait/x.webp", publicUrl: "https://example.com/c1.webp", width: 1350, height: 1800 } } },
      credential(2),
    ];
    credentialsLayoutOptions.forEach((option) => {
      data.content.layouts.credentials = option.id;
      const markup = renderPortfolio(data);
      const adminMarkup = renderPortfolio(data, "en", { showPlaceholders: true });
      expect(markup, option.id).toContain('<div class="portfolio-document-frame portfolio-document-slot"><span class="portfolio-document-preview" data-crop-profile="portrait" data-portfolio-credential-preview><img src="https://example.com/c1.webp" alt="Credential 1"></span></div>');
      expect(markup, option.id).not.toContain("portfolio-document-placeholder");
      expect(adminMarkup.match(/portfolio-document-placeholder/g), option.id).toHaveLength(1);
      expect(markup, option.id).not.toMatch(/portfolio-media[^"]*"[^>]*><img src="https:\/\/example\.com\/c1/);
    });
  });

  it("gives an overridden credential its own layout; same-layout neighbours keep sharing a page", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.content.layouts.credentials = "credentials.dual";
    data.credentials = [credential(1), credential(2), credential(3), credential(4)];
    data.content.layouts.credentialOverrides = { "credential-3": "credentials.bands" };

    expect(portfolioCredentialPages(data).map((page) => [page.layout, page.credentials.map((item) => item.id), page.firstIndex])).toEqual([
      ["credentials.dual", ["credential-1", "credential-2"], 0],
      ["credentials.bands", ["credential-3"], 2],
      ["credentials.dual", ["credential-4"], 3],
    ]);
    const markup = renderPortfolio(data);
    expect(credentialPageCount(markup)).toBe(3);
    expect(portfolioPageCount(data)).toBe(markup.split('class="portfolio-page ').length - 1);
    expect(markup.match(/data-portfolio-layout="credentials\.[a-z]+"/g)).toEqual([
      'data-portfolio-layout="credentials.dual"', 'data-portfolio-layout="credentials.bands"', 'data-portfolio-layout="credentials.dual"',
    ]);
    // Numbering continues across pages of different layouts, in Profile order.
    expect(markup).toMatch(/portfolio-credentials--bands[\s\S]*>03 \/ /);
    expect(markup).toContain("Selected supporting documents · 3 / 3");
  });

  it("drops overrides that name an unknown credentials layout", () => {
    const layouts = normalizePortfolioLayouts({ ...modernPortfolioLayouts, credentialOverrides: { a: "credentials.bands", b: "credentials.unknown" as never } });
    expect(layouts.credentialOverrides).toEqual({ a: "credentials.bands" });
    expect(normalizePortfolioLayouts({}).credentialOverrides).toEqual({});
  });

  it("keeps the Credentials page but prints reminders only in Admin when nothing is selected", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    const markup = renderPortfolio(data);
    const adminMarkup = renderPortfolio(data, "en", { showPlaceholders: true });
    const adminCredentialPage = adminMarkup.split('<section class="portfolio-page ').find((part) => part.includes(`data-portfolio-layout="${data.content.layouts.credentials}"`)) ?? "";
    expect(credentialPageCount(markup)).toBe(1);
    expect(markup).not.toContain("Content to be supplied");
    expect(adminCredentialPage.split("Content to be supplied").length - 1).toBe(2);
    expect(markup).not.toContain(" · 1 / 1");
  });

  it("localizes credential kinds instead of printing database values", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.content.layouts.credentials = "credentials.bands";
    data.credentials = [credential(1)];
    expect(renderPortfolio(data, "vi")).toContain("01 / Chứng chỉ ngoại ngữ");
    expect(renderPortfolio(data)).not.toContain("language_exam");
  });

  it.each(credentialsLayoutOptions)("formats degree details and preserves compact cards in $id", (layout) => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.content.layouts.credentials = layout.id;
    const title = { en: "Example degree", vi: "Bằng cấp mẫu" };
    data.credentials = [{
      ...credential(1), kind: "academic_degree", title, issuer: { en: "Example University", vi: "Đại học Mẫu" },
      description: {
        en: `${title.en}. Degree classification: Excellent. Mode of study: Full-time. Year of graduation: 2021. Result & scope: R&D <Practice>.`,
        vi: `${title.vi}. Xếp loại tốt nghiệp: Giỏi. Hình thức đào tạo: Chính quy. Năm tốt nghiệp: 2021.`,
      },
    }, {
      ...credential(2), title: { en: "TOEIC", vi: "TOEIC" },
      description: { en: "TOEIC Listening & Reading score: 570/990.", vi: "Điểm TOEIC Nghe & Đọc: 570/990." },
    }];
    const en = renderPortfolio(data);
    const vi = renderPortfolio(data, "vi");
    for (const output of [en, vi]) {
      expect(credentialPageCount(output)).toBe(1);
      expect(output.match(/<dl class="portfolio-credential__facts">/g)).toHaveLength(2);
    }
    expect(en).toContain("<dt>Classification</dt><dd>Excellent</dd><dt>Mode of study</dt><dd>Full-time</dd><dt>Graduated</dt><dd>2021</dd>");
    expect(en).toContain("<dt>Result &amp; scope</dt><dd>R&amp;D &lt;Practice&gt;</dd>");
    expect(en).not.toContain(`${title.en}.`);
    expect(vi).toContain("<dt>Xếp loại</dt><dd>Giỏi</dd><dt>Hình thức đào tạo</dt><dd>Chính quy</dd><dt>Tốt nghiệp</dt><dd>2021</dd>");
    expect(vi).not.toContain(`${title.vi}.`);
    expect(vi).not.toContain("<dt>Classification</dt>");
    expect(en).toContain("<dt>Score</dt><dd>570/990</dd>");
    expect(vi).toContain("<dt>Điểm</dt><dd>570/990</dd>");
  });

  it.each(credentialsLayoutOptions)("keeps free-form descriptions together in $id", (layout) => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.content.layouts.credentials = layout.id;
    data.credentials = [{ ...credential(1), description: { en: "Issued by Example University. The course included practical work.", vi: "" } }];
    const en = renderPortfolio(data);
    expect(en).toContain('<small class="portfolio-credential__description">Issued by Example University. The course included practical work.</small>');
    expect(en).not.toContain("portfolio-credential__facts");
  });

  it("escapes localized text exactly once", () => {
    const data = runtime();
    data.content.layouts.includeCredentials = true;
    data.credentials = [{ ...credential(1), title: { en: "Listening & Reading's score", vi: "" } }];
    data.projects[0].name = { en: "R&D <Bridge>", vi: "" };
    const markup = renderPortfolio(data);
    expect(markup).toContain("Listening &amp; Reading&#39;s score");
    expect(markup).toContain("R&amp;D &lt;Bridge&gt;");
    expect(markup).not.toContain("&amp;amp;");
    expect(markup).not.toContain("&amp;#39;");
  });
});

// Renders every page family in every layout so a test can inspect the whole PDF at once.
const everyLayout = (language: "en" | "vi"): string => {
  const data = runtime();
  data.content.layouts.includeCredentials = true;
  data.credentials = [credential(1), credential(2), credential(3)];
  data.projects = data.projects.map((project) => ({ ...project, includeInPortfolio: true }));
  const pages: string[] = [];
  const families = [
    [coverLayoutOptions, "cover"], [profileLayoutOptions, "profile"], [indexLayoutOptions, "index"],
    [credentialsLayoutOptions, "credentials"], [closingLayoutOptions, "closing"],
  ] as const;
  families.forEach(([options, key]) => options.forEach((option) => {
    (data.content.layouts as unknown as Record<string, string>)[key] = option.id;
    pages.push(renderPortfolio(data, language));
  }));
  projectLayoutOptions.forEach((option) => {
    data.content.layouts.projectDefault = option.id;
    pages.push(renderPortfolio(data, language));
  });
  automationLayoutOptions.forEach((option) => {
    data.content.layouts.automationDefault = option.id;
    pages.push(renderPortfolio(data, language));
  });
  return pages.join("");
};

describe("Portfolio page chrome and language", () => {
  it("never prints internal layout ids in the page header", () => {
    const headers = everyLayout("en").match(/<header class="portfolio-page-header">.*?<\/header>/g) ?? [];
    expect(headers.length).toBeGreaterThan(0);
    headers.forEach((header) => {
      expect(header).not.toMatch(/>(classic|balanced|editorial|technical|portrait|evidence|workflow|input geometry|dual|bands|white|visual|capability)</i);
    });
  });

  it("prints no English chrome in the Vietnamese PDF", () => {
    const markup = everyLayout("vi");
    [
      "Coordinated model", "Supporting detail", "Supporting evidence", "My contribution", "Engineering inputs", "Input to be defined",
      "Tool workflow", "Tool input", "Generated geometry", "Project information", "Infrastructure BIM", "Model coordination",
      "THANK YOU", ">Phone<", ">Location<", ">Workflow<", "BIM COORDINATOR", "PROJECT<br>INDEX", "Selected infrastructure",
      " projects<", "Content to be supplied", "From engineering inputs",
    ].forEach((english) => expect(markup, english).not.toContain(english));
  });

  it("never prints invented content: empty summary, location, responsibilities and benefit are omitted", () => {
    const data = runtime();
    data.projects[0] = { ...data.projects[0], summary: undefined, location: { en: "", vi: "" }, responsibilities: [] };
    data.tools[0] = { ...data.tools[0], benefit: undefined };
    const pages = [...projectLayoutOptions.map((option) => {
      data.content.layouts.projectDefault = option.id;
      return renderPortfolio(data);
    }), ...automationLayoutOptions.map((option) => {
      data.content.layouts.automationDefault = option.id;
      return renderPortfolio(data);
    })].join("");
    [
      "Project details will be updated", "Selected infrastructure", "Project information", "Automated model generation",
      "Parameters to be defined", "My contribution", "Selected contribution", ">Outcome<",
    ].forEach((invented) => expect(pages, invented).not.toContain(invented));
    expect(pages).not.toMatch(/<p( class="portfolio-project__summary")?><\/p>/);
    expect(pages).toMatch(/<p class="portfolio-kicker">01<\/p>/);
  });

  it("labels a project's contributions once per page, never on every card", () => {
    projectLayoutOptions.filter((option) => option.id !== "project.editorial" && option.id !== "project.classic").forEach((option) => {
      const data = runtime();
      data.content.layouts.projectDefault = option.id;
      const page = renderPortfolio(data).split('<section class="portfolio-page ').find((part) => part.includes(`data-portfolio-layout="${option.id}"`)) ?? "";
      expect(page.split("My contribution").length - 1, option.id).toBe(1);
      expect(page, option.id).not.toMatch(/<article><span>\d\d<\/span><div><strong>/);
    });
  });

  it("uses the closing image's own caption and the editable About kicker on every Profile layout", () => {
    const data = runtime();
    data.projects[0].images = [{ id: "hero", kind: "cover", displayOrder: 1, storagePath: "https://example.com/hero.jpg", alt: { en: "Hero", vi: "Hero" }, caption: { en: "Bridge deck model", vi: "Mô hình mặt cầu" } }];
    data.content.layouts.closing = "closing.white";
    expect(renderPortfolio(data)).toContain("<figcaption>Bridge deck model</figcaption>");
    data.content.aboutKicker = { en: "About Luong", vi: "Về Lương" };
    profileLayoutOptions.forEach((option) => {
      data.content.layouts.profile = option.id;
      const page = renderPortfolio(data).split('<section class="portfolio-page ').find((part) => part.includes(`data-portfolio-layout="${option.id}"`)) ?? "";
      expect(page, option.id).toContain('<p class="portfolio-kicker">About Luong</p>');
      expect(page.replace(/<header class="portfolio-page-header">.*?<\/header>/, ""), option.id).not.toContain("Professional profile");
    });
  });

  it("omits unknown project facts instead of printing a dash", () => {
    const data = runtime();
    data.projects[0] = { ...data.projects[0], year: undefined, technologies: [] };
    data.content.layouts.projectDefault = "project.technical";
    expect(renderPortfolio(data)).not.toContain("<strong>—</strong>");
  });
});

describe("Portfolio content controls (phase 2)", () => {
  const pageOf = (markup: string, layoutId: string): string => markup.split('<section class="portfolio-page ').find((part) => part.includes(`data-portfolio-layout="${layoutId}"`)) ?? "";

  it("keeps what an old draft printed: statement = About heading, footer = cover kicker, seed highlight", () => {
    const legacy = structuredClone(portfolioContentSeed) as Partial<typeof portfolioContentSeed>;
    delete legacy.coverStatement; delete legacy.footerText; delete legacy.coverHighlight; delete legacy.automationStatement; delete legacy.experienceYears; delete legacy.profilePage;
    legacy.aboutHeading = { en: "My own heading", vi: "Tiêu đề của tôi" };
    legacy.kicker = { en: "My kicker", vi: "Kicker của tôi" };
    const data = normalizePortfolioRuntimeData({ ...runtime(), content: legacy as typeof portfolioContentSeed });
    expect(data.content.coverStatement).toEqual(legacy.aboutHeading);
    expect(data.content.footerText).toEqual(legacy.kicker);
    expect(data.content.coverHighlight).toEqual(portfolioContentSeed.coverHighlight);
    expect(data.content.profilePage).toEqual({ skillGroupIds: null, stats: ["projects", "experience"] });
    expect(data.content.experienceYears).toBeUndefined();
  });

  it("prints the cover statement, highlight and footer from their own fields; an empty highlight prints no aside", () => {
    const data = runtime();
    data.content.layouts.cover = "cover.horizontal";
    data.content.coverStatement = { en: "Cover statement", vi: "" };
    data.content.footerText = { en: "Footer text", vi: "" };
    data.content.coverHighlight = { kicker: { en: "Highlight", vi: "" }, lines: [{ en: "Line one", vi: "" }, { en: "Line two", vi: "" }] };
    let markup = renderPortfolio(data);
    expect(pageOf(markup, "cover.horizontal")).toContain('<p class="portfolio-cover__statement">Cover statement</p>');
    expect(markup).toContain("<aside><span>Highlight</span><strong>Line one<br>Line two</strong></aside>");
    expect(markup).toContain('<footer class="portfolio-page-footer"><span>Footer text</span>');
    data.content.coverHighlight = { kicker: { en: "", vi: "" }, lines: [] };
    markup = renderPortfolio(data);
    expect(pageOf(markup, "cover.horizontal")).not.toContain("<aside>");
  });

  it("uses one Automation statement in every automation layout", () => {
    const data = runtime();
    data.content.automationStatement = { en: "One automation line.", vi: "" };
    automationLayoutOptions.forEach((option) => {
      data.content.layouts.automationDefault = option.id;
      expect(pageOf(renderPortfolio(data), option.id), option.id).toContain("One automation line.");
    });
  });

  it("puts the chosen Cover & closing image on the covers and the White closing", () => {
    const data = runtime();
    const [first, second] = [data.projects[0], data.projects[1]];
    second.includeInPortfolio = true;
    first.images = [{ id: "f1", kind: "cover", displayOrder: 1, storagePath: "https://example.com/first.jpg", alt: { en: "", vi: "" } }];
    second.images = [{ id: "s1", kind: "cover", displayOrder: 1, storagePath: "https://example.com/second-cover.jpg", alt: { en: "", vi: "" } }, { id: "s2", kind: "gallery", displayOrder: 2, storagePath: "https://example.com/second-gallery.jpg", alt: { en: "", vi: "" } }];
    data.content.layouts.closing = "closing.white";
    data.content.layouts.cover = "cover.split-image";
    expect(pageOf(renderPortfolio(data), "cover.split-image")).toContain("first.jpg");
    data.content.mediaAssignments.feature = { projectId: second.id, mediaId: "s2" };
    const markup = renderPortfolio(data);
    expect(pageOf(markup, "cover.split-image")).toContain("second-gallery.jpg");
    expect(pageOf(markup, "closing.white")).toContain("second-gallery.jpg");
    second.includeInPortfolio = false;
    expect(pageOf(renderPortfolio(data), "cover.split-image"), "an unselected project falls back to the first").toContain("first.jpg");
  });

  it("prints the chosen capability groups in Profile order and the chosen figures, leaving out zeros", () => {
    const data = runtime();
    data.content.layouts.profile = "profile.portrait";
    const [a, b] = data.content.skillGroups;
    data.content.profilePage = { skillGroupIds: [b.id, a.id], stats: ["tools", "credentials"] };
    const page = pageOf(renderPortfolio(data), "profile.portrait");
    const cards = page.slice(page.indexOf("portfolio-profile__cards"));
    expect(cards.indexOf(`<strong>${a.title.en}</strong>`)).toBeGreaterThan(0);
    expect(cards.indexOf(`<strong>${a.title.en}</strong>`)).toBeLessThan(cards.indexOf(`<strong>${b.title.en}</strong>`));
    expect(page).toContain("<strong>1</strong><span>Automation tools</span>");
    expect(page).not.toContain("Credentials</span>");
  });

  it("reads the legacy Capabilities choice as experience and omits it when a legacy release has no duration", () => {
    const data = runtime();
    data.content.layouts.profile = "profile.portrait";
    data.content.profilePage = { skillGroupIds: null, stats: ["capabilities" as never, "projects"] };
    delete data.content.experienceYears;
    const normalized = normalizePortfolioRuntimeData(data);
    expect(normalized.content.profilePage.stats).toEqual(["experience", "projects"]);
    expect(pageOf(renderPortfolio(normalized), "profile.portrait")).not.toContain("Years of experience");
  });

  it("prints the experience duration with a plus sign and localized label", () => {
    const data = runtime();
    data.content.layouts.profile = "profile.portrait";
    data.content.profilePage.stats = ["experience", "projects"];
    data.content.experienceYears = 5;
    expect(pageOf(renderPortfolio(data), "profile.portrait")).toContain("<strong>5+</strong><span>Years of experience</span>");
    expect(pageOf(renderPortfolio(data, "vi"), "profile.portrait")).toContain("<strong>5+</strong><span>Năm kinh nghiệm</span>");
  });

  it("prints unnumbered capability cards in every Profile layout and balances two or three portrait cards", () => {
    const data = runtime();
    const third = structuredClone(data.content.skillGroups[0]);
    third.id = "third-capability";
    third.title = { en: "Coordination", vi: "Điều phối" };
    data.content.skillGroups.push(third);
    data.content.profilePage.skillGroupIds = data.content.skillGroups.map((group) => group.id);
    profileLayoutOptions.forEach((option) => {
      data.content.layouts.profile = option.id;
      const page = pageOf(renderPortfolio(data), option.id);
      expect(page, option.id).not.toMatch(/<article><span>0[123]<\/span><strong>/);
      const skillLists = page.match(/<ul class="portfolio-profile__skills">/g) ?? [];
      expect(skillLists, option.id).toHaveLength(option.id === "profile.classic" ? 0 : 3);
      if (option.id === "profile.classic") expect(page).toContain('<ul class="portfolio-tags">');
    });
    data.content.layouts.profile = "profile.portrait";
    data.content.profilePage.skillGroupIds = data.content.skillGroups.slice(0, 2).map((group) => group.id);
    expect(pageOf(renderPortfolio(data), "profile.portrait")).toContain('class="portfolio-profile__cards" style="--pf-columns: 2"');
    data.content.profilePage.skillGroupIds = data.content.skillGroups.slice(0, 3).map((group) => group.id);
    expect(pageOf(renderPortfolio(data), "profile.portrait")).toContain('class="portfolio-profile__cards" style="--pf-columns: 3"');
  });

  it.each([
    ["profile.portrait", "en"],
    ["profile.portrait", "vi"],
    ["profile.capability", "en"],
    ["profile.capability", "vi"],
  ] as const)("prints complete skill labels as separate rows in %s (%s)", (layout, language) => {
    const data = runtime();
    data.content.layouts.profile = layout;
    const longLabel = {
      en: "Multidisciplinary infrastructure model coordination & automated quality assurance reporting for complex bridge projects",
      vi: "Điều phối mô hình hạ tầng đa bộ môn & lập báo cáo kiểm tra chất lượng tự động cho các dự án cầu có kết cấu phức tạp",
    };
    const labels = [longLabel, { en: "Revit", vi: "Revit" }, { en: "Civil 3D", vi: "Civil 3D" }, { en: "Dynamo", vi: "Dynamo" }];
    const groups = [[labels[1]], [...labels, { en: "Omitted fifth skill", vi: "Kỹ năng thứ năm không in" }], labels, [labels[2]]];
    for (const count of [2, 4]) {
      data.content.skillGroups = groups.slice(0, count).map((items, index) => ({
        id: `example-group-${index}`,
        title: { en: `Group ${index}`, vi: `Nhóm ${index}` },
        items: items.map((label, itemIndex) => ({ id: `skill-${index}-${itemIndex}`, label })),
      }));
      data.content.profilePage.skillGroupIds = data.content.skillGroups.map(({ id }) => id).reverse();
      const page = pageOf(renderPortfolio(data, language), layout);
      const lists = [...page.matchAll(/<ul class="portfolio-profile__skills">(.*?)<\/ul>/g)].map((match) => match[1]);
      const oneItem = "<li>Revit</li>";
      const fourItems = `<li>${longLabel[language].replace("&", "&amp;")}</li><li>Revit</li><li>Civil 3D</li><li>Dynamo</li>`;
      expect(lists).toEqual(count === 2 ? [oneItem, fourItems] : [oneItem, fourItems, fourItems]);
    }
  });
});

describe("Portfolio structured content (phase 3)", () => {
  const screenCss = Object.values(import.meta.glob<string>("../styles/portfolio-screen.css", { query: "?raw", import: "default", eager: true }))[0];

  const pageOf = (markup: string, layoutId: string): string => markup.split('<section class="portfolio-page ').find((part) => part.includes(`data-portfolio-layout="${layoutId}"`)) ?? "";
  const fact = (id: string, value: string, label: string) => ({ id, value: { en: value, vi: "" }, label: { en: label, vi: "" } });

  it("prints a project's key facts instead of the derived year and tool count", () => {
    const data = runtime();
    data.content.layouts.projectDefault = "project.balanced";
    data.projects[0].keyFacts = [fact("a", "18 km", "Bridge length"), fact("b", "37", "Bridges")];
    const page = pageOf(renderPortfolio(data), "project.balanced");
    // "18 km" is a number with a unit (GD3-11), so it prints as two parts; "37" stays a plain value.
    expect(page).toContain('<div><strong class="portfolio-fact__value"><b class="portfolio-fact__num">18</b> <b class="portfolio-fact__unit">km</b></strong><span>Bridge length</span></div><div><strong>37</strong><span>Bridges</span></div>');
    expect(page).not.toContain("<span>Tools</span>");
    data.projects[0].keyFacts = [];
    expect(pageOf(renderPortfolio(data), "project.balanced")).toContain("<span>Tools</span>");
  });

  it("tells Challenge, Approach, Outcome on Technical and Editorial in place of the summary, once the Portfolio opts in", () => {
    const data = runtime();
    const project = data.projects[0];
    expect(data.content.projectText, "opt-in: old drafts keep their summaries").toBe("summary");
    project.challenge = { en: "Challenge text", vi: "" };
    data.content.layouts.projectDefault = "project.technical";
    expect(renderPortfolio(data)).not.toContain("portfolio-project-story");
    data.content.projectText = "story";
    project.summary = { en: "Summary text", vi: "" };
    project.challenge = { en: "Challenge text", vi: "" };
    project.approach = { en: "", vi: "" };
    project.outcome = { en: "Outcome text", vi: "" };
    (["project.technical", "project.editorial"] as const).forEach((id) => {
      data.content.layouts.projectDefault = id;
      const page = pageOf(renderPortfolio(data), id);
      expect(page, id).toContain('<dl class="portfolio-project-story"><div><dt>The challenge</dt><dd data-portfolio-fit-text>Challenge text</dd></div><div><dt>Outcome</dt><dd data-portfolio-fit-text>Outcome text</dd></div></dl>');
      expect(page, id).not.toContain("Summary text");
    });
    project.challenge = undefined;
    project.outcome = undefined;
    data.content.layouts.projectDefault = "project.technical";
    expect(pageOf(renderPortfolio(data), "project.technical"), "no story: the summary returns").toContain("Summary text");
    project.challenge = { en: "Challenge text", vi: "" };
    data.content.layouts.projectDefault = "project.balanced";
    expect(pageOf(renderPortfolio(data), "project.balanced"), "other layouts keep the summary").not.toContain("portfolio-project-story");
  });

  it("prints the responsibilities chosen for the Portfolio, in the project order, within the layout limit", () => {
    const data = runtime();
    const project = data.projects[0];
    project.responsibilities = ["one", "two", "three", "four"].map((id) => ({ id, text: { en: `Responsibility ${id}`, vi: "" } }));
    data.content.layouts.projectDefault = "project.balanced";
    data.content.projectResponsibilities = { [project.id]: ["four", "two"] };
    const page = pageOf(renderPortfolio(data), "project.balanced");
    expect(page.indexOf("Responsibility two")).toBeGreaterThan(0);
    expect(page.indexOf("Responsibility two")).toBeLessThan(page.indexOf("Responsibility four"));
    expect(page).not.toContain("Responsibility one");
    data.content.projectResponsibilities = { [project.id]: [] };
    expect(pageOf(renderPortfolio(data), "project.balanced")).not.toContain("My contribution");
  });

  it("prints a tool's own workflow steps, then its benefit as the highlighted Outcome", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.workflow";
    data.tools[0].workflowSteps = [{ id: "s1", label: { en: "Input", vi: "" }, text: { en: "Alignment from Civil 3D", vi: "" } }];
    data.tools[0].benefit = { en: "Hours saved per deck", vi: "" };
    const page = pageOf(renderPortfolio(data), "automation.workflow");
    expect(page).toContain('<p class="portfolio-kicker">Workflow</p>');
    expect(page).toContain(`data-portfolio-fit-lines="${PORTFOLIO_WORKFLOW_STEP_LINES}" style="--pf-step-lines: ${PORTFOLIO_WORKFLOW_STEP_LINES}"`);
    expect(page).toContain("<li><span>01 / Input</span><strong data-portfolio-fit-text>Alignment from Civil 3D</strong></li>");
    expect(page).toContain('<li class="is-outcome"><span>02 / Outcome</span><strong data-portfolio-fit-text>Hours saved per deck</strong></li>');
  });

  it("fills the Workflow column with a container-sized visual and prints only a user caption when steps exist", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.workflow";
    data.tools[0].workflowSteps = [{ id: "s1", label: { en: "Input", vi: "Đầu vào" }, text: { en: "Verified source", vi: "Nguồn đã kiểm tra" } }];
    data.tools[0].benefit = { en: "Coordinated output", vi: "Kết quả phối hợp" };
    data.tools[0].images = [{
      id: "workflow", kind: "cover", displayOrder: 1, storagePath: "https://example.com/workflow.jpg",
      alt: { en: "Example workflow", vi: "Quy trình mẫu" },
    }];

    let page = pageOf(renderPortfolio(data, "en"), "automation.workflow");
    expect(page).toContain('<div class="portfolio-automation__visual-slot"><span class="portfolio-media portfolio-automation__image" data-crop-profile="wide">');
    expect(page).not.toContain("Tool workflow or output");
    expect(screenCss).toMatch(/main:has\(\.portfolio-workflow-steps\) > figure \{[^}]*width: 100%;[^}]*flex: 1 1 auto;/);
    expect(screenCss).toMatch(/\.portfolio-automation__visual-slot \{[^}]*container-type: size;/);
    expect(screenCss).toMatch(/\.portfolio-automation__image \{ width: min\(100cqw, calc\(100cqh \* var\(--pf-crop-ratio-n\)\)\); \}/);

    data.tools[0].images[0].caption = { en: "User workflow caption", vi: "Chú thích quy trình" };
    page = pageOf(renderPortfolio(data, "vi"), "automation.workflow");
    expect(page).toContain("<figcaption>Chú thích quy trình</figcaption>");
    expect(page).not.toContain("Quy trình hoặc kết quả của công cụ");
  });

  it.each([1, 3, 4, 6])("keeps all source text in the %i-row Workflow case, with long title and Video in EN/VI", (count) => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.workflow";
    data.tools[0].name = "Example Automated Geometry Coordination and Model Delivery Workflow Tool Suite";
    data.tools[0].youtubeUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
    data.tools[0].images = [{
      id: "workflow", kind: "cover", displayOrder: 1, storagePath: "https://example.com/workflow.jpg",
      alt: { en: "Example workflow", vi: "Quy trình mẫu" },
    }];
    data.tools[0].workflowSteps = Array.from({ length: count - 1 }, (_, index) => ({
      id: `step-${index + 1}`,
      label: { en: `Stage ${index + 1}`, vi: `Giai đoạn ${index + 1}` },
      text: { en: `Verified source ${index + 1}`, vi: `Nguồn đã kiểm tra ${index + 1}` },
    }));
    data.tools[0].benefit = { en: "Coordinated model output", vi: "Kết quả mô hình phối hợp" };

    for (const language of ["en", "vi"] as const) {
      const page = pageOf(renderPortfolio(data, language), "automation.workflow");
      const workflow = page.match(/<ol class="portfolio-workflow-steps"[^>]*>(.*?)<\/ol>/)?.[1] ?? "";
      expect(workflow.match(/<li(?: class="is-outcome")?>/g)).toHaveLength(count);
      expect(page).toContain(`<h2>${data.tools[0].name}</h2>`);
      expect(page).toContain("portfolio-video-link");
      data.tools[0].workflowSteps.forEach((step) => expect(page).toContain(`<strong data-portfolio-fit-text>${step.text[language]}</strong>`));
      expect(page).toContain(`<strong data-portfolio-fit-text>${data.tools[0].benefit[language]}</strong>`);
    }
  });

  it("renders Input to Geometry as a localized two-image Flow with a three-column brief", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.input-geometry";
    data.tools[0].images = [
      { id: "input", kind: "cover", displayOrder: 1, storagePath: "https://example.com/input.jpg", alt: { en: "Input", vi: "Đầu vào" } },
      { id: "geometry", kind: "gallery", displayOrder: 2, storagePath: "https://example.com/geometry.jpg", alt: { en: "Geometry", vi: "Hình học" } },
    ];
    data.tools[0].problem = { en: "Manual input is slow.", vi: "Nhập thủ công mất thời gian." };
    data.tools[0].solution = { en: "The tool generates geometry.", vi: "Công cụ tạo hình học." };
    data.tools[0].technologies = ["C#", "Revit API"];

    const english = pageOf(renderPortfolio(data, "en"), "automation.input-geometry");
    expect(english).toContain('class="portfolio-automation__media-flow"');
    expect(english).toContain('class="portfolio-automation__flow"');
    expect(english).toContain("Input → Geometry");
    expect(english.match(/data-crop-profile="landscape"/g)).toHaveLength(2);
    expect(english).toContain('class="portfolio-automation__flow-details" style="--pf-columns: 3"');
    expect(english).toContain("<p class=\"portfolio-kicker\">The challenge</p><p data-portfolio-fit-text>Manual input is slow.</p>");
    expect(english).toContain("<p class=\"portfolio-kicker\">Built with</p><ul class=\"portfolio-tags\"><li>C#</li><li>Revit API</li></ul>");

    const vietnamese = pageOf(renderPortfolio(data, "vi"), "automation.input-geometry");
    expect(vietnamese).toContain("Đầu vào → Hình học");
    expect(vietnamese).toContain("<p class=\"portfolio-kicker\">Thách thức</p><p data-portfolio-fit-text>Nhập thủ công mất thời gian.</p>");
    expect(vietnamese).not.toMatch(/The challenge|The approach|Built with|Input → Geometry/);
  });

  it("balances Input to Geometry when images or brief columns are missing", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.input-geometry";
    data.tools[0].images = [
      { id: "input", kind: "cover", displayOrder: 1, storagePath: "https://example.com/input.jpg", alt: { en: "Input", vi: "" } },
    ];
    data.tools[0].problem = { en: "Challenge text.", vi: "" };
    data.tools[0].solution = { en: "", vi: "" };
    data.tools[0].technologies = ["C#"];

    let page = pageOf(renderPortfolio(data), "automation.input-geometry");
    expect(page).toContain('class="portfolio-automation__media-flow is-single"');
    expect(page.match(/<figure>/g)).toHaveLength(1);
    expect(page).not.toContain('class="portfolio-automation__flow"');
    expect(page).not.toContain("Project image placeholder");
    expect(page).toContain('class="portfolio-automation__flow-details" style="--pf-columns: 2"');
    expect(page).not.toContain("The approach");

    const adminPage = pageOf(renderPortfolio(data, "en", { showPlaceholders: true }), "automation.input-geometry");
    expect(adminPage.match(/<figure>/g)).toHaveLength(2);
    expect(adminPage).toContain('class="portfolio-automation__flow"');
    expect(adminPage).toContain("Project image placeholder");

    data.tools[0].images = [];
    data.tools[0].technologies = [];
    page = pageOf(renderPortfolio(data), "automation.input-geometry");
    expect(page).not.toContain("portfolio-automation__media-flow");
    expect(page).not.toContain("portfolio-image-placeholder");
    expect(page).toContain('class="portfolio-automation__flow-details" style="--pf-columns: 1"');
    expect(page.match(/portfolio-automation__flow-details[^]*?<section>/g)).toHaveLength(1);
  });

  it("moves the no-image Flow brief under the heading and promotes its body type only", () => {
    expect(screenCss).toMatch(/\.portfolio-automation--geometry:not\(:has\(\.portfolio-automation__media-flow\)\) \.portfolio-automation__flow-details \{ align-content: start; margin-top: 6mm; \}/);
    expect(screenCss).toMatch(/\.portfolio-automation--geometry:not\(:has\(\.portfolio-automation__media-flow\)\) \.portfolio-automation__flow-details > section > p:last-child \{ font-size: var\(--document-type-base\); \}/);
    expect(screenCss).toMatch(/\.portfolio-automation__flow-details > section > p:last-child \{[^}]*font-size: var\(--document-type-sm\); \}/);
  });

  it("keeps exact Flow source text in the five short, long, Video, and dense cases", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.input-geometry";
    data.tools[0].images = [
      { id: "input", kind: "cover", displayOrder: 1, storagePath: "https://example.com/input.jpg", alt: { en: "Input", vi: "Đầu vào" } },
      { id: "geometry", kind: "gallery", displayOrder: 2, storagePath: "https://example.com/geometry.jpg", alt: { en: "Geometry", vi: "Hình học" } },
    ];
    const problem = { en: "Manual modeling of complex bridge deck geometry is slow. Repeated coordination checks increase delivery risk.", vi: "Dựng hình học bản mặt cầu phức tạp thủ công rất chậm. Việc kiểm tra phối hợp lặp lại làm tăng rủi ro bàn giao." };
    const solution = { en: "Development converts verified inputs into coordinated geometry. The complete workflow preserves review context.", vi: "Phát triển chuyển đầu vào đã kiểm tra thành hình học được phối hợp. Quy trình đầy đủ giữ nguyên bối cảnh kiểm tra." };
    const denseProblem = { en: "Modeling bridge deck geometry is slow and difficult to coordinate across disciplines. Repeated checks consume delivery time and increase the risk of inconsistent updates. Engineers need a clear record of every verified input.", vi: "Dựng hình học bản mặt cầu phức tạp thủ công rất chậm và khó phối hợp giữa các bộ môn. Việc kiểm tra lặp lại tốn thời gian bàn giao và làm tăng rủi ro cập nhật không nhất quán. Kỹ sư cũng cần hồ sơ rõ ràng cho mọi đầu vào đã kiểm tra." };
    const denseSolution = { en: "Development converts alignment, profile, width, and superelevation inputs into coordinated geometry. The workflow preserves review context, supports repeatable updates, and gives the team a model for downstream coordination.", vi: "Phát triển chuyển tim tuyến, trắc dọc, bề rộng và siêu cao đã kiểm tra thành hình học được phối hợp. Quy trình giữ nguyên bối cảnh kiểm tra, hỗ trợ cập nhật lặp lại và cung cấp mô hình đáng tin cậy cho công tác phối hợp tiếp theo." };
    const shortName = "Example Geometry Tool";
    const longName = "Example Automated Geometry Coordination and Model Delivery Workflow Tool Suite";
    const video = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
    const variants = [
      { name: shortName, youtubeUrl: undefined, problem, solution, technologies: ["C#", "Revit API", "WPF"] },
      { name: shortName, youtubeUrl: video, problem, solution, technologies: ["C#", "Revit API", "WPF"] },
      { name: longName, youtubeUrl: undefined, problem, solution, technologies: ["C#", "Revit API", "WPF"] },
      { name: longName, youtubeUrl: video, problem, solution, technologies: ["C#", "Revit API", "WPF"] },
      { name: longName, youtubeUrl: video, problem: denseProblem, solution: denseSolution, technologies: ["C#", "Revit API", "Civil 3D API", "WPF", "Dynamo", "Python", "Git"] },
    ];

    for (const variant of variants) {
      Object.assign(data.tools[0], variant);
      for (const language of ["en", "vi"] as const) {
        const page = pageOf(renderPortfolio(data, language), "automation.input-geometry");
        expect(page).toContain(`<h2>${variant.name}</h2>`);
        expect(page).toContain(`data-portfolio-fit-text>${variant.problem[language]}</p>`);
        expect(page).toContain(`data-portfolio-fit-text>${variant.solution[language]}</p>`);
        expect(page.includes("portfolio-video-link")).toBe(Boolean(variant.youtubeUrl));
        expect(page.match(/<li>/g)).toHaveLength(variant.technologies.length);
        expect(page).not.toMatch(/portfolio-automation__flow-details[^>]*data-portfolio-fit-container/);
      }
    }
    expect(screenCss).not.toMatch(/\.portfolio-automation--geometry:has\(\.portfolio-automation__media-flow\) \.portfolio-automation__flow-details \{[^}]*flex: 1/);
    expect(screenCss).toMatch(/\.portfolio-automation__media-flow \{ --pf-automation-flow-media-width: 120mm;[^}]*grid-template-columns: minmax\(0, var\(--pf-automation-flow-media-width\)\) 35mm minmax\(0, var\(--pf-automation-flow-media-width\)\);[^}]*justify-content: center/);
    expect(screenCss).toMatch(/\.portfolio-automation__media-flow\.is-single \{ grid-template-columns: minmax\(0, var\(--pf-automation-flow-media-width\)\); \}/);
    expect(screenCss).toMatch(/\.portfolio-page \.portfolio-automation--geometry:has\(> \.portfolio-video-link\) \.portfolio-automation__media-flow \{ --pf-automation-flow-media-width: 108mm; margin-top: 2mm; \}/);
  });

  it("caps long Input to Geometry narratives before render without enabling browser fitting", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.input-geometry";
    const sentence = "A complete sentence explains the automation flow without ending in the middle.";
    data.tools[0].problem = { en: `${sentence} ${sentence} ${sentence} ${sentence}`, vi: "" };
    data.tools[0].solution = { en: `${sentence} ${sentence} ${sentence} ${sentence}`, vi: "" };

    const page = pageOf(renderPortfolio(data), "automation.input-geometry");
    expect(page).toContain('class="portfolio-automation__flow-details" style="--pf-columns: 3"');
    expect(page).not.toMatch(/portfolio-automation__flow-details[^>]*data-portfolio-fit-container/);
    const fitted = [...page.matchAll(/<p data-portfolio-fit-text>([^<]+)<\/p>/g)].map((match) => match[1]);
    expect(fitted).toHaveLength(2);
    expect(fitted.every((text) => text.endsWith(".") && !text.includes("…"))).toBe(true);
    expect(fitted.every((text) => text.length <= 240)).toBe(true);
  });

  it("hides default or incomplete workflow rows publicly and localizes their Admin reminders", () => {
    const data = runtime();
    data.content.layouts.automationDefault = "automation.workflow";
    data.tools[0].workflowSteps = [
      { id: "s1", label: { en: "Step 1", vi: "" }, text: { en: "", vi: "" } },
      { id: "s2", label: { en: "Input", vi: "Đầu vào" }, text: { en: "Real content", vi: "Nội dung thật" } },
    ];
    data.tools[0].benefit = { en: "None", vi: "None" };
    const publicPage = pageOf(renderPortfolio(data, "en"), "automation.workflow");
    expect(publicPage).not.toMatch(/Step 1|None|Content to be supplied/);
    expect(publicPage).toContain("Real content");
    const adminPage = pageOf(renderPortfolio(data, "vi", { showPlaceholders: true }), "automation.workflow");
    expect(adminPage).toContain("Bước 1");
    expect(adminPage).toContain("Nội dung sẽ được bổ sung");
  });
});
