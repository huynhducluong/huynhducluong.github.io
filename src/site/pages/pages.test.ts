import { describe, expect, it } from "vitest";
import type { WebsiteRuntimeData } from "../../types/website";
import type { PageContext } from "../pageModel";
import { buildHomePage } from "./homePage";
import { buildNotFoundPage } from "./notFoundPage";
import { buildProjectPage } from "./projectPage";
import { buildProjectsPage } from "./projectsPage";
import { buildToolPage } from "./toolPage";
import { buildToolsPage } from "./toolsPage";

const text = (en: string, vi = `VI ${en}`) => ({ en, vi });
const context: PageContext = { currentUrl: "https://example.com/project/?id=project-one", baseUrl: "/" };

const data: WebsiteRuntimeData = {
  content: {
    version: "test",
    seoTitle: text("Example <Site>", "Trang mẫu"),
    seoDescription: text("Example & description", "Mô tả & mẫu"),
    heroEyebrow: text("BIM & delivery"),
    heroTagline: text("Safe <tagline>"),
    specialization: text("Infrastructure"),
    expertiseTitle: text("Expertise"),
    experienceTitle: text("Experience"),
    projectsTitle: text("Projects title"),
    automationTitle: text("Tools title"),
    projectsPage: { kicker: text("Work"), title: text("Projects"), description: text("Project list") },
    toolsPage: { kicker: text("Automation"), title: text("Tools"), description: text("Tool list") },
    contactKicker: text("Contact"),
    contactTitle: text("Work together"),
    footerText: text("Footer & note"),
    theme: { presetId: "personal-blue" },
    contentSelection: { projectIds: ["project-1"], featuredProjectIds: ["project-1"], toolIds: ["tool-1"], featuredToolIds: ["tool-1"] },
    sections: { expertise: true, experience: true, projects: true, automation: true, contact: true },
  },
  professional: {
    profile: {
      name: text("Example <Owner>", "Chủ & mẫu"),
      professionalTitle: text("BIM Lead"),
      email: "owner@example.com",
      phone: "+84123456789",
      location: text("Vietnam"),
      summary: text("Summary"),
      photoPath: "",
    },
    experiences: [],
    education: [],
    skillGroups: [{ id: "skills", title: text("Skills"), items: [{ id: "skill", label: text("Coordination <Core>") }] }],
    languages: [],
  },
  projects: [{
    id: "project-1", slug: "project-one", name: text("Project <One>", "Dự án & Một"), location: text("Coast"), role: text("Coordinator"), summary: text("Summary & scope"), challenge: text("Challenge"), approach: text("Approach"), outcome: text("Outcome"), responsibilities: [{ id: "r1", text: text("Check <models>") }], technologies: ["Revit <2026>"], images: [], youtubeUrl: "https://example.com/watch?a=1&b=2", status: "published", displayOrder: 1, featured: true, websiteVisible: true,
    isCurrent: false, includeInPortfolio: false, portfolioOrder: 1, portfolioLayout: "project.classic",
    includeInCv: false, cvOrder: 1, cvDisplay: "compact", cvShowSummary: false, cvResponsibilityIds: [],
  }],
  tools: [{
    id: "tool-1", slug: "tool-one", name: "Tool <One>", problem: text("Repeated & work"), solution: text("Automate <steps>"), benefit: text("Faster"), technologies: ["C# <API>"], images: [], youtubeUrl: "https://example.com/tool?a=1&b=2", status: "published", displayOrder: 1, featured: true, websiteVisible: true,
    includeInPortfolio: false, portfolioOrder: 1, includeInCv: false, cvOrder: 1,
  }],
};

describe("pure Website page models", () => {
  it("builds Home in EN and VI with escaped sample content", () => {
    const en = buildHomePage(data, "en", context);
    const vi = buildHomePage(data, "vi", context);
    expect(en).toMatchObject({ lang: "en", title: "Example <Site>", description: "Example & description", status: "ok" });
    expect(vi).toMatchObject({ lang: "vi", title: "Trang mẫu", description: "Mô tả & mẫu", status: "ok" });
    expect(en.html).toContain("Chu &amp; mau");
    expect(en.html).toContain("Coordination &lt;Core&gt;");
    expect(en.html).toContain('class="site-logo" href="#top" aria-label="Chu &amp; mau home"><svg');
    expect(vi.html).toContain('class="site-logo" href="#top" aria-label="Chủ &amp; mẫu trang chủ"><svg');
    expect(en.html).not.toContain("Project <One>");
    expect(vi.html).toContain("VI Coordination &lt;Core&gt;");
  });

  it("uses the mobile hero variant only with its matching published portrait", () => {
    const website = structuredClone(data);
    website.professional.profile.photoPath = "/assets/media/portrait.webp";
    const heroPhoto = { source: website.professional.profile.photoPath, small: "/assets/media/mobile.webp", width: 768 };
    for (const language of ["en", "vi"] as const) {
      const { html } = buildHomePage(website, language, { ...context, heroPhoto });
      expect(html).toContain('<source media="(max-width: 650px)" srcset="/assets/media/mobile.webp 768w" sizes=');
      expect(html).toContain('class="hero__photo" src="/assets/media/portrait.webp"');
    }
    expect(buildHomePage(website, "en", context).html).not.toContain("srcset=");
    website.professional.profile.photoPath = "https://example.com/new-portrait.webp";
    const refreshed = buildHomePage(website, "vi", { ...context, heroPhoto }).html;
    expect(refreshed).toContain('class="hero__photo" src="https://example.com/new-portrait.webp"');
    expect(refreshed).not.toContain("srcset=");
  });

  it("builds Projects in EN and VI and escapes project values", () => {
    const en = buildProjectsPage(data, "en", context);
    const vi = buildProjectsPage(data, "vi", context);
    expect(en).toMatchObject({ lang: "en", title: "Projects | Chu & mau", status: "ok" });
    expect(en.html).toContain("Project &lt;One&gt;");
    expect(en.html).toContain("Revit &lt;2026&gt;");
    expect(vi).toMatchObject({ lang: "vi", title: "VI Projects | Chủ & mẫu", status: "ok" });
    expect(vi.html).toContain("Dự án &amp; Một");
    expect(vi.html).toContain('class="site-logo" href="/?lang=vi" aria-label="Chủ &amp; mẫu trang chủ"><svg');
  });

  it("builds Tools in EN and VI and escapes tool values", () => {
    const en = buildToolsPage(data, "en", context);
    const vi = buildToolsPage(data, "vi", context);
    expect(en).toMatchObject({ lang: "en", title: "Tools | Chu & mau", status: "ok" });
    expect(en.html).toContain("Tool &lt;One&gt;");
    expect(vi).toMatchObject({ lang: "vi", title: "VI Tools | Chủ & mẫu", status: "ok" });
    expect(vi.html).toContain("C# &lt;API&gt;");
  });

  it("builds found and not-found Project models without reading the URL", () => {
    const found = buildProjectPage(data, "en", context, "project-one");
    const missing = buildProjectPage(data, "vi", context, "missing");
    expect(found.status).toBe("ok");
    expect(found.html).toContain("Check &lt;models&gt;");
    expect(found.html).toContain("watch?a=1&amp;b=2");
    expect(buildProjectPage(data, "vi", context, "project-one").html).toContain("Dự án &amp; Một");
    expect(missing.status).toBe("not-found");
    expect(missing.html).toContain("Dự án này hiện không khả dụng.");
    expect(buildProjectPage(data, "en", context, "missing").html).toContain("This project is unavailable.");
  });

  it("builds found and not-found Tool models without reading the URL", () => {
    const found = buildToolPage(data, "vi", context, "tool-one");
    const missing = buildToolPage(data, "en", context, "missing");
    expect(found.status).toBe("ok");
    expect(found.html).toContain("VI Automate &lt;steps&gt;");
    expect(found.html).toContain("tool?a=1&amp;b=2");
    expect(buildToolPage(data, "en", context, "tool-one").html).toContain("<h2>How it works</h2>");
    expect(missing).toMatchObject({ status: "not-found", title: "BIM Automation Tool | Huynh Duc Luong" });
    expect(buildToolPage(data, "vi", context, "missing").html).toContain("Công cụ này hiện không khả dụng.");
  });

  it("builds a bilingual not-found page with escaped shared shell and absolute recovery links", () => {
    const model = buildNotFoundPage(data, context);
    expect(model).toMatchObject({ lang: "en", title: "Page not found", status: "not-found" });
    expect(model.html).toContain('<h1 lang="en">Page not found</h1>');
    expect(model.html).toContain('<p lang="vi"><strong>Không tìm thấy trang</strong></p>');
    expect(model.html).toContain('class="site-logo" href="/" aria-label="Chu &amp; mau home"><svg');
    expect(model.html).toContain("Footer &amp; note");
    expect(model.html).not.toContain("Footer &amp;amp; note");
    expect(model.html).toContain('class="button" href="/"');
    expect(model.html).toContain('class="button button--secondary" href="/projects/"');
    expect(model.html).toContain('class="button button--secondary" href="/tools/"');
    expect(model.html).not.toContain("language-toggle");
  });

  it("keeps every page builder free of browser globals", () => {
    const sources = import.meta.glob<string>(["./*.ts", "!./*.test.ts"], { query: "?raw", import: "default", eager: true });
    expect(Object.keys(sources)).toHaveLength(6);
    Object.entries(sources).forEach(([path, source]) => {
      expect(source, path).toContain("export const build");
      expect(source, path).not.toMatch(/\b(?:window|document|globalThis)\s*(?:\??\.|\[)/);
      expect(source, path).not.toMatch(/(?<![.\w-])location\s*(?:\??\.|\[)/);
    });
  });
});
