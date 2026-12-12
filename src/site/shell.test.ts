import { afterEach, describe, expect, it, vi } from "vitest";
import contentCss from "../styles/content.css?raw";
import type { Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import { siteBreadcrumb, siteHeader } from "./shell";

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

describe("siteHeader", () => {
  it("keeps the public subpage navigation free of an Admin action", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/projects/", origin: "https://example.com" } });

    const html = siteHeader(profile, {} as WebsiteContent, "projects", "en");

    expect(html).not.toContain("page-nav__admin");
    expect(html).not.toContain("/admin/");
    expect(html).toContain('class="page-nav__language"');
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
  it("fits the existing links into the 320 px header without horizontal scrolling", () => {
    const phone = contentCss.slice(contentCss.indexOf("@media (max-width: 760px)"));

    expect(phone).toMatch(/\.page-nav \{[^}]*justify-content: space-between;[^}]*gap: var\(--space-2\)/);
    expect(phone).not.toContain("overflow-x: auto");
    expect(phone).toMatch(/\.page-nav a \{ font-size: var\(--font-size-xs\); \}/);
  });
});
