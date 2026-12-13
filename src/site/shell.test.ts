import { afterEach, describe, expect, it, vi } from "vitest";
import contentCss from "../styles/content.css?raw";
import shellCss from "../styles/site-shell.css?raw";
import type { Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import shellSource from "./shell.ts?raw";
import { projectUrl, siteBreadcrumb, siteFooter, siteHeader, toolUrl, websiteThemeVars, withWebsiteLanguage } from "./shell";

const profile: Profile = {
  name: { en: "HDL", vi: "HDL" },
  professionalTitle: { en: "BIM Engineer", vi: "Kỹ sư BIM" },
  email: "example@example.com",
  phone: "",
  location: { en: "", vi: "" },
  summary: { en: "", vi: "" },
  photoPath: "",
};

afterEach(() => vi.unstubAllGlobals());

describe("siteFooter", () => {
  const content = { footerText: { en: "BIM & automation", vi: "BIM & tự động hóa" } } as WebsiteContent;

  it("renders three separate items and adds Admin only after the email when requested", () => {
    const subpage = siteFooter(profile, content);
    expect(subpage).toMatch(/<p>© \d{4} HDL<\/p>\s*<p>BIM &amp; automation<\/p>\s*<a href="mailto:example@example.com">example@example.com<\/a>/);
    expect(subpage).not.toContain("/admin/");

    const home = siteFooter(profile, content, "vi", { showAdmin: true });
    expect(home).toContain("<p>BIM &amp; tự động hóa</p>");
    expect(home).toMatch(/example\.com<\/a>\s*<a class="site-footer__admin" href="\/admin\/" aria-label="Mở trang quản trị Portfolio">Admin<\/a>/);
  });

  it("escapes profile fields exactly once and falls back to English footer text", () => {
    const html = siteFooter(
      { ...profile, name: { en: "A", vi: "A & <B>" }, email: 'a"&b@example.com' },
      { ...content, footerText: { en: "BIM & automation", vi: "" } },
      "vi",
    );
    expect(html).toContain("A &amp; &lt;B&gt;</p>");
    expect(html).toContain("<p>BIM &amp; automation</p>");
    expect(html).toContain('href="mailto:a&quot;&amp;b@example.com">a&quot;&amp;b@example.com</a>');
  });
});

describe("siteHeader", () => {
  it("keeps the public subpage navigation free of an Admin action", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/projects/", origin: "https://example.com" } });

    const html = siteHeader(profile, {} as WebsiteContent, "projects", "en");

    expect(html).not.toContain("page-nav__admin");
    expect(html).not.toContain("/admin/");
    expect(html).toContain('class="language-toggle"');
    expect(html.match(/<li><a /g)).toHaveLength(4);
  });

  it("builds navigation from explicit context without browser globals", () => {
    const html = siteHeader(profile, {} as WebsiteContent, "tools", "vi", {
      currentUrl: "https://example.com/portfolio/tool/?id=sample&lang=vi",
      baseUrl: "/portfolio/",
    });

    expect(html).toContain('href="/portfolio/tools/?lang=vi"');
    expect(html).toContain('href="/portfolio/tool/?id=sample"');
  });
});

describe("pure shell values", () => {
  it("uses detail paths on public pages and query links in preview", () => {
    const publicContext = { currentUrl: "https://example.com/portfolio/projects/", baseUrl: "/portfolio/" };
    const previewContext = { ...publicContext, currentUrl: "https://example.com/portfolio/?preview=1&embedded=1" };
    expect(projectUrl(" My-Project ", "vi", publicContext)).toBe("/portfolio/project/my-project/?lang=vi");
    expect(toolUrl("my_tool", "en", publicContext)).toBe("/portfolio/tool/my_tool/");
    expect(projectUrl("my-project", "vi", previewContext)).toBe("/portfolio/project/?id=my-project&lang=vi");
    expect(toolUrl("Draft Tool", "en", previewContext)).toBe("/portfolio/tool/?id=Draft+Tool");
  });

  it("changes a URL language from an explicit current URL", () => {
    expect(withWebsiteLanguage("/projects/", "vi", "https://example.com/tool/?id=sample")).toBe("/projects/?lang=vi");
    expect(withWebsiteLanguage("/projects/?lang=vi", "en", "https://example.com/tool/")).toBe("/projects/");
  });

  it("returns all theme variables without touching the document", () => {
    const vars = websiteThemeVars({ theme: { presetId: "personal-blue" } } as WebsiteContent);
    expect(Object.keys(vars)).toEqual([
      "--color-primary",
      "--color-primary-dark",
      "--color-primary-light",
      "--color-accent",
      "--color-primary-on-dark",
      "--color-accent-on-dark",
    ]);
    expect(Object.values(vars).every(Boolean)).toBe(true);

    const pureBlock = shellSource.slice(
      shellSource.indexOf("export const websiteThemeVars"),
      shellSource.indexOf("export const applyWebsiteThemeVars"),
    );
    expect(pureBlock).toContain("resolveDocumentTheme(content.theme)");
    expect(pureBlock).not.toMatch(/\b(?:window|document|location)\b/);
  });
});

describe("siteBreadcrumb", () => {
  it("renders English list and detail paths with only the final item current", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/project/?id=test", origin: "https://example.com" } });

    const list = siteBreadcrumb("projects", "en");
    const detail = siteBreadcrumb("projects", "en", {
      en: "Long <Project> & Coordination",
      vi: "Dự án <dài> & phối hợp",
    });

    expect(list).toContain('aria-label="Breadcrumb"');
    expect(list).toContain('<span aria-current="page">Projects</span>');
    expect(detail).toContain('<a href="/projects/">Projects</a>');
    expect(detail).toContain('<span aria-current="page">Long &lt;Project&gt; &amp; Coordination</span>');
    expect(detail).not.toContain("&amp;amp;");
    expect(detail.match(/aria-current="page"/g)).toHaveLength(1);
  });

  it("keeps Vietnamese links and labels in Vietnamese", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/tool/?id=test&lang=vi", origin: "https://example.com" } });

    const html = siteBreadcrumb("tools", "vi", "Công cụ mẫu");

    expect(html).toContain('aria-label="Đường dẫn"');
    expect(html).toContain('href="/?lang=vi" aria-label="trang chủ"');
    expect(html).toContain('<a href="/tools/?lang=vi">Tự động hóa</a>');
    expect(html).toContain('<span aria-current="page">Công cụ mẫu</span>');
  });

  it("keeps fixed path items on one line and gives breadcrumb links a 44 px target", () => {
    expect(contentCss).toMatch(/\.site-breadcrumb li:not\(:last-child\) \{ flex: 0 0 auto; \}/);
    expect(contentCss).toMatch(/\.site-breadcrumb li:last-child \{ flex: 1 1 auto; \}/);
    expect(contentCss).toMatch(/\.site-breadcrumb a \{[^}]*min-width: 44px;[^}]*min-height: 44px;[^}]*white-space: nowrap/);
  });
});

describe("subpage navigation CSS", () => {
  it("uses the shared 44 px language control and aligns the subpage grid at the hero seam", () => {
    expect(shellCss).toMatch(/\.language-toggle \{[^}]*width: 44px;[^}]*height: 44px;[^}]*border-radius: 50%/);
    expect(contentCss).toMatch(/\.page-header:not\(\.is-scrolled\)::before,\s*\.page-hero,\s*\.detail-hero \{[^}]*background-size: calc\(var\(--grid-size\) \/ 2\)/);
    expect(contentCss).toMatch(/\.page-header:not\(\.is-scrolled\)::before \{[^}]*background-position: left bottom/);
  });

  it("stretches listing hero dividers and centers their descriptions on desktop", () => {
    const desktop = contentCss.slice(contentCss.indexOf("@media (min-width: 651px)"));

    expect(desktop).toMatch(/\.page-hero:has\(\+ \.section\) > \.container \{[^}]*align-items: stretch;/);
    expect(desktop).toMatch(/\.page-hero:has\(\+ \.section\) \.section-kicker \{[^}]*margin-bottom: var\(--space-4\);/);
    expect(desktop).toMatch(/\.page-hero:has\(\+ \.section\) h1 \{[^}]*margin-top: 0;/);
    expect(desktop).toMatch(/\.page-hero:has\(\+ \.section\) p:not\(\.section-kicker\) \{[^}]*display: flex;[^}]*align-items: center;[^}]*margin-top: 0;[^}]*border-inline-start: 2px solid var\(--color-primary\);/);
  });

  it("keeps the listing hero stacked without a divider below the desktop breakpoint", () => {
    const mobile = contentCss.slice(0, contentCss.indexOf("@media (min-width: 651px)"));
    const descriptionRule = mobile.match(/\.page-hero:has\(\+ \.section\) p:not\(\.section-kicker\) \{([^}]*)\}/)?.[1] ?? "";

    expect(descriptionRule).toContain("margin-top: var(--space-4)");
    expect(descriptionRule).not.toMatch(/display: flex|border-inline-start/);
  });
});
